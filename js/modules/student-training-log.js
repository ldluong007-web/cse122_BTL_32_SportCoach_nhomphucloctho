/**
 * SportCoach — S-03 Student Training Log (Nhật ký luyện tập học sinh)
 *
 * Nguồn dữ liệu DUY NHẤT (đồng bộ với S-01 `js/modules/student.js`,
 * S-02 `js/modules/student-lesson-view.js` và `demon/sportcoach.html`):
 *   - Khóa localStorage: `sportcoach_db_v1` (yêu cầu `data.v === 1`)
 *   - Lưu trực tiếp trong `db.diary` và giữ nguyên tương thích các trường cũ:
 *     `id`, `date`, `activity`, `videoId`, `minutes`, `intensity`, `feel`, `note`.
 *   - Gắn thêm thông tin chủ sở hữu (`studentUsername`, `studentName`) và các trường S-03:
 *     `durationSeconds`, `distanceKm`, `laps`, `createdAt`, `updatedAt`.
 *   - Không tạo khóa localStorage mới. Trạng thái đồng hồ tạm thời (để không chạy sai khi tải lại)
 *     được giữ theo tab trong `sessionStorage`.
 */
(() => {
  'use strict';

  const DB_KEY = 'sportcoach_db_v1';
  const TIMER_SESSION_PREFIX = 'sportcoach_s03_timers_v1:';
  const DEFAULT_STUDENT_USERNAME = 'thuha.10a1@school.edu.vn';
  const DEFAULT_STUDENT_NAME = 'Nguyễn Thu Hà';

  const FEELS = {
    good: { label: 'Khoẻ', icon: '😄' },
    ok: { label: 'Bình thường', icon: '🙂' },
    tired: { label: 'Mỏi', icon: '😮‍💨' }
  };

  const INTENSITY_LABELS = {
    1: 'Rất nhẹ',
    2: 'Nhẹ',
    3: 'Vừa',
    4: 'Cao',
    5: 'Tối đa'
  };

  const SPORT_SUGGESTIONS = [
    'Chạy bộ nhẹ quanh sân trường',
    'Bật nhảy tại chỗ + chống đẩy',
    'Squat + lunge theo giáo án',
    'Jumping jacks + nâng cao đùi',
    'Xoay vai + vặn mình thả lỏng',
    'Chạy bền 1000m',
    'Bơi tự do',
    'Cầu lông / Bóng đá / Bóng rổ'
  ];

  const root = document.getElementById('trainingLogApp');
  const modalBackdrop = document.getElementById('tlModalBackdrop');
  const modalBox = document.getElementById('tlModal');
  const toastZone = document.getElementById('tlToastZone');

  if (!root) return;

  /* ==================== TIỆN ÍCH CHUNG ==================== */
  const asArray = (val) => (Array.isArray(val) ? val : []);
  const norm = (val) => String(val ?? '').trim().toLowerCase();

  function foldVi(str) {
    return norm(str)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd');
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function uid() {
    return 'd_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function todayISO() {
    const d = new Date();
    return (
      d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0')
    );
  }

  function isoAdd(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return (
      d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0')
    );
  }

  function dateParts(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
      return { day: '--', mon: '---', full: 'Chưa có ngày' };
    }
    const d = new Date(iso + 'T00:00:00');
    if (Number.isNaN(d.getTime())) {
      return { day: '--', mon: '---', full: iso };
    }
    return {
      day: String(d.getDate()).padStart(2, '0'),
      mon: 'Th' + (d.getMonth() + 1),
      full: new Intl.DateTimeFormat('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      }).format(d)
    };
  }

  function formatHMS(totalSeconds) {
    const sec = Math.max(0, Math.floor(Number(totalSeconds) || 0));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
  }

  function formatDistance(val) {
    const num = Number(val);
    if (!Number.isFinite(num) || num <= 0) return '';
    return (Math.round(num * 100) / 100).toString().replace('.', ',') + ' km';
  }

  function formatTimestamp(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return new Intl.DateTimeFormat('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(d);
  }

  function showToast(message, isError = false) {
    if (!toastZone) return;
    const node = el('div', 'tl-toast' + (isError ? ' tl-toast--err' : ''), message);
    toastZone.appendChild(node);
    window.setTimeout(() => node.remove(), isError ? 3600 : 2800);
  }

  function playBeep() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [880, 1046.5, 880];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const start = ctx.currentTime + i * 0.22;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.19);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.2);
      });
      window.setTimeout(() => {
        try { ctx.close(); } catch {}
      }, 900);
    } catch {}
  }

  function notifyCountdownDone() {
    if (!('Notification' in window)) return;
    if (Notification.permission === 'granted') {
      try {
        new Notification('SportCoach — Hết giờ luyện tập!', {
          body: 'Đồng hồ hẹn giờ trên trang Nhật ký luyện tập (S-03) đã kết thúc.'
        });
      } catch {}
    }
  }

  /* ==================== DATABASE & XÁC ĐỊNH HỌC SINH ==================== */
  function readDatabase() {
    try {
      const raw = window.localStorage.getItem(DB_KEY);
      if (!raw) return { ok: false, reason: 'missing', db: null };
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.v !== 1) return { ok: false, reason: 'invalid', db: null };
      return { ok: true, reason: '', db: parsed };
    } catch (err) {
      console.error('[S-03] Lỗi đọc localStorage sportcoach_db_v1:', err);
      return { ok: false, reason: 'error', db: null };
    }
  }

  function saveDatabase(db) {
    try {
      window.localStorage.setItem(DB_KEY, JSON.stringify(db));
      return { ok: true };
    } catch (err) {
      console.error('[S-03] Lỗi ghi localStorage sportcoach_db_v1:', err);
      return {
        ok: false,
        message: 'Không thể lưu dữ liệu vào trình duyệt (có thể bộ nhớ localStorage đã đầy hoặc bị khóa).'
      };
    }
  }

  /**
   * Xác định tài khoản học sinh đang đăng nhập dựa trên dữ liệu hiện có trong `sportcoach_db_v1`.
   * Ưu tiên `db.session.username` (khi role === 'student') để tránh lệch khi `login.html`
   * chỉ cập nhật `db.users.student.name` mà chưa ghi đè `db.users.student.username`.
   */
  function getCurrentStudent(db) {
    const profile = db && db.users && typeof db.users.student === 'object' ? db.users.student : null;
    const session = db && db.session && typeof db.session === 'object' ? db.session : null;

    if (!profile && !(session && session.role === 'student' && session.username)) {
      return null;
    }

    const sessionUsername = session && session.role === 'student' ? String(session.username || '').trim() : '';
    const profileUsername = profile ? String(profile.username || '').trim() : '';
    const profileGmail = profile ? String(profile.gmail || '').trim() : '';
    const name = profile && profile.name ? String(profile.name).trim() : (sessionUsername || 'Học sinh');
    const username = sessionUsername || profileUsername || profileGmail || name;

    const isDefaultStudent =
      norm(username) === norm(DEFAULT_STUDENT_USERNAME) ||
      (norm(name) === norm(DEFAULT_STUDENT_NAME) && (!sessionUsername || norm(sessionUsername) === norm(DEFAULT_STUDENT_USERNAME)));

    return {
      username,
      key: norm(username),
      name,
      className: profile && profile.className ? String(profile.className).trim() : '',
      school: profile && profile.school ? String(profile.school).trim() : '',
      title: profile && profile.title ? String(profile.title).trim() : 'Học sinh',
      roleNotice: session && session.role === 'teacher'
        ? 'Phiên hiện tại đang ở vai trò Giáo viên; các mục nhật ký bên dưới gắn với hồ sơ học sinh ' + name + '.'
        : '',
      isDefaultStudent
    };
  }

  function isEntryOwnedByStudent(entry, student) {
    if (!entry || !student) return false;
    const entryUser = norm(entry.studentUsername);
    if (entryUser) {
      return entryUser === student.key;
    }
    const entryName = norm(entry.studentName);
    if (entryName) {
      return entryName === norm(student.name);
    }
    // Dữ liệu mẫu cũ (d1..d8) chưa có studentUsername/studentName: chỉ hiển thị cho học sinh mặc định
    return student.isDefaultStudent;
  }

  function getStudentDiaryEntries(db, student) {
    return asArray(db && db.diary).filter((entry) => isEntryOwnedByStudent(entry, student));
  }

  /* ==================== TRẠNG THÁI ỨNG DỤNG & BỘ ĐẾM THỜI GIAN ==================== */
  const state = {
    db: null,
    student: null,
    editingId: null,
    activeTimerTab: 'stopwatch', // 'stopwatch' | 'countdown'
    banner: null, // { type: 'ok' | 'err' | 'warn', text: string }
    filters: {
      query: '',
      intensity: 'all',
      range: 'all',
      sort: 'newest'
    },
    form: {
      date: todayISO(),
      activity: '',
      videoId: '',
      minutes: '25',
      durationSeconds: null,
      distanceKm: '',
      laps: '',
      intensity: 3,
      feel: 'good',
      note: ''
    },
    sw: {
      running: false,
      startTimeMs: null,
      accumulatedMs: 0
    },
    cd: {
      running: false,
      endTimeMs: null,
      remainingMs: 300000, // mặc định 5 phút
      totalMs: 300000,
      finished: false,
      inputH: 0,
      inputM: 5,
      inputS: 0
    },
    tickTimerId: null,
    lastFocusEl: null,
    refs: {}
  };

  function timerStorageKey(student) {
    return TIMER_SESSION_PREFIX + (student ? student.key : 'default');
  }

  function saveTimerState() {
    if (!state.student) return;
    try {
      const payload = {
        activeTimerTab: state.activeTimerTab,
        sw: state.sw,
        cd: state.cd
      };
      window.sessionStorage.setItem(timerStorageKey(state.student), JSON.stringify(payload));
    } catch {}
  }

  function loadTimerState(student) {
    // Khởi tạo mặc định sạch cho từng tài khoản
    state.activeTimerTab = 'stopwatch';
    state.sw = { running: false, startTimeMs: null, accumulatedMs: 0 };
    state.cd = {
      running: false,
      endTimeMs: null,
      remainingMs: 300000,
      totalMs: 300000,
      finished: false,
      inputH: 0,
      inputM: 5,
      inputS: 0
    };

    if (!student) return;
    try {
      const raw = window.sessionStorage.getItem(timerStorageKey(student));
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object') return;

      if (saved.activeTimerTab === 'stopwatch' || saved.activeTimerTab === 'countdown') {
        state.activeTimerTab = saved.activeTimerTab;
      }
      if (saved.sw && typeof saved.sw === 'object') {
        state.sw = {
          running: Boolean(saved.sw.running && Number.isFinite(Number(saved.sw.startTimeMs))),
          startTimeMs: saved.sw.running ? Number(saved.sw.startTimeMs) : null,
          accumulatedMs: Math.max(0, Number(saved.sw.accumulatedMs) || 0)
        };
      }
      if (saved.cd && typeof saved.cd === 'object') {
        const totalMs = Math.max(0, Number(saved.cd.totalMs) || 0);
        state.cd = {
          running: Boolean(saved.cd.running && Number.isFinite(Number(saved.cd.endTimeMs))),
          endTimeMs: saved.cd.running ? Number(saved.cd.endTimeMs) : null,
          remainingMs: Math.max(0, Number(saved.cd.remainingMs) || 0),
          totalMs,
          finished: Boolean(saved.cd.finished),
          inputH: Math.max(0, Math.min(23, Math.floor(Number(saved.cd.inputH) || 0))),
          inputM: Math.max(0, Math.min(59, Math.floor(Number(saved.cd.inputM) || 0))),
          inputS: Math.max(0, Math.min(59, Math.floor(Number(saved.cd.inputS) || 0)))
        };
      }
    } catch {}
  }

  function getStopwatchElapsedMs() {
    if (state.sw.running && Number.isFinite(state.sw.startTimeMs)) {
      return state.sw.accumulatedMs + Math.max(0, Date.now() - state.sw.startTimeMs);
    }
    return state.sw.accumulatedMs;
  }

  function getCountdownRemainingMs() {
    if (state.cd.running && Number.isFinite(state.cd.endTimeMs)) {
      return Math.max(0, state.cd.endTimeMs - Date.now());
    }
    return Math.max(0, state.cd.remainingMs);
  }

  function handleCountdownFinish() {
    state.cd.running = false;
    state.cd.endTimeMs = null;
    state.cd.remainingMs = 0;
    state.cd.finished = true;
    saveTimerState();
    updateClockDisplays();
    playBeep();
    notifyCountdownDone();
    setBanner('warn', '⏰ Hết thời gian hẹn giờ luyện tập! Bạn có thể nghỉ ngơi hoặc ghi kết quả vào nhật ký.');
    showToast('⏰ Hết giờ luyện tập!');
  }

  function checkTimersTick() {
    if (state.cd.running && getCountdownRemainingMs() <= 0) {
      handleCountdownFinish();
      return;
    }
    updateClockDisplays();
  }

  function ensureTimerTicker() {
    if (state.tickTimerId !== null) return;
    if (!state.sw.running && !state.cd.running) return;
    state.tickTimerId = window.setInterval(checkTimersTick, 250);
  }

  function stopTimerTickerIfIdle() {
    if (!state.sw.running && !state.cd.running && state.tickTimerId !== null) {
      window.clearInterval(state.tickTimerId);
      state.tickTimerId = null;
    }
  }

  /* ==================== THỐNG KÊ ==================== */
  function computeStats(entries) {
    const today = todayISO();
    const sevenDaysAgo = isoAdd(-6);

    const sessions = entries.length;
    let minutes7 = 0;
    let totalMinutes = 0;
    let totalKm = 0;
    const dateSet = new Set();

    entries.forEach((entry) => {
      const m = Number(entry.minutes);
      const safeM = Number.isFinite(m) && m > 0 ? m : 0;
      totalMinutes += safeM;
      if (entry.date && entry.date >= sevenDaysAgo && entry.date <= today) {
        minutes7 += safeM;
      }
      const km = Number(entry.distanceKm);
      if (Number.isFinite(km) && km > 0) {
        totalKm += km;
      }
      if (entry.date) dateSet.add(entry.date);
    });

    let streak = 0;
    for (let i = 0; i < 120; i++) {
      const day = isoAdd(-i);
      if (dateSet.has(day)) streak += 1;
      else if (i > 0) break;
    }

    return {
      sessions,
      minutes7: Math.round(minutes7 * 10) / 10,
      totalMinutes: Math.round(totalMinutes * 10) / 10,
      totalKm: Math.round(totalKm * 100) / 100,
      streak
    };
  }

  function getFilteredEntries(entries, videoMap) {
    const q = foldVi(state.filters.query);
    const intensityFilter = state.filters.intensity;
    const range = state.filters.range;
    const today = todayISO();
    const startDate =
      range === 'today' ? today :
      range === '7d' ? isoAdd(-6) :
      range === '30d' ? isoAdd(-29) : '';

    const filtered = entries.filter((entry) => {
      if (intensityFilter !== 'all' && Number(entry.intensity) !== Number(intensityFilter)) {
        return false;
      }
      if (startDate && (!entry.date || entry.date < startDate || entry.date > today)) {
        return false;
      }
      if (q) {
        const videoTitle = entry.videoId && videoMap.get(entry.videoId)
          ? videoMap.get(entry.videoId).title
          : '';
        const haystack = foldVi([entry.activity, entry.note, videoTitle, entry.date].join(' '));
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      const da = String(a.date || '');
      const dbStr = String(b.date || '');
      if (da !== dbStr) {
        return state.filters.sort === 'oldest'
          ? da.localeCompare(dbStr)
          : dbStr.localeCompare(da);
      }
      const ta = String(a.createdAt || a.id || '');
      const tb = String(b.createdAt || b.id || '');
      return state.filters.sort === 'oldest'
        ? ta.localeCompare(tb)
        : tb.localeCompare(ta);
    });

    return filtered;
  }

  /* ==================== BANNER THÔNG BÁO ==================== */
  function setBanner(type, text) {
    state.banner = text ? { type, text } : null;
    updateBannerDOM();
  }

  function updateBannerDOM() {
    const banner = state.refs.banner;
    if (!banner) return;
    if (!state.banner) {
      banner.hidden = true;
      banner.replaceChildren();
      return;
    }
    banner.hidden = false;
    banner.className = 'tl-banner tl-banner--' + state.banner.type;
    const msg = el('span', '', state.banner.text);
    const closeBtn = el('button', 'tl-banner-close', '×');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Đóng thông báo');
    closeBtn.addEventListener('click', () => setBanner('', ''));
    banner.replaceChildren(msg, closeBtn);
  }

  /* ==================== MODAL (XEM CHI TIẾT & XÁC NHẬN XÓA) ==================== */
  function closeModal() {
    if (!modalBackdrop || !modalBox) return;
    modalBackdrop.hidden = true;
    modalBox.replaceChildren();
    document.body.style.overflow = '';
    if (state.lastFocusEl && typeof state.lastFocusEl.focus === 'function') {
      state.lastFocusEl.focus();
      state.lastFocusEl = null;
    }
  }

  function openModal(contentNode, triggerEl) {
    if (!modalBackdrop || !modalBox) return;
    state.lastFocusEl = triggerEl || document.activeElement;
    modalBox.replaceChildren(contentNode);
    modalBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    const focusTarget = modalBox.querySelector('button, [href], input, select, textarea');
    if (focusTarget) focusTarget.focus();
  }

  function openViewModal(entry, videoMap, triggerEl) {
    const frag = document.createDocumentFragment();
    const head = el('div', 'tl-modal-head');
    const title = el('h3', '', entry.activity || 'Chi tiết nhật ký luyện tập');
    title.id = 'tlModalTitle';
    const closeX = el('button', 'tl-modal-close', '×');
    closeX.type = 'button';
    closeX.setAttribute('aria-label', 'Đóng cửa sổ');
    closeX.addEventListener('click', closeModal);
    head.append(title, closeX);

    const body = el('div', 'tl-modal-body');
    const grid = el('div', 'tl-detail-grid');

    const addItem = (label, value) => {
      const box = el('div', 'tl-detail-item');
      box.append(el('small', '', label), el('strong', '', value));
      grid.appendChild(box);
    };

    const dp = dateParts(entry.date);
    const durText = Number(entry.durationSeconds) > 0
      ? `${entry.minutes} phút (${formatHMS(entry.durationSeconds)})`
      : `${entry.minutes || 0} phút`;
    const kmText = formatDistance(entry.distanceKm) || 'Chưa ghi';
    const lapsText = Number(entry.laps) > 0 ? `${entry.laps} vòng` : 'Chưa ghi';
    const intNum = Math.max(1, Math.min(5, Math.round(Number(entry.intensity) || 3)));
    const intText = `${intNum}/5 · ${INTENSITY_LABELS[intNum] || ''}`;
    const feelObj = FEELS[entry.feel] || FEELS.ok;
    const video = entry.videoId ? videoMap.get(entry.videoId) : null;

    addItem('Ngày tập', dp.full);
    addItem('Thời gian tập', durText);
    addItem('Quãng đường', kmText);
    addItem('Số vòng', lapsText);
    addItem('Cường độ', intText);
    addItem('Cảm nhận', `${feelObj.icon} ${feelObj.label}`);

    body.appendChild(grid);

    if (video) {
      const vBox = el('div', 'tl-detail-item');
      vBox.style.marginBottom = '14px';
      vBox.append(el('small', '', 'Động tác liên kết'), el('strong', '', video.title));
      body.appendChild(vBox);
    }

    const noteWrap = el('div');
    noteWrap.appendChild(el('div', 'eyebrow', 'Ghi chú buổi tập'));
    const noteEl = el('div', 'tl-detail-note', entry.note ? entry.note : 'Không có ghi chú cho buổi tập này.');
    noteEl.style.marginTop = '6px';
    noteWrap.appendChild(noteEl);
    body.appendChild(noteWrap);

    if (entry.updatedAt || entry.createdAt) {
      const meta = el(
        'p',
        'muted',
        entry.updatedAt
          ? 'Cập nhật gần nhất: ' + formatTimestamp(entry.updatedAt)
          : 'Đã ghi lúc: ' + formatTimestamp(entry.createdAt)
      );
      meta.style.marginTop = '12px';
      meta.style.marginBottom = '0';
      body.appendChild(meta);
    }

    const foot = el('div', 'tl-modal-foot');
    const editBtn = el('button', 'tl-btn tl-btn-soft', 'Chỉnh sửa');
    editBtn.type = 'button';
    editBtn.addEventListener('click', () => {
      closeModal();
      startEditEntry(entry);
    });
    const closeBtn = el('button', 'tl-btn tl-btn-g', 'Đóng');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', closeModal);
    foot.append(editBtn, closeBtn);

    frag.append(head, body, foot);
    openModal(frag, triggerEl);
  }

  function openDeleteConfirmModal(entry, triggerEl) {
    const frag = document.createDocumentFragment();
    const head = el('div', 'tl-modal-head');
    const title = el('h3', '', 'Xác nhận xóa nhật ký');
    title.id = 'tlModalTitle';
    const closeX = el('button', 'tl-modal-close', '×');
    closeX.type = 'button';
    closeX.setAttribute('aria-label', 'Đóng cửa sổ');
    closeX.addEventListener('click', closeModal);
    head.append(title, closeX);

    const body = el('div', 'tl-modal-body');
    const dp = dateParts(entry.date);
    const p = el('p', '');
    p.style.margin = '0 0 10px';
    p.textContent = 'Bạn có chắc chắn muốn xóa buổi tập này? Hành động này không thể hoàn tác.';
    const preview = el('div', 'tl-detail-note');
    preview.style.borderLeftColor = '#e11d48';
    preview.style.background = '#fff5f7';
    preview.append(
      el('strong', '', entry.activity || 'Buổi tập'),
      document.createElement('br'),
      el('span', 'muted', `Ngày ${dp.full} · ${entry.minutes || 0} phút`)
    );
    body.append(p, preview);

    const foot = el('div', 'tl-modal-foot');
    const cancelBtn = el('button', 'tl-btn tl-btn-g', 'Hủy');
    cancelBtn.type = 'button';
    cancelBtn.addEventListener('click', closeModal);

    const confirmBtn = el('button', 'tl-btn tl-btn-d', 'Xóa nhật ký');
    confirmBtn.type = 'button';
    confirmBtn.addEventListener('click', () => {
      closeModal();
      deleteEntry(entry.id);
    });
    foot.append(cancelBtn, confirmBtn);

    frag.append(head, body, foot);
    openModal(frag, triggerEl);
  }

  /* ==================== CẬP NHẬT ĐỒNG HỒ TRÊN DOM ==================== */
  function updateClockDisplays() {
    const refs = state.refs;
    if (!refs.swDisplay || !refs.cdDisplay) return;

    // Stopwatch
    const swMs = getStopwatchElapsedMs();
    const swSec = Math.floor(swMs / 1000);
    refs.swDisplay.textContent = formatHMS(swSec);
    refs.swBox.classList.toggle('is-running', state.sw.running);
    refs.swStatusText.textContent = state.sw.running
      ? 'Đang bấm giờ'
      : (swMs > 0 ? 'Đang tạm dừng' : 'Sẵn sàng');
    refs.swStartBtn.textContent = state.sw.running
      ? 'Tạm dừng'
      : (swMs > 0 ? 'Tiếp tục' : 'Bắt đầu');
    refs.swResetBtn.disabled = !state.sw.running && swMs === 0;
    refs.swApplyBtn.disabled = swMs < 1000;
    refs.swSub.textContent = swSec > 0
      ? `Đã đo được ${Math.max(1, Math.round(swSec / 60))} phút (tối thiểu 1 phút khi điền vào nhật ký).`
      : 'Bấm Bắt đầu để đo thời gian buổi tập.';

    // Countdown
    const cdMs = getCountdownRemainingMs();
    const cdSec = Math.ceil(cdMs / 1000);
    refs.cdDisplay.textContent = formatHMS(cdSec);
    refs.cdBox.classList.toggle('is-running', state.cd.running);
    refs.cdBox.classList.toggle('is-done', state.cd.finished);
    refs.cdStatusText.textContent = state.cd.finished
      ? 'Đã hết giờ!'
      : (state.cd.running
        ? 'Đang đếm ngược'
        : (cdMs > 0 && cdMs < state.cd.totalMs ? 'Đang tạm dừng' : 'Sẵn sàng'));

    const progressPct = state.cd.totalMs > 0
      ? Math.max(0, Math.min(100, Math.round(((state.cd.totalMs - cdMs) / state.cd.totalMs) * 100)))
      : 0;
    refs.cdProgressFill.style.width = (state.cd.finished ? 100 : progressPct) + '%';

    const cdHasPaused = !state.cd.running && !state.cd.finished && cdMs > 0 && cdMs < state.cd.totalMs;
    refs.cdStartBtn.textContent = state.cd.running
      ? 'Tạm dừng'
      : (cdHasPaused ? 'Tiếp tục' : 'Bắt đầu');
    refs.cdResetBtn.disabled = !state.cd.running && !state.cd.finished && cdMs === state.cd.totalMs;

    const disableInputs = state.cd.running || cdHasPaused;
    refs.cdH.disabled = disableInputs;
    refs.cdM.disabled = disableInputs;
    refs.cdS.disabled = disableInputs;
    refs.cdPresetBtns.forEach((b) => { b.disabled = disableInputs; });

    refs.cdApplyBtn.disabled = state.cd.totalMs < 1000;
    const elapsedCdSec = Math.max(0, Math.round((state.cd.totalMs - cdMs) / 1000));
    refs.cdSub.textContent = state.cd.finished
      ? 'Buổi tập hẹn giờ đã hoàn thành.'
      : (elapsedCdSec > 0
        ? `Đã tập ${formatHMS(elapsedCdSec)} / ${formatHMS(Math.round(state.cd.totalMs / 1000))}.`
        : 'Nhập thời gian cần hẹn rồi bấm Bắt đầu.');
  }

  function syncCountdownInputsFromState() {
    if (!state.refs.cdH) return;
    state.refs.cdH.value = String(state.cd.inputH);
    state.refs.cdM.value = String(state.cd.inputM);
    state.refs.cdS.value = String(state.cd.inputS);
  }

  function readCountdownInputTotalMs() {
    const h = Math.max(0, Math.min(23, Math.floor(Number(state.refs.cdH.value) || 0)));
    const m = Math.max(0, Math.min(59, Math.floor(Number(state.refs.cdM.value) || 0)));
    const s = Math.max(0, Math.min(59, Math.floor(Number(state.refs.cdS.value) || 0)));
    state.cd.inputH = h;
    state.cd.inputM = m;
    state.cd.inputS = s;
    state.refs.cdH.value = String(h);
    state.refs.cdM.value = String(m);
    state.refs.cdS.value = String(s);
    return (h * 3600 + m * 60 + s) * 1000;
  }

  function switchTimerTab(tab) {
    state.activeTimerTab = tab === 'countdown' ? 'countdown' : 'stopwatch';
    saveTimerState();
    const isSw = state.activeTimerTab === 'stopwatch';
    state.refs.tabSw.setAttribute('aria-selected', String(isSw));
    state.refs.tabCd.setAttribute('aria-selected', String(!isSw));
    state.refs.panelSw.hidden = !isSw;
    state.refs.panelCd.hidden = isSw;
    updateClockDisplays();
  }

  function applyMeasuredSecondsToForm(seconds, sourceLabel) {
    const safeSec = Math.max(1, Math.floor(Number(seconds) || 0));
    const mins = Math.max(1, Math.min(600, Math.round(safeSec / 60)));
    state.form.minutes = String(mins);
    state.form.durationSeconds = safeSec;
    if (state.refs.fMinutes) {
      state.refs.fMinutes.value = String(mins);
      clearFieldError('minutes');
    }
    updateDurationChipDOM();
    if (state.refs.fActivity) {
      state.refs.formCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      state.refs.fActivity.focus();
    }
    showToast(`Đã điền ${mins} phút (${formatHMS(safeSec)}) từ ${sourceLabel}.`);
  }

  /* ==================== BIỂU MẪU CRUD ==================== */
  function resetFormToCreate() {
    state.editingId = null;
    state.form = {
      date: todayISO(),
      activity: '',
      videoId: '',
      minutes: '25',
      durationSeconds: null,
      distanceKm: '',
      laps: '',
      intensity: 3,
      feel: 'good',
      note: ''
    };
    syncFormDOM();
  }

  function startEditEntry(entry) {
    if (!isEntryOwnedByStudent(entry, state.student)) {
      setBanner('err', 'Bạn không có quyền chỉnh sửa nhật ký của học sinh khác.');
      return;
    }
    state.editingId = entry.id;
    state.form = {
      date: entry.date || todayISO(),
      activity: entry.activity || '',
      videoId: entry.videoId || '',
      minutes: String(entry.minutes || 25),
      durationSeconds: Number(entry.durationSeconds) > 0 ? Math.floor(Number(entry.durationSeconds)) : null,
      distanceKm: entry.distanceKm !== null && entry.distanceKm !== undefined && entry.distanceKm !== ''
        ? String(entry.distanceKm)
        : '',
      laps: entry.laps !== null && entry.laps !== undefined && entry.laps !== ''
        ? String(entry.laps)
        : '',
      intensity: Math.max(1, Math.min(5, Math.round(Number(entry.intensity) || 3))),
      feel: FEELS[entry.feel] ? entry.feel : 'ok',
      note: entry.note || ''
    };
    syncFormDOM();
    renderListOnly();
    if (state.refs.formCard) {
      state.refs.formCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (state.refs.fActivity) {
      state.refs.fActivity.focus();
    }
  }

  function clearFieldError(name) {
    const wrap = state.refs.fieldWraps && state.refs.fieldWraps[name];
    if (!wrap) return;
    wrap.classList.remove('is-invalid');
  }

  function setFieldError(name, msg) {
    const wrap = state.refs.fieldWraps && state.refs.fieldWraps[name];
    if (!wrap) return;
    wrap.classList.add('is-invalid');
    const errEl = wrap.querySelector('.tl-err');
    if (errEl && msg) errEl.textContent = msg;
  }

  function updateDurationChipDOM() {
    const chip = state.refs.durationChip;
    if (!chip) return;
    if (Number(state.form.durationSeconds) > 0) {
      chip.hidden = false;
      state.refs.durationChipText.textContent = `Thời gian đo chính xác: ${formatHMS(state.form.durationSeconds)}`;
    } else {
      chip.hidden = true;
    }
  }

  function syncFormDOM() {
    const refs = state.refs;
    if (!refs.form) return;
    const isEdit = Boolean(state.editingId);
    refs.formTitle.textContent = isEdit ? 'Chỉnh sửa nhật ký' : 'Thêm nhật ký mới';
    refs.formModeBadge.textContent = isEdit ? 'Đang sửa' : 'Tạo mới';
    refs.formModeBadge.classList.toggle('is-edit', isEdit);
    refs.fSubmit.textContent = isEdit ? 'Lưu thay đổi' : 'Lưu vào nhật ký';
    refs.fCancelEdit.hidden = !isEdit;

    refs.fDate.value = state.form.date;
    refs.fDate.max = todayISO();
    refs.fActivity.value = state.form.activity;
    refs.fVideo.value = state.form.videoId;
    refs.fMinutes.value = state.form.minutes;
    refs.fDistance.value = state.form.distanceKm;
    refs.fLaps.value = state.form.laps;
    refs.fNote.value = state.form.note;

    refs.intBtns.forEach((btn) => {
      const active = Number(btn.dataset.val) === Number(state.form.intensity);
      btn.classList.toggle('is-on', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    refs.feelBtns.forEach((btn) => {
      const active = btn.dataset.val === state.form.feel;
      btn.classList.toggle('is-on', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    Object.keys(refs.fieldWraps).forEach(clearFieldError);
    updateDurationChipDOM();
  }

  function handleFormSubmit(evt) {
    evt.preventDefault();
    const refs = state.refs;
    Object.keys(refs.fieldWraps).forEach(clearFieldError);

    const dateVal = refs.fDate.value.trim();
    const activityVal = refs.fActivity.value.trim();
    const videoIdVal = refs.fVideo.value;
    const minutesRaw = refs.fMinutes.value.trim();
    const distanceRaw = refs.fDistance.value.trim();
    const lapsRaw = refs.fLaps.value.trim();
    const noteVal = refs.fNote.value.trim();

    let valid = true;
    const today = todayISO();

    if (!dateVal || !/^\d{4}-\d{2}-\d{2}$/.test(dateVal)) {
      setFieldError('date', 'Vui lòng chọn ngày tập hợp lệ.');
      valid = false;
    } else if (dateVal > today) {
      setFieldError('date', 'Ngày tập không được lớn hơn hôm nay.');
      valid = false;
    }

    if (activityVal.length < 3) {
      setFieldError('activity', 'Vui lòng nhập môn thể thao hoặc nội dung tập (tối thiểu 3 ký tự).');
      valid = false;
    }

    const minutesNum = Number(minutesRaw);
    if (!minutesRaw || !Number.isFinite(minutesNum) || minutesNum < 1 || minutesNum > 600) {
      setFieldError('minutes', 'Thời gian tập phải từ 1 đến 600 phút.');
      valid = false;
    }

    let distanceNum = null;
    if (distanceRaw !== '') {
      const parsed = Number(distanceRaw);
      if (!Number.isFinite(parsed) || parsed < 0 || parsed > 500) {
        setFieldError('distanceKm', 'Quãng đường phải từ 0 đến 500 km.');
        valid = false;
      } else {
        distanceNum = Math.round(parsed * 100) / 100;
      }
    }

    let lapsNum = null;
    if (lapsRaw !== '') {
      const parsed = Number(lapsRaw);
      if (!Number.isFinite(parsed) || !Number.isInteger(parsed) || parsed < 0 || parsed > 10000) {
        setFieldError('laps', 'Số vòng phải là số nguyên từ 0 đến 10.000.');
        valid = false;
      } else {
        lapsNum = parsed;
      }
    }

    if (!valid) {
      setBanner('err', 'Vui lòng kiểm tra lại các trường thông tin được đánh dấu đỏ.');
      return;
    }

    // Luôn đọc bản mới nhất trước khi ghi để không ghi đè thay đổi từ tab khác / S-01 / S-02
    const loaded = readDatabase();
    if (!loaded.ok || !loaded.db) {
      setBanner('err', 'Không đọc được cơ sở dữ liệu sportcoach_db_v1. Vui lòng mở ứng dụng chính để khởi tạo dữ liệu.');
      return;
    }
    const freshDb = loaded.db;
    const freshStudent = getCurrentStudent(freshDb);
    if (!freshStudent) {
      setBanner('err', 'Không xác định được tài khoản học sinh đang đăng nhập.');
      return;
    }
    if (!Array.isArray(freshDb.diary)) {
      freshDb.diary = [];
    }

    const nowIso = new Date().toISOString();
    const roundedMinutes = Math.round(minutesNum * 10) / 10;

    if (state.editingId) {
      const idx = freshDb.diary.findIndex((e) => e && e.id === state.editingId);
      if (idx < 0) {
        setBanner('err', 'Nhật ký cần sửa không còn tồn tại trong hệ thống.');
        resetFormToCreate();
        state.db = freshDb;
        state.student = freshStudent;
        refreshStatsAndList();
        return;
      }
      const existing = freshDb.diary[idx];
      if (!isEntryOwnedByStudent(existing, freshStudent)) {
        setBanner('err', 'Bạn không có quyền chỉnh sửa nhật ký của tài khoản khác.');
        return;
      }

      const updated = Object.assign({}, existing, {
        date: dateVal,
        activity: activityVal,
        videoId: videoIdVal,
        minutes: roundedMinutes,
        durationSeconds: Number(state.form.durationSeconds) > 0 ? Math.floor(Number(state.form.durationSeconds)) : null,
        distanceKm: distanceNum,
        laps: lapsNum,
        intensity: Number(state.form.intensity),
        feel: FEELS[state.form.feel] ? state.form.feel : 'ok',
        note: noteVal,
        studentUsername: existing.studentUsername || freshStudent.username,
        studentName: existing.studentName || freshStudent.name,
        updatedAt: nowIso
      });
      freshDb.diary[idx] = updated;

      const saved = saveDatabase(freshDb);
      if (!saved.ok) {
        setBanner('err', saved.message);
        return;
      }
      state.db = freshDb;
      state.student = freshStudent;
      resetFormToCreate();
      refreshStatsAndList();
      setBanner('ok', 'Đã cập nhật nhật ký luyện tập thành công.');
      showToast('Đã lưu thay đổi nhật ký.');
    } else {
      const newEntry = {
        id: uid(),
        date: dateVal,
        activity: activityVal,
        videoId: videoIdVal,
        minutes: roundedMinutes,
        durationSeconds: Number(state.form.durationSeconds) > 0 ? Math.floor(Number(state.form.durationSeconds)) : null,
        distanceKm: distanceNum,
        laps: lapsNum,
        intensity: Number(state.form.intensity),
        feel: FEELS[state.form.feel] ? state.form.feel : 'ok',
        note: noteVal,
        studentUsername: freshStudent.username,
        studentName: freshStudent.name,
        createdAt: nowIso,
        updatedAt: nowIso
      };
      freshDb.diary.unshift(newEntry);

      const saved = saveDatabase(freshDb);
      if (!saved.ok) {
        setBanner('err', saved.message);
        return;
      }
      state.db = freshDb;
      state.student = freshStudent;
      resetFormToCreate();
      refreshStatsAndList();
      setBanner('ok', 'Đã thêm buổi tập mới vào nhật ký luyện tập.');
      showToast('Đã thêm nhật ký mới.');
    }
  }

  function deleteEntry(entryId) {
    const loaded = readDatabase();
    if (!loaded.ok || !loaded.db) {
      setBanner('err', 'Không đọc được cơ sở dữ liệu sportcoach_db_v1 để xóa nhật ký.');
      return;
    }
    const freshDb = loaded.db;
    const freshStudent = getCurrentStudent(freshDb);
    if (!freshStudent || !Array.isArray(freshDb.diary)) {
      setBanner('err', 'Không thể xác thực tài khoản học sinh để xóa nhật ký.');
      return;
    }
    const idx = freshDb.diary.findIndex((e) => e && e.id === entryId);
    if (idx < 0) {
      setBanner('err', 'Không tìm thấy nhật ký cần xóa.');
      return;
    }
    if (!isEntryOwnedByStudent(freshDb.diary[idx], freshStudent)) {
      setBanner('err', 'Bạn không có quyền xóa nhật ký của học sinh khác.');
      return;
    }
    const removedTitle = freshDb.diary[idx].activity || 'buổi tập';
    freshDb.diary.splice(idx, 1);

    const saved = saveDatabase(freshDb);
    if (!saved.ok) {
      setBanner('err', saved.message);
      return;
    }
    state.db = freshDb;
    state.student = freshStudent;
    if (state.editingId === entryId) {
      resetFormToCreate();
    }
    refreshStatsAndList();
    setBanner('ok', `Đã xóa nhật ký "${removedTitle}".`);
    showToast('Đã xóa nhật ký luyện tập.');
  }

  /* ==================== RENDER THỐNG KÊ & DANH SÁCH ==================== */
  function refreshStatsAndList() {
    if (!state.db || !state.student) return;
    const entries = getStudentDiaryEntries(state.db, state.student);
    const stats = computeStats(entries);

    if (state.refs.statSessions) {
      state.refs.statSessions.textContent = String(stats.sessions);
      state.refs.statMinutes7.textContent = String(stats.minutes7);
      state.refs.statTotalKm.textContent = String(stats.totalKm).replace('.', ',');
      state.refs.statStreak.textContent = String(stats.streak);
    }

    renderListOnly();
  }

  function renderListOnly() {
    const listWrap = state.refs.listWrap;
    const listMeta = state.refs.listMeta;
    if (!listWrap || !state.db || !state.student) return;

    const videoMap = new Map(asArray(state.db.videos).map((v) => [String(v.id), v]));
    const ownEntries = getStudentDiaryEntries(state.db, state.student);
    const filtered = getFilteredEntries(ownEntries, videoMap);

    const hasActiveFilter =
      Boolean(state.filters.query.trim()) ||
      state.filters.intensity !== 'all' ||
      state.filters.range !== 'all';

    listMeta.replaceChildren();
    listMeta.appendChild(
      el(
        'span',
        '',
        hasActiveFilter
          ? `Hiển thị ${filtered.length} / ${ownEntries.length} nhật ký`
          : `Tổng cộng ${ownEntries.length} nhật ký`
      )
    );
    if (hasActiveFilter) {
      const clearBtn = el('button', 'tl-btn tl-btn-g tl-btn-sm', 'Xóa bộ lọc');
      clearBtn.type = 'button';
      clearBtn.addEventListener('click', () => {
        state.filters.query = '';
        state.filters.intensity = 'all';
        state.filters.range = 'all';
        state.refs.fSearch.value = '';
        state.refs.fIntensityFilter.value = 'all';
        state.refs.fRangeFilter.value = 'all';
        renderListOnly();
      });
      listMeta.appendChild(clearBtn);
    }

    listWrap.replaceChildren();

    if (!ownEntries.length) {
      const empty = el('div', 'tl-state');
      empty.append(
        el('h2', '', 'Chưa có nhật ký luyện tập nào'),
        el(
          'p',
          '',
          `Tài khoản ${state.student.name} chưa ghi buổi tập nào. Hãy sử dụng biểu mẫu bên cạnh hoặc đồng hồ bấm giờ để tạo nhật ký đầu tiên.`
        )
      );
      listWrap.appendChild(empty);
      return;
    }

    if (!filtered.length) {
      const empty = el('div', 'tl-state');
      empty.append(
        el('h2', '', 'Không tìm thấy nhật ký phù hợp'),
        el('p', '', 'Không có buổi tập nào khớp với từ khóa hoặc bộ lọc hiện tại.')
      );
      listWrap.appendChild(empty);
      return;
    }

    const listEl = el('div', 'tl-list');
    filtered.forEach((entry) => {
      const card = el('article', 'tl-entry' + (state.editingId === entry.id ? ' is-editing' : ''));
      const dp = dateParts(entry.date);

      const dateBox = el('div', 'tl-date-box');
      dateBox.append(el('strong', '', dp.day), el('span', '', dp.mon));

      const body = el('div', 'tl-entry-body');
      body.appendChild(el('h3', 'tl-entry-title', entry.activity || 'Buổi tập'));
      if (entry.note) {
        body.appendChild(el('p', 'tl-entry-note', entry.note));
      }

      const chips = el('div', 'tl-chips');
      const timeLabel = Number(entry.durationSeconds) > 0
        ? `${entry.minutes || 0} phút (${formatHMS(entry.durationSeconds)})`
        : `${entry.minutes || 0} phút`;
      chips.appendChild(el('span', 'tl-chip tl-chip--green', timeLabel));

      const kmLabel = formatDistance(entry.distanceKm);
      if (kmLabel) {
        chips.appendChild(el('span', 'tl-chip tl-chip--blue', kmLabel));
      }

      if (Number(entry.laps) > 0) {
        chips.appendChild(el('span', 'tl-chip tl-chip--cyan', `${entry.laps} vòng`));
      }

      const intNum = Math.max(1, Math.min(5, Math.round(Number(entry.intensity) || 3)));
      const intClass = intNum >= 4 ? 'tl-chip--orange' : (intNum === 3 ? 'tl-chip--warn' : 'tl-chip--cyan');
      chips.appendChild(el('span', 'tl-chip ' + intClass, `Cường độ ${intNum}/5`));

      const feelObj = FEELS[entry.feel];
      if (feelObj) {
        chips.appendChild(el('span', 'tl-chip', `${feelObj.icon} ${feelObj.label}`));
      }

      const video = entry.videoId ? videoMap.get(entry.videoId) : null;
      if (video) {
        chips.appendChild(el('span', 'tl-chip tl-chip--blue', video.title));
      }

      body.appendChild(chips);

      const actions = el('div', 'tl-entry-actions');
      const viewBtn = el('button', 'tl-btn tl-btn-g tl-btn-sm', 'Xem');
      viewBtn.type = 'button';
      viewBtn.addEventListener('click', (e) => openViewModal(entry, videoMap, e.currentTarget));

      const editBtn = el('button', 'tl-btn tl-btn-soft tl-btn-sm', 'Sửa');
      editBtn.type = 'button';
      editBtn.addEventListener('click', () => startEditEntry(entry));

      const delBtn = el('button', 'tl-btn tl-btn-d tl-btn-sm', 'Xóa');
      delBtn.type = 'button';
      delBtn.addEventListener('click', (e) => openDeleteConfirmModal(entry, e.currentTarget));

      actions.append(viewBtn, editBtn, delBtn);
      card.append(dateBox, body, actions);
      listEl.appendChild(card);
    });

    listWrap.appendChild(listEl);
  }

  /* ==================== RENDER TRẠNG THÁI LỖI / KHÔNG CÓ DB ==================== */
  function renderMissingState(title, desc) {
    root.replaceChildren();
    const box = el('section', 'tl-state tl-state--warn');
    box.setAttribute('role', 'alert');
    box.append(el('h2', '', title), el('p', '', desc));

    const actions = el('div', 'tl-state-actions');
    const loginLink = el('a', 'tl-btn tl-btn-p', 'Mở trang đăng nhập');
    loginLink.href = '../demon/login.html';
    const appLink = el('a', 'tl-btn tl-btn-g', 'Mở ứng dụng SportCoach');
    appLink.href = '../demon/sportcoach.html';
    const dashLink = el('a', 'tl-btn tl-btn-g', 'Về Dashboard (S-01)');
    dashLink.href = 'student-dashboard.html';
    const retryBtn = el('button', 'tl-btn tl-btn-soft', 'Tải lại');
    retryBtn.type = 'button';
    retryBtn.addEventListener('click', init);
    actions.append(loginLink, appLink, dashLink, retryBtn);

    box.appendChild(actions);
    root.appendChild(box);
  }

  /* ==================== DỰNG GIAO DIỆN CHÍNH ==================== */
  function buildAppShell() {
    const { db, student } = state;
    const refs = {};
    root.replaceChildren();

    // Header
    const heading = el('section', 'heading');
    const hLeft = el('div');
    hLeft.append(
      el('span', 'eyebrow', 'KHU VỰC HỌC SINH · S-03'),
      el('h1', '', 'Nhật ký luyện tập'),
      el('p', '', 'Ghi lại buổi tập, đo thời gian bằng đồng hồ bấm giờ / hẹn giờ và theo dõi lịch sử của riêng bạn.')
    );
    const chipLabel = [student.name, student.className].filter(Boolean).join(' · ');
    const profileChip = el('div', 'profile-chip', chipLabel || 'Học sinh');
    profileChip.title = `Tài khoản: ${student.username}`;
    heading.append(hLeft, profileChip);
    root.appendChild(heading);

    // Role notice banner if currently signed in as teacher
    const banner = el('div', 'tl-banner');
    banner.hidden = true;
    banner.setAttribute('role', 'status');
    refs.banner = banner;
    root.appendChild(banner);

    // Stats strip
    const statsGrid = el('section', 'tl-stats');
    statsGrid.setAttribute('aria-label', 'Thống kê luyện tập');
    const makeStat = (label) => {
      const card = el('div', 'tl-stat');
      const strong = el('strong', '', '0');
      card.append(strong, el('span', '', label));
      statsGrid.appendChild(card);
      return strong;
    };
    refs.statSessions = makeStat('Buổi tập đã ghi');
    refs.statMinutes7 = makeStat('Phút trong 7 ngày');
    refs.statTotalKm = makeStat('Tổng quãng đường (km)');
    refs.statStreak = makeStat('Chuỗi ngày liên tiếp');
    root.appendChild(statsGrid);

    // Main 2-column layout
    const layout = el('div', 'tl-layout');
    const leftCol = el('div', 'tl-col');
    const rightCol = el('div', 'tl-col');

    /* --- CỘT TRÁI 1: ĐỒNG HỒ BẤM GIỜ & HẸN GIỜ --- */
    const timerCard = el('section', 'card');
    timerCard.setAttribute('aria-labelledby', 'tlTimerHeading');
    const timerHeading = el('h2', '', 'Đồng hồ luyện tập');
    timerHeading.id = 'tlTimerHeading';
    timerCard.appendChild(timerHeading);

    const tabs = el('div', 'tl-tabs');
    tabs.setAttribute('role', 'tablist');
    const tabSw = el('button', 'tl-tab', 'Bấm giờ');
    tabSw.type = 'button';
    tabSw.id = 'tlTabSw';
    tabSw.setAttribute('role', 'tab');
    tabSw.setAttribute('aria-controls', 'tlPanelSw');
    const tabCd = el('button', 'tl-tab', 'Hẹn giờ');
    tabCd.type = 'button';
    tabCd.id = 'tlTabCd';
    tabCd.setAttribute('role', 'tab');
    tabCd.setAttribute('aria-controls', 'tlPanelCd');
    tabs.append(tabSw, tabCd);
    timerCard.appendChild(tabs);

    // Panel Stopwatch
    const panelSw = el('div', 'tl-clock-panel');
    panelSw.id = 'tlPanelSw';
    panelSw.setAttribute('role', 'tabpanel');
    panelSw.setAttribute('aria-labelledby', 'tlTabSw');

    const swBox = el('div', 'tl-clock-box');
    const swStatus = el('div', 'tl-clock-status');
    const swDot = el('span', 'tl-status-dot');
    const swStatusText = el('span', '', 'Sẵn sàng');
    swStatus.append(swDot, swStatusText);
    const swDisplay = el('p', 'tl-clock-display', '00:00:00');
    const swSub = el('div', 'tl-clock-sub', 'Bấm Bắt đầu để đo thời gian buổi tập.');
    swBox.append(swStatus, swDisplay, swSub);

    const swActions = el('div', 'tl-clock-actions');
    const swStartBtn = el('button', 'tl-btn tl-btn-p', 'Bắt đầu');
    swStartBtn.type = 'button';
    const swResetBtn = el('button', 'tl-btn tl-btn-g tl-btn-reset', 'Đặt lại');
    swResetBtn.type = 'button';
    const swApplyBtn = el('button', 'tl-btn tl-btn-soft', 'Điền vào form');
    swApplyBtn.type = 'button';
    swActions.style.gridTemplateColumns = '1fr 1fr';
    swActions.append(swStartBtn, swResetBtn);

    swApplyBtn.classList.add('tl-btn-full');
    panelSw.append(swBox, swActions, swApplyBtn);
    timerCard.appendChild(panelSw);

    // Panel Countdown
    const panelCd = el('div', 'tl-clock-panel');
    panelCd.id = 'tlPanelCd';
    panelCd.setAttribute('role', 'tabpanel');
    panelCd.setAttribute('aria-labelledby', 'tlTabCd');

    const cdBox = el('div', 'tl-clock-box');
    const cdStatus = el('div', 'tl-clock-status');
    const cdDot = el('span', 'tl-status-dot');
    const cdStatusText = el('span', '', 'Sẵn sàng');
    cdStatus.append(cdDot, cdStatusText);
    const cdDisplay = el('p', 'tl-clock-display', '00:05:00');
    const cdSub = el('div', 'tl-clock-sub', 'Nhập thời gian cần hẹn rồi bấm Bắt đầu.');
    const cdProgress = el('div', 'tl-clock-progress');
    const cdProgressFill = el('i');
    cdProgress.appendChild(cdProgressFill);
    cdBox.append(cdStatus, cdDisplay, cdSub, cdProgress);

    const cdInputs = el('div', 'tl-cd-inputs');
    const makeNumInput = (id, label, min, max) => {
      const wrap = el('div', 'tl-cd-field');
      const lab = el('label', '', label);
      lab.htmlFor = id;
      const inp = el('input');
      inp.id = id;
      inp.type = 'number';
      inp.min = String(min);
      inp.max = String(max);
      inp.step = '1';
      wrap.append(lab, inp);
      cdInputs.appendChild(wrap);
      return inp;
    };
    const cdH = makeNumInput('tlCdH', 'Giờ', 0, 23);
    const cdM = makeNumInput('tlCdM', 'Phút', 0, 59);
    const cdS = makeNumInput('tlCdS', 'Giây', 0, 59);

    const presets = el('div', 'tl-presets');
    const cdPresetBtns = [];
    [1, 3, 5, 10, 15].forEach((min) => {
      const btn = el('button', 'tl-preset', `${min} phút`);
      btn.type = 'button';
      btn.addEventListener('click', () => {
        if (state.cd.running) return;
        state.cd.inputH = 0;
        state.cd.inputM = min;
        state.cd.inputS = 0;
        state.cd.totalMs = min * 60000;
        state.cd.remainingMs = state.cd.totalMs;
        state.cd.finished = false;
        syncCountdownInputsFromState();
        saveTimerState();
        updateClockDisplays();
      });
      presets.appendChild(btn);
      cdPresetBtns.push(btn);
    });

    const cdActions = el('div', 'tl-clock-actions');
    cdActions.style.gridTemplateColumns = '1fr 1fr';
    const cdStartBtn = el('button', 'tl-btn tl-btn-p', 'Bắt đầu');
    cdStartBtn.type = 'button';
    const cdResetBtn = el('button', 'tl-btn tl-btn-g', 'Đặt lại');
    cdResetBtn.type = 'button';
    cdActions.append(cdStartBtn, cdResetBtn);

    const cdApplyBtn = el('button', 'tl-btn tl-btn-soft tl-btn-full', 'Điền thời gian đã hẹn vào form');
    cdApplyBtn.type = 'button';

    panelCd.append(cdBox, cdInputs, presets, cdActions, cdApplyBtn);
    timerCard.appendChild(panelCd);
    leftCol.appendChild(timerCard);

    /* --- CỘT TRÁI 2: BIỂU MẪU NHẬT KÝ --- */
    const formCard = el('section', 'card');
    formCard.setAttribute('aria-labelledby', 'tlFormTitle');
    const formHead = el('div', 'tl-form-head');
    const formTitle = el('h2', '', 'Thêm nhật ký mới');
    formTitle.id = 'tlFormTitle';
    const formModeBadge = el('span', 'tl-mode-badge', 'Tạo mới');
    formHead.append(formTitle, formModeBadge);
    formCard.appendChild(formHead);

    const form = el('form');
    form.noValidate = true;

    const fieldWraps = {};
    const makeField = (name, labelText, inputNode, errDefault) => {
      const wrap = el('div', 'tl-field');
      const lab = el('label', '', labelText);
      lab.htmlFor = inputNode.id;
      wrap.append(lab, inputNode);
      if (errDefault) {
        wrap.appendChild(el('div', 'tl-err', errDefault));
      }
      fieldWraps[name] = wrap;
      return wrap;
    };

    const rowDateMin = el('div', 'tl-row-2');
    const fDate = el('input');
    fDate.id = 'tlDate';
    fDate.type = 'date';
    fDate.max = todayISO();
    fDate.required = true;

    const fMinutes = el('input');
    fMinutes.id = 'tlMinutes';
    fMinutes.type = 'number';
    fMinutes.min = '1';
    fMinutes.max = '600';
    fMinutes.step = '1';
    fMinutes.placeholder = 'VD: 25';
    fMinutes.required = true;

    rowDateMin.append(
      makeField('date', 'Ngày tập *', fDate, 'Vui lòng chọn ngày tập hợp lệ.'),
      makeField('minutes', 'Thời gian (phút) *', fMinutes, 'Nhập từ 1 đến 600 phút.')
    );
    form.appendChild(rowDateMin);

    const durationChip = el('div', 'tl-duration-tag');
    durationChip.hidden = true;
    const durationChipText = el('span', '', '');
    const durationClearBtn = el('button', 'tl-duration-clear', 'Bỏ giây lẻ');
    durationClearBtn.type = 'button';
    durationClearBtn.addEventListener('click', () => {
      state.form.durationSeconds = null;
      updateDurationChipDOM();
    });
    durationChip.append(durationChipText, durationClearBtn);
    durationChip.style.marginBottom = '12px';
    durationChip.style.marginTop = '-4px';
    form.appendChild(durationChip);

    const fActivity = el('input');
    fActivity.id = 'tlActivity';
    fActivity.type = 'text';
    fActivity.placeholder = 'VD: Chạy bộ, Squat + lunge, Cầu lông…';
    fActivity.setAttribute('list', 'tlSportSuggestions');
    fActivity.required = true;

    const datalist = el('datalist');
    datalist.id = 'tlSportSuggestions';
    SPORT_SUGGESTIONS.forEach((item) => {
      const opt = el('option');
      opt.value = item;
      datalist.appendChild(opt);
    });
    form.appendChild(makeField('activity', 'Môn thể thao / nội dung tập *', fActivity, 'Nhập tối thiểu 3 ký tự.'));
    form.appendChild(datalist);

    const fVideo = el('select');
    fVideo.id = 'tlVideo';
    const emptyOpt = el('option', '', '— Không gắn động tác —');
    emptyOpt.value = '';
    fVideo.appendChild(emptyOpt);
    asArray(db.videos).forEach((v) => {
      if (!v || !v.id) return;
      const opt = el('option', '', v.title || v.id);
      opt.value = String(v.id);
      fVideo.appendChild(opt);
    });
    form.appendChild(makeField('videoId', 'Động tác tham chiếu (tuỳ chọn)', fVideo, ''));

    const rowDistLaps = el('div', 'tl-row-2');
    const fDistance = el('input');
    fDistance.id = 'tlDistance';
    fDistance.type = 'number';
    fDistance.min = '0';
    fDistance.max = '500';
    fDistance.step = '0.01';
    fDistance.placeholder = 'VD: 2.5';

    const fLaps = el('input');
    fLaps.id = 'tlLaps';
    fLaps.type = 'number';
    fLaps.min = '0';
    fLaps.max = '10000';
    fLaps.step = '1';
    fLaps.placeholder = 'VD: 4';

    rowDistLaps.append(
      makeField('distanceKm', 'Quãng đường (km)', fDistance, 'Từ 0 đến 500 km.'),
      makeField('laps', 'Số vòng', fLaps, 'Số nguyên từ 0 đến 10.000.')
    );
    form.appendChild(rowDistLaps);

    // Intensity segmented
    const intField = el('div', 'tl-field');
    intField.appendChild(el('label', '', 'Cường độ luyện tập (1 rất nhẹ → 5 tối đa)'));
    const intSeg = el('div', 'tl-seg');
    intSeg.setAttribute('role', 'group');
    intSeg.setAttribute('aria-label', 'Chọn cường độ luyện tập');
    const intBtns = [];
    [1, 2, 3, 4, 5].forEach((n) => {
      const btn = el('button', '', String(n));
      btn.type = 'button';
      btn.dataset.val = String(n);
      btn.title = `${n}/5 - ${INTENSITY_LABELS[n]}`;
      btn.addEventListener('click', () => {
        state.form.intensity = n;
        intBtns.forEach((b) => {
          const on = Number(b.dataset.val) === n;
          b.classList.toggle('is-on', on);
          b.setAttribute('aria-pressed', String(on));
        });
      });
      intSeg.appendChild(btn);
      intBtns.push(btn);
    });
    intField.appendChild(intSeg);
    form.appendChild(intField);

    // Feel buttons (tương thích demon/sportcoach.html)
    const feelField = el('div', 'tl-field');
    feelField.appendChild(el('label', '', 'Cảm nhận cơ thể'));
    const feelWrap = el('div', 'tl-feels');
    const feelBtns = [];
    Object.keys(FEELS).forEach((key) => {
      const btn = el('button', '', `${FEELS[key].icon} ${FEELS[key].label}`);
      btn.type = 'button';
      btn.dataset.val = key;
      btn.addEventListener('click', () => {
        state.form.feel = key;
        feelBtns.forEach((b) => {
          const on = b.dataset.val === key;
          b.classList.toggle('is-on', on);
          b.setAttribute('aria-pressed', String(on));
        });
      });
      feelWrap.appendChild(btn);
      feelBtns.push(btn);
    });
    feelField.appendChild(feelWrap);
    form.appendChild(feelField);

    const fNote = el('textarea');
    fNote.id = 'tlNote';
    fNote.placeholder = 'Ghi lại cảm giác, mục tiêu hoặc điểm cần cải thiện ở buổi tập sau…';
    form.appendChild(makeField('note', 'Ghi chú', fNote, ''));

    const formActions = el('div', 'tl-form-actions');
    const fSubmit = el('button', 'tl-btn tl-btn-p', 'Lưu vào nhật ký');
    fSubmit.type = 'submit';
    const fCancelEdit = el('button', 'tl-btn tl-btn-g', 'Hủy sửa');
    fCancelEdit.type = 'button';
    fCancelEdit.hidden = true;
    fCancelEdit.addEventListener('click', () => {
      resetFormToCreate();
      renderListOnly();
    });
    formActions.append(fSubmit, fCancelEdit);
    form.appendChild(formActions);

    form.addEventListener('submit', handleFormSubmit);
    fDate.addEventListener('input', () => { state.form.date = fDate.value; clearFieldError('date'); });
    fActivity.addEventListener('input', () => { state.form.activity = fActivity.value; clearFieldError('activity'); });
    fVideo.addEventListener('change', () => { state.form.videoId = fVideo.value; });
    fMinutes.addEventListener('input', () => {
      state.form.minutes = fMinutes.value;
      clearFieldError('minutes');
    });
    fDistance.addEventListener('input', () => { state.form.distanceKm = fDistance.value; clearFieldError('distanceKm'); });
    fLaps.addEventListener('input', () => { state.form.laps = fLaps.value; clearFieldError('laps'); });
    fNote.addEventListener('input', () => { state.form.note = fNote.value; });

    formCard.appendChild(form);
    leftCol.appendChild(formCard);

    /* --- CỘT PHẢI: TÌM KIẾM, LỌC, SẮP XẾP & DANH SÁCH --- */
    const listCard = el('section', 'card');
    listCard.setAttribute('aria-labelledby', 'tlListHeading');
    const listHead = el('div', 'section-head');
    const listHeading = el('h2', '', 'Lịch sử buổi tập');
    listHeading.id = 'tlListHeading';
    listHeading.style.marginBottom = '12px';
    listHead.appendChild(listHeading);
    listCard.appendChild(listHead);

    const toolbar = el('div', 'tl-toolbar');
    const fSearch = el('input');
    fSearch.type = 'search';
    fSearch.placeholder = 'Tìm theo môn tập, ghi chú, động tác…';
    fSearch.setAttribute('aria-label', 'Tìm kiếm nhật ký');
    fSearch.value = state.filters.query;

    const fIntensityFilter = el('select');
    fIntensityFilter.setAttribute('aria-label', 'Lọc theo cường độ');
    [['all', 'Mọi cường độ'], ['1', 'Cường độ 1'], ['2', 'Cường độ 2'], ['3', 'Cường độ 3'], ['4', 'Cường độ 4'], ['5', 'Cường độ 5']].forEach(([val, label]) => {
      const opt = el('option', '', label);
      opt.value = val;
      fIntensityFilter.appendChild(opt);
    });
    fIntensityFilter.value = state.filters.intensity;

    const fRangeFilter = el('select');
    fRangeFilter.setAttribute('aria-label', 'Lọc theo khoảng thời gian');
    [['all', 'Tất cả thời gian'], ['today', 'Hôm nay'], ['7d', '7 ngày gần nhất'], ['30d', '30 ngày gần nhất']].forEach(([val, label]) => {
      const opt = el('option', '', label);
      opt.value = val;
      fRangeFilter.appendChild(opt);
    });
    fRangeFilter.value = state.filters.range;

    const fSort = el('select');
    fSort.setAttribute('aria-label', 'Sắp xếp theo ngày');
    [['newest', 'Mới nhất trước'], ['oldest', 'Cũ nhất trước']].forEach(([val, label]) => {
      const opt = el('option', '', label);
      opt.value = val;
      fSort.appendChild(opt);
    });
    fSort.value = state.filters.sort;

    fSearch.addEventListener('input', () => {
      state.filters.query = fSearch.value;
      renderListOnly();
    });
    fIntensityFilter.addEventListener('change', () => {
      state.filters.intensity = fIntensityFilter.value;
      renderListOnly();
    });
    fRangeFilter.addEventListener('change', () => {
      state.filters.range = fRangeFilter.value;
      renderListOnly();
    });
    fSort.addEventListener('change', () => {
      state.filters.sort = fSort.value;
      renderListOnly();
    });

    toolbar.append(fSearch, fIntensityFilter, fRangeFilter, fSort);
    listCard.appendChild(toolbar);

    const listMeta = el('div', 'tl-list-meta');
    const listWrap = el('div');
    listCard.append(listMeta, listWrap);
    rightCol.appendChild(listCard);

    layout.append(leftCol, rightCol);
    root.appendChild(layout);

    // Gán sự kiện đồng hồ
    tabSw.addEventListener('click', () => switchTimerTab('stopwatch'));
    tabCd.addEventListener('click', () => switchTimerTab('countdown'));

    swStartBtn.addEventListener('click', () => {
      if (state.sw.running) {
        state.sw.accumulatedMs = getStopwatchElapsedMs();
        state.sw.startTimeMs = null;
        state.sw.running = false;
        stopTimerTickerIfIdle();
      } else {
        state.sw.startTimeMs = Date.now();
        state.sw.running = true;
        ensureTimerTicker();
      }
      saveTimerState();
      updateClockDisplays();
    });

    swResetBtn.addEventListener('click', () => {
      state.sw.running = false;
      state.sw.startTimeMs = null;
      state.sw.accumulatedMs = 0;
      stopTimerTickerIfIdle();
      saveTimerState();
      updateClockDisplays();
    });

    swApplyBtn.addEventListener('click', () => {
      const sec = Math.floor(getStopwatchElapsedMs() / 1000);
      if (sec < 1) {
        showToast('Hãy bấm giờ ít nhất 1 giây trước khi điền vào biểu mẫu.', true);
        return;
      }
      applyMeasuredSecondsToForm(sec, 'đồng hồ bấm giờ');
    });

    const onCdInputChange = () => {
      if (state.cd.running) return;
      const total = readCountdownInputTotalMs();
      state.cd.totalMs = total;
      state.cd.remainingMs = total;
      state.cd.finished = false;
      saveTimerState();
      updateClockDisplays();
    };
    cdH.addEventListener('change', onCdInputChange);
    cdM.addEventListener('change', onCdInputChange);
    cdS.addEventListener('change', onCdInputChange);

    cdStartBtn.addEventListener('click', () => {
      if (state.cd.running) {
        state.cd.remainingMs = getCountdownRemainingMs();
        state.cd.endTimeMs = null;
        state.cd.running = false;
        stopTimerTickerIfIdle();
        saveTimerState();
        updateClockDisplays();
        return;
      }

      const rem = getCountdownRemainingMs();
      const cdHasPaused = !state.cd.finished && rem > 0 && rem < state.cd.totalMs;
      if (!cdHasPaused) {
        const inputMs = readCountdownInputTotalMs();
        if (inputMs < 1000) {
          setBanner('err', 'Vui lòng nhập thời gian hẹn giờ tối thiểu 1 giây.');
          cdS.focus();
          return;
        }
        state.cd.totalMs = inputMs;
        state.cd.remainingMs = inputMs;
      }

      state.cd.finished = false;
      state.cd.running = true;
      state.cd.endTimeMs = Date.now() + state.cd.remainingMs;
      if ('Notification' in window && Notification.permission === 'default') {
        try { Notification.requestPermission().catch(() => {}); } catch {}
      }
      saveTimerState();
      ensureTimerTicker();
      updateClockDisplays();
    });

    cdResetBtn.addEventListener('click', () => {
      state.cd.running = false;
      state.cd.endTimeMs = null;
      state.cd.finished = false;
      const inputMs = readCountdownInputTotalMs();
      state.cd.totalMs = inputMs;
      state.cd.remainingMs = inputMs;
      stopTimerTickerIfIdle();
      saveTimerState();
      updateClockDisplays();
    });

    cdApplyBtn.addEventListener('click', () => {
      const targetSec = Math.round(state.cd.totalMs / 1000);
      if (targetSec < 1) {
        showToast('Chưa có thời gian hẹn giờ hợp lệ.', true);
        return;
      }
      applyMeasuredSecondsToForm(targetSec, 'đồng hồ hẹn giờ');
    });

    // Save DOM refs
    Object.assign(refs, {
      tabSw, tabCd, panelSw, panelCd,
      swBox, swStatusText, swDisplay, swSub, swStartBtn, swResetBtn, swApplyBtn,
      cdBox, cdStatusText, cdDisplay, cdSub, cdProgressFill, cdH, cdM, cdS, cdPresetBtns, cdStartBtn, cdResetBtn, cdApplyBtn,
      formCard, form, formTitle, formModeBadge, fieldWraps,
      fDate, fActivity, fVideo, fMinutes, fDistance, fLaps, fNote,
      durationChip, durationChipText,
      intBtns, feelBtns, fSubmit, fCancelEdit,
      fSearch, fIntensityFilter, fRangeFilter, fSort, listMeta, listWrap
    });
    state.refs = refs;

    if (student.roleNotice) {
      setBanner('warn', student.roleNotice);
    }

    syncCountdownInputsFromState();
    switchTimerTab(state.activeTimerTab);
    syncFormDOM();
    refreshStatsAndList();

    // Nếu đồng hồ hẹn giờ đã chạy hết trong khi tải lại trang
    if (state.cd.running && getCountdownRemainingMs() <= 0) {
      handleCountdownFinish();
    } else {
      ensureTimerTicker();
      updateClockDisplays();
    }
  }

  /* ==================== KHỞI TẠO & ĐỒNG BỘ ==================== */
  function init() {
    const loaded = readDatabase();
    if (!loaded.ok) {
      if (loaded.reason === 'missing') {
        renderMissingState(
          'Chưa tìm thấy dữ liệu SportCoach',
          'Không tìm thấy khóa localStorage "sportcoach_db_v1" (nguồn dữ liệu chung với S-01 và S-02). Hãy đăng nhập hoặc mở ứng dụng SportCoach trên cùng trình duyệt để khởi tạo dữ liệu trước, sau đó tải lại trang.'
        );
      } else {
        renderMissingState(
          'Dữ liệu SportCoach không hợp lệ',
          'Không thể đọc cấu trúc dữ liệu hiện tại trong "sportcoach_db_v1". Vui lòng kiểm tra lại hoặc mở ứng dụng SportCoach để khôi phục dữ liệu.'
        );
      }
      return;
    }

    const student = getCurrentStudent(loaded.db);
    if (!student) {
      renderMissingState(
        'Chưa xác định được tài khoản học sinh',
        'Không tìm thấy hồ sơ học sinh trong dữ liệu SportCoach. Vui lòng đăng nhập bằng tài khoản học sinh trước khi ghi nhật ký.'
      );
      return;
    }

    const changedAccount = !state.student || state.student.key !== student.key;
    state.db = loaded.db;
    state.student = student;

    if (changedAccount) {
      state.editingId = null;
      resetFormStateOnly();
      loadTimerState(student);
    }

    buildAppShell();
  }

  function resetFormStateOnly() {
    state.form = {
      date: todayISO(),
      activity: '',
      videoId: '',
      minutes: '25',
      durationSeconds: null,
      distanceKm: '',
      laps: '',
      intensity: 3,
      feel: 'good',
      note: ''
    };
  }

  // Mobile menu toggle
  const hamBtn = document.getElementById('tlHamBtn');
  const topLinks = document.getElementById('tlTopLinks');
  if (hamBtn && topLinks) {
    hamBtn.addEventListener('click', () => {
      const open = topLinks.classList.toggle('open');
      hamBtn.setAttribute('aria-expanded', String(open));
    });
  }

  // Close modal via Escape / backdrop
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (evt) => {
      if (evt.target === modalBackdrop) closeModal();
    });
  }
  document.addEventListener('keydown', (evt) => {
    if (evt.key === 'Escape' && modalBackdrop && !modalBackdrop.hidden) {
      closeModal();
    }
  });

  // Cập nhật ngay khi chuyển tab quay lại
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && state.student) {
      checkTimersTick();
    }
  });

  // Đồng bộ khi tab khác thay đổi localStorage (ví dụ: đổi tài khoản học sinh hoặc ghi từ trang khác)
  window.addEventListener('storage', (evt) => {
    if (evt.key !== DB_KEY) return;
    const loaded = readDatabase();
    if (!loaded.ok) {
      init();
      return;
    }
    const nextStudent = getCurrentStudent(loaded.db);
    if (!nextStudent || !state.student || nextStudent.key !== state.student.key) {
      init();
      return;
    }
    state.db = loaded.db;
    state.student = nextStudent;
    refreshStatsAndList();
  });

  init();
})();
