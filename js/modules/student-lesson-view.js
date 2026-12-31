/*
 * SportCoach — S-02 Student Lesson View (Xem giáo án dành cho học sinh)
 *
 * Nguồn dữ liệu DUY NHẤT (khớp hoàn toàn với S-01 `js/modules/student.js` và `demon/sportcoach.html`):
 *   - Khóa localStorage: `sportcoach_db_v1` (yêu cầu `data.v === 1`)
 *   - Chỉ hiển thị giáo án có `week.status === 'published'` (không hiển thị bản nháp `'draft'`).
 *   - Khóa tiến độ hoàn thành trong `db.progress`: `${week.id}:${item.id}` = `true` (xóa key khi bỏ hoàn thành).
 *   - Không tạo database, không tạo khóa localStorage riêng, không sửa dữ liệu khác trong `sportcoach_db_v1`.
 *
 * Tái sử dụng từ V-02 (`window.SportCoachClipPreview`):
 *   - Lấy dữ liệu chuẩn bị / lỗi thường gặp / lưu ý an toàn / GLB CC0-1.0 cho 4 động tác công khai:
 *     `jumpingJacks`, `squat`, `highKnees`, `verticalJump`.
 *   - Mở rộng thêm 4 động tác còn lại có trong `db.videos` của giáo viên (`lunge`, `armCircles`, `pushUp`, `torsoTwist`)
 *     dựa trên pose và hướng dẫn trong `demon/sportcoach.html`.
 *
 * Dựng toàn bộ DOM và SVG bằng DOM API an toàn (không dùng `innerHTML` cho dữ liệu động).
 */
(function (global) {
  'use strict';

  const DB_KEY = 'sportcoach_db_v1';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const SPEED_OPTIONS = [0.5, 1, 1.5, 2];
  const VIEWER_TIMEOUT_MS = 16000;
  const SCRIPT_TIMEOUT_MS = 6000;

  /* ==================== 1. POSE DATA (ĐỦ 8 LOẠI ANIM TRONG db.videos) ==================== */
  const BASE = {
    head: [100, 36], neck: [100, 50], hip: [100, 104],
    le: [83, 77], lh: [77, 104], re: [117, 77], rh: [123, 104],
    lk: [93, 140], lf: [89, 176], rk: [107, 140], rf: [111, 176]
  };
  const POSE_KEYS = Object.keys(BASE);
  const P = overrides => Object.assign({}, BASE, overrides);

  const JACK = P({ head: [100, 30], neck: [100, 44], hip: [100, 98], le: [72, 36], lh: [54, 14], re: [128, 36], rh: [146, 14], lk: [80, 138], lf: [64, 176], rk: [120, 138], rf: [136, 176] });
  const SQ_UP = P({ le: [80, 68], lh: [58, 64], re: [120, 68], rh: [142, 64] });
  const SQ_DN = P({ head: [100, 72], neck: [100, 86], hip: [100, 136], le: [79, 90], lh: [57, 84], re: [121, 90], rh: [143, 84], lk: [79, 150], lf: [85, 176], rk: [121, 150], rf: [115, 176] });
  const LUNGE = P({ head: [100, 52], neck: [100, 66], hip: [100, 120], le: [84, 86], lh: [96, 100], re: [116, 86], rh: [104, 100], lk: [76, 142], lf: [58, 176], rk: [122, 148], rf: [140, 176] });
  const KNEE_L = P({ head: [100, 34], neck: [100, 48], hip: [100, 102], le: [78, 72], lh: [64, 90], re: [118, 66], rh: [132, 52], lk: [94, 112], lf: [86, 134], rk: [107, 142], rf: [111, 176] });
  const KNEE_R = P({ head: [100, 34], neck: [100, 48], hip: [100, 102], le: [82, 66], lh: [68, 52], re: [122, 72], rh: [136, 90], lk: [93, 142], lf: [89, 176], rk: [106, 112], rf: [114, 134] });
  const TW_L = P({ neck: [92, 50], head: [90, 36], le: [70, 60], lh: [48, 58], re: [112, 64], rh: [134, 70] });
  const TW_R = P({ neck: [108, 50], head: [110, 36], le: [88, 64], lh: [66, 70], re: [130, 60], rh: [152, 58] });
  const JUMP = P({ head: [100, 22], neck: [100, 36], hip: [100, 84], le: [76, 52], lh: [60, 34], re: [124, 52], rh: [140, 34], lk: [88, 112], lf: [80, 136], rk: [112, 112], rf: [120, 136] });
  const PU_UP = { head: [152, 116], neck: [140, 122], hip: [96, 134], le: [136, 148], lh: [140, 176], re: [132, 148], rh: [138, 176], lk: [70, 146], lf: [42, 176], rk: [68, 150], rf: [40, 176] };
  const PU_DN = { head: [154, 146], neck: [142, 152], hip: [98, 158], le: [128, 162], lh: [140, 176], re: [126, 164], rh: [138, 176], lk: [72, 164], lf: [42, 176], rk: [70, 166], rf: [40, 176] };

  const ARM_FRAMES = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const hx = 100 + Math.cos(a) * 54;
    const hy = 50 + Math.sin(a) * 54;
    const ex = 100 + Math.cos(a) * 28;
    const ey = 50 + Math.sin(a) * 28;
    ARM_FRAMES.push(P({ le: [ex - 4, ey], lh: [hx - 6, hy], re: [ex + 4, ey], rh: [hx + 6, hy] }));
  }

  const ANIM_LIBRARY = {
    jumpingJacks: {
      frames: [BASE, JACK],
      tempo: 1.1,
      phases: [{ max: 0.2, label: 'Chuẩn bị khép chân' }, { max: 0.65, label: 'Bật tách & vươn tay' }, { max: 1, label: 'Thu chân & hạ tay' }]
    },
    squat: {
      frames: [SQ_UP, SQ_DN],
      tempo: 2.2,
      phases: [{ max: 0.18, label: 'Đứng thẳng ổn định' }, { max: 0.58, label: 'Hạ hông kiểm soát' }, { max: 1, label: 'Đạp gót đứng lên' }]
    },
    lunge: {
      frames: [BASE, LUNGE],
      tempo: 2.4,
      phases: [{ max: 0.2, label: 'Chuẩn bị đứng thẳng' }, { max: 0.62, label: 'Bước & hạ gối sau' }, { max: 1, label: 'Đạp chân về đứng' }]
    },
    highKnees: {
      frames: [BASE, KNEE_L, BASE, KNEE_R],
      tempo: 0.9,
      phases: [{ max: 0.25, label: 'Nâng gối trái' }, { max: 0.5, label: 'Chuyển nhịp giữa' }, { max: 0.75, label: 'Nâng gối phải' }, { max: 1, label: 'Thu chân & cân bằng' }]
    },
    armCircles: {
      frames: ARM_FRAMES,
      tempo: 1.6,
      phases: [{ max: 0.5, label: 'Xoay mở khớp vai' }, { max: 1, label: 'Hoàn tất vòng xoay' }]
    },
    pushUp: {
      frames: [PU_UP, PU_DN],
      tempo: 2.6,
      phases: [{ max: 0.2, label: 'Giữ thân thẳng' }, { max: 0.6, label: 'Hạ ngực kiểm soát' }, { max: 1, label: 'Đẩy lên dứt khoát' }]
    },
    torsoTwist: {
      frames: [BASE, TW_L, BASE, TW_R],
      tempo: 1.8,
      phases: [{ max: 0.25, label: 'Xoay thân trái' }, { max: 0.5, label: 'Về chính giữa' }, { max: 0.75, label: 'Xoay thân phải' }, { max: 1, label: 'Thả lỏng & thở đều' }]
    },
    verticalJump: {
      frames: [BASE, SQ_DN, JUMP, BASE],
      tempo: 1.2,
      phases: [{ max: 0.25, label: 'Lấy đà khuỵu gối' }, { max: 0.55, label: 'Bật vươn thẳng lên' }, { max: 0.85, label: 'Tiếp đất êm giảm chấn' }, { max: 1, label: 'Ổn định tư thế' }]
    }
  };

  // Hướng dẫn dự phòng cho 4 anim không có trong V-02 công khai (kế thừa từ FLAWS/DRILLS trong demon/sportcoach.html)
  const EXTRA_GUIDANCE = {
    lunge: {
      prep: 'Đứng thẳng, hai chân rộng bằng hông, tay chống hông hoặc chắp trước ngực, mắt nhìn thẳng.',
      mistakes: [
        'Bước chân quá ngắn khiến gối trước vượt xa mũi chân khi hạ thấp.',
        'Đổ thân trên về trước hoặc hông bị lệch khi xuống.',
        'Để gối sau đập mạnh xuống mặt sàn.'
      ],
      safety: [
        'Hạ gối sau từ từ và dừng cách sàn khoảng 2–3 cm.',
        'Tập trên mặt sàn bằng phẳng hoặc thảm mỏng để giữ thăng bằng tốt.',
        'Đổi chân đều hai bên; dừng nếu thấy đau khớp gối.'
      ]
    },
    armCircles: {
      prep: 'Đứng chân rộng bằng vai, lưng thẳng, thả lỏng cổ vai và dang hai tay ngang vai.',
      mistakes: [
        'Vòng xoay vai quá hẹp, chưa mở hết biên độ khớp vai.',
        'Xoay quá nhanh hoặc nhún vai lên sát tai gây mỏi cổ.',
        'Nín thở khi đảo chiều chuyển động.'
      ],
      safety: [
        'Bắt đầu từ vòng nhỏ rồi mở rộng dần khi khớp đã ấm.',
        'Giữ khớp cổ tay và khuỷu tay mềm mại, không gồng cứng.',
        'Thực hiện đủ cả hai chiều ra trước và ra sau để cân bằng khớp vai.'
      ]
    },
    pushUp: {
      prep: 'Chống hai tay rộng bằng vai trên sàn hoặc bục chắc chắn, hai chân duỗi thẳng khép nhẹ, thân người tạo một đường thẳng từ đầu đến gót.',
      mistakes: [
        'Hông bị võng xuống sàn hoặc nhô quá cao khi thực hiện.',
        'Khuỷu tay mở quá rộng (> 60°) gây áp lực lớn lên khớp vai.',
        'Ngẩng đầu quá cao làm lệch trục cổ – cột sống.'
      ],
      safety: [
        'Siết nhẹ cơ bụng và cơ mông để bảo vệ cột sống thắt lưng.',
        'Nếu mới tập, có thể chống gối hoặc chống tay lên bục cao 30–40 cm.',
        'Dừng ngay nếu đau nhói cổ tay hoặc vai.'
      ]
    },
    torsoTwist: {
      prep: 'Đứng hai chân rộng bằng vai, gối hơi chùng nhẹ, hai tay dang ngang thoải mái ngang ngực.',
      mistakes: [
        'Xoay giật cục quá nhanh, chưa kiểm soát ở điểm cuối mỗi bên.',
        'Xoay cả hông và mũi chân theo thân trên thay vì giữ cố định phần dưới.',
        'Nín thở khi xoay thân.'
      ],
      safety: [
        'Giữ biên độ xoay vừa phải, không cố vặn quá mức gây căng thắt lưng.',
        'Khi thả lỏng, hít sâu khi mở ngực và thở chậm khi xoay về bên kia.',
        'Phù hợp cho giai đoạn khởi động nhẹ hoặc thả lỏng cuối buổi.'
      ]
    }
  };

  const BLOCK_META = {
    warm: { label: 'Khởi động', color: '#f5b301', cls: 'block-card--warm' },
    main: { label: 'Vận động chính', color: '#0e7a3d', cls: 'block-card--main' },
    cool: { label: 'Thả lỏng', color: '#0ea5e9', cls: 'block-card--cool' }
  };

  const CAT_CHIP_CLASS = {
    'Thể dục cơ bản': 'ok',
    'Thể lực': 'orange',
    'Điền kinh': 'blue',
    'Khởi động': 'warn',
    'Thả lỏng': 'cyan',
    'Kỹ thuật': 'purple'
  };

  const LEVEL_CHIP_CLASS = {
    'Cơ bản': 'ok',
    'Trung bình': 'warn',
    'Nâng cao': 'danger'
  };

  /* ==================== 2. TIỆN ÍCH ĐỌC/GHI DB & DOM AN TOÀN ==================== */
  function asArray(val) {
    return Array.isArray(val) ? val : [];
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function svgEl(tag, attrs, parent) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(key => {
        if (attrs[key] !== undefined && attrs[key] !== null) {
          node.setAttribute(key, String(attrs[key]));
        }
      });
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function checkIconSvg() {
    const svg = svgEl('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '3', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' });
    svgEl('path', { d: 'm4.5 12.5 5 5 10-11' }, svg);
    return svg;
  }

  function playIconSvg(kind) {
    const svg = svgEl('svg', { viewBox: '0 0 24 24', width: '15', height: '15', 'aria-hidden': 'true', focusable: 'false' });
    if (kind === 'pause') {
      svgEl('rect', { x: '6', y: '4.5', width: '4.5', height: '15', rx: '1.5', fill: 'currentColor' }, svg);
      svgEl('rect', { x: '13.5', y: '4.5', width: '4.5', height: '15', rx: '1.5', fill: 'currentColor' }, svg);
    } else {
      svgEl('path', { d: 'M7 4.5v15l13-7.5Z', fill: 'currentColor' }, svg);
    }
    return svg;
  }

  function readDatabase() {
    try {
      const raw = global.localStorage.getItem(DB_KEY);
      if (!raw) return { ok: false, reason: 'missing', db: null };
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.v !== 1 || !Array.isArray(parsed.weeks)) {
        return { ok: false, reason: 'invalid', db: null };
      }
      return { ok: true, reason: '', db: parsed };
    } catch (err) {
      console.error('[S-02] Không đọc được sportcoach_db_v1:', err);
      return { ok: false, reason: 'error', db: null };
    }
  }

  function saveProgressKey(progressKey, isDone) {
    const loaded = readDatabase();
    if (!loaded.ok || !loaded.db) {
      return { ok: false, message: 'Không thể đọc dữ liệu sportcoach_db_v1 để lưu tiến độ.' };
    }
    const db = loaded.db;
    if (!db.progress || typeof db.progress !== 'object' || Array.isArray(db.progress)) {
      db.progress = {};
    }
    if (isDone) {
      db.progress[progressKey] = true;
    } else {
      delete db.progress[progressKey];
    }
    try {
      global.localStorage.setItem(DB_KEY, JSON.stringify(db));
      return { ok: true, db };
    } catch (err) {
      console.error('[S-02] Không ghi được tiến độ vào localStorage:', err);
      return { ok: false, message: 'Trình duyệt không cho phép lưu vào localStorage (có thể bộ nhớ đầy).' };
    }
  }

  function getPublishedWeeks(db) {
    return asArray(db.weeks)
      .filter(week => week && week.status === 'published' && week.id)
      .slice()
      .sort((a, b) => String(a.id || '').localeCompare(String(b.id || ''), 'vi', { numeric: true }));
  }

  function getV02MoveMap() {
    const map = Object.create(null);
    if (global.SportCoachClipPreview && typeof global.SportCoachClipPreview.getMoves === 'function') {
      try {
        global.SportCoachClipPreview.getMoves().forEach(m => {
          if (m && m.id) map[m.id] = m;
        });
      } catch (err) {}
    }
    return map;
  }

  function progressKeyOf(weekId, itemId) {
    return String(weekId) + ':' + String(itemId);
  }

  function formatElapsed(sec) {
    const total = Math.max(0, Math.floor(sec));
    return Math.floor(total / 60) + ':' + String(total % 60).padStart(2, '0');
  }

  function showToast(msg) {
    const zone = document.getElementById('toastZone');
    if (!zone) return;
    const t = el('div', 'toast', msg);
    zone.appendChild(t);
    global.setTimeout(() => t.remove(), 2500);
  }

  /* ==================== 3. CANVAS 2D ENGINE (MỌI ĐỘNG TÁC) ==================== */
  const easeIO = x => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);

  function lerpPose(a, b, f) {
    const out = {};
    for (let i = 0; i < POSE_KEYS.length; i++) {
      const k = POSE_KEYS[i];
      out[k] = [a[k][0] + (b[k][0] - a[k][0]) * f, a[k][1] + (b[k][1] - a[k][1]) * f];
    }
    return out;
  }

  function drawPoseFrame(ctx, w, h, animKey, progress) {
    const spec = ANIM_LIBRARY[animKey] || ANIM_LIBRARY.jumpingJacks;
    const frames = spec.frames;
    const clamped = Math.max(0, Math.min(0.9999, progress));
    const scaled = clamped * frames.length;
    const idx = Math.floor(scaled) % frames.length;
    const pose = lerpPose(frames[idx], frames[(idx + 1) % frames.length], easeIO(scaled - Math.floor(scaled)));

    const s = Math.min(w, h) / 212;
    const ox = (w - 200 * s) / 2;
    const oy = (h - 200 * s) / 2;
    const X = pt => [ox + pt[0] * s, oy + pt[1] * s];

    ctx.clearRect(0, 0, w, h);
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#f4f9ee');
    bg.addColorStop(1, '#dcead2');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Đường lưới tham chiếu tư thế
    ctx.save();
    ctx.strokeStyle = 'rgba(12, 43, 24, 0.08)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.moveTo(ox + 100 * s, oy + 12 * s);
    ctx.lineTo(ox + 100 * s, oy + 186 * s);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = 'rgba(14, 122, 61, 0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ox + 100 * s, oy + 186 * s, 72 * s, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, oy + 186 * s);
    ctx.lineTo(w, oy + 186 * s);
    ctx.stroke();

    // Bóng đổ co giãn theo độ cao hông
    const lift = Math.max(0, 104 - pose.hip[1]);
    const shScale = Math.max(0.55, 1 - lift * 0.012);
    ctx.fillStyle = 'rgba(18, 36, 24, 0.16)';
    ctx.beginPath();
    ctx.ellipse(ox + 100 * s, oy + 184 * s, 44 * s * shScale, 6.5 * s * shScale, 0, 0, Math.PI * 2);
    ctx.fill();

    const seg = (start, pts, cw, col) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = cw * s;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      const sPt = X(start);
      ctx.moveTo(sPt[0], sPt[1]);
      for (let i = 0; i < pts.length; i++) {
        const bPt = X(pts[i]);
        ctx.lineTo(bPt[0], bPt[1]);
      }
      ctx.stroke();
    };

    seg(pose.hip, [pose.lk, pose.lf], 7, '#0e7a3d');
    seg(pose.hip, [pose.rk, pose.rf], 7, '#0e7a3d');
    seg(pose.neck, [pose.hip], 8.5, '#123524');
    seg(pose.neck, [pose.le, pose.lh], 6.5, '#0e7a3d');
    seg(pose.neck, [pose.re, pose.rh], 6.5, '#0e7a3d');

    [pose.lk, pose.rk, pose.le, pose.re].forEach(pt => {
      const j = X(pt);
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#0a5c2e';
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.arc(j[0], j[1], 3 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    const head = X(pose.head);
    ctx.fillStyle = '#123524';
    ctx.beginPath();
    ctx.arc(head[0], head[1], 11.5 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a3e635';
    ctx.lineWidth = 3.2 * s;
    ctx.beginPath();
    ctx.arc(head[0], head[1], 11.5 * s, -2.4, -0.7);
    ctx.stroke();

    const hip = X(pose.hip);
    ctx.fillStyle = '#f4632e';
    ctx.beginPath();
    ctx.arc(hip[0], hip[1], 3.7 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  function getPhaseLabel(animKey, progress) {
    const phases = (ANIM_LIBRARY[animKey] || ANIM_LIBRARY.jumpingJacks).phases || [];
    for (let i = 0; i < phases.length; i++) {
      if (progress <= phases[i].max) return phases[i].label;
    }
    return 'Đang mô phỏng';
  }

  /* ==================== 4. LESSON MODEL HELPERS ==================== */
  function flattenWeekItems(week, videos) {
    const result = [];
    const videoMap = new Map(asArray(videos).map(v => [String(v.id), v]));
    asArray(week.blocks).forEach(block => {
      asArray(block.items).forEach(item => {
        const video = videoMap.get(String(item.videoId)) || null;
        result.push({
          key: progressKeyOf(week.id, item.id),
          weekId: week.id,
          blockId: block.id,
          blockType: block.type || 'main',
          blockTitle: block.title || 'Nội dung tập',
          blockMins: Number(block.mins) || 0,
          item,
          video
        });
      });
    });
    return result;
  }

  function buildMoveGuide(entry, v02Map) {
    const video = entry.video;
    const animKey = video && ANIM_LIBRARY[video.anim] ? video.anim : 'jumpingJacks';
    const v02 = v02Map[animKey] || null;
    const extra = EXTRA_GUIDANCE[animKey] || null;

    const title = (video && video.title) || entry.item.title || entry.item.name || entry.item.videoId || 'Động tác';
    const tempo = (video && Number(video.tempo) > 0) ? Number(video.tempo) : (ANIM_LIBRARY[animKey].tempo || 1.5);
    const desc = (video && video.desc) || (v02 && v02.desc) || 'Thực hiện đúng tư thế và nhịp độ theo hướng dẫn của giáo viên.';
    const steps = asArray(video && video.steps).length
      ? asArray(video.steps)
      : (v02 ? asArray(v02.steps) : ['Thực hiện chậm rãi theo nhịp đếm, giữ lưng thẳng và kiểm soát biên độ.']);

    const prep = (v02 && v02.prep)
      || (extra && extra.prep)
      || 'Đứng ở vị trí thoáng đãng, giữ lưng thẳng tự nhiên, thả lỏng vai và kiểm soát hơi thở.';

    const mistakes = (v02 && asArray(v02.mistakes).length ? v02.mistakes : (extra ? extra.mistakes : []))
      .slice();
    if (!mistakes.length) {
      mistakes.push('Thực hiện quá vội vàng, không hoàn thành hết biên độ động tác.');
    }

    const safety = (v02 && asArray(v02.safety).length ? v02.safety : (extra ? extra.safety : []))
      .slice();
    if (!safety.length) {
      safety.push('Khởi động kỹ trước buổi tập và dừng lại nếu cảm thấy đau bất thường.');
    }

    return {
      animKey,
      title,
      cat: (video && video.cat) || 'Thể dục cơ bản',
      level: (video && video.level) || 'Cơ bản',
      dur: (video && Number(video.dur)) || 0,
      tempo,
      desc,
      prep,
      steps,
      mistakes,
      safety,
      glbUrl: (v02 && v02.glbUrl) || null,
      glbSourceLabel: (v02 && v02.glbSourceLabel) || '',
      glbLicense: (v02 && v02.glbLicense) || '',
      glbRepoUrl: (v02 && v02.glbRepoUrl) || '',
      moveAtlasUrl: (v02 && v02.moveAtlasUrl) || '',
      reusedV02: Boolean(v02)
    };
  }

  function getWeekProgressCounts(week, progress) {
    let total = 0;
    let done = 0;
    asArray(week.blocks).forEach(block => {
      asArray(block.items).forEach(item => {
        total += 1;
        if (progress && progress[progressKeyOf(week.id, item.id)]) {
          done += 1;
        }
      });
    });
    return { total, done, percent: total ? Math.round((done / total) * 100) : 0 };
  }

  function buildCourtZones(week, flatItems) {
    const byType = { warm: [], main: [], cool: [] };
    flatItems.forEach(entry => {
      if (byType[entry.blockType]) byType[entry.blockType].push(entry);
      else byType.main.push(entry);
    });

    const warmBlock = asArray(week.blocks).find(b => b.type === 'warm');
    const mainBlock = asArray(week.blocks).find(b => b.type === 'main');
    const coolBlock = asArray(week.blocks).find(b => b.type === 'cool');

    return [
      {
        id: 'zone-warm',
        label: 'Khu khởi động',
        tag: (warmBlock ? warmBlock.title : 'Khởi động') + (warmBlock && warmBlock.mins ? ' · ' + warmBlock.mins + ' phút' : ''),
        color: '#f5b301',
        cx: 138, cy: 170,
        desc: 'Khu vực tập trung đầu buổi theo hàng ngang, giữ khoảng cách 1 sải tay mỗi học sinh để xoay khớp và làm nóng toàn thân.',
        tip: 'Gợi ý: Giáo viên đứng phía trước 3–4 m để cả lớp quan sát rõ nhịp khởi động.',
        entries: byType.warm
      },
      {
        id: 'zone-main',
        label: 'Khu vận động chính',
        tag: (mainBlock ? mainBlock.title : 'Vận động chính') + (mainBlock && mainBlock.mins ? ' · ' + mainBlock.mins + ' phút' : ''),
        color: '#0e7a3d',
        cx: 360, cy: 170,
        desc: 'Trọng tâm buổi học (' + (week.theme || week.label) + '). Bố trí học sinh xen kẽ dạng bàn cờ, mỗi ô cách nhau tối thiểu 1.5–2 m để thực hiện động tác an toàn.',
        tip: 'Gợi ý: Kiểm tra mặt sân khô ráo, không có vật cản trước các động tác bật nhảy hoặc bước chùng.',
        entries: byType.main
      },
      {
        id: 'zone-cool',
        label: 'Khu thả lỏng',
        tag: (coolBlock ? coolBlock.title : 'Thả lỏng') + (coolBlock && coolBlock.mins ? ' · ' + coolBlock.mins + ' phút' : ''),
        color: '#0ea5e9',
        cx: 582, cy: 170,
        desc: 'Khu vực râm mát cuối buổi để vặn mình nhẹ, giãn cơ và hít thở sâu đưa nhịp tim trở về trạng thái ổn định.',
        tip: 'Gợi ý: Nhắc học sinh hít sâu 4 giây – thở ra chậm 6 giây sau bài tập chính.',
        entries: byType.cool
      },
      {
        id: 'zone-teacher',
        label: 'Vị trí giáo viên',
        tag: 'Quan sát & hướng dẫn',
        color: '#f4632e',
        cx: 360, cy: 52,
        desc: 'Góc quan sát trung tâm bao quát cả 3 khu vực sân, thuận tiện nhắc tư thế, điều chỉnh nhịp độ và hỗ trợ kịp thời cho học sinh.',
        tip: 'Lưu ý: Đứng chếch góc 45° khi quan sát tư thế Squat, Lunge hoặc Chống đẩy để dễ kiểm tra trục lưng.',
        entries: []
      },
      {
        id: 'zone-safety',
        label: 'Điểm nước & an toàn',
        tag: 'Hỗ trợ & nghỉ ngắn',
        color: '#8b5cf6',
        cx: 360, cy: 294,
        desc: 'Khu vực đặt bình nước cá nhân, khăn lau và bộ sơ cứu cơ bản. Học sinh nghỉ 30–45 giây tại đây nếu chóng mặt hoặc mỏi khớp.',
        tip: 'An toàn: Báo ngay cho giáo viên khi có cảm giác đau nhói khớp hoặc hụt hơi kéo dài.',
        entries: []
      }
    ];
  }

  /* ==================== 5. MAIN CONTROLLER ==================== */
  function createLessonViewController() {
    const root = document.getElementById('lessonApp');
    if (!root) return null;

    const state = {
      db: null,
      v02Map: getV02MoveMap(),
      publishedWeeks: [],
      weekId: null,
      selectedKey: null,
      selectedZoneId: 'zone-main',
      viewerMode: 'canvas', // 'model3d' | 'canvas'
      playing: true,
      speed: 1,
      elapsed: 0,
      reps: 0,
      lastTime: 0,
      rafId: null,
      lastFrameNow: 0,
      resizeObs: null,
      modelReady: false,
      modelLoadedUrl: '',
      modelFailedUrls: new Set(),
      modelScriptFailed: false,
      modelTimer: null,
      modelDuration: 0,
      lastPlayingUi: null,
      lastSecUi: -1,
      lastRepUi: -1,
      lastPhaseUi: '',
      lastPctUi: -1,
      refs: {}
    };

    function readQueryParams() {
      try {
        const p = new URLSearchParams(global.location.search || '');
        return { week: (p.get('week') || '').trim(), item: (p.get('item') || '').trim() };
      } catch (err) {
        return { week: '', item: '' };
      }
    }

    function prefersReducedMotion() {
      try {
        return Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
      } catch (err) {
        return false;
      }
    }

    function stopAnimLoop() {
      if (state.rafId !== null) {
        global.cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }
    }

    function clearModelTimer() {
      if (state.modelTimer) {
        global.clearTimeout(state.modelTimer);
        state.modelTimer = null;
      }
    }

    function cleanupViewer() {
      stopAnimLoop();
      clearModelTimer();
      if (state.resizeObs) {
        state.resizeObs.disconnect();
        state.resizeObs = null;
      }
    }

    function getCurrentWeek() {
      return state.publishedWeeks.find(w => String(w.id) === String(state.weekId)) || null;
    }

    function getCurrentEntries(week) {
      return week ? flattenWeekItems(week, state.db.videos) : [];
    }

    function getSelectedEntry(entries) {
      if (!entries.length) return null;
      return entries.find(e => e.key === state.selectedKey) || entries[0];
    }

    function showInlineAlert(msg, isError) {
      const box = state.refs.inlineAlert;
      if (!box) return;
      if (!msg) {
        box.hidden = true;
        box.textContent = '';
        return;
      }
      box.textContent = msg;
      box.className = 'inline-alert' + (isError ? ' inline-alert--error' : '');
      box.hidden = false;
    }

    function renderEmptyOrError(title, desc, showRetry) {
      cleanupViewer();
      root.replaceChildren();
      const card = el('section', 'state-card state-card--warn');
      card.setAttribute('role', 'alert');
      card.appendChild(el('h2', '', title));
      card.appendChild(el('p', '', desc));
      const actions = el('div', 'state-actions');
      const openApp = el('a', 'btn btn-p', 'Mở ứng dụng SportCoach');
      openApp.href = '../demon/sportcoach.html';
      const backDash = el('a', 'btn btn-g', 'Về Dashboard học sinh (S-01)');
      backDash.href = 'student-dashboard.html';
      actions.appendChild(openApp);
      actions.appendChild(backDash);
      if (showRetry) {
        const retry = el('button', 'btn btn-g', 'Tải lại');
        retry.type = 'button';
        retry.addEventListener('click', loadAndRender);
        actions.appendChild(retry);
      }
      card.appendChild(actions);
      root.appendChild(card);
    }

    function updatePlayerTelemetry(guide) {
      const refs = state.refs;
      if (!refs.playBtn) return;

      const dur = state.viewerMode === 'model3d' && state.modelDuration > 0
        ? state.modelDuration
        : guide.tempo;

      let progress = 0;
      if (state.viewerMode === 'model3d' && refs.modelViewer && state.modelReady) {
        const ct = Number(refs.modelViewer.currentTime);
        progress = Number.isFinite(ct) && dur > 0 ? ((ct % dur) + dur) % dur / dur : 0;
      } else {
        progress = dur > 0 ? ((state.elapsed % dur) / dur) : 0;
      }

      const sec = Math.max(0, Math.floor(state.elapsed));
      if (refs.elapsedTime && sec !== state.lastSecUi) {
        state.lastSecUi = sec;
        refs.elapsedTime.textContent = formatElapsed(state.elapsed);
      }
      if (refs.tempoLabel) {
        refs.tempoLabel.textContent = dur.toFixed(1) + 's / nhịp';
      }
      if (refs.repValue && state.reps !== state.lastRepUi) {
        state.lastRepUi = state.reps;
        refs.repValue.textContent = String(state.reps);
      }
      const phase = getPhaseLabel(guide.animKey, progress);
      if (refs.phaseLabel && phase !== state.lastPhaseUi) {
        state.lastPhaseUi = phase;
        refs.phaseLabel.textContent = phase;
      }
      if (refs.scrub) {
        const pct = Math.round(progress * 100);
        if (document.activeElement !== refs.scrub) {
          refs.scrub.value = String(Math.round(progress * 1000));
        }
        if (pct !== state.lastPctUi) {
          state.lastPctUi = pct;
          refs.scrub.style.setProperty('--fill', pct + '%');
        }
      }
      if (state.lastPlayingUi !== state.playing) {
        state.lastPlayingUi = state.playing;
        refs.playBtn.replaceChildren(playIconSvg(state.playing ? 'pause' : 'play'), el('span', '', state.playing ? 'Tạm dừng' : 'Phát'));
        refs.playBtn.setAttribute('aria-label', state.playing ? 'Tạm dừng mô phỏng' : 'Phát mô phỏng');
        if (refs.stateBadge) {
          refs.stateBadge.textContent = state.playing ? 'Đang phát' : 'Tạm dừng';
          refs.stateBadge.className = 'chip ' + (state.playing ? 'ok' : 'warn');
        }
      }
    }

    function resizeCanvas() {
      const cv = state.refs.canvas;
      if (!cv || state.viewerMode !== 'canvas') return;
      const rect = cv.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;
      const dpr = Math.min(global.devicePixelRatio || 1, 2);
      cv.width = Math.round(rect.width * dpr);
      cv.height = Math.round(rect.height * dpr);
      const ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (state.currentGuide) {
        drawPoseFrame(ctx, rect.width, rect.height, state.currentGuide.animKey, ((state.elapsed % state.currentGuide.tempo) / state.currentGuide.tempo));
      }
    }

    function tickLoop(now) {
      state.rafId = null;
      const guide = state.currentGuide;
      if (!guide || document.hidden) return;

      const dt = Math.min(Math.max((now - state.lastFrameNow) / 1000, 0), 0.15);
      state.lastFrameNow = now;

      if (state.viewerMode === 'canvas') {
        if (state.playing) {
          state.elapsed += dt * state.speed;
          state.reps = Math.floor(state.elapsed / guide.tempo);
        }
        const cv = state.refs.canvas;
        if (cv) {
          const rect = cv.getBoundingClientRect();
          if (rect.width > 2 && rect.height > 2) {
            drawPoseFrame(cv.getContext('2d'), rect.width, rect.height, guide.animKey, (state.elapsed % guide.tempo) / guide.tempo);
          }
        }
        updatePlayerTelemetry(guide);
      } else if (state.viewerMode === 'model3d' && state.modelReady && state.refs.modelViewer) {
        const mv = state.refs.modelViewer;
        if (state.playing) {
          state.elapsed += dt * state.speed;
          const dur = (typeof mv.duration === 'number' && mv.duration > 0) ? mv.duration : guide.tempo;
          state.modelDuration = dur;
          const cur = (typeof mv.currentTime === 'number' && Number.isFinite(mv.currentTime)) ? mv.currentTime : 0;
          if (cur + 0.05 < state.lastTime && state.lastTime > dur * 0.45) {
            state.reps += 1;
          }
          state.lastTime = cur;
        }
        updatePlayerTelemetry(guide);
      }

      if (state.playing) {
        state.rafId = global.requestAnimationFrame(tickLoop);
      }
    }

    function ensureLoop() {
      if (state.rafId !== null || !state.playing || document.hidden) return;
      state.lastFrameNow = performance.now();
      state.rafId = global.requestAnimationFrame(tickLoop);
    }

    function applyViewerMode(mode) {
  const guide = state.currentGuide;
  if (!guide) return;

  const can3d = Boolean(guide.glbUrl)
    && !state.modelScriptFailed
    && !state.modelFailedUrls.has(guide.glbUrl);

  const canMoveAtlas = Boolean(guide.moveAtlasUrl);

  let next = 'canvas';

  if (mode === 'moveatlas' && canMoveAtlas) {
    next = 'moveatlas';
  } else if (mode === 'model3d' && can3d) {
    next = 'model3d';
  }

  state.viewerMode = next;
  state.lastPlayingUi = null;

  const refs = state.refs;

  // Cập nhật trạng thái các nút chế độ
  if (refs.modeBtnMoveAtlas) {
    refs.modeBtnMoveAtlas.disabled = !canMoveAtlas;
    refs.modeBtnMoveAtlas.classList.toggle('active', next === 'moveatlas');
    refs.modeBtnMoveAtlas.setAttribute('aria-pressed', String(next === 'moveatlas'));
  }

  if (refs.modeBtn3d) {
    refs.modeBtn3d.disabled = !can3d;
    refs.modeBtn3d.classList.toggle('active', next === 'model3d');
    refs.modeBtn3d.setAttribute('aria-pressed', String(next === 'model3d'));
  }

  if (refs.modeBtnCanvas) {
    refs.modeBtnCanvas.classList.toggle('active', next === 'canvas');
    refs.modeBtnCanvas.setAttribute('aria-pressed', String(next === 'canvas'));
  }

  // Cập nhật ghi chú
  if (refs.modeNote) {
    if (next === 'moveatlas') {
      refs.modeNote.textContent = 'Đang hiển thị mô hình chuyển động từ MoveAtlas.';
    } else if (next === 'model3d') {
      refs.modeNote.textContent = 'Tái sử dụng mô hình 3D GLB từ V-02 · Có thể kéo để xoay.';
    } else if (can3d || canMoveAtlas) {
      refs.modeNote.textContent = 'Đang dùng Canvas 2D dự phòng. Bạn có thể chọn chế độ 3D hoặc MoveAtlas nếu có dữ liệu.';
    } else {
      refs.modeNote.textContent = 'Mô phỏng Canvas 2D cục bộ.';
    }
  }

  // Ẩn/hiện khu vực hiển thị
  if (refs.mvWrap) refs.mvWrap.hidden = next !== 'model3d';
  if (refs.canvas) refs.canvas.hidden = next !== 'canvas';
  if (refs.embedWrap) refs.embedWrap.hidden = next !== 'moveatlas';

  // Dừng bộ đếm và vòng lặp mô phỏng cũ
  clearModelTimer();
  stopAnimLoop();

  // Đặt trạng thái phát về tạm dừng khi đổi chế độ
  state.playing = false;

  if (refs.modelViewer && typeof refs.modelViewer.pause === 'function') {
    try {
      refs.modelViewer.pause();
    } catch (err) {}
  }

  // Chế độ MoveAtlas
  if (next === 'moveatlas') {
    if (refs.moveAtlasFrame) {
      refs.moveAtlasFrame.title = 'MoveAtlas 3D — ' + guide.title;

      const currentSrc = refs.moveAtlasFrame.getAttribute('src') || '';
      if (currentSrc !== guide.moveAtlasUrl) {
        refs.moveAtlasFrame.setAttribute('src', guide.moveAtlasUrl);
      }
    }

    updatePlayerTelemetry(guide);
    return;
  }

  // Chế độ Canvas 2D
  if (next === 'canvas') {
    resizeCanvas();
    updatePlayerTelemetry(guide);
    ensureLoop();
    return;
  }

  // Chế độ 3D GLB
  if (next === 'model3d' && refs.modelViewer) {
    state.modelReady = false;
    state.modelDuration = guide.tempo;
    state.lastTime = 0;

    if (refs.mvLoading) refs.mvLoading.hidden = false;
    if (refs.mvLoadingText) {
      refs.mvLoadingText.textContent = 'Đang tải mô hình 3D (' + guide.title + ')...';
    }

    const beginLoad = () => {
      if (state.viewerMode !== 'model3d') return;

      clearModelTimer();

      if (state.modelLoadedUrl === guide.glbUrl && refs.modelViewer.loaded) {
        onModelLoaded();
        return;
      }

      state.modelLoadedUrl = guide.glbUrl;
      refs.modelViewer.setAttribute('src', guide.glbUrl);
      refs.modelViewer.timeScale = state.speed;

      state.modelTimer = global.setTimeout(() => {
        if (!state.modelReady && state.viewerMode === 'model3d') {
          state.modelFailedUrls.add(guide.glbUrl);
          showInlineAlert(
            'Tải mô hình 3D quá thời gian chờ — đã chuyển về Canvas 2D dự phòng.',
            false
          );
          applyViewerMode('canvas');
        }
      }, VIEWER_TIMEOUT_MS);
    };

    const defined = global.customElements
      && typeof global.customElements.get === 'function'
      ? Boolean(global.customElements.get('model-viewer'))
      : true;

    if (defined) {
      beginLoad();
    } else {
      let done = false;

      state.modelTimer = global.setTimeout(() => {
        if (done) return;

        done = true;
        state.modelScriptFailed = true;

        showInlineAlert(
          'Không tải được thư viện model-viewer — đã dùng Canvas 2D dự phòng.',
          false
        );

        applyViewerMode('canvas');
      }, SCRIPT_TIMEOUT_MS);

      global.customElements.whenDefined('model-viewer').then(() => {
        if (done) return;

        done = true;
        beginLoad();
      });
    }
  }
}

    function onModelLoaded() {
      clearModelTimer();
      const mv = state.refs.modelViewer;
      const guide = state.currentGuide;
      if (!mv || !guide || state.viewerMode !== 'model3d') return;

      state.modelReady = true;
      if (state.refs.mvLoading) state.refs.mvLoading.hidden = true;
      if (Array.isArray(mv.availableAnimations) && mv.availableAnimations.length > 0) {
        mv.animationName = mv.availableAnimations[0];
      }
      if (typeof mv.duration === 'number' && mv.duration > 0) {
        state.modelDuration = mv.duration;
      }
      try {
        mv.currentTime = 0;
        mv.timeScale = state.speed;
        if (state.playing && typeof mv.play === 'function') mv.play();
        else if (typeof mv.pause === 'function') mv.pause();
      } catch (err) {}
      state.lastTime = 0;
      state.elapsed = 0;
      state.reps = 0;
      updatePlayerTelemetry(guide);
      ensureLoop();
    }

    function toggleCompletion(entry, rerenderAfter) {
      const progress = state.db.progress && typeof state.db.progress === 'object' ? state.db.progress : {};
      const nextDone = !progress[entry.key];
      const res = saveProgressKey(entry.key, nextDone);
      if (!res.ok) {
        showInlineAlert(res.message, true);
        return false;
      }
      state.db = res.db;
      showInlineAlert('', false);
      showToast(nextDone
        ? 'Đã lưu hoàn thành động tác — đã đồng bộ với S-01.'
        : 'Đã bỏ đánh dấu hoàn thành động tác.');
      if (rerenderAfter) renderWorkspace();
      return true;
    }

    function renderCourtSection(week, entries) {
      const zones = buildCourtZones(week, entries);
      if (!zones.some(z => z.id === state.selectedZoneId)) {
        state.selectedZoneId = zones[1] ? zones[1].id : zones[0].id;
      }

      const section = el('section', 'card court-section');
      section.setAttribute('aria-labelledby', 'courtHeading');

      const head = el('div', 'court-head');
      const headLeft = el('div');
      const h2 = el('h2', '', 'Sơ đồ sân tập trực quan');
      h2.id = 'courtHeading';
      headLeft.appendChild(h2);
      headLeft.appendChild(el('p', '', 'Chọn từng khu vực hoặc điểm đánh dấu trên sân để xem hướng dẫn vị trí và danh sách bài tập thực tế của ' + (week.label || 'giáo án này') + '.'));
      head.appendChild(headLeft);

      const legend = el('div', 'court-legend');
      zones.forEach(z => {
        const li = el('span', 'legend-item');
        const sw = el('i', 'legend-swatch');
        sw.style.background = z.color;
        li.appendChild(sw);
        li.appendChild(document.createTextNode(z.label));
        legend.appendChild(li);
      });
      head.appendChild(legend);
      section.appendChild(head);

      const grid = el('div', 'court-grid');
      const svgWrap = el('div', 'court-svg-wrap');
      const svg = svgEl('svg', { class: 'court-svg', viewBox: '0 0 720 340', role: 'group', 'aria-label': 'Sơ đồ sân tập Giáo dục thể chất gồm 5 khu vực tương tác' });

      // Nền sân tập
      svgEl('rect', { x: '0', y: '0', width: '720', height: '340', fill: '#e6f1df' }, svg);
      svgEl('rect', { x: '24', y: '22', width: '672', height: '296', rx: '18', fill: '#d6ead0', stroke: '#0e7a3d', 'stroke-width': '3' }, svg);
      // 3 phân khu chính
      svgEl('rect', { x: '44', y: '86', width: '188', height: '168', rx: '12', fill: '#fff4cf', 'fill-opacity': '0.9', stroke: '#d49a00', 'stroke-width': '2', 'stroke-dasharray': '7 5' }, svg);
      svgEl('rect', { x: '252', y: '86', width: '216', height: '168', rx: '12', fill: '#e6f6e9', 'fill-opacity': '0.95', stroke: '#0e7a3d', 'stroke-width': '2.2' }, svg);
      svgEl('rect', { x: '488', y: '86', width: '188', height: '168', rx: '12', fill: '#e2f4fc', 'fill-opacity': '0.92', stroke: '#0ea5e9', 'stroke-width': '2', 'stroke-dasharray': '7 5' }, svg);

      // Nhãn vùng
      const addLabel = (x, y, txt, col) => {
        const t = svgEl('text', { x, y, 'text-anchor': 'middle', 'font-size': '11.5', 'font-weight': '800', fill: col, 'font-family': 'Be Vietnam Pro, sans-serif' }, svg);
        t.textContent = txt;
      };
      addLabel(138, 108, '1. KHỞI ĐỘNG', '#8a4b00');
      addLabel(360, 108, '2. VẬN ĐỘNG CHÍNH', '#0a5c2e');
      addLabel(582, 108, '3. THẢ LỎNG', '#0369a1');

      // Mũi tên luân chuyển
      const drawArrow = (x1, x2) => {
        svgEl('line', { x1, y1: '170', x2, y2: '170', stroke: '#0c2b18', 'stroke-opacity': '0.35', 'stroke-width': '2.5', 'stroke-dasharray': '4 4' }, svg);
        svgEl('polygon', { points: `${x2},164 ${x2 + 8},170 ${x2},176`, fill: '#0c2b18', opacity: '0.35' }, svg);
      };
      drawArrow(234, 244);
      drawArrow(470, 480);

      // Chấm lưới vị trí học sinh trong khu vận động chính (tối thiểu 1.5–2 m)
      [[300, 145], [360, 145], [420, 145], [300, 210], [360, 210], [420, 210]].forEach(([px, py]) => {
        svgEl('circle', { cx: px, cy: py, r: '6', fill: '#0e7a3d', 'fill-opacity': '0.25', stroke: '#0e7a3d', 'stroke-opacity': '0.5', 'stroke-width': '1.2' }, svg);
      });

      const infoBox = el('aside', 'court-info-box');
      infoBox.setAttribute('aria-live', 'polite');

      const updateInfoBox = zoneId => {
        const z = zones.find(item => item.id === zoneId) || zones[0];
        state.selectedZoneId = z.id;

        svg.querySelectorAll('.court-hotspot').forEach(node => {
          const sel = node.dataset.zoneId === z.id;
          node.classList.toggle('is-selected', sel);
          node.setAttribute('aria-pressed', String(sel));
        });
        section.querySelectorAll('.zone-pill').forEach(btn => {
          const sel = btn.dataset.zoneId === z.id;
          btn.classList.toggle('active', sel);
          btn.setAttribute('aria-pressed', String(sel));
        });

        infoBox.replaceChildren();
        const top = el('div');
        top.appendChild(el('span', 'court-info-tag', z.tag));
        top.appendChild(el('h3', '', z.label));
        top.appendChild(el('p', '', z.desc));

        if (z.entries.length) {
          const ul = el('ul', 'court-station-list');
          z.entries.forEach(en => {
            const li = el('li');
            const name = (en.video && en.video.title) || en.item.videoId || 'Động tác';
            li.appendChild(el('span', '', name));
            const openBtn = el('button', 'btn btn-g btn-sm', 'Xem');
            openBtn.type = 'button';
            openBtn.addEventListener('click', () => {
              selectEntry(en.key, true);
            });
            li.appendChild(openBtn);
            ul.appendChild(li);
          });
          top.appendChild(ul);
        }
        infoBox.appendChild(top);

        const tip = el('p', '');
        tip.style.fontSize = '12px';
        tip.style.padding = '9px 11px';
        tip.style.borderRadius = '10px';
        tip.style.background = '#eef5e8';
        tip.style.color = '#182420';
        tip.style.fontWeight = '600';
        tip.textContent = z.tip;
        infoBox.appendChild(tip);
      };

      zones.forEach(z => {
        const g = svgEl('g', {
          class: 'court-hotspot' + (z.id === state.selectedZoneId ? ' is-selected' : ''),
          transform: `translate(${z.cx},${z.cy})`,
          role: 'button',
          tabindex: '0',
          'aria-label': z.label + ': ' + z.tag,
          'aria-pressed': String(z.id === state.selectedZoneId)
        }, svg);
        g.dataset.zoneId = z.id;
        svgEl('circle', { class: 'spot-ring', r: '26', fill: z.color, opacity: '0.2' }, g);
        svgEl('circle', { class: 'spot-body', r: '18', fill: z.color, stroke: '#ffffff', 'stroke-width': '3' }, g);
        const countTxt = z.entries.length ? String(z.entries.length) : (z.id === 'zone-teacher' ? 'GV' : '+');
        const txt = svgEl('text', { x: '0', y: '5', 'text-anchor': 'middle', 'font-size': '12', 'font-weight': '800', fill: '#ffffff', 'font-family': 'Be Vietnam Pro, sans-serif' }, g);
        txt.textContent = countTxt;

        const activate = () => updateInfoBox(z.id);
        g.addEventListener('click', activate);
        g.addEventListener('keydown', evt => {
          if (evt.key === 'Enter' || evt.key === ' ') {
            evt.preventDefault();
            activate();
          }
        });
      });

      svgWrap.appendChild(svg);
      grid.appendChild(svgWrap);
      grid.appendChild(infoBox);
      section.appendChild(grid);

      const pillRow = el('div', 'court-zone-pills');
      pillRow.setAttribute('role', 'group');
      pillRow.setAttribute('aria-label', 'Chọn nhanh khu vực sân tập');
      zones.forEach(z => {
        const btn = el('button', 'zone-pill' + (z.id === state.selectedZoneId ? ' active' : ''), z.label);
        btn.type = 'button';
        btn.dataset.zoneId = z.id;
        btn.setAttribute('aria-pressed', String(z.id === state.selectedZoneId));
        btn.addEventListener('click', () => updateInfoBox(z.id));
        pillRow.appendChild(btn);
      });
      section.appendChild(pillRow);

      updateInfoBox(state.selectedZoneId);
      return section;
    }

    function selectEntry(entryKey, scrollToDetail) {
      state.selectedKey = entryKey;
      state.elapsed = 0;
      state.reps = 0;
      state.lastTime = 0;
      state.lastPlayingUi = null;
      state.lastSecUi = -1;
      state.lastRepUi = -1;
      state.lastPhaseUi = '';
      state.lastPctUi = -1;
      renderWorkspace();
      if (scrollToDetail && state.refs.detailPanel) {
        state.refs.detailPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    function renderWorkspace() {
      cleanupViewer();
      state.refs = {};

      const week = getCurrentWeek();
      if (!week) {
        renderEmptyOrError(
          'Chưa có giáo án nào được xuất bản',
          'Giáo viên chưa xuất bản giáo án cho học sinh. Các giáo án ở trạng thái bản nháp (draft) sẽ không hiển thị tại màn hình này.',
          false
        );
        return;
      }

      const entries = getCurrentEntries(week);
      const selected = getSelectedEntry(entries);
      if (selected) state.selectedKey = selected.key;
      const progress = state.db.progress && typeof state.db.progress === 'object' ? state.db.progress : {};
      const counts = getWeekProgressCounts(week, progress);
      const totalMins = asArray(week.blocks).reduce((sum, b) => sum + (Number(b.mins) || 0), 0);
      const student = (state.db.users && state.db.users.student) || {};

      root.replaceChildren();

      // Toolbar chọn tuần học đã xuất bản
      const toolbar = el('div', 'lesson-toolbar');
      const titleBox = el('div');
      titleBox.appendChild(el('span', 'eyebrow', 'Khu vực học sinh · Giáo án đã xuất bản'));
      titleBox.appendChild(el('h1', '', 'Xem bài học & thực hành'));
      const who = [student.name, student.className || week.class].filter(Boolean).join(' · ');
      titleBox.appendChild(el('p', 'toolbar-sub', who ? 'Học sinh: ' + who : 'Chỉ hiển thị các giáo án có trạng thái đã xuất bản (published).'));
      toolbar.appendChild(titleBox);

      const picker = el('div', 'week-picker-wrap');
      const label = el('label', 'week-picker-label', 'Chọn tuần học');
      label.htmlFor = 'weekSelect';
      const sel = el('select', 'week-select');
      sel.id = 'weekSelect';
      state.publishedWeeks.forEach(w => {
        const opt = el('option', '', (w.label || w.id) + (w.range ? ' (' + w.range + ')' : ''));
        opt.value = w.id;
        if (String(w.id) === String(week.id)) opt.selected = true;
        sel.appendChild(opt);
      });
      sel.addEventListener('change', () => {
        state.weekId = sel.value;
        state.selectedKey = null;
        state.elapsed = 0;
        state.reps = 0;
        renderWorkspace();
      });
      picker.appendChild(label);
      picker.appendChild(sel);
      toolbar.appendChild(picker);
      root.appendChild(toolbar);

      // Alert lưu tiến độ / fallback 3D
      const inlineAlert = el('p', 'inline-alert');
      inlineAlert.setAttribute('role', 'alert');
      inlineAlert.hidden = true;
      state.refs.inlineAlert = inlineAlert;
      root.appendChild(inlineAlert);

      // A. Hero thông tin giáo án + mục tiêu + tiến độ
      const hero = el('section', 'card hero-card');
      hero.setAttribute('aria-labelledby', 'lessonHeroTitle');
      const heroGrid = el('div', 'hero-grid');

      const heroLeft = el('div');
      const ey = el('div', 'hero-eyebrow');
      ey.appendChild(el('span', '', (week.label || 'Giáo án') + (week.class ? ' · Lớp ' + week.class : '')));
      ey.appendChild(el('span', 'pub-badge', 'Đã xuất bản'));
      heroLeft.appendChild(ey);
      const heroTitle = el('h2', '', week.label || 'Giáo án bài học');
      heroTitle.id = 'lessonHeroTitle';
      heroLeft.appendChild(heroTitle);
      heroLeft.appendChild(el('p', 'hero-theme', week.theme || 'Buổi học Giáo dục thể chất theo tuần.'));

      const meta = el('div', 'hero-meta');
      if (week.range) meta.appendChild(el('span', 'hero-pill', week.range));
      meta.appendChild(el('span', 'hero-pill', asArray(week.blocks).length + ' phần tập'));
      if (totalMins > 0) meta.appendChild(el('span', 'hero-pill', 'Thời lượng: ' + totalMins + ' phút'));
      meta.appendChild(el('span', 'hero-pill', counts.total + ' động tác'));
      heroLeft.appendChild(meta);
      heroGrid.appendChild(heroLeft);

      const hp = el('div', 'hero-progress-box');
      const hpTop = el('div', 'hp-top');
      hpTop.appendChild(el('span', '', 'Tiến độ hoàn thành'));
      hpTop.appendChild(el('strong', '', counts.percent + '%'));
      hp.appendChild(hpTop);
      const pb = el('div', 'progressbar');
      pb.setAttribute('role', 'progressbar');
      pb.setAttribute('aria-valuemin', '0');
      pb.setAttribute('aria-valuemax', '100');
      pb.setAttribute('aria-valuenow', String(counts.percent));
      pb.setAttribute('aria-label', 'Tiến độ hoàn thành giáo án');
      const fill = el('i');
      fill.style.width = counts.percent + '%';
      pb.appendChild(fill);
      hp.appendChild(pb);
      const hpNote = el('div', 'hp-note');
      hpNote.appendChild(el('span', '', counts.done + '/' + counts.total + ' động tác đã xong'));
      const dashLink = el('a', '', 'Xem trên S-01 →');
      dashLink.href = 'student-dashboard.html';
      dashLink.style.color = '#a3e635';
      dashLink.style.fontWeight = '700';
      hpNote.appendChild(dashLink);
      hp.appendChild(hpNote);
      heroGrid.appendChild(hp);
      hero.appendChild(heroGrid);

      const objectives = asArray(week.objectives).filter(Boolean);
      if (objectives.length) {
        const objWrap = el('div', 'objectives-box');
        objWrap.appendChild(el('div', 'objectives-title', 'Mục tiêu buổi học'));
        const ul = el('ul', 'objectives-list');
        objectives.forEach(o => ul.appendChild(el('li', '', o)));
        objWrap.appendChild(ul);
        hero.appendChild(objWrap);
      }
      root.appendChild(hero);

      // B + C. Lưới 2 cột: Danh sách phần/động tác + Chi tiết & trình phát
      const grid = el('div', 'lesson-grid');

      const blocksPanel = el('section', 'card blocks-panel');
      blocksPanel.setAttribute('aria-labelledby', 'blocksHeading');
      const bHead = el('div', 'panel-head');
      const bh = el('h3', '', 'Nội dung bài tập');
      bh.id = 'blocksHeading';
      bHead.appendChild(bh);
      bHead.appendChild(el('span', 'panel-sub', 'Bấm tên để xem · Bấm vòng tròn để đánh dấu'));
      blocksPanel.appendChild(bHead);

      const videoMap = new Map(asArray(state.db.videos).map(v => [String(v.id), v]));
      asArray(week.blocks).forEach(block => {
        const metaInfo = BLOCK_META[block.type] || BLOCK_META.main;
        const bCard = el('div', 'block-card ' + metaInfo.cls);
        const items = asArray(block.items);
        const doneCount = items.filter(it => Boolean(progress[progressKeyOf(week.id, it.id)])).length;

        const bhRow = el('div', 'block-head');
        const tWrap = el('div', 'block-title-wrap');
        tWrap.appendChild(el('span', 'block-dot'));
        const tText = el('div');
        tText.appendChild(el('strong', '', block.title || metaInfo.label));
        tText.appendChild(el('small', '', items.length + ' động tác · ' + doneCount + ' hoàn thành'));
        tWrap.appendChild(tText);
        bhRow.appendChild(tWrap);
        if (Number(block.mins) > 0) bhRow.appendChild(el('span', 'block-mins', block.mins + ' phút'));
        bCard.appendChild(bhRow);

        const list = el('ul', 'item-list');
        if (!items.length) {
          list.appendChild(el('li', 'item-empty', 'Phần này chưa có động tác.'));
        } else {
          items.forEach(item => {
            const key = progressKeyOf(week.id, item.id);
            const isDone = Boolean(progress[key]);
            const isActive = selected && selected.key === key;
            const video = videoMap.get(String(item.videoId)) || null;
            const name = (video && video.title) || item.title || item.name || item.videoId || 'Động tác';

            const li = el('li', 'lesson-item' + (isActive ? ' is-active' : '') + (isDone ? ' is-done' : ''));
            const selBtn = el('button', 'item-select-btn');
            selBtn.type = 'button';
            selBtn.setAttribute('aria-pressed', String(isActive));
            selBtn.appendChild(el('span', 'item-title', name));

            const metaLine = el('span', 'item-meta');
            if (item.sets || item.reps) {
              metaLine.appendChild(el('span', '', (item.sets ? item.sets + ' hiệp' : '') + (item.sets && item.reps ? ' × ' : '') + (item.reps || '')));
            }
            if (video && video.level) {
              metaLine.appendChild(el('span', 'chip ' + (LEVEL_CHIP_CLASS[video.level] || 'mut'), video.level));
            }
            if (!video) {
              metaLine.appendChild(el('span', 'chip warn', 'Video mẫu đã xóa'));
            }
            selBtn.appendChild(metaLine);
            if (item.note) {
              selBtn.appendChild(el('span', 'item-note-preview', 'Ghi chú: ' + item.note));
            }
            selBtn.addEventListener('click', () => selectEntry(key, false));
            li.appendChild(selBtn);

            const chk = el('button', 'item-check-btn' + (isDone ? ' is-done' : ''));
            chk.type = 'button';
            chk.setAttribute('aria-pressed', String(isDone));
            chk.setAttribute('aria-label', (isDone ? 'Bỏ hoàn thành ' : 'Đánh dấu hoàn thành ') + name);
            chk.appendChild(checkIconSvg());
            chk.addEventListener('click', () => {
              const found = entries.find(e => e.key === key);
              if (found) toggleCompletion(found, true);
            });
            li.appendChild(chk);
            list.appendChild(li);
          });
        }
        bCard.appendChild(list);
        blocksPanel.appendChild(bCard);
      });
      grid.appendChild(blocksPanel);

      // Panel C: Hướng dẫn động tác + Trình phát
      const detailPanel = el('article', 'card detail-panel');
      detailPanel.setAttribute('aria-label', 'Hướng dẫn chi tiết động tác');
      state.refs.detailPanel = detailPanel;

      if (!selected) {
        const empty = el('div', 'detail-body');
        empty.appendChild(el('p', 'move-desc', 'Giáo án này hiện chưa có động tác nào được gắn vào các phần tập.'));
        detailPanel.appendChild(empty);
      } else {
        const guide = buildMoveGuide(selected, state.v02Map);
        state.currentGuide = guide;
        const isDone = Boolean(progress[selected.key]);

        const dHead = el('div', 'detail-head');
        const tw = el('div', 'detail-title-wrap');
        tw.appendChild(el('div', 'detail-block-tag', selected.blockTitle + (selected.item.sets || selected.item.reps ? ' · ' + (selected.item.sets ? selected.item.sets + ' hiệp' : '') + (selected.item.sets && selected.item.reps ? ' × ' : '') + (selected.item.reps || '') : '')));
        tw.appendChild(el('h3', '', guide.title));
        const badges = el('div', 'detail-badges');
        badges.appendChild(el('span', 'chip ' + (CAT_CHIP_CLASS[guide.cat] || 'blue'), guide.cat));
        badges.appendChild(el('span', 'chip ' + (LEVEL_CHIP_CLASS[guide.level] || 'ok'), guide.level));
        if (guide.dur > 0) badges.appendChild(el('span', 'chip mut', guide.dur + 's mẫu'));
        if (guide.glbUrl) badges.appendChild(el('span', 'chip ok', 'Có 3D GLB'));
        tw.appendChild(badges);
        dHead.appendChild(tw);

        const doneBtn = el('button', 'btn ' + (isDone ? 'btn-done' : 'btn-p'), isDone ? '✓ Đã hoàn thành' : 'Đánh dấu hoàn thành');
        doneBtn.type = 'button';
        doneBtn.setAttribute('aria-pressed', String(isDone));
        doneBtn.addEventListener('click', () => toggleCompletion(selected, true));
        dHead.appendChild(doneBtn);
        detailPanel.appendChild(dHead);

        if (selected.item.note) {
          const tn = el('p', 'teacher-note-box');
          tn.appendChild(el('strong', '', 'Lưu ý của giáo viên: '));
          tn.appendChild(document.createTextNode(selected.item.note));
          detailPanel.appendChild(tn);
        }

        // Mode switcher: MoveAtlas, 3D GLB và Canvas 2D
        const modeBar = el('div', 'mode-bar');
        const ms = el('div', 'mode-switch');

        ms.setAttribute('role', 'group');
        ms.setAttribute('aria-label', 'Chế độ hiển thị động tác');

        const btnMoveAtlas = el('button', 'mode-btn', 'MoveAtlas');
        btnMoveAtlas.type = 'button';
        btnMoveAtlas.addEventListener('click', () => {
        if (!btnMoveAtlas.disabled) applyViewerMode('moveatlas');
        });

        const btn3d = el('button', 'mode-btn', '3D GLB');
        btn3d.type = 'button';
        btn3d.addEventListener('click', () => {
        if (!btn3d.disabled) applyViewerMode('model3d');
        });

        const btnCv = el('button', 'mode-btn', 'Canvas 2D');
        btnCv.type = 'button';
        btnCv.addEventListener('click', () => applyViewerMode('canvas'));

        ms.appendChild(btnMoveAtlas);
        ms.appendChild(btn3d);
        ms.appendChild(btnCv);

        const modeNote = el('span', 'mode-note');

        modeBar.appendChild(ms);
        modeBar.appendChild(modeNote);
        detailPanel.appendChild(modeBar);

        state.refs.modeBtnMoveAtlas = btnMoveAtlas;
        state.refs.modeBtn3d = btn3d;
        state.refs.modeBtnCanvas = btnCv;
        state.refs.modeNote = modeNote;

        // Sân khấu mô phỏng
        const stage = el('div', 'viewer-stage');
        const mvWrap = el('div', 'mv-wrap');
        mvWrap.hidden = true;
        const embedWrap = el('div', 'embed-wrap');
        embedWrap.hidden = true;

        const moveAtlasFrame = document.createElement('iframe');
        moveAtlasFrame.className = 'moveatlas-frame';
        moveAtlasFrame.title = 'MoveAtlas 3D — Hướng dẫn động tác';
        moveAtlasFrame.setAttribute('loading', 'lazy');
        moveAtlasFrame.setAttribute('allowfullscreen', '');
        moveAtlasFrame.setAttribute('allow', 'fullscreen');

        embedWrap.appendChild(moveAtlasFrame);
        stage.appendChild(embedWrap);
        const mv = document.createElement('model-viewer');
        mv.className = 'mv-el';
        mv.setAttribute('alt', 'Mô hình người 3D thực hiện động tác ' + guide.title);
        mv.setAttribute('camera-controls', '');
        mv.setAttribute('touch-action', 'pan-y');
        mv.setAttribute('shadow-intensity', '0.85');
        mv.setAttribute('exposure', '1.05');
        mv.setAttribute('animation-crossfade-duration', '0');
        mv.addEventListener('load', onModelLoaded);
        mv.addEventListener('error', () => {
          if (state.viewerMode === 'model3d' && guide.glbUrl) {
            state.modelFailedUrls.add(guide.glbUrl);
            showInlineAlert('Không tải được mô hình 3D — đã chuyển về Canvas 2D dự phòng.', false);
            applyViewerMode('canvas');
          }
        });
        mvWrap.appendChild(mv);
        mvWrap.appendChild(el('span', 'mv-hint', 'Kéo để xoay · Cuộn để phóng to'));
        const mvLoad = el('div', 'mv-loading');
        mvLoad.appendChild(el('span', 'spinner'));
        const mvLoadText = el('span', '', 'Đang tải mô hình 3D...');
        mvLoad.appendChild(mvLoadText);
        mvWrap.appendChild(mvLoad);
        stage.appendChild(mvWrap);

        const cv = document.createElement('canvas');
        cv.setAttribute('role', 'img');
        cv.setAttribute('aria-label', 'Mô phỏng động tác ' + guide.title + ' bằng Canvas 2D');
        stage.appendChild(cv);
        detailPanel.appendChild(stage);

        state.refs.mvWrap = mvWrap;
        state.refs.embedWrap = embedWrap;
        state.refs.moveAtlasFrame = moveAtlasFrame;
        state.refs.modelViewer = mv;
        state.refs.mvLoading = mvLoad;
        state.refs.mvLoadingText = mvLoadText;
        state.refs.canvas = cv;

        // Thanh trạng thái pha
        const phaseBar = el('div', 'stage-phase-bar');
        const pSpan = el('span', 'phase-dot');
        pSpan.appendChild(document.createTextNode('Pha: '));
        const pStrong = el('strong', '', 'Chuẩn bị');
        pSpan.appendChild(pStrong);
        const stateBadge = el('span', 'chip ' + (state.playing ? 'ok' : 'warn'), state.playing ? 'Đang phát' : 'Tạm dừng');
        phaseBar.appendChild(pSpan);
        phaseBar.appendChild(stateBadge);
        detailPanel.appendChild(phaseBar);
        state.refs.phaseLabel = pStrong;
        state.refs.stateBadge = stateBadge;

        // Điều khiển phát / tốc độ / tua / đếm nhịp
        const deck = el('div', 'control-deck');
        const sRow = el('div', 'scrub-row');
        const scrub = el('input', 'scrub-range');
        scrub.type = 'range';
        scrub.min = '0';
        scrub.max = '1000';
        scrub.step = '10';
        scrub.value = '0';
        scrub.setAttribute('aria-label', 'Tua vị trí trong chu kỳ động tác');
        scrub.addEventListener('input', () => {
          const frac = Math.max(0, Math.min(0.999, Number(scrub.value) / 1000));
          const dur = state.viewerMode === 'model3d' && state.modelDuration > 0 ? state.modelDuration : guide.tempo;
          if (state.viewerMode === 'model3d' && state.modelReady) {
            try { mv.currentTime = frac * dur; } catch (err) {}
            state.lastTime = frac * dur;
          } else {
            const cyc = Math.floor(state.elapsed / guide.tempo);
            state.elapsed = cyc * guide.tempo + frac * guide.tempo;
          }
          updatePlayerTelemetry(guide);
          if (state.viewerMode === 'canvas') resizeCanvas();
        });
        const tMeta = el('span', 'time-meta');
        const elTime = el('span', '', '0:00');
        const tmLabel = el('span', '', guide.tempo.toFixed(1) + 's / nhịp');
        tMeta.appendChild(elTime);
        tMeta.appendChild(document.createTextNode(' · '));
        tMeta.appendChild(tmLabel);
        sRow.appendChild(scrub);
        sRow.appendChild(tMeta);
        deck.appendChild(sRow);

        const cMain = el('div', 'ctrl-main');
        const cLeft = el('div', 'ctrl-left');
        const playBtn = el('button', 'pbtn-primary');
        playBtn.type = 'button';
        playBtn.addEventListener('click', () => {
          state.playing = !state.playing;
          if (state.viewerMode === 'model3d' && state.modelReady) {
            try {
              if (state.playing) mv.play();
              else mv.pause();
            } catch (err) {}
          }
          if (state.playing) ensureLoop();
          else stopAnimLoop();
          updatePlayerTelemetry(guide);
        });
        const resetBtn = el('button', 'pbtn-sec', 'Đặt lại');
        resetBtn.type = 'button';
        resetBtn.addEventListener('click', () => {
          state.elapsed = 0;
          state.reps = 0;
          state.lastTime = 0;
          if (state.viewerMode === 'model3d' && state.modelReady) {
            try { mv.currentTime = 0; } catch (err) {}
          }
          updatePlayerTelemetry(guide);
          if (state.viewerMode === 'canvas') resizeCanvas();
        });
        cLeft.appendChild(playBtn);
        cLeft.appendChild(resetBtn);
        cMain.appendChild(cLeft);

        const spGroup = el('div', 'speed-group');
        spGroup.setAttribute('role', 'group');
        spGroup.setAttribute('aria-label', 'Tốc độ phát');
        SPEED_OPTIONS.forEach(sp => {
          const b = el('button', 'speed-btn' + (state.speed === sp ? ' active' : ''), sp + '×');
          b.type = 'button';
          b.dataset.speed = String(sp);
          b.setAttribute('aria-pressed', String(state.speed === sp));
          b.addEventListener('click', () => {
            state.speed = sp;
            spGroup.querySelectorAll('.speed-btn').forEach(x => {
              const on = Number(x.dataset.speed) === sp;
              x.classList.toggle('active', on);
              x.setAttribute('aria-pressed', String(on));
            });
            if (state.viewerMode === 'model3d' && state.modelReady) {
              try { mv.timeScale = sp; } catch (err) {}
            }
          });
          spGroup.appendChild(b);
        });
        cMain.appendChild(spGroup);

        const repPill = el('div', 'rep-pill');
        const repVal = el('b', '', '0');
        repPill.appendChild(repVal);
        repPill.appendChild(el('span', '', 'nhịp'));
        cMain.appendChild(repPill);
        deck.appendChild(cMain);
        detailPanel.appendChild(deck);

        state.refs.scrub = scrub;
        state.refs.elapsedTime = elTime;
        state.refs.tempoLabel = tmLabel;
        state.refs.playBtn = playBtn;
        state.refs.repValue = repVal;

        // Nội dung hướng dẫn thực hiện
        const body = el('div', 'detail-body');
        const descSec = el('div');
        descSec.appendChild(el('div', 'sec-label', 'Mô tả động tác'));
        descSec.appendChild(el('p', 'move-desc', guide.desc));
        body.appendChild(descSec);

        const prep = el('div', 'prep-box');
        prep.appendChild(el('div', 'sec-label', 'Tư thế chuẩn bị'));
        prep.appendChild(el('p', '', guide.prep));
        body.appendChild(prep);

        const stepSec = el('div');
        stepSec.appendChild(el('div', 'sec-label', 'Cách thực hiện'));
        const ol = el('ol', 'guide-list');
        guide.steps.forEach((txt, i) => {
          const li = el('li', 'g-step');
          li.appendChild(el('span', 'g-mark', String(i + 1)));
          li.appendChild(el('span', '', txt));
          ol.appendChild(li);
        });
        stepSec.appendChild(ol);
        body.appendChild(stepSec);

        const twoCol = el('div', 'guide-two-col');
        const mCard = el('div', 'guide-subcard guide-subcard--mistake');
        mCard.appendChild(el('div', 'sec-label', 'Lỗi thường gặp'));
        const mList = el('ul', 'guide-list');
        guide.mistakes.forEach(txt => {
          const li = el('li', 'g-mistake');
          li.appendChild(el('span', 'g-mark'));
          li.appendChild(el('span', '', txt));
          mList.appendChild(li);
        });
        mCard.appendChild(mList);

        const sCard = el('div', 'guide-subcard guide-subcard--safety');
        sCard.appendChild(el('div', 'sec-label', 'Lưu ý an toàn'));
        const sList = el('ul', 'guide-list');
        guide.safety.forEach(txt => {
          const li = el('li', 'g-safety');
          li.appendChild(el('span', 'g-mark'));
          li.appendChild(el('span', '', txt));
          sList.appendChild(li);
        });
        sCard.appendChild(sList);
        twoCol.appendChild(mCard);
        twoCol.appendChild(sCard);
        body.appendChild(twoCol);
        detailPanel.appendChild(body);

        // Thanh điều hướng Trước / Sau & ghi nguồn
        const curIdx = entries.findIndex(e => e.key === selected.key);
        const navFoot = el('div', 'detail-nav-foot');
        const prevBtn = el('button', 'btn btn-g btn-sm', '← Động tác trước');
        prevBtn.type = 'button';
        prevBtn.disabled = curIdx <= 0;
        prevBtn.addEventListener('click', () => {
          if (curIdx > 0) selectEntry(entries[curIdx - 1].key, true);
        });

        const credit = el('span', 'source-credit');
        if (guide.glbUrl) {
          credit.appendChild(document.createTextNode('Tái sử dụng dữ liệu V-02 (' + guide.glbLicense + ') · '));
          const a = el('a', '', 'Mở V-02');
          a.href = 'visitor-clip-preview.html?move=' + encodeURIComponent(guide.animKey);
          credit.appendChild(a);
        } else {
          credit.textContent = guide.reusedV02 ? 'Tái sử dụng hướng dẫn từ V-02.' : 'Mô phỏng Canvas 2D theo dữ liệu db.videos.';
        }

        const nextBtn = el('button', 'btn btn-g btn-sm', 'Động tác tiếp →');
        nextBtn.type = 'button';
        nextBtn.disabled = curIdx === -1 || curIdx >= entries.length - 1;
        nextBtn.addEventListener('click', () => {
          if (curIdx >= 0 && curIdx < entries.length - 1) selectEntry(entries[curIdx + 1].key, true);
        });
        navFoot.appendChild(prevBtn);
        navFoot.appendChild(credit);
        navFoot.appendChild(nextBtn);
        detailPanel.appendChild(navFoot);

        // Quan sát resize Canvas
        if (typeof ResizeObserver === 'function') {
          state.resizeObs = new ResizeObserver(resizeCanvas);
          state.resizeObs.observe(stage);
        }

        // Ưu tiên 3D GLB CC0-1.0 cho động tác có sẵn từ V-02; các động tác khác dùng Canvas 2D
        const preferredMode = guide.moveAtlasUrl
        ? 'moveatlas'
        : (guide.glbUrl && !state.modelScriptFailed && !state.modelFailedUrls.has(guide.glbUrl)
        ? 'model3d'
        : 'canvas');

        applyViewerMode(preferredMode);
        }

      grid.appendChild(detailPanel);
      root.appendChild(grid);

      // D. Sơ đồ sân tập tương tác SVG
      root.appendChild(renderCourtSection(week, entries));
    }

    function loadAndRender() {
      const loaded = readDatabase();
      if (!loaded.ok || !loaded.db) {
        renderEmptyOrError(
          'Chưa tìm thấy dữ liệu SportCoach',
          'Không đọc được dữ liệu giáo án từ khóa localStorage "sportcoach_db_v1" (cùng nguồn với S-01). Hãy mở ứng dụng SportCoach trên cùng máy chủ/trình duyệt để khởi tạo dữ liệu trước, sau đó tải lại trang.',
          true
        );
        return;
      }

      state.db = loaded.db;
      state.v02Map = getV02MoveMap();
      state.publishedWeeks = getPublishedWeeks(state.db);
      state.playing = !prefersReducedMotion();

      const params = readQueryParams();
      const matchedWeek = params.week
        ? state.publishedWeeks.find(w => String(w.id) === params.week)
        : null;

      if (matchedWeek) {
        state.weekId = matchedWeek.id;
      } else if (!state.weekId || !state.publishedWeeks.some(w => String(w.id) === String(state.weekId))) {
        const lastPub = state.publishedWeeks[state.publishedWeeks.length - 1];
        state.weekId = lastPub ? lastPub.id : null;
      }

      if (params.item && state.weekId) {
        state.selectedKey = progressKeyOf(state.weekId, params.item);
      }

      renderWorkspace();
    }

    function bindGlobalEvents() {
      const mvScript = document.getElementById('modelViewerScript');
      if (mvScript) {
        mvScript.addEventListener('error', () => {
          state.modelScriptFailed = true;
          if (state.viewerMode === 'model3d') {
            showInlineAlert('Không tải được thư viện <model-viewer> — đã dùng Canvas 2D dự phòng.', false);
            applyViewerMode('canvas');
          }
        });
      }

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) stopAnimLoop();
        else if (state.playing) ensureLoop();
      });

      global.addEventListener('storage', evt => {
        if (evt.key === DB_KEY) {
          const updated = readDatabase();
          if (updated.ok && updated.db) {
            state.db = updated.db;
            state.publishedWeeks = getPublishedWeeks(state.db);
            renderWorkspace();
          }
        }
      });

      global.addEventListener('pagehide', cleanupViewer);

      const hamBtn = document.getElementById('hamBtn');
      const topLinks = document.getElementById('topLinks');
      if (hamBtn && topLinks) {
        hamBtn.addEventListener('click', () => {
          const open = topLinks.classList.toggle('open');
          hamBtn.setAttribute('aria-expanded', String(open));
        });
        topLinks.querySelectorAll('a').forEach(a => {
          a.addEventListener('click', () => {
            topLinks.classList.remove('open');
            hamBtn.setAttribute('aria-expanded', 'false');
          });
        });
      }
    }

    bindGlobalEvents();
    loadAndRender();

    return {
      reload: loadAndRender,
      selectEntry,
      getState: () => ({
        weekId: state.weekId,
        selectedKey: state.selectedKey,
        viewerMode: state.viewerMode,
        playing: state.playing,
        speed: state.speed,
        reps: state.reps
      })
    };
  }

  function boot() {
    global.SportCoachStudentLessonView = createLessonViewController();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
