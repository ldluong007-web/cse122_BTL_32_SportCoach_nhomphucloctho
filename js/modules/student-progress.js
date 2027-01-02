/**
 * SportCoach — S-04 Student Progress (Tiến độ học tập và thể lực học sinh)
 *
 * Nguồn dữ liệu DUY NHẤT (chỉ đọc, không tạo khóa localStorage mới, không sửa database):
 *   - Khóa localStorage: `sportcoach_db_v1` (yêu cầu `data.v === 1`).
 *   - Nhật ký luyện tập: `db.diary` (lọc đúng tài khoản học sinh đang đăng nhập,
 *     khớp hoàn toàn với cơ chế xác định tài khoản của S-03).
 *   - Mục tiêu giáo án: `db.weeks` (chỉ giáo án `status === 'published'`) và `db.progress`.
 *   - So sánh với lớp: chỉ hiển thị nếu `sportcoach_db_v1` có nguồn tổng hợp lớp hợp lệ
 *     tương ứng với số buổi / tổng phút / thời gian TB mỗi buổi (hiện `db.classAvg` chỉ chứa
 *     chỉ số kiểm tra thể lực, không có dữ liệu tổng hợp nhật ký lớp nên hiển thị thông báo rõ).
 *   - Biểu đồ vẽ hoàn toàn bằng HTML Canvas & JavaScript thuần (không dùng thư viện ngoài).
 */
(() => {
  'use strict';

  const DB_KEY = 'sportcoach_db_v1';
  const DEFAULT_STUDENT_USERNAME = 'thuha.10a1@school.edu.vn';
  const DEFAULT_STUDENT_NAME = 'Nguyễn Thu Hà';

  const PALETTE = ['#0e7a3d', '#1d6fe0', '#f4632e', '#f5b301', '#0ea5e9', '#8b5cf6', '#14b8a6'];
  const RANGE_LABELS = {
    '7d': '7 ngày gần nhất',
    '30d': '30 ngày gần nhất',
    all: 'Toàn bộ thời gian'
  };

  const root = document.getElementById('progressApp');
  const tooltipEl = document.getElementById('spTooltip');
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

  function parseISODate(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
    const d = new Date(iso + 'T00:00:00');
    return Number.isNaN(d.getTime()) ? null : d;
  }

  function toISODate(date) {
    return (
      date.getFullYear() + '-' +
      String(date.getMonth() + 1).padStart(2, '0') + '-' +
      String(date.getDate()).padStart(2, '0')
    );
  }

  function todayISO() {
    return toISODate(new Date());
  }

  function isoAdd(days, baseDate) {
    const d = baseDate ? new Date(baseDate.getTime()) : new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + days);
    return toISODate(d);
  }

  function shortDate(iso) {
    const d = parseISODate(iso);
    if (!d) return iso || '--/--';
    return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0');
  }

  function weekdayLabel(iso) {
    const d = parseISODate(iso);
    if (!d) return '';
    return ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][d.getDay()];
  }

  function startOfWeekMonday(date) {
    const d = new Date(date.getTime());
    d.setHours(0, 0, 0, 0);
    const day = d.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diff);
    return d;
  }

  function round1(val) {
    return Math.round((Number(val) || 0) * 10) / 10;
  }

  function formatNumberVi(val) {
    const n = Number(val);
    if (!Number.isFinite(n)) return '0';
    return String(round1(n)).replace('.', ',');
  }

  function formatMinutesLong(mins) {
    const total = Math.max(0, Math.round(Number(mins) || 0));
    if (total < 60) return `${total} phút`;
    const h = Math.floor(total / 60);
    const m = total % 60;
    return m ? `${h} giờ ${m} phút` : `${h} giờ`;
  }

  /* ==================== ĐỌC DATABASE & XÁC ĐỊNH HỌC SINH ==================== */
  function readDatabase() {
    try {
      const raw = window.localStorage.getItem(DB_KEY);
      if (!raw) return { ok: false, reason: 'missing', db: null };
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.v !== 1) return { ok: false, reason: 'invalid', db: null };
      return { ok: true, reason: '', db: parsed };
    } catch (err) {
      console.error('[S-04] Không đọc được sportcoach_db_v1:', err);
      return { ok: false, reason: 'error', db: null };
    }
  }

  /**
   * Cơ chế xác định tài khoản học sinh đang đăng nhập giống S-03:
   * Ưu tiên `db.session.username` khi `db.session.role === 'student'`.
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
      roleNotice: session && session.role === 'teacher'
        ? `Phiên hiện tại đang ở vai trò Giáo viên; trang này đang hiển thị tiến độ của hồ sơ học sinh ${name}.`
        : '',
      isDefaultStudent
    };
  }

  function isEntryOwnedByStudent(entry, student) {
    if (!entry || !student) return false;
    const entryUser = norm(entry.studentUsername);
    if (entryUser) return entryUser === student.key;
    const entryName = norm(entry.studentName);
    if (entryName) return entryName === norm(student.name);
    // Dữ liệu mẫu cũ (d1..d8) chưa có trường chủ sở hữu: chỉ thuộc học sinh mặc định
    return student.isDefaultStudent;
  }

  function getEntryMinutes(entry) {
    const m = Number(entry && entry.minutes);
    return Number.isFinite(m) && m > 0 ? m : 0;
  }

  function getFilteredEntries(db, student, range) {
    const own = asArray(db && db.diary).filter((e) => isEntryOwnedByStudent(e, student) && parseISODate(e.date));
    if (range === 'all') return own;
    const today = todayISO();
    const start = range === '7d' ? isoAdd(-6) : isoAdd(-29);
    return own.filter((e) => e.date >= start && e.date <= today);
  }

  function computeSummary(entries) {
    const sessions = entries.length;
    const totalMinutes = round1(entries.reduce((sum, e) => sum + getEntryMinutes(e), 0));
    const activeDays = new Set(entries.map((e) => e.date)).size;
    const avgMinutes = sessions > 0 ? round1(totalMinutes / sessions) : 0;
    return { sessions, totalMinutes, activeDays, avgMinutes };
  }

  function computeGoalProgress(db) {
    const publishedWeeks = asArray(db && db.weeks).filter((w) => w && w.status === 'published');
    if (!publishedWeeks.length) return null;

    const progress = db && db.progress && typeof db.progress === 'object' ? db.progress : {};
    let total = 0;
    let done = 0;

    publishedWeeks.forEach((week) => {
      asArray(week.blocks).forEach((block) => {
        asArray(block.items).forEach((item) => {
          total += 1;
          if (progress[`${week.id}:${item.id}`]) {
            done += 1;
          }
        });
      });
    });

    if (total === 0) return null;
    return {
      weeksCount: publishedWeeks.length,
      done,
      total,
      percent: Math.round((done / total) * 100)
    };
  }

  function resolveSportLabel(entry, videoMap) {
    if (entry && entry.videoId && videoMap.has(String(entry.videoId))) {
      const cat = String(videoMap.get(String(entry.videoId)).cat || '').trim();
      if (cat) return cat;
    }
    const text = foldVi(entry && entry.activity);
    if (!text) return 'Khác';
    if (text.includes('chay') || text.includes('dien kinh') || text.includes('nang cao dui')) return 'Điền kinh';
    if (text.includes('boi')) return 'Bơi lội';
    if (text.includes('cau long')) return 'Cầu lông';
    if (text.includes('bong da')) return 'Bóng đá';
    if (text.includes('bong ro')) return 'Bóng rổ';
    if (text.includes('squat') || text.includes('lunge') || text.includes('chong day') || text.includes('gap bung') || text.includes('bat nhay')) {
      return 'Thể lực';
    }
    if (text.includes('xoay vai') || text.includes('khoi dong') || text.includes('tha long') || text.includes('van minh') || text.includes('gian co')) {
      return 'Khởi động & Thả lỏng';
    }
    return String(entry.activity || 'Khác').trim().slice(0, 26);
  }

  function buildTimeSeries(entries, range) {
    if (range === '7d') {
      const map = new Map();
      for (let i = 6; i >= 0; i--) {
        const iso = isoAdd(-i);
        map.set(iso, { key: iso, label: weekdayLabel(iso), subLabel: shortDate(iso), minutes: 0, sessions: 0 });
      }
      entries.forEach((e) => {
        if (map.has(e.date)) {
          const bucket = map.get(e.date);
          bucket.minutes = round1(bucket.minutes + getEntryMinutes(e));
          bucket.sessions += 1;
        }
      });
      return { mode: 'day', items: [...map.values()] };
    }

    // Gom theo tuần (Thứ 2 – Chủ nhật) cho khoảng 30 ngày hoặc toàn bộ thời gian
    const todayDate = parseISODate(todayISO());
    const currentWeekStart = startOfWeekMonday(todayDate);
    let earliestWeekStart = currentWeekStart;

    if (range === '30d') {
      const start30 = parseISODate(isoAdd(-29));
      earliestWeekStart = startOfWeekMonday(start30);
    } else if (entries.length) {
      const sortedDates = entries.map((e) => e.date).sort();
      const firstDate = parseISODate(sortedDates[0]);
      if (firstDate) earliestWeekStart = startOfWeekMonday(firstDate);
    }

    const weeks = new Map();
    const cursor = new Date(earliestWeekStart.getTime());
    while (cursor <= currentWeekStart) {
      const startIso = toISODate(cursor);
      const endDate = new Date(cursor.getTime());
      endDate.setDate(endDate.getDate() + 6);
      const endIso = toISODate(endDate);
      weeks.set(startIso, {
        key: startIso,
        label: shortDate(startIso),
        subLabel: `${shortDate(startIso)} – ${shortDate(endIso)}`,
        minutes: 0,
        sessions: 0
      });
      cursor.setDate(cursor.getDate() + 7);
    }

    entries.forEach((e) => {
      const d = parseISODate(e.date);
      if (!d) return;
      const wsIso = toISODate(startOfWeekMonday(d));
      if (!weeks.has(wsIso)) {
        const endDate = startOfWeekMonday(d);
        endDate.setDate(endDate.getDate() + 6);
        weeks.set(wsIso, {
          key: wsIso,
          label: shortDate(wsIso),
          subLabel: `${shortDate(wsIso)} – ${shortDate(toISODate(endDate))}`,
          minutes: 0,
          sessions: 0
        });
      }
      const bucket = weeks.get(wsIso);
      bucket.minutes = round1(bucket.minutes + getEntryMinutes(e));
      bucket.sessions += 1;
    });

    const items = [...weeks.values()].sort((a, b) => a.key.localeCompare(b.key));
    return { mode: 'week', items };
  }

  function buildWeeklySessionsSeries(entries, range) {
    return buildTimeSeries(entries, range === '7d' ? '30d' : range).items;
  }

  function buildSportDistribution(entries, videoMap) {
    const counts = new Map();
    entries.forEach((e) => {
      const sport = resolveSportLabel(e, videoMap);
      const cur = counts.get(sport) || { label: sport, sessions: 0, minutes: 0 };
      cur.sessions += 1;
      cur.minutes = round1(cur.minutes + getEntryMinutes(e));
      counts.set(sport, cur);
    });

    const sorted = [...counts.values()].sort((a, b) => {
      if (b.sessions !== a.sessions) return b.sessions - a.sessions;
      return b.minutes - a.minutes;
    });

    if (sorted.length <= 6) {
      return sorted.map((item, idx) => Object.assign({}, item, { color: PALETTE[idx % PALETTE.length] }));
    }

    const top = sorted.slice(0, 5);
    const rest = sorted.slice(5).reduce((acc, item) => {
      acc.sessions += item.sessions;
      acc.minutes = round1(acc.minutes + item.minutes);
      return acc;
    }, { label: 'Khác', sessions: 0, minutes: 0 });

    return top.concat(rest).map((item, idx) => Object.assign({}, item, { color: PALETTE[idx % PALETTE.length] }));
  }

  /**
   * Kiểm tra nguồn dữ liệu tổng hợp lớp hợp lệ cho các chỉ số nhật ký
   * (số buổi, tổng thời gian, thời gian trung bình/buổi).
   * Lưu ý: `db.classAvg` trong sportcoach_db_v1 chỉ lưu chuẩn kiểm tra thể lực (bật xa, chạy 30m...),
   * KHÔNG phải dữ liệu tổng hợp nhật ký của lớp. Không tự tổng hợp từ bản ghi riêng của học sinh khác.
   */
  function getValidClassAggregate(db, range) {
    const src = db && db.classTrainingSummary;
    if (!src || typeof src !== 'object') return null;
    const bucket = src[range];
    if (!bucket || typeof bucket !== 'object') return null;
    const sessions = Number(bucket.sessions);
    const totalMinutes = Number(bucket.totalMinutes);
    const avgMinutes = Number(bucket.avgMinutes);
    if (!Number.isFinite(sessions) || !Number.isFinite(totalMinutes) || !Number.isFinite(avgMinutes)) {
      return null;
    }
    if (sessions < 0 || totalMinutes < 0 || avgMinutes < 0) return null;
    return { sessions, totalMinutes, avgMinutes };
  }

  /* ==================== TOOLTIP ==================== */
  function hideTooltip() {
    if (!tooltipEl) return;
    tooltipEl.hidden = true;
  }

  function showTooltip(clientX, clientY, title, lines) {
    if (!tooltipEl) return;
    tooltipEl.replaceChildren();
    tooltipEl.appendChild(el('strong', '', title));
    lines.forEach((line) => {
      tooltipEl.appendChild(el('div', '', line));
    });
    tooltipEl.hidden = false;

    const pad = 12;
    const rect = tooltipEl.getBoundingClientRect();
    let x = clientX;
    let y = clientY;
    if (x - rect.width / 2 < pad) x = rect.width / 2 + pad;
    if (x + rect.width / 2 > window.innerWidth - pad) x = window.innerWidth - rect.width / 2 - pad;
    if (y - rect.height - 16 < pad) y = clientY + rect.height + 24;
    tooltipEl.style.left = x + 'px';
    tooltipEl.style.top = y + 'px';
  }

  /* ==================== CANVAS DRAWING HELPERS ==================== */
  function setupCanvas(canvas, cssHeight) {
    const parent = canvas.parentElement;
    const width = Math.max(240, Math.floor(parent ? parent.clientWidth : 400));
    const height = cssHeight || 250;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    return { ctx, width, height };
  }

  function niceMax(val, minStep) {
    const raw = Math.max(val, minStep || 1);
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const normVal = raw / mag;
    if (normVal <= 1) return mag;
    if (normVal <= 2) return 2 * mag;
    if (normVal <= 5) return 5 * mag;
    return 10 * mag;
  }

  function drawLineAreaChart(canvas, items, unitLabel, color, hoverIdx) {
    const { ctx, width, height } = setupCanvas(canvas, 250);
    const padL = 46;
    const padR = 36;
    const padT = 22;
    const padB = 42;
    const chartW = width - padL - padR;
    const chartH = height - padT - padB;
    const values = items.map((d) => d.minutes);
    const yMax = niceMax(Math.max(...values, 0) * 1.15, 10);
    const ticks = 4;

    ctx.font = '600 11px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.textBaseline = 'middle';

    // Grid & Y labels
    for (let i = 0; i <= ticks; i++) {
      const ratio = i / ticks;
      const y = padT + chartH - ratio * chartH;
      const v = Math.round(yMax * ratio);
      ctx.strokeStyle = i === 0 ? '#cbd6c4' : '#e8ece2';
      ctx.lineWidth = i === 0 ? 1.2 : 1;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + chartW, y);
      ctx.stroke();

      ctx.fillStyle = '#5c6b62';
      ctx.textAlign = 'right';
      ctx.fillText(String(v), padL - 8, y);
    }

    // Y axis unit label
    ctx.fillStyle = '#5c6b62';
    ctx.textAlign = 'left';
    ctx.font = '700 10.5px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText(unitLabel, 4, 11);

    const n = items.length;
    const getX = (i) => (n === 1 ? padL + chartW / 2 : padL + (i / (n - 1)) * chartW);
    const getY = (v) => padT + chartH - (v / yMax) * chartH;

    // Area fill
    const grad = ctx.createLinearGradient(0, padT, 0, padT + chartH);
    grad.addColorStop(0, 'rgba(14, 122, 61, 0.24)');
    grad.addColorStop(1, 'rgba(14, 122, 61, 0.02)');

    ctx.beginPath();
    items.forEach((d, i) => {
      const x = getX(i);
      const y = getY(d.minutes);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    if (n > 1) {
      ctx.lineTo(getX(n - 1), padT + chartH);
      ctx.lineTo(getX(0), padT + chartH);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    }

    // Line stroke
    ctx.beginPath();
    items.forEach((d, i) => {
      const x = getX(i);
      const y = getY(d.minutes);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.6;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();

    // Points & hitboxes
    const maxLabels = Math.max(3, Math.floor(chartW / 54));
    const labelStep = Math.ceil(n / maxLabels);
    const hitboxes = [];

    items.forEach((d, i) => {
      const x = getX(i);
      const y = getY(d.minutes);
      const isHover = i === hoverIdx;

      if (isHover) {
        ctx.strokeStyle = 'rgba(14, 122, 61, 0.28)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(x, padT);
        ctx.lineTo(x, padT + chartH);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.beginPath();
      ctx.arc(x, y, isHover ? 6 : 4, 0, Math.PI * 2);
      ctx.fillStyle = isHover ? '#f4632e' : '#ffffff';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = isHover ? '#0c2b18' : color;
      ctx.stroke();

      if (i % labelStep === 0 || i === n - 1 || isHover) {
        const align = i === n - 1 && n > 1 && d.subLabel ? 'right' : (i === 0 && n > 1 && d.subLabel ? 'left' : 'center');
        const labelX = align === 'right' ? Math.min(width - 6, x + 20) : (align === 'left' ? Math.max(padL - 8, x - 20) : x);
        ctx.fillStyle = '#0c2b18';
        ctx.font = '700 10.5px "Be Vietnam Pro", system-ui, sans-serif';
        ctx.textAlign = align;
        ctx.fillText(d.label, labelX, padT + chartH + 16);
        if (d.subLabel && n <= 8) {
          ctx.fillStyle = '#5c6b62';
          ctx.font = '600 9.5px "Be Vietnam Pro", system-ui, sans-serif';
          ctx.fillText(d.subLabel, labelX, padT + chartH + 30);
        }
      }

      hitboxes.push({ idx: i, x, y, item: d, radius: Math.max(18, chartW / Math.max(n * 2, 2)) });
    });

    return hitboxes;
  }

  function drawBarChart(canvas, items, hoverIdx) {
    const { ctx, width, height } = setupCanvas(canvas, 250);
    const padL = 40;
    const padR = 14;
    const padT = 24;
    const padB = 38;
    const chartW = width - padL - padR;
    const chartH = height - padT - padB;
    const maxRaw = Math.max(...items.map((d) => d.sessions), 1);
    const yMax = Math.max(4, Math.ceil(maxRaw));
    const ticks = Math.min(yMax, 5);

    ctx.font = '600 11px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.textBaseline = 'middle';

    for (let i = 0; i <= ticks; i++) {
      const v = Math.round((yMax * i) / ticks);
      const y = padT + chartH - (v / yMax) * chartH;
      ctx.strokeStyle = i === 0 ? '#cbd6c4' : '#e8ece2';
      ctx.lineWidth = i === 0 ? 1.2 : 1;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + chartW, y);
      ctx.stroke();

      ctx.fillStyle = '#5c6b62';
      ctx.textAlign = 'right';
      ctx.fillText(String(v), padL - 8, y);
    }

    ctx.fillStyle = '#5c6b62';
    ctx.textAlign = 'left';
    ctx.font = '700 10.5px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText('buổi', 4, 11);

    const n = items.length;
    const slotW = chartW / Math.max(n, 1);
    const barW = Math.min(44, Math.max(12, slotW * 0.58));
    const maxLabels = Math.max(3, Math.floor(chartW / 54));
    const labelStep = Math.ceil(n / maxLabels);
    const hitboxes = [];

    items.forEach((d, i) => {
      const cx = padL + slotW * i + slotW / 2;
      const barH = d.sessions > 0 ? Math.max(4, (d.sessions / yMax) * chartH) : 0;
      const x = cx - barW / 2;
      const y = padT + chartH - barH;
      const isHover = i === hoverIdx;

      if (barH > 0) {
        ctx.fillStyle = isHover ? '#f4632e' : (i === n - 1 ? '#14934b' : '#1d6fe0');
        const r = Math.min(6, barW / 2, barH);
        ctx.beginPath();
        ctx.moveTo(x, padT + chartH);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.lineTo(x + barW - r, y);
        ctx.quadraticCurveTo(x + barW, y, x + barW, y + r);
        ctx.lineTo(x + barW, padT + chartH);
        ctx.closePath();
        ctx.fill();

        if (n <= 12 || isHover) {
          ctx.fillStyle = '#0c2b18';
          ctx.font = '800 11px "Be Vietnam Pro", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(String(d.sessions), cx, y - 9);
        }
      }

      if (i % labelStep === 0 || i === n - 1 || isHover) {
        ctx.fillStyle = '#5c6b62';
        ctx.font = '700 10.5px "Be Vietnam Pro", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(d.label, cx, padT + chartH + 17);
      }

      hitboxes.push({ idx: i, x: padL + slotW * i, w: slotW, y: padT, h: chartH, item: d });
    });

    return hitboxes;
  }

  function drawDonutChart(canvas, items, totalSessions, hoverIdx) {
    const { ctx, width, height } = setupCanvas(canvas, 230);
    const cx = width / 2;
    const cy = height / 2;
    const outerR = Math.min(width, height) * 0.42;
    const innerR = outerR * 0.58;

    let angle = -Math.PI / 2;
    const slices = [];

    items.forEach((d, i) => {
      const span = totalSessions > 0 ? (d.sessions / totalSessions) * Math.PI * 2 : 0;
      const start = angle;
      const end = angle + span;
      const isHover = i === hoverIdx;
      const rOut = isHover ? outerR + 6 : outerR;

      ctx.beginPath();
      ctx.arc(cx, cy, rOut, start, end);
      ctx.arc(cx, cy, innerR, end, start, true);
      ctx.closePath();
      ctx.fillStyle = d.color;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      slices.push({ idx: i, start, end, innerR, outerR: rOut, cx, cy, item: d });
      angle = end;
    });

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#0c2b18';
    ctx.font = '400 26px Bungee, "Be Vietnam Pro", sans-serif';
    ctx.fillText(String(totalSessions), cx, cy - 6);
    ctx.fillStyle = '#5c6b62';
    ctx.font = '700 11px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText('buổi tập', cx, cy + 16);

    return slices;
  }

  /* ==================== TRẠNG THÁI ỨNG DỤNG ==================== */
  const state = {
    db: null,
    student: null,
    range: '7d',
    resizeObserver: null,
    chartRenderers: []
  };

  function cleanupObservers() {
    if (state.resizeObserver) {
      state.resizeObserver.disconnect();
      state.resizeObserver = null;
    }
    state.chartRenderers = [];
    hideTooltip();
  }

  function renderMissingState(title, desc) {
    cleanupObservers();
    root.replaceChildren();
    const box = el('section', 'sp-state sp-state--warn');
    box.setAttribute('role', 'alert');
    box.append(el('h2', '', title), el('p', '', desc));

    const actions = el('div', 'sp-state-actions');
    const loginLink = el('a', 'sp-btn sp-btn-p', 'Mở trang đăng nhập');
    loginLink.href = '../demon/login.html';
    const appLink = el('a', 'sp-btn sp-btn-g', 'Mở ứng dụng SportCoach');
    appLink.href = '../demon/sportcoach.html';
    const dashLink = el('a', 'sp-btn sp-btn-g', 'Về Dashboard (S-01)');
    dashLink.href = 'student-dashboard.html';
    const retryBtn = el('button', 'sp-btn sp-btn-g', 'Tải lại');
    retryBtn.type = 'button';
    retryBtn.addEventListener('click', init);
    actions.append(loginLink, appLink, dashLink, retryBtn);

    box.appendChild(actions);
    root.appendChild(box);
  }

  function createEmptyChartBox(title, message) {
    const box = el('div', 'sp-chart-empty');
    box.append(el('strong', '', title), el('span', '', message));
    return box;
  }

  function renderDashboard() {
    cleanupObservers();
    const { db, student, range } = state;
    const videoMap = new Map(asArray(db.videos).map((v) => [String(v.id), v]));
    const filtered = getFilteredEntries(db, student, range);
    const summary = computeSummary(filtered);
    const goal = computeGoalProgress(db);
    const classAgg = getValidClassAggregate(db, range);

    root.replaceChildren();

    // Header
    const heading = el('section', 'heading');
    const hLeft = el('div');
    hLeft.append(
      el('span', 'eyebrow', 'KHU VỰC HỌC SINH · S-04'),
      el('h1', '', 'Tiến độ luyện tập'),
      el('p', '', 'Tổng hợp dữ liệu luyện tập thực tế từ nhật ký (S-03) của riêng bạn.')
    );
    const chipLabel = [student.name, student.className].filter(Boolean).join(' · ');
    const profileChip = el('div', 'profile-chip', chipLabel || 'Học sinh');
    profileChip.title = `Tài khoản: ${student.username}`;
    heading.append(hLeft, profileChip);
    root.appendChild(heading);

    if (student.roleNotice) {
      const notice = el('div', 'sp-banner', student.roleNotice);
      notice.setAttribute('role', 'status');
      root.appendChild(notice);
    }

    // Time range filter bar
    const filterBar = el('section', 'sp-filter-bar');
    filterBar.setAttribute('aria-label', 'Bộ lọc thời gian');
    const filterInfo = el('div');
    filterInfo.append(
      el('span', 'sp-filter-label', 'Khoảng thời gian thống kê'),
      el('span', 'sp-filter-sub', `Đang xem: ${RANGE_LABELS[range]}`)
    );
    const rangeGroup = el('div', 'sp-range-group');
    rangeGroup.setAttribute('role', 'group');
    rangeGroup.setAttribute('aria-label', 'Chọn khoảng thời gian');
    ['7d', '30d', 'all'].forEach((key) => {
      const btn = el('button', 'sp-range-btn', RANGE_LABELS[key]);
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(range === key));
      btn.addEventListener('click', () => {
        if (state.range === key) return;
        state.range = key;
        renderDashboard();
      });
      rangeGroup.appendChild(btn);
    });
    filterBar.append(filterInfo, rangeGroup);
    root.appendChild(filterBar);

    // KPI Cards
    const statsGrid = el('section', 'sp-stats');
    statsGrid.setAttribute('aria-label', 'Tổng quan chỉ số luyện tập');
    const addStat = (label, value, sub, accent) => {
      const card = el('article', 'sp-stat');
      if (accent) card.style.setProperty('--sp-accent', accent);
      card.append(el('span', 'sp-stat-label', label), el('strong', '', value), el('small', '', sub));
      statsGrid.appendChild(card);
    };
    addStat('Tổng số buổi', String(summary.sessions), RANGE_LABELS[range], '#0e7a3d');
    addStat('Tổng thời gian', `${formatNumberVi(summary.totalMinutes)}′`, formatMinutesLong(summary.totalMinutes), '#1d6fe0');
    addStat('Số ngày đã tập', `${summary.activeDays}`, 'ngày có nhật ký', '#f5b301');
    addStat('Trung bình / buổi', `${formatNumberVi(summary.avgMinutes)}′`, 'phút mỗi buổi tập', '#f4632e');
    root.appendChild(statsGrid);

    // Goal Progress (only if real published lesson goals exist in DB)
    if (goal) {
      const goalCard = el('section', 'card sp-goal-card');
      goalCard.setAttribute('aria-labelledby', 'spGoalTitle');
      const top = el('div', 'sp-goal-top');
      const title = el('h2', '', 'Tiến độ mục tiêu giáo án đã xuất bản');
      title.id = 'spGoalTitle';
      top.append(title, el('span', 'sp-goal-pct', `${goal.percent}%`));

      const bar = el('div', 'sp-goal-bar');
      bar.setAttribute('role', 'progressbar');
      bar.setAttribute('aria-valuemin', '0');
      bar.setAttribute('aria-valuemax', '100');
      bar.setAttribute('aria-valuenow', String(goal.percent));
      const fill = el('i');
      fill.style.width = `${goal.percent}%`;
      bar.appendChild(fill);

      const note = el(
        'p',
        'sp-goal-note',
        `Đã hoàn thành ${goal.done} / ${goal.total} động tác trong ${goal.weeksCount} giáo án đã xuất bản.`
      );
      const foot = el('div', 'sp-goal-foot');
      foot.appendChild(el('span', '', 'Nguồn: db.weeks & db.progress (chung trên thiết bị, không lọc theo ngày nhật ký).'));
      const lessonLink = el('a', '', 'Mở Bài học (S-02) →');
      lessonLink.href = 'student-lesson-view.html';
      foot.appendChild(lessonLink);

      goalCard.append(top, bar, note, foot);
      root.appendChild(goalCard);
    }

    // Charts row 1: Training time + Weekly sessions
    const topCharts = el('div', 'sp-charts-top');

    // Chart 1: Training time (day or week)
    const timeCard = el('section', 'card');
    const timeSeries = buildTimeSeries(filtered, range);
    const timeHead = el('div', 'sp-chart-head');
    const timeHeadLeft = el('div');
    timeHeadLeft.append(
      el('h2', '', timeSeries.mode === 'day' ? 'Thời gian luyện tập theo ngày' : 'Thời gian luyện tập theo tuần'),
      el('p', 'sp-chart-sub', timeSeries.mode === 'day'
        ? 'Tổng số phút mỗi ngày trong 7 ngày gần nhất.'
        : `Tổng số phút mỗi tuần (${RANGE_LABELS[range]}).`)
    );
    timeHead.append(timeHeadLeft, el('span', 'sp-chart-badge', timeSeries.mode === 'day' ? 'Theo ngày' : 'Theo tuần'));
    timeCard.appendChild(timeHead);

    if (!filtered.length) {
      timeCard.appendChild(createEmptyChartBox(
        'Chưa có dữ liệu luyện tập',
        `Không có buổi tập nào trong khoảng ${RANGE_LABELS[range].toLowerCase()}. Hãy ghi nhật ký tại S-03 để xem biểu đồ.`
      ));
    } else {
      const wrap = el('div', 'sp-canvas-wrap');
      const canvas = el('canvas');
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', 'Biểu đồ thời gian luyện tập');
      wrap.appendChild(canvas);
      timeCard.appendChild(wrap);

      const leg = el('div', 'sp-legend');
      const legItem = el('span', 'sp-legend-item');
      const sw = el('i', 'sp-legend-swatch');
      sw.style.background = '#0e7a3d';
      legItem.append(sw, el('span', '', 'Số phút luyện tập (rê chuột để xem chi tiết)'));
      leg.appendChild(legItem);
      timeCard.appendChild(leg);

      let hoverIdx = -1;
      let hitboxes = [];
      const draw = () => {
        hitboxes = drawLineAreaChart(canvas, timeSeries.items, 'phút', '#0e7a3d', hoverIdx);
      };
      const onMove = (evt) => {
        const rect = canvas.getBoundingClientRect();
        const mx = evt.clientX - rect.left;
        let best = null;
        let bestDist = Infinity;
        hitboxes.forEach((h) => {
          const dist = Math.abs(mx - h.x);
          if (dist < bestDist && dist <= Math.max(h.radius, 24)) {
            bestDist = dist;
            best = h;
          }
        });
        const nextIdx = best ? best.idx : -1;
        if (nextIdx !== hoverIdx) {
          hoverIdx = nextIdx;
          draw();
        }
        if (best) {
          showTooltip(
            evt.clientX,
            evt.clientY,
            `${best.item.label} (${best.item.subLabel})`,
            [
              `Thời gian: ${formatNumberVi(best.item.minutes)} phút`,
              `Số buổi: ${best.item.sessions} buổi`
            ]
          );
        } else {
          hideTooltip();
        }
      };
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerleave', () => {
        hoverIdx = -1;
        draw();
        hideTooltip();
      });
      state.chartRenderers.push(draw);
    }
    topCharts.appendChild(timeCard);

    // Chart 2: Sessions per week
    const sessCard = el('section', 'card');
    const sessSeries = buildWeeklySessionsSeries(filtered, range);
    const sessHead = el('div', 'sp-chart-head');
    const sessHeadLeft = el('div');
    sessHeadLeft.append(
      el('h2', '', 'Số buổi luyện tập theo tuần'),
      el('p', 'sp-chart-sub', range === '7d'
        ? 'Các buổi tập trong 7 ngày gần nhất đặt theo khung tuần.'
        : `Số buổi mỗi tuần trong ${RANGE_LABELS[range].toLowerCase()}.`)
    );
    sessHead.append(sessHeadLeft, el('span', 'sp-chart-badge', 'Theo tuần'));
    sessCard.appendChild(sessHead);

    if (!filtered.length) {
      sessCard.appendChild(createEmptyChartBox(
        'Chưa có buổi tập nào',
        'Hãy thêm buổi tập tại trang Nhật ký (S-03) để theo dõi tần suất theo tuần.'
      ));
    } else {
      const wrap = el('div', 'sp-canvas-wrap');
      const canvas = el('canvas');
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', 'Biểu đồ số buổi luyện tập theo tuần');
      wrap.appendChild(canvas);
      sessCard.appendChild(wrap);

      const leg = el('div', 'sp-legend');
      const makeLeg = (bg, text) => {
        const item = el('span', 'sp-legend-item');
        const sw = el('i', 'sp-legend-swatch');
        sw.style.background = bg;
        item.append(sw, el('span', '', text));
        leg.appendChild(item);
      };
      makeLeg('#1d6fe0', 'Tuần trước');
      makeLeg('#14934b', 'Tuần gần nhất');
      sessCard.appendChild(leg);

      let hoverIdx = -1;
      let hitboxes = [];
      const draw = () => {
        hitboxes = drawBarChart(canvas, sessSeries, hoverIdx);
      };
      canvas.addEventListener('pointermove', (evt) => {
        const rect = canvas.getBoundingClientRect();
        const mx = evt.clientX - rect.left;
        const hit = hitboxes.find((h) => mx >= h.x && mx <= h.x + h.w) || null;
        const nextIdx = hit ? hit.idx : -1;
        if (nextIdx !== hoverIdx) {
          hoverIdx = nextIdx;
          draw();
        }
        if (hit) {
          showTooltip(
            evt.clientX,
            evt.clientY,
            `Tuần ${hit.item.subLabel}`,
            [
              `Số buổi: ${hit.item.sessions} buổi`,
              `Tổng thời gian: ${formatNumberVi(hit.item.minutes)} phút`
            ]
          );
        } else {
          hideTooltip();
        }
      });
      canvas.addEventListener('pointerleave', () => {
        hoverIdx = -1;
        draw();
        hideTooltip();
      });
      state.chartRenderers.push(draw);
    }
    topCharts.appendChild(sessCard);
    root.appendChild(topCharts);

    // Row 2: Sport distribution + Class comparison
    const bottomCharts = el('div', 'sp-charts-bottom');

    // Chart 3: Sport distribution (Donut)
    const sportCard = el('section', 'card');
    const sportDist = buildSportDistribution(filtered, videoMap);
    const sportHead = el('div', 'sp-chart-head');
    const sportHeadLeft = el('div');
    sportHeadLeft.append(
      el('h2', '', 'Phân bố môn thể thao'),
      el('p', 'sp-chart-sub', 'Tỷ trọng số buổi theo nhóm môn/hoạt động từ nhật ký thực tế.')
    );
    sportHead.append(sportHeadLeft, el('span', 'sp-chart-badge', `${sportDist.length} nhóm`));
    sportCard.appendChild(sportHead);

    if (!filtered.length) {
      sportCard.appendChild(createEmptyChartBox(
        'Chưa có dữ liệu phân bố',
        'Khi có nhật ký luyện tập, tỷ lệ từng môn thể thao sẽ hiển thị tại đây.'
      ));
    } else {
      const donutLayout = el('div', 'sp-donut-layout');
      const wrap = el('div', 'sp-canvas-wrap sp-canvas-wrap--donut');
      const canvas = el('canvas');
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', 'Biểu đồ phân bố môn thể thao');
      wrap.appendChild(canvas);

      const list = el('ul', 'sp-donut-list');
      sportDist.forEach((d) => {
        const pct = Math.round((d.sessions / summary.sessions) * 100);
        const li = el('li');
        const name = el('span', 'sp-donut-name');
        const dot = el('i', 'sp-legend-swatch');
        dot.style.background = d.color;
        name.append(dot, el('span', '', d.label));
        const val = el('span', 'sp-donut-val', `${d.sessions} buổi · ${pct}%`);
        li.append(name, val);
        list.appendChild(li);
      });

      donutLayout.append(wrap, list);
      sportCard.appendChild(donutLayout);

      let hoverIdx = -1;
      let slices = [];
      const draw = () => {
        slices = drawDonutChart(canvas, sportDist, summary.sessions, hoverIdx);
      };
      canvas.addEventListener('pointermove', (evt) => {
        const rect = canvas.getBoundingClientRect();
        const mx = evt.clientX - rect.left;
        const my = evt.clientY - rect.top;
        let hit = null;
        if (slices.length) {
          const dx = mx - slices[0].cx;
          const dy = my - slices[0].cy;
          const dist = Math.hypot(dx, dy);
          if (dist >= slices[0].innerR && dist <= slices[0].outerR + 8) {
            let ang = Math.atan2(dy, dx);
            if (ang < -Math.PI / 2) ang += Math.PI * 2;
            hit = slices.find((s) => ang >= s.start && ang <= s.end) || null;
          }
        }
        const nextIdx = hit ? hit.idx : -1;
        if (nextIdx !== hoverIdx) {
          hoverIdx = nextIdx;
          draw();
        }
        if (hit) {
          const pct = Math.round((hit.item.sessions / summary.sessions) * 100);
          showTooltip(
            evt.clientX,
            evt.clientY,
            hit.item.label,
            [
              `Số buổi: ${hit.item.sessions} (${pct}%)`,
              `Tổng thời gian: ${formatNumberVi(hit.item.minutes)} phút`
            ]
          );
        } else {
          hideTooltip();
        }
      });
      canvas.addEventListener('pointerleave', () => {
        hoverIdx = -1;
        draw();
        hideTooltip();
      });
      state.chartRenderers.push(draw);
    }
    bottomCharts.appendChild(sportCard);

    // Class comparison
    const compareCard = el('section', 'card');
    const compareHead = el('div', 'sp-chart-head');
    const compareHeadLeft = el('div');
    compareHeadLeft.append(
      el('h2', '', 'So sánh với trung bình lớp'),
      el('p', 'sp-chart-sub', `Đối chiếu cá nhân và cả lớp theo cùng khoảng ${RANGE_LABELS[range].toLowerCase()}.`)
    );
    compareHead.appendChild(compareHeadLeft, el('span', 'sp-chart-badge', student.className || 'Lớp học'));
    compareCard.appendChild(compareHead);

    if (!classAgg) {
      const emptyBox = el('div', 'sp-compare-empty');
      emptyBox.append(
        el('strong', '', 'Chưa có dữ liệu tổng hợp của lớp'),
        el(
          'p',
          '',
          'Cơ sở dữ liệu hiện tại (sportcoach_db_v1) chưa có bảng tổng hợp số buổi, tổng thời gian và thời gian trung bình mỗi buổi của cả lớp (db.classAvg chỉ chứa chỉ số kiểm tra thể lực như bật xa, chạy 30m, gập bụng, dẻo và chạy 5 phút). Hệ thống không tự tạo số liệu giả và không đọc nhật ký riêng của học sinh khác.'
        )
      );
      compareCard.appendChild(emptyBox);
    } else {
      const compareList = el('div', 'sp-compare-list');
      const addMetricRow = (label, myVal, clsVal, unit) => {
        const maxV = Math.max(myVal, clsVal, 1);
        const diff = round1(myVal - clsVal);
        const row = el('div', 'sp-compare-row');
        const top = el('div', 'sp-compare-top');
        top.append(
          el('strong', '', label),
          el('span', '', diff === 0 ? 'Bằng TB lớp' : (diff > 0 ? `+${formatNumberVi(diff)} ${unit}` : `${formatNumberVi(diff)} ${unit}`))
        );

        const makeTrack = (who, val, cls) => {
          const track = el('div', 'sp-compare-track');
          const bar = el('div', 'sp-compare-bar ' + cls);
          const fill = el('i');
          fill.style.width = `${Math.round((val / maxV) * 100)}%`;
          bar.appendChild(fill);
          track.append(el('span', 'muted', who), bar, el('span', 'sp-compare-num', `${formatNumberVi(val)} ${unit}`));
          return track;
        };

        row.append(top, makeTrack('Bạn', myVal, 'sp-compare-bar--me'), makeTrack('TB lớp', clsVal, 'sp-compare-bar--class'));
        compareList.appendChild(row);
      };
      addMetricRow('Số buổi luyện tập', summary.sessions, classAgg.sessions, 'buổi');
      addMetricRow('Tổng thời gian luyện tập', summary.totalMinutes, classAgg.totalMinutes, 'phút');
      addMetricRow('Thời gian trung bình / buổi', summary.avgMinutes, classAgg.avgMinutes, 'phút');
      compareCard.appendChild(compareList);
    }
    bottomCharts.appendChild(compareCard);
    root.appendChild(bottomCharts);

    // Draw all Canvas charts immediately & observe resize
    const redrawAll = () => {
      state.chartRenderers.forEach((fn) => fn());
    };
    redrawAll();

    if (typeof window.ResizeObserver === 'function') {
      let rafId = null;
      state.resizeObserver = new window.ResizeObserver(() => {
        if (rafId !== null) window.cancelAnimationFrame(rafId);
        rafId = window.requestAnimationFrame(() => {
          rafId = null;
          redrawAll();
        });
      });
      state.resizeObserver.observe(root);
    }
  }

  /* ==================== KHỞI TẠO & ĐỒNG BỘ ==================== */
  function init() {
    const loaded = readDatabase();
    if (!loaded.ok) {
      if (loaded.reason === 'missing') {
        renderMissingState(
          'Chưa tìm thấy dữ liệu SportCoach',
          'Không tìm thấy khóa localStorage "sportcoach_db_v1" (nguồn dữ liệu chung với S-01, S-02 và S-03). Hãy đăng nhập hoặc mở ứng dụng SportCoach trước, sau đó tải lại trang.'
        );
      } else {
        renderMissingState(
          'Dữ liệu SportCoach không hợp lệ',
          'Không thể đọc cấu trúc dữ liệu trong "sportcoach_db_v1". Vui lòng kiểm tra lại hoặc mở ứng dụng SportCoach để khôi phục dữ liệu.'
        );
      }
      return;
    }

    const student = getCurrentStudent(loaded.db);
    if (!student) {
      renderMissingState(
        'Chưa xác định được tài khoản học sinh',
        'Không tìm thấy hồ sơ học sinh trong dữ liệu SportCoach. Vui lòng đăng nhập bằng tài khoản học sinh trước khi xem tiến độ.'
      );
      return;
    }

    state.db = loaded.db;
    state.student = student;
    renderDashboard();
  }

  // Mobile menu toggle
  const hamBtn = document.getElementById('spHamBtn');
  const topLinks = document.getElementById('spTopLinks');
  if (hamBtn && topLinks) {
    hamBtn.addEventListener('click', () => {
      const open = topLinks.classList.toggle('open');
      hamBtn.setAttribute('aria-expanded', String(open));
    });
  }

  // Redraw charts on window resize (fallback beside ResizeObserver)
  let resizeRaf = null;
  window.addEventListener('resize', () => {
    hideTooltip();
    if (!state.chartRenderers.length) return;
    if (resizeRaf !== null) window.cancelAnimationFrame(resizeRaf);
    resizeRaf = window.requestAnimationFrame(() => {
      resizeRaf = null;
      state.chartRenderers.forEach((fn) => fn());
    });
  });

  // Sync automatically when another tab updates sportcoach_db_v1
  window.addEventListener('storage', (evt) => {
    if (evt.key === DB_KEY) {
      init();
    }
  });

  init();
})();
