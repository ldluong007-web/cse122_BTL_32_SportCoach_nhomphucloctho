/*
 * SportCoach — V-02 Clip Preview (Xem thử động tác công khai)
 *
 * Kiến trúc hiển thị 3 chế độ minh bạch về nguồn và giấy phép:
 *   1. `model3d` (Google `<model-viewer>` + GLB CC0-1.0):
 *      - Hiện có file `.glb` CC0-1.0 đủ điều kiện phân phối lại cho `Jumping Jacks`:
 *        https://assiamahs.github.io/opengym3d/assets/jumping_jack.glb
 *        (OpenGym3D — nhân vật MPFB2 CC0-1.0 + chuyển động Mesh2Motion CC0-1.0).
 *      - Hỗ trợ xoay, phóng to/thu nhỏ, phát/tạm dừng, tốc độ 0.5×–2×, tua chu kỳ, đếm nhịp.
 *      - Tự động chuyển về Canvas 2D nếu offline hoặc không tải được mô hình 3D.
 *   2. `canvas` (Canvas 2D dự phòng — kế thừa từ `demon/index.html` & `demon/sportcoach.html`):
 *      - Mặc định cho 3 động tác chưa có file `.glb` CC0/MIT công khai (`Squat`, `Nâng cao đùi`, `Bật nhảy`).
 *      - Đã khắc phục lỗi bỏ qua khớp đầu tiên (gối/khuỷu) trong `drawSeg` của `demon/sportcoach.html`.
 *   3. `moveatlas` (MoveAtlas 3D nhúng `<iframe>` theo yêu cầu người dùng):
 *      - Chỉ nạp khi người dùng chủ động chọn (tránh ép tải ~21 MB Godot WebAssembly ngay khi mở trang).
 *      - Nguồn: Z-Anatomy (CC BY-SA 4.0) / BodyParts3D (CC BY 4.0).
 *      - Không tự động điều khiển chéo được Play/Pause/Tốc độ/Đếm nhịp bên trong iframe khác nguồn.
 *
 * Dựng toàn bộ DOM bằng DOM API an toàn (không dùng `innerHTML`).
 */
(function (global) {
  'use strict';

  /* ==================== 1. POSE DATA & INTERPOLATION (CANVAS FALLBACK) ==================== */
  const BASE = {
    head: [100, 36], neck: [100, 50], hip: [100, 104],
    le: [83, 77], lh: [77, 104], re: [117, 77], rh: [123, 104],
    lk: [93, 140], lf: [89, 176], rk: [107, 140], rf: [111, 176]
  };
  const POSE_KEYS = Object.keys(BASE);
  const extendPose = overrides => Object.assign({}, BASE, overrides);

  const JACK = extendPose({
    head: [100, 30], neck: [100, 44], hip: [100, 98],
    le: [72, 36], lh: [54, 14], re: [128, 36], rh: [146, 14],
    lk: [80, 138], lf: [64, 176], rk: [120, 138], rf: [136, 176]
  });
  const SQ_UP = extendPose({
    le: [80, 68], lh: [58, 64], re: [120, 68], rh: [142, 64]
  });
  const SQ_DN = extendPose({
    head: [100, 72], neck: [100, 86], hip: [100, 136],
    le: [79, 90], lh: [57, 84], re: [121, 90], rh: [143, 84],
    lk: [79, 150], lf: [85, 176], rk: [121, 150], rf: [115, 176]
  });
  const KNEE_L = extendPose({
    head: [100, 34], neck: [100, 48], hip: [100, 102],
    le: [78, 72], lh: [64, 90], re: [118, 66], rh: [132, 52],
    lk: [94, 112], lf: [86, 134], rk: [107, 142], rf: [111, 176]
  });
  const KNEE_R = extendPose({
    head: [100, 34], neck: [100, 48], hip: [100, 102],
    le: [82, 66], lh: [68, 52], re: [122, 72], rh: [136, 90],
    lk: [93, 142], lf: [89, 176], rk: [106, 112], rf: [114, 134]
  });
  const JUMP = extendPose({
    head: [100, 22], neck: [100, 36], hip: [100, 84],
    le: [76, 52], lh: [60, 34], re: [124, 52], rh: [140, 34],
    lk: [88, 112], lf: [80, 136], rk: [112, 112], rf: [120, 136]
  });

  const SPEED_OPTIONS = [0.5, 1, 1.5, 2];
  const VIEWER_LOAD_TIMEOUT_MS = 18000;
  const SCRIPT_WAIT_TIMEOUT_MS = 6000;

  const MOVES = [
    {
      id: 'jumpingJacks',
      name: 'Jumping Jacks',
      shortName: 'Jumping Jacks',
      subtitle: 'Nhảy tay chân toàn thân',
      category: 'Thể dục cơ bản',
      level: 'Cơ bản',
      levelClass: 'ok',
      tempo: 1.1,
      recommendedSet: '2 hiệp × 15–20 nhịp',
      durationHint: '45 giây',
      accent: '#0e7a3d',
      // Xác minh từ OpenGym3D (HTTP 200, Access-Control-Allow-Origin: *, CC0-1.0)
      glbUrl: 'https://assiamahs.github.io/opengym3d/assets/jumping_jack.glb',
      glbSourceLabel: 'OpenGym3D (MPFB2 + Mesh2Motion)',
      glbLicense: 'CC0-1.0',
      glbRepoUrl: 'https://github.com/AssiamahS/opengym3d',
      // Xác minh trực tiếp từ href nút "Xem chuyển động 3D" trên MoveAtlas
      moveAtlasUrl: 'https://moveatlas-3d.pages.dev/?lang=vi#exercise/jumping_jack',
      frames: [BASE, JACK],
      thumbProgress: 0.48,
      phases: [
        { max: 0.2, label: 'Chuẩn bị khép chân' },
        { max: 0.65, label: 'Bật tách & vươn tay' },
        { max: 1.0, label: 'Thu chân & hạ tay' }
      ],
      desc: 'Động tác bật tách chân kết hợp vỗ tay qua đầu giúp làm nóng toàn thân, tăng nhịp tim nhẹ nhàng và phối hợp tay – chân nhịp nhàng.',
      prep: 'Đứng thẳng trên mặt phẳng, hai chân khép sát, hai tay buông dọc theo thân người, mắt nhìn thẳng và thả lỏng vai.',
      steps: [
        'Bật nhảy nhẹ tách hai chân rộng hơn vai, đồng thời vung hai tay vòng sang ngang lên cao qua đầu.',
        'Ở đỉnh nhịp, tay gần chạm nhau phía trên đầu, thân người giữ trục thẳng đứng, siết nhẹ cơ bụng.',
        'Bật nhảy thu hai chân về tư thế ban đầu và hạ hai tay dọc theo thân, duy trì nhịp thở đều.'
      ],
      mistakes: [
        'Vung tay chưa qua đầu hoặc gập khuỷu quá nhiều làm giảm biên độ khởi động vai.',
        'Tiếp đất bằng cả bàn chân gây tiếng động lớn và tăng áp lực lên khớp gối.',
        'Khóa cứng đầu gối khi chạm đất hoặc nín thở suốt bài tập.'
      ],
      safety: [
        'Khởi động kỹ cổ chân và khớp vai trước khi bật nhảy.',
        'Tiếp đất bằng nửa trước bàn chân rồi hạ nhẹ gót để giảm chấn.',
        'Nếu đau gối hoặc cổ chân, có thể bước tách chân thay vì bật nhảy.'
      ]
    },
    {
      id: 'squat',
      name: 'Squat chuẩn',
      shortName: 'Squat',
      subtitle: 'Ngồi xổm đứng lên',
      category: 'Thể lực',
      level: 'Cơ bản',
      levelClass: 'ok',
      tempo: 2.2,
      recommendedSet: '3 hiệp × 10–12 nhịp',
      durationHint: '40 giây',
      accent: '#1d6fe0',
      // Không dùng squat.glb của OpenGym3D vì gắn giấy phép Adobe Mixamo (cấm phân phối lại file).
      glbUrl: null,
      glbUnavailableReason: 'Chưa có file .glb CC0/MIT cho Squat (bản trên OpenGym3D dùng giấy phép Mixamo hạn chế phân phối lại).',
      moveAtlasUrl: 'https://moveatlas-3d.pages.dev/?lang=vi#exercise/bodyweight_squat',
      frames: [SQ_UP, SQ_DN],
      thumbProgress: 0.5,
      phases: [
        { max: 0.18, label: 'Đứng thẳng ổn định' },
        { max: 0.58, label: 'Hạ hông kiểm soát' },
        { max: 1.0, label: 'Đạp gót đứng lên' }
      ],
      desc: 'Động tác nền tảng rèn luyện sức mạnh cơ đùi, cơ mông và khả năng giữ trục lưng thẳng khi đứng lên ngồi xuống.',
      prep: 'Đứng hai chân rộng bằng vai, mũi chân hơi chếch ra ngoài khoảng 15°, hai tay duỗi thẳng về trước để giữ thăng bằng.',
      steps: [
        'Hít vào, đẩy hông ra sau và từ từ khuỵu gối hạ thấp trọng tâm như đang ngồi xuống ghế.',
        'Dừng ở vị trí đùi gần song song mặt sàn (hoặc vừa sức), giữ ngực mở, lưng thẳng tự nhiên và gối hướng theo mũi chân.',
        'Thở ra, đạp lực đều qua gót chân và lòng bàn chân để đứng thẳng trở lại, siết nhẹ cơ mông.'
      ],
      mistakes: [
        'Đổ người về trước hoặc gù lưng dưới khi hạ hông sâu.',
        'Hai đầu gối chụm vào trong (sụp gối) hoặc đẩy quá xa ra trước mũi chân.',
        'Nhấc gót chân khỏi mặt sàn khi xuống thấp.'
      ],
      safety: [
        'Giữ cột sống trung lập suốt chuyển động; không cố xuống quá sâu khi gót chân bị nhấc.',
        'Thực hiện chậm và kiểm soát tốc độ (gợi ý thử ở tốc độ 0.5× trước).',
        'Dừng tập nếu cảm thấy đau nhói ở khớp gối hoặc vùng thắt lưng.'
      ]
    },
    {
      id: 'highKnees',
      name: 'Nâng cao đùi tại chỗ',
      shortName: 'Nâng cao đùi',
      category: 'Điền kinh',
      subtitle: 'Chạy nâng gối ngang hông',
      level: 'Cơ bản',
      levelClass: 'ok',
      tempo: 0.9,
      recommendedSet: '3 hiệp × 20–30 giây',
      durationHint: '30 giây',
      accent: '#f4632e',
      // OpenGym3D không có High Knees (chỉ có Jog in Place). Không dùng Jog in Place thay thế giả.
      glbUrl: null,
      glbUnavailableReason: 'Chưa có file .glb CC0/MIT cho Nâng cao đùi (OpenGym3D chỉ có Jog in Place, không đúng biên độ nâng gối ngang hông).',
      moveAtlasUrl: 'https://moveatlas-3d.pages.dev/?lang=vi#exercise/high_knees',
      frames: [BASE, KNEE_L, BASE, KNEE_R],
      thumbProgress: 0.25,
      phases: [
        { max: 0.25, label: 'Nâng gối trái' },
        { max: 0.5, label: 'Chuyển nhịp giữa' },
        { max: 0.75, label: 'Nâng gối phải' },
        { max: 1.0, label: 'Thu chân & cân bằng' }
      ],
      desc: 'Động tác chạy tại chỗ nâng cao đùi ngang hông giúp tăng tốc độ chuyển chân, sức bền tim mạch và cải thiện kỹ thuật chạy ngắn.',
      prep: 'Đứng thẳng người, hai chân rộng bằng hông, khuỷu tay gập khoảng 90° ở hai bên sườn, mắt nhìn thẳng phía trước.',
      steps: [
        'Nâng nhanh đầu gối trái lên ngang hông sao cho đùi gần vuông góc với thân người.',
        'Đồng thời đánh tay phải ra trước và tay trái ra sau tự nhiên theo nhịp chân.',
        'Hạ nhẹ mũi chân trái xuống sàn và chuyển ngay sang nâng gối phải, lặp lại đều nhịp.'
      ],
      mistakes: [
        'Ngả người ra sau hoặc cúi gập bụng để cố nâng gối cao.',
        'Đùi nâng chưa đạt tầm ngang hông khi tăng nhịp nhanh.',
        'Tay không đánh đồng bộ với chân hoặc gồng cứng vai cổ.'
      ],
      safety: [
        'Chọn bề mặt tập phẳng, chống trơn trượt và mang giày thể thao êm.',
        'Tiếp đất nhẹ bằng nửa trước bàn chân, hạn chế dậm gót mạnh.',
        'Tăng dần tốc độ sau 5–10 nhịp làm quen và giữ nhịp thở đều.'
      ]
    },
    {
      id: 'verticalJump',
      name: 'Bật nhảy tại chỗ',
      shortName: 'Bật nhảy',
      subtitle: 'Vertical Jump giảm chấn',
      category: 'Điền kinh',
      level: 'Trung bình',
      levelClass: 'warn',
      tempo: 1.2,
      recommendedSet: '3 hiệp × 6–8 lần bật',
      durationHint: '30 giây',
      accent: '#8b5cf6',
      glbUrl: null,
      glbUnavailableReason: 'Chưa có file .glb CC0/MIT cho Bật nhảy tại chỗ trong các thư viện mở đã kiểm tra.',
      moveAtlasUrl: 'https://moveatlas-3d.pages.dev/?lang=vi#exercise/countermovement_jump',
      frames: [BASE, SQ_DN, JUMP, BASE],
      thumbProgress: 0.5,
      phases: [
        { max: 0.25, label: 'Lấy đà khuỵu gối' },
        { max: 0.55, label: 'Bật vươn thẳng lên' },
        { max: 0.85, label: 'Tiếp đất êm giảm chấn' },
        { max: 1.0, label: 'Ổn định tư thế' }
      ],
      desc: 'Bài tập phát triển sức bật bộc phát của thân dưới kết hợp kỹ thuật đánh tay lấy đà và tiếp đất an toàn giảm chấn cho khớp.',
      prep: 'Đứng hai chân rộng bằng vai, trọng tâm đặt đều giữa bàn chân, lưng thẳng, chuẩn bị không gian trống phía trên đầu.',
      steps: [
        'Khuỵu gối vừa phải, hạ hông ra sau và đánh hai tay ra sau để tích lực lấy đà.',
        'Đạp mạnh hai chân xuống sàn kết hợp vung hai tay vươn thẳng qua đầu để bật cao theo phương thẳng đứng.',
        'Khi chạm đất, tiếp đất bằng mũi chân rồi hạ gót và khuỵu nhẹ gối để hấp thụ lực êm ái trước nhịp kế tiếp.'
      ],
      mistakes: [
        'Chưa khuỵu gối đủ sâu để lấy đà khiến lực bật yếu.',
        'Tiếp đất cứng thẳng gối gây chấn động mạnh lên khớp gối và cổ chân.',
        'Bật lệch trục thân người sang trước hoặc sang hai bên.'
      ],
      safety: [
        'Đảm bảo trần nhà đủ cao và mặt sân không trơn trượt trước khi bật.',
        'Luôn ưu tiên tiếp đất êm, không phát tiếng động lớn hơn là bật thật cao.',
        'Nghỉ 30–45 giây giữa các hiệp và dừng lại nếu thấy mỏi khớp cổ chân hoặc đầu gối.'
      ]
    }
  ];

  const MOVE_MAP = Object.create(null);
  MOVES.forEach(m => { MOVE_MAP[m.id] = m; });

  /* ==================== 2. MATH & CANVAS DRAWING HELPERS ==================== */
  const easeInOutQuad = x => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);

  function lerpPose(a, b, f) {
    const out = {};
    for (let i = 0; i < POSE_KEYS.length; i++) {
      const k = POSE_KEYS[i];
      out[k] = [
        a[k][0] + (b[k][0] - a[k][0]) * f,
        a[k][1] + (b[k][1] - a[k][1]) * f
      ];
    }
    return out;
  }

  function samplePose(frames, progress) {
    const clamped = Math.max(0, Math.min(0.9999, progress));
    const count = frames.length;
    const scaled = clamped * count;
    const segIdx = Math.floor(scaled) % count;
    const nextIdx = (segIdx + 1) % count;
    const localT = easeInOutQuad(scaled - Math.floor(scaled));
    return lerpPose(frames[segIdx], frames[nextIdx], localT);
  }

  function getPhaseLabelForProgress(move, progress) {
    const phases = move.phases || [];
    for (let i = 0; i < phases.length; i++) {
      if (progress <= phases[i].max) return phases[i].label;
    }
    return 'Đang mô phỏng';
  }

  function formatElapsed(sec) {
    const total = Math.max(0, Math.floor(sec));
    const mins = Math.floor(total / 60);
    const rem = total % 60;
    return mins + ':' + String(rem).padStart(2, '0');
  }

  function drawStickFigure(ctx, w, h, move, progress, opts) {
    const options = opts || {};
    const pose = samplePose(move.frames, progress);
    const compact = Boolean(options.compact);

    const scale = Math.min(w, h) / (compact ? 196 : 212);
    const ox = (w - 200 * scale) / 2;
    const oy = (h - 200 * scale) / 2;
    const toPt = pt => [ox + pt[0] * scale, oy + pt[1] * scale];

    ctx.clearRect(0, 0, w, h);

    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#f4f9ee');
    bg.addColorStop(1, '#dcead2');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    if (!compact) {
      ctx.save();
      ctx.strokeStyle = 'rgba(12, 43, 24, 0.08)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(ox + 100 * scale, oy + 12 * scale);
      ctx.lineTo(ox + 100 * scale, oy + 186 * scale);
      ctx.stroke();

      if (move.id === 'highKnees' || move.id === 'squat') {
        ctx.strokeStyle = 'rgba(244, 99, 46, 0.25)';
        ctx.beginPath();
        const refY = move.id === 'highKnees' ? 104 : 136;
        ctx.moveTo(ox + 34 * scale, oy + refY * scale);
        ctx.lineTo(ox + 166 * scale, oy + refY * scale);
        ctx.stroke();
      }
      ctx.restore();

      ctx.strokeStyle = 'rgba(14, 122, 61, 0.16)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ox + 100 * scale, oy + 186 * scale, 72 * scale, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, oy + 186 * scale);
      ctx.lineTo(w, oy + 186 * scale);
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(14, 122, 61, 0.18)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(w * 0.12, oy + 186 * scale);
      ctx.lineTo(w * 0.88, oy + 186 * scale);
      ctx.stroke();
    }

    const heightLift = Math.max(0, 104 - pose.hip[1]);
    const shadowScale = Math.max(0.55, 1 - heightLift * 0.012);
    ctx.fillStyle = 'rgba(18, 36, 24, ' + (compact ? '0.13' : '0.17') + ')';
    ctx.beginPath();
    ctx.ellipse(ox + 100 * scale, oy + 184 * scale, 44 * scale * shadowScale, 6.5 * scale * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    const drawSegment = (start, points, lineWidth, color) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth * scale;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      const sPt = toPt(start);
      ctx.moveTo(sPt[0], sPt[1]);
      for (let i = 0; i < points.length; i++) {
        const nextPt = toPt(points[i]);
        ctx.lineTo(nextPt[0], nextPt[1]);
      }
      ctx.stroke();
    };

    const trunkColor = '#123524';
    const limbColor = compact ? move.accent : '#0e7a3d';

    drawSegment(pose.hip, [pose.lk, pose.lf], 7, limbColor);
    drawSegment(pose.hip, [pose.rk, pose.rf], 7, limbColor);
    drawSegment(pose.neck, [pose.hip], 8.5, trunkColor);
    drawSegment(pose.neck, [pose.le, pose.lh], 6.5, limbColor);
    drawSegment(pose.neck, [pose.re, pose.rh], 6.5, limbColor);

    if (!compact) {
      const jointPts = [pose.lk, pose.rk, pose.le, pose.re];
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0a5c2e';
      ctx.lineWidth = 1.6 * scale;
      for (let i = 0; i < jointPts.length; i++) {
        const jPt = toPt(jointPts[i]);
        ctx.beginPath();
        ctx.arc(jPt[0], jPt[1], 3.1 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    const headPt = toPt(pose.head);
    ctx.fillStyle = trunkColor;
    ctx.beginPath();
    ctx.arc(headPt[0], headPt[1], 11.5 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a3e635';
    ctx.lineWidth = 3.2 * scale;
    ctx.beginPath();
    ctx.arc(headPt[0], headPt[1], 11.5 * scale, -2.4, -0.7);
    ctx.stroke();

    const hipPt = toPt(pose.hip);
    ctx.fillStyle = '#f4632e';
    ctx.beginPath();
    ctx.arc(hipPt[0], hipPt[1], (compact ? 3.2 : 3.8) * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  /* ==================== 3. CANVAS 2D PREVIEW PLAYER CLASS ==================== */
  class ClipPreviewPlayer {
    constructor(canvas, initialMove, options) {
      const opts = options || {};
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext('2d') : null;
      this.move = initialMove || MOVES[0];
      this.playing = opts.autoplay !== false;
      this.active = opts.active !== false;
      this.speed = 1;
      this.elapsed = 0;
      this.lastRep = 0;
      this.width = 0;
      this.height = 0;
      this.rafId = null;
      this.destroyed = false;
      this.hiddenPaused = false;
      this.lastFrameTime = performance.now();

      this.onUpdate = typeof opts.onUpdate === 'function' ? opts.onUpdate : null;
      this.onRep = typeof opts.onRep === 'function' ? opts.onRep : null;

      this._boundTick = this._tick.bind(this);
      this._boundResize = this.resize.bind(this);
      this._boundVisibility = this._handleVisibilityChange.bind(this);
      this._resizeObserver = null;

      this.resize();
      this._attachObservers();
      this.draw();
      if (this.active) this._emitUpdate();
      this._ensureLoop();
    }

    _attachObservers() {
      if (typeof ResizeObserver === 'function' && this.canvas && this.canvas.parentElement) {
        this._resizeObserver = new ResizeObserver(this._boundResize);
        this._resizeObserver.observe(this.canvas.parentElement);
      } else {
        global.addEventListener('resize', this._boundResize);
      }
      document.addEventListener('visibilitychange', this._boundVisibility);
    }

    _handleVisibilityChange() {
      if (this.destroyed) return;
      if (document.hidden) {
        this.hiddenPaused = true;
        this._stopLoop();
      } else {
        this.hiddenPaused = false;
        this.lastFrameTime = performance.now();
        if (this.active && this.playing) this._ensureLoop();
      }
    }

    setActive(isActive) {
      this.active = Boolean(isActive);
      if (this.active) {
        this.resize();
        this.lastFrameTime = performance.now();
        this.draw();
        this._emitUpdate();
        if (this.playing) this._ensureLoop();
      } else {
        this._stopLoop();
      }
    }

    resize() {
      if (this.destroyed || !this.canvas || !this.ctx || !this.active) return;
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;
      const dpr = Math.min(global.devicePixelRatio || 1, 2);
      this.width = rect.width;
      this.height = rect.height;
      this.canvas.width = Math.round(rect.width * dpr);
      this.canvas.height = Math.round(rect.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.draw();
    }

    _ensureLoop() {
      if (this.destroyed || this.hiddenPaused || !this.active || !this.playing || this.rafId !== null) return;
      this.lastFrameTime = performance.now();
      this.rafId = global.requestAnimationFrame(this._boundTick);
    }

    _stopLoop() {
      if (this.rafId !== null) {
        global.cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    _tick(now) {
      this.rafId = null;
      if (this.destroyed || this.hiddenPaused || !this.active) return;

      const dt = Math.min(Math.max((now - this.lastFrameTime) / 1000, 0), 0.1);
      this.lastFrameTime = now;

      if (this.playing) {
        this.elapsed += dt * this.speed;
      }

      this.draw();
      this._emitUpdate();

      if (this.playing) {
        this.rafId = global.requestAnimationFrame(this._boundTick);
      }
    }

    getProgress() {
      return (this.elapsed % this.move.tempo) / this.move.tempo;
    }

    getReps() {
      return Math.floor(this.elapsed / this.move.tempo);
    }

    _emitUpdate() {
      const reps = this.getReps();
      if (reps > this.lastRep) {
        this.lastRep = reps;
        if (this.onRep) this.onRep(reps);
      } else if (reps < this.lastRep) {
        this.lastRep = reps;
      }

      if (this.onUpdate) {
        this.onUpdate({
          elapsed: this.elapsed,
          progress: this.getProgress(),
          reps,
          playing: this.playing,
          speed: this.speed,
          phase: getPhaseLabelForProgress(this.move, this.getProgress()),
          tempo: this.move.tempo
        });
      }
    }

    draw() {
      if (this.destroyed || !this.ctx || this.width < 2 || this.height < 2) return;
      drawStickFigure(this.ctx, this.width, this.height, this.move, this.getProgress(), { compact: false });
    }

    play() {
      if (this.destroyed) return;
      this.playing = true;
      if (this.active) {
        this._ensureLoop();
        this._emitUpdate();
      }
    }

    pause() {
      if (this.destroyed) return;
      this.playing = false;
      this._stopLoop();
      if (this.active) {
        this.draw();
        this._emitUpdate();
      }
    }

    setSpeed(newSpeed) {
      const parsed = Number(newSpeed);
      if (!SPEED_OPTIONS.includes(parsed)) return;
      this.speed = parsed;
      if (this.active) this._emitUpdate();
    }

    setMove(move) {
      if (!move || this.destroyed) return;
      this.move = move;
      this.elapsed = 0;
      this.lastRep = 0;
      this.lastFrameTime = performance.now();
      if (this.active) {
        this.draw();
        this._emitUpdate();
        if (this.playing) this._ensureLoop();
      }
    }

    reset() {
      if (this.destroyed) return;
      this.elapsed = 0;
      this.lastRep = 0;
      this.lastFrameTime = performance.now();
      if (this.active) {
        this.draw();
        this._emitUpdate();
      }
    }

    seekFraction(frac) {
      if (this.destroyed) return;
      const clamped = Math.max(0, Math.min(0.999, Number(frac) || 0));
      const cycles = Math.floor(this.elapsed / this.move.tempo);
      this.elapsed = cycles * this.move.tempo + clamped * this.move.tempo;
      if (this.active) {
        this.draw();
        this._emitUpdate();
      }
    }

    destroy() {
      if (this.destroyed) return;
      this.destroyed = true;
      this._stopLoop();
      if (this._resizeObserver) {
        this._resizeObserver.disconnect();
        this._resizeObserver = null;
      } else {
        global.removeEventListener('resize', this._boundResize);
      }
      document.removeEventListener('visibilitychange', this._boundVisibility);
    }
  }

  /* ==================== 4. DOM BUILDER HELPERS ==================== */
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function extLink(href, text) {
    const a = document.createElement('a');
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = text;
    return a;
  }

  function clearAndFillList(listEl, items, itemClass) {
    if (!listEl) return;
    listEl.replaceChildren();
    items.forEach((text, index) => {
      const li = el('li', itemClass || '');
      const marker = el('span', 'list-marker', itemClass === 'step-item' ? String(index + 1) : '');
      marker.setAttribute('aria-hidden', 'true');
      const content = el('span', 'list-text', text);
      li.appendChild(marker);
      li.appendChild(content);
      listEl.appendChild(li);
    });
  }

  function createIconSvg(kind) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');

    if (kind === 'pause') {
      const r1 = document.createElementNS(NS, 'rect');
      r1.setAttribute('x', '6'); r1.setAttribute('y', '4.5'); r1.setAttribute('width', '4.5'); r1.setAttribute('height', '15'); r1.setAttribute('rx', '1.5');
      r1.setAttribute('fill', 'currentColor');
      const r2 = document.createElementNS(NS, 'rect');
      r2.setAttribute('x', '13.5'); r2.setAttribute('y', '4.5'); r2.setAttribute('width', '4.5'); r2.setAttribute('height', '15'); r2.setAttribute('rx', '1.5');
      r2.setAttribute('fill', 'currentColor');
      svg.appendChild(r1);
      svg.appendChild(r2);
    } else {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', 'M7 4.5v15l13-7.5Z');
      p.setAttribute('fill', 'currentColor');
      svg.appendChild(p);
    }
    return svg;
  }

  /* ==================== 5. PAGE CONTROLLER ==================== */
  function createClipPreviewApp() {
    const dom = {};
    const state = {
      activeMoveId: MOVES[0].id,
      viewerMode: 'canvas', // 'model3d' | 'canvas' | 'moveatlas'
      playing: true,
      speed: 1,
      player: null,
      thumbCanvases: [],
      repPulseTimer: null,
      selectorObserver: null,
      initialized: false,

      // UI memoization
      lastPlaying: null,
      lastElapsedSec: -1,
      lastReps: -1,
      lastPhase: '',
      lastPct: -1,

      // `<model-viewer>` state
      modelLoadedUrl: '',
      modelReady: false,
      modelScriptFailed: false,
      modelLoadTimer: null,
      modelFailedUrls: new Set(),
      modelRafId: null,
      modelLastTick: 0,
      modelElapsed: 0,
      modelLastTime: 0,
      modelReps: 0,
      modelDuration: 0,

      // MoveAtlas iframe state
      embedLoadedOnce: false
    };

    function bindDom() {
      dom.root = document.getElementById('clipPreviewApp');
      if (!dom.root) return false;

      dom.moveSelector = document.getElementById('moveSelector');
      dom.stageViewport = document.getElementById('stageViewport');
      dom.canvas = document.getElementById('previewCanvas');

      dom.modeBtn3d = document.getElementById('modeBtn3d');
      dom.modeBtnCanvas = document.getElementById('modeBtnCanvas');
      dom.modeBtnMoveAtlas = document.getElementById('modeBtnMoveAtlas');
      dom.modeNote = document.getElementById('modeNote');
      dom.viewerAlert = document.getElementById('viewerAlert');

      dom.modelViewerWrap = document.getElementById('modelViewerWrap');
      dom.modelViewer = document.getElementById('modelViewer');
      dom.modelViewerScript = document.getElementById('modelViewerScript');
      dom.modelLoading = document.getElementById('modelLoading');
      dom.modelLoadingText = document.getElementById('modelLoadingText');

      dom.embedWrap = document.getElementById('embedWrap');
      dom.moveAtlasFrame = document.getElementById('moveAtlasFrame');
      dom.embedLoading = document.getElementById('embedLoading');
      dom.externalCtrlNote = document.getElementById('externalCtrlNote');
      dom.controlDeck = document.getElementById('controlDeck');

      dom.stageTitle = document.getElementById('stageMoveTitle');
      dom.stageSubtitle = document.getElementById('stageMoveSubtitle');
      dom.stageBadges = document.getElementById('stageMoveBadges');
      dom.playStateBadge = document.getElementById('playStateBadge');
      dom.phaseLabel = document.getElementById('phaseLabel');
      dom.reducedMotionNote = document.getElementById('reducedMotionNote');

      dom.scrubInput = document.getElementById('cycleScrub');
      dom.elapsedTime = document.getElementById('elapsedTime');
      dom.tempoLabel = document.getElementById('moveTempoLabel');

      dom.playPauseBtn = document.getElementById('playPauseBtn');
      dom.playPauseIcon = document.getElementById('playPauseIcon');
      dom.playPauseText = document.getElementById('playPauseText');
      dom.resetBtn = document.getElementById('resetBtn');
      dom.speedGroup = document.getElementById('speedGroup');
      dom.repCounter = document.getElementById('repCounter');
      dom.repCountValue = document.getElementById('repCountValue');

      dom.attributionText = document.getElementById('attributionText');
      dom.attributionLinks = document.getElementById('attributionLinks');

      dom.moveMetaRow = document.getElementById('moveMetaRow');
      dom.moveDesc = document.getElementById('moveDesc');
      dom.movePrep = document.getElementById('movePrep');
      dom.moveSteps = document.getElementById('moveSteps');
      dom.moveMistakes = document.getElementById('moveMistakes');
      dom.moveSafety = document.getElementById('moveSafety');

      dom.srStatus = document.getElementById('srStatus');
      dom.hamBtn = document.getElementById('hamBtn');
      dom.navLinks = document.getElementById('navLinks');
      return true;
    }

    function getActiveMove() {
      return MOVE_MAP[state.activeMoveId] || MOVES[0];
    }

    function announce(message) {
      if (!dom.srStatus) return;
      dom.srStatus.textContent = '';
      global.setTimeout(() => {
        if (dom.srStatus) dom.srStatus.textContent = message;
      }, 20);
    }

    function showAlert(message) {
      if (!dom.viewerAlert) return;
      if (!message) {
        dom.viewerAlert.hidden = true;
        dom.viewerAlert.textContent = '';
        return;
      }
      dom.viewerAlert.textContent = message;
      dom.viewerAlert.hidden = false;
    }

    function readInitialMoveId() {
      try {
        const params = new URLSearchParams(global.location.search || '');
        const candidate = (params.get('move') || '').trim();
        if (candidate && MOVE_MAP[candidate]) return candidate;
      } catch (err) {}
      return MOVES[0].id;
    }

    function prefersReducedMotion() {
      try {
        return Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
      } catch (err) {
        return false;
      }
    }

    function drawThumbCanvas(cv, move) {
      const rect = cv.getBoundingClientRect();
      const w = rect.width || 56;
      const h = rect.height || 56;
      const dpr = Math.min(global.devicePixelRatio || 1, 2);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      const ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawStickFigure(ctx, w, h, move, move.thumbProgress, { compact: true });
    }

    function redrawAllThumbs() {
      state.thumbCanvases.forEach(entry => {
        drawThumbCanvas(entry.canvas, entry.move);
      });
    }

    function renderMoveSelector() {
      if (!dom.moveSelector) return;
      dom.moveSelector.replaceChildren();
      state.thumbCanvases = [];

      MOVES.forEach(move => {
        const isActive = move.id === state.activeMoveId;
        const btn = el('button', 'move-tab' + (isActive ? ' active' : ''));
        btn.type = 'button';
        btn.id = 'tab-' + move.id;
        btn.dataset.moveId = move.id;
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', String(isActive));
        btn.setAttribute('aria-controls', 'clipStagePanel');
        btn.tabIndex = isActive ? 0 : -1;

        const thumbWrap = el('span', 'move-thumb');
        thumbWrap.setAttribute('aria-hidden', 'true');
        const thumbCv = document.createElement('canvas');
        thumbCv.width = 56;
        thumbCv.height = 56;
        thumbWrap.appendChild(thumbCv);
        state.thumbCanvases.push({ canvas: thumbCv, move });

        const textWrap = el('span', 'move-tab-text');
        const nameEl = el('span', 'move-tab-name', move.shortName);
        const metaEl = el('span', 'move-tab-meta');
        metaEl.appendChild(el('span', 'move-tab-cat', move.glbUrl ? '3D GLB' : move.category));
        metaEl.appendChild(el('span', 'move-tab-sep', ' · '));
        metaEl.appendChild(el('span', 'move-tab-tempo', move.tempo + 's/nhịp'));
        textWrap.appendChild(nameEl);
        textWrap.appendChild(metaEl);

        btn.appendChild(thumbWrap);
        btn.appendChild(textWrap);
        dom.moveSelector.appendChild(btn);
      });

      redrawAllThumbs();
    }

    function syncMoveTabs() {
      if (!dom.moveSelector) return;
      dom.moveSelector.querySelectorAll('.move-tab').forEach(tab => {
        const isActive = tab.dataset.moveId === state.activeMoveId;
        tab.classList.toggle('active', isActive);
        tab.setAttribute('aria-selected', String(isActive));
        tab.tabIndex = isActive ? 0 : -1;
      });
    }

    function renderSpeedButtons(activeSpeed) {
      if (!dom.speedGroup) return;
      dom.speedGroup.querySelectorAll('[data-speed]').forEach(btn => {
        const speedVal = Number(btn.dataset.speed);
        const isActive = speedVal === activeSpeed;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });
    }

    function pulseRepCounter() {
      if (!dom.repCounter) return;
      dom.repCounter.classList.remove('pulse');
      void dom.repCounter.offsetWidth;
      dom.repCounter.classList.add('pulse');
      if (state.repPulseTimer) global.clearTimeout(state.repPulseTimer);
      state.repPulseTimer = global.setTimeout(() => {
        if (dom.repCounter) dom.repCounter.classList.remove('pulse');
      }, 260);
    }

    function updateTelemetry(snapshot) {
      const elapsedSec = Math.max(0, Math.floor(snapshot.elapsed));
      if (dom.elapsedTime && elapsedSec !== state.lastElapsedSec) {
        state.lastElapsedSec = elapsedSec;
        dom.elapsedTime.textContent = formatElapsed(snapshot.elapsed);
      }
      if (dom.repCountValue && snapshot.reps !== state.lastReps) {
        state.lastReps = snapshot.reps;
        dom.repCountValue.textContent = String(snapshot.reps);
      }
      if (dom.phaseLabel && snapshot.phase !== state.lastPhase) {
        state.lastPhase = snapshot.phase;
        dom.phaseLabel.textContent = snapshot.phase;
      }
      if (dom.scrubInput) {
        const pct = Math.round(snapshot.progress * 100);
        if (document.activeElement !== dom.scrubInput) {
          dom.scrubInput.value = String(Math.round(snapshot.progress * 1000));
        }
        if (pct !== state.lastPct) {
          state.lastPct = pct;
          dom.scrubInput.style.setProperty('--fill', pct + '%');
          dom.scrubInput.setAttribute('aria-valuetext', pct + '% chu kỳ — ' + snapshot.phase);
        }
      }
      if (state.viewerMode !== 'moveatlas' && state.lastPlaying !== snapshot.playing) {
        state.lastPlaying = snapshot.playing;
        if (dom.playPauseBtn) {
          dom.playPauseBtn.setAttribute('aria-label', snapshot.playing ? 'Tạm dừng mô phỏng' : 'Phát mô phỏng');
        }
        if (dom.playPauseIcon) {
          dom.playPauseIcon.replaceChildren(createIconSvg(snapshot.playing ? 'pause' : 'play'));
        }
        if (dom.playPauseText) {
          dom.playPauseText.textContent = snapshot.playing ? 'Tạm dừng' : 'Phát';
        }
        if (dom.playStateBadge) {
          dom.playStateBadge.textContent = snapshot.playing ? 'Đang phát' : 'Tạm dừng';
          dom.playStateBadge.classList.toggle('is-paused', !snapshot.playing);
          dom.playStateBadge.classList.remove('is-external', 'is-loading');
        }
      }
    }

    function updateAttribution(move) {
      if (!dom.attributionText || !dom.attributionLinks) return;
      dom.attributionLinks.replaceChildren();

      if (state.viewerMode === 'model3d' && move.glbUrl) {
        dom.attributionText.textContent = 'Mô hình 3D: ' + move.glbSourceLabel + ' · Giấy phép ' + move.glbLicense + '.';
        dom.attributionLinks.appendChild(extLink(move.glbRepoUrl, 'Nguồn OpenGym3D'));
      } else if (state.viewerMode === 'moveatlas') {
        dom.attributionText.textContent = 'Nhúng trực tiếp từ MoveAtlas 3D (Z-Anatomy · CC BY-SA 4.0 / BodyParts3D · CC BY 4.0).';
        dom.attributionLinks.appendChild(extLink('https://moveatlas-3d.pages.dev/vi/nguon-giay-phep/', 'Giấy phép MoveAtlas'));
      } else {
        dom.attributionText.textContent = 'Nguồn mô phỏng: Canvas 2D nội bộ SportCoach (dự phòng khi chưa có file .glb CC0/MIT).';
        if (move.moveAtlasUrl) {
          dom.attributionLinks.appendChild(extLink(move.moveAtlasUrl, 'Xem bài tương ứng trên MoveAtlas'));
        }
      }
    }

    function updateModeUI(move) {
      const hasGlb = Boolean(move.glbUrl) && !state.modelScriptFailed && !state.modelFailedUrls.has(move.glbUrl);
      if (dom.modeBtn3d) {
        dom.modeBtn3d.disabled = !hasGlb;
        dom.modeBtn3d.title = hasGlb
          ? 'Xem mô hình 3D GLB (CC0-1.0)'
          : (state.modelScriptFailed
            ? 'Không tải được thư viện <model-viewer>'
            : (state.modelFailedUrls.has(move.glbUrl)
              ? 'Không tải được file .glb từ mạng'
              : (move.glbUnavailableReason || 'Chưa có file .glb CC0/MIT')));
        const active = state.viewerMode === 'model3d';
        dom.modeBtn3d.classList.toggle('active', active);
        dom.modeBtn3d.setAttribute('aria-pressed', String(active));
      }
      if (dom.modeBtnCanvas) {
        const active = state.viewerMode === 'canvas';
        dom.modeBtnCanvas.classList.toggle('active', active);
        dom.modeBtnCanvas.setAttribute('aria-pressed', String(active));
      }
      if (dom.modeBtnMoveAtlas) {
        const active = state.viewerMode === 'moveatlas';
        dom.modeBtnMoveAtlas.classList.toggle('active', active);
        dom.modeBtnMoveAtlas.setAttribute('aria-pressed', String(active));
      }

      if (dom.modeNote) {
        if (state.viewerMode === 'model3d') {
          dom.modeNote.textContent = 'Mô hình người 3D thật (GLB CC0-1.0) · Kéo xoay, cuộn phóng to.';
        } else if (state.viewerMode === 'moveatlas') {
          dom.modeNote.textContent = 'Khung MoveAtlas 3D nhúng (~21 MB lần đầu · CC BY-SA 4.0).';
        } else if (hasGlb) {
          dom.modeNote.textContent = 'Đang xem Canvas 2D dự phòng. Chọn "3D GLB" để xem người 3D.';
        } else {
          dom.modeNote.textContent = 'Chưa có GLB CC0/MIT cho động tác này — đang dùng Canvas 2D (có thể thử MoveAtlas 3D).';
        }
      }

      const isExternal = state.viewerMode === 'moveatlas';
      if (dom.controlDeck) {
        dom.controlDeck.classList.toggle('is-disabled', isExternal);
        dom.controlDeck.setAttribute('aria-disabled', String(isExternal));
      }
      if (dom.scrubInput) dom.scrubInput.disabled = isExternal;
      if (dom.playPauseBtn) dom.playPauseBtn.disabled = isExternal;
      if (dom.resetBtn) dom.resetBtn.disabled = isExternal;
      if (dom.speedGroup) {
        dom.speedGroup.querySelectorAll('[data-speed]').forEach(btn => {
          btn.disabled = isExternal;
        });
      }
      if (dom.externalCtrlNote) dom.externalCtrlNote.hidden = !isExternal;
      if (dom.stageViewport) dom.stageViewport.classList.toggle('is-moveatlas', isExternal);

      if (isExternal && dom.playStateBadge) {
        dom.playStateBadge.textContent = 'Điều khiển trong khung 3D';
        dom.playStateBadge.classList.remove('is-paused', 'is-loading');
        dom.playStateBadge.classList.add('is-external');
        state.lastPlaying = null;
        if (dom.phaseLabel) dom.phaseLabel.textContent = 'Chế độ MoveAtlas 3D';
      }

      updateAttribution(move);
    }

    function renderMoveDetails(move) {
      if (dom.stageTitle) dom.stageTitle.textContent = move.name;
      if (dom.stageSubtitle) dom.stageSubtitle.textContent = move.subtitle;

      if (dom.stageBadges) {
        dom.stageBadges.replaceChildren();
        dom.stageBadges.appendChild(el('span', 'chip blue', move.category));
        dom.stageBadges.appendChild(el('span', 'chip ' + move.levelClass, move.level));
        if (move.glbUrl) {
          dom.stageBadges.appendChild(el('span', 'chip ok', 'Có 3D GLB'));
        }
      }

      if (dom.moveMetaRow) {
        dom.moveMetaRow.replaceChildren();
        dom.moveMetaRow.appendChild(el('span', 'meta-pill', 'Nhịp chuẩn: ' + move.tempo + 's'));
        dom.moveMetaRow.appendChild(el('span', 'meta-pill', 'Gợi ý: ' + move.recommendedSet));
        dom.moveMetaRow.appendChild(el('span', 'meta-pill', 'Thời lượng mẫu: ' + move.durationHint));
      }

      const stagePanel = document.getElementById('clipStagePanel');
      if (stagePanel) stagePanel.setAttribute('aria-labelledby', 'tab-' + move.id);

      if (dom.canvas) {
        dom.canvas.setAttribute('aria-label', 'Mô phỏng chuyển động ' + move.name + ' bằng Canvas 2D');
      }
      if (dom.modelViewer) {
        dom.modelViewer.setAttribute('alt', 'Mô hình người 3D thực hiện động tác ' + move.name);
      }

      if (dom.moveDesc) dom.moveDesc.textContent = move.desc;
      if (dom.movePrep) dom.movePrep.textContent = move.prep;
      clearAndFillList(dom.moveSteps, move.steps, 'step-item');
      clearAndFillList(dom.moveMistakes, move.mistakes, 'mistake-item');
      clearAndFillList(dom.moveSafety, move.safety, 'safety-item');
    }

    /* ==================== 6. <model-viewer> LIFECYCLE ==================== */
    function clearModelLoadTimer() {
      if (state.modelLoadTimer) {
        global.clearTimeout(state.modelLoadTimer);
        state.modelLoadTimer = null;
      }
    }

    function stopModelLoop() {
      if (state.modelRafId !== null) {
        global.cancelAnimationFrame(state.modelRafId);
        state.modelRafId = null;
      }
    }

    function startModelLoop() {
      if (state.modelRafId !== null || state.viewerMode !== 'model3d' || !state.modelReady || document.hidden) return;
      state.modelLastTick = performance.now();
      state.modelRafId = global.requestAnimationFrame(tickModelViewer);
    }

    function syncModelTelemetry() {
      const move = getActiveMove();
      const mv = dom.modelViewer;
      const dur = state.modelDuration > 0 ? state.modelDuration : move.tempo;
      const curTime = (mv && typeof mv.currentTime === 'number' && Number.isFinite(mv.currentTime))
        ? mv.currentTime
        : 0;
      const progress = dur > 0 ? ((curTime % dur) + dur) % dur / dur : 0;

      if (dom.tempoLabel) {
        dom.tempoLabel.textContent = dur.toFixed(1) + 's / nhịp';
      }

      updateTelemetry({
        elapsed: state.modelElapsed,
        progress,
        reps: state.modelReps,
        playing: state.playing,
        speed: state.speed,
        phase: getPhaseLabelForProgress(move, progress),
        tempo: dur
      });
    }

    function tickModelViewer(now) {
      state.modelRafId = null;
      if (state.viewerMode !== 'model3d' || !state.modelReady || document.hidden) return;

      const mv = dom.modelViewer;
      const dt = Math.min(Math.max((now - state.modelLastTick) / 1000, 0), 0.2);
      state.modelLastTick = now;

      if (mv && state.playing) {
        state.modelElapsed += dt * state.speed;
        const dur = (typeof mv.duration === 'number' && mv.duration > 0) ? mv.duration : getActiveMove().tempo;
        state.modelDuration = dur;

        const cur = (typeof mv.currentTime === 'number' && Number.isFinite(mv.currentTime)) ? mv.currentTime : 0;
        const wrapped = cur + 0.05 < state.modelLastTime && state.modelLastTime > dur * 0.45;
        state.modelLastTime = cur;

        if (wrapped) {
          state.modelReps += 1;
          pulseRepCounter();
        }
      }

      syncModelTelemetry();
      if (state.playing) {
        state.modelRafId = global.requestAnimationFrame(tickModelViewer);
      }
    }

    function resetModelCounters() {
      state.modelElapsed = 0;
      state.modelReps = 0;
      state.modelLastTime = 0;
      state.modelLastTick = performance.now();
      if (dom.modelViewer && state.modelReady) {
        try { dom.modelViewer.currentTime = 0; } catch (err) {}
      }
      syncModelTelemetry();
    }

    function applyPlaybackToModelViewer() {
      const mv = dom.modelViewer;
      if (!mv || !state.modelReady) return;
      try {
        mv.timeScale = state.speed;
        if (state.playing) {
          if (typeof mv.play === 'function') mv.play();
          startModelLoop();
        } else {
          if (typeof mv.pause === 'function') mv.pause();
          stopModelLoop();
        }
      } catch (err) {}
      syncModelTelemetry();
    }

    function loadModelForMove(move) {
      const mv = dom.modelViewer;
      if (!mv || !move.glbUrl) return;

      clearModelLoadTimer();
      stopModelLoop();
      state.modelReady = false;
      state.modelElapsed = 0;
      state.modelReps = 0;
      state.modelLastTime = 0;
      state.modelDuration = move.tempo;
      state.lastPlaying = null;

      if (state.modelScriptFailed) {
        fallbackFromModelError(move, 'Không tải được thư viện 3D (<model-viewer>) — đã chuyển về Canvas 2D dự phòng.');
        return;
      }

      if (dom.playStateBadge) {
        dom.playStateBadge.textContent = 'Đang tải 3D...';
        dom.playStateBadge.classList.remove('is-paused', 'is-external');
        dom.playStateBadge.classList.add('is-loading');
      }
      if (dom.phaseLabel) dom.phaseLabel.textContent = 'Đang nạp mô hình 3D';
      if (dom.modelLoading) dom.modelLoading.hidden = false;
      if (dom.modelLoadingText) dom.modelLoadingText.textContent = 'Đang tải mô hình 3D (' + move.shortName + ')...';

      const startSrcLoad = () => {
        if (state.viewerMode !== 'model3d' || getActiveMove().id !== move.id) return;
        clearModelLoadTimer();

        if (state.modelLoadedUrl === move.glbUrl && mv.loaded) {
          handleModelLoaded();
          return;
        }

        state.modelLoadedUrl = move.glbUrl;
        mv.setAttribute('src', move.glbUrl);
        mv.timeScale = state.speed;

        state.modelLoadTimer = global.setTimeout(() => {
          if (!state.modelReady && state.viewerMode === 'model3d') {
            fallbackFromModelError(move, 'Tải mô hình 3D quá thời gian chờ — đã chuyển về Canvas 2D dự phòng.');
          }
        }, VIEWER_LOAD_TIMEOUT_MS);
      };

      // Nếu `<model-viewer>` chưa nâng cấp xong custom element, chờ có giới hạn thời gian
      const isDefined = global.customElements && typeof global.customElements.get === 'function'
        ? Boolean(global.customElements.get('model-viewer'))
        : true;

      if (isDefined) {
        startSrcLoad();
      } else {
        let settled = false;
        state.modelLoadTimer = global.setTimeout(() => {
          if (settled) return;
          settled = true;
          state.modelScriptFailed = true;
          if (!state.modelReady && state.viewerMode === 'model3d') {
            fallbackFromModelError(move, 'Không kết nối được thư viện 3D (<model-viewer>) — đã chuyển về Canvas 2D dự phòng.');
          }
        }, SCRIPT_WAIT_TIMEOUT_MS);

        global.customElements.whenDefined('model-viewer').then(() => {
          if (settled) return;
          settled = true;
          startSrcLoad();
        });
      }
    }

    function handleModelLoaded() {
      clearModelLoadTimer();
      const mv = dom.modelViewer;
      const move = getActiveMove();
      if (!mv || state.viewerMode !== 'model3d') return;

      state.modelReady = true;
      if (dom.modelLoading) dom.modelLoading.hidden = true;
      showAlert('');

      if (Array.isArray(mv.availableAnimations) && mv.availableAnimations.length > 0) {
        mv.animationName = mv.availableAnimations[0];
      }
      if (typeof mv.duration === 'number' && mv.duration > 0) {
        state.modelDuration = mv.duration;
      }

      resetModelCounters();
      applyPlaybackToModelViewer();
      announce('Đã tải mô hình 3D cho động tác ' + move.name + '.');
    }

    function fallbackFromModelError(move, reason) {
      clearModelLoadTimer();
      stopModelLoop();
      if (move && move.glbUrl) state.modelFailedUrls.add(move.glbUrl);
      state.modelReady = false;
      if (dom.modelLoading) dom.modelLoading.hidden = true;
      showAlert(reason || 'Không thể tải mô hình 3D — đã chuyển về Canvas 2D dự phòng.');
      applyViewerMode('canvas', { silentAlert: true });
    }

    /* ==================== 7. VIEWER MODE ORCHESTRATION ==================== */
    function applyViewerMode(nextMode, options) {
      const opts = options || {};
      const move = getActiveMove();
      let resolvedMode = nextMode;

      if (resolvedMode === 'model3d' && (!move.glbUrl || state.modelFailedUrls.has(move.glbUrl))) {
        resolvedMode = 'canvas';
      }

      if (!opts.silentAlert) showAlert('');
      state.viewerMode = resolvedMode;

      // Dừng vòng lặp của chế độ cũ trước khi bật chế độ mới
      if (resolvedMode !== 'model3d') {
        clearModelLoadTimer();
        stopModelLoop();
        if (dom.modelViewer && typeof dom.modelViewer.pause === 'function') {
          try { dom.modelViewer.pause(); } catch (err) {}
        }
      }
      if (resolvedMode !== 'moveatlas' && dom.moveAtlasFrame) {
        dom.moveAtlasFrame.removeAttribute('src');
        state.embedLoadedOnce = false;
        if (dom.embedLoading) dom.embedLoading.hidden = true;
      }

      // Ẩn / hiện container tương ứng
      if (dom.modelViewerWrap) dom.modelViewerWrap.hidden = resolvedMode !== 'model3d';
      if (dom.canvas) dom.canvas.hidden = resolvedMode !== 'canvas';
      if (dom.embedWrap) dom.embedWrap.hidden = resolvedMode !== 'moveatlas';

      // Kích hoạt backend tương ứng
      if (state.player) {
        state.player.setActive(resolvedMode === 'canvas');
        if (resolvedMode === 'canvas') {
          if (dom.tempoLabel) dom.tempoLabel.textContent = move.tempo + 's / nhịp';
          state.player.setSpeed(state.speed);
          if (state.playing) state.player.play();
          else state.player.pause();
        }
      }

      if (resolvedMode === 'model3d') {
        loadModelForMove(move);
      } else if (resolvedMode === 'moveatlas' && dom.moveAtlasFrame && move.moveAtlasUrl) {
        const currentSrc = dom.moveAtlasFrame.getAttribute('src') || '';
        const sameBaseApp = state.embedLoadedOnce
          && currentSrc.startsWith('https://moveatlas-3d.pages.dev/')
          && move.moveAtlasUrl.startsWith('https://moveatlas-3d.pages.dev/');
        if (!sameBaseApp && dom.embedLoading) {
          dom.embedLoading.hidden = false;
        }
        dom.moveAtlasFrame.title = 'MoveAtlas 3D — ' + move.name;
        if (currentSrc !== move.moveAtlasUrl) {
          dom.moveAtlasFrame.setAttribute('src', move.moveAtlasUrl);
        }
      }

      updateModeUI(move);
    }

    /* ==================== 8. PUBLIC ACTIONS ==================== */
    function selectMove(moveId, options) {
      const move = MOVE_MAP[moveId];
      if (!move) return false;
      const shouldFocus = Boolean(options && options.focusTab);
      const shouldAnnounce = !(options && options.silent);

      state.activeMoveId = move.id;
      state.lastReps = -1;
      state.lastElapsedSec = -1;
      state.lastPct = -1;
      state.lastPhase = '';
      syncMoveTabs();
      renderMoveDetails(move);

      if (state.player) state.player.setMove(move);

      // Giữ MoveAtlas nếu người dùng đang chủ động xem MoveAtlas; ngược lại ưu tiên GLB CC0 nếu có
      const targetMode = state.viewerMode === 'moveatlas'
        ? 'moveatlas'
        : (move.glbUrl && !state.modelFailedUrls.has(move.glbUrl) ? 'model3d' : 'canvas');

      applyViewerMode(targetMode);

      if (shouldFocus && dom.moveSelector) {
        const activeBtn = dom.moveSelector.querySelector('[data-move-id="' + move.id + '"]');
        if (activeBtn) activeBtn.focus();
      }
      if (shouldAnnounce) {
        announce('Đã chuyển sang động tác ' + move.name + '. Bộ đếm nhịp đã đặt lại về 0.');
      }
      return true;
    }

    function setSpeed(speedVal) {
      const parsed = Number(speedVal);
      if (!SPEED_OPTIONS.includes(parsed)) return;
      state.speed = parsed;
      renderSpeedButtons(parsed);

      if (state.player) state.player.setSpeed(parsed);
      if (state.viewerMode === 'model3d' && state.modelReady) {
        applyPlaybackToModelViewer();
      }
      announce('Tốc độ phát: ' + parsed + ' lần.');
    }

    function resetSimulation() {
      if (state.viewerMode === 'moveatlas') return;
      if (state.viewerMode === 'model3d') {
        resetModelCounters();
      } else if (state.player) {
        state.player.reset();
      }
      announce('Đã đặt lại bộ đếm nhịp về 0.');
    }

    function togglePlay() {
      if (state.viewerMode === 'moveatlas') return;
      state.playing = !state.playing;

      if (state.viewerMode === 'model3d') {
        applyPlaybackToModelViewer();
      } else if (state.player) {
        if (state.playing) state.player.play();
        else state.player.pause();
      }
      announce(state.playing ? 'Đang phát mô phỏng.' : 'Đã tạm dừng mô phỏng.');
    }

    /* ==================== 9. EVENT BINDING ==================== */
    function bindEvents() {
      if (dom.moveSelector) {
        dom.moveSelector.addEventListener('click', event => {
          const btn = event.target.closest('.move-tab');
          if (!btn || !dom.moveSelector.contains(btn)) return;
          selectMove(btn.dataset.moveId);
        });

        dom.moveSelector.addEventListener('keydown', event => {
          const idx = MOVES.findIndex(m => m.id === state.activeMoveId);
          if (idx === -1) return;
          let nextIdx = -1;
          if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIdx = (idx + 1) % MOVES.length;
          else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIdx = (idx - 1 + MOVES.length) % MOVES.length;
          else if (event.key === 'Home') nextIdx = 0;
          else if (event.key === 'End') nextIdx = MOVES.length - 1;

          if (nextIdx !== -1) {
            event.preventDefault();
            selectMove(MOVES[nextIdx].id, { focusTab: true });
          }
        });
      }

      const modeButtons = [dom.modeBtn3d, dom.modeBtnCanvas, dom.modeBtnMoveAtlas];
      modeButtons.forEach(btn => {
        if (!btn) return;
        btn.addEventListener('click', () => {
          if (btn.disabled) return;
          const nextMode = btn.dataset.mode;
          if (nextMode && nextMode !== state.viewerMode) {
            applyViewerMode(nextMode);
            announce('Đã chuyển sang chế độ ' + btn.textContent + '.');
          }
        });
      });

      if (dom.modelViewerScript) {
        dom.modelViewerScript.addEventListener('error', () => {
          state.modelScriptFailed = true;
          if (state.viewerMode === 'model3d') {
            fallbackFromModelError(getActiveMove(), 'Không tải được thư viện 3D (<model-viewer>) — đã chuyển về Canvas 2D dự phòng.');
          } else {
            updateModeUI(getActiveMove());
          }
        });
      }

      if (dom.modelViewer) {
        dom.modelViewer.addEventListener('load', handleModelLoaded);
        dom.modelViewer.addEventListener('error', () => {
          if (state.viewerMode === 'model3d') {
            fallbackFromModelError(getActiveMove(), 'Không tải được file mô hình 3D (.glb) — đã chuyển về Canvas 2D dự phòng.');
          }
        });
        dom.modelViewer.addEventListener('progress', event => {
          if (!dom.modelLoadingText || !event.detail) return;
          const pct = Math.round((event.detail.totalProgress || 0) * 100);
          dom.modelLoadingText.textContent = 'Đang tải mô hình 3D... ' + pct + '%';
        });
      }

      if (dom.moveAtlasFrame) {
        dom.moveAtlasFrame.addEventListener('load', () => {
          if (dom.moveAtlasFrame.getAttribute('src')) {
            state.embedLoadedOnce = true;
            if (dom.embedLoading) dom.embedLoading.hidden = true;
          }
        });
      }

      if (dom.playPauseBtn) dom.playPauseBtn.addEventListener('click', togglePlay);
      if (dom.resetBtn) dom.resetBtn.addEventListener('click', resetSimulation);

      if (dom.speedGroup) {
        dom.speedGroup.addEventListener('click', event => {
          const btn = event.target.closest('[data-speed]');
          if (!btn || !dom.speedGroup.contains(btn)) return;
          setSpeed(btn.dataset.speed);
        });
      }

      if (dom.scrubInput) {
        dom.scrubInput.addEventListener('input', () => {
          const frac = Number(dom.scrubInput.value) / 1000;
          if (state.viewerMode === 'model3d' && dom.modelViewer && state.modelReady) {
            const dur = state.modelDuration > 0 ? state.modelDuration : getActiveMove().tempo;
            try { dom.modelViewer.currentTime = Math.max(0, Math.min(0.999, frac)) * dur; } catch (err) {}
            state.modelLastTime = Math.max(0, Math.min(0.999, frac)) * dur;
            syncModelTelemetry();
          } else if (state.player && state.viewerMode === 'canvas') {
            state.player.seekFraction(frac);
          }
        });
      }

      document.addEventListener('visibilitychange', () => {
        if (state.viewerMode !== 'model3d') return;
        if (document.hidden) {
          stopModelLoop();
        } else if (state.playing && state.modelReady) {
          startModelLoop();
        }
      });

      document.addEventListener('keydown', event => {
        if (event.ctrlKey || event.altKey || event.metaKey) return;
        if (state.viewerMode === 'moveatlas') return;
        const target = event.target;
        const tag = target && target.tagName ? target.tagName.toLowerCase() : '';
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

        if (event.code === 'Space' && tag !== 'button' && tag !== 'a') {
          event.preventDefault();
          togglePlay();
        } else if ((event.key === 'r' || event.key === 'R') && tag !== 'input') {
          resetSimulation();
        } else if (['1', '2', '3', '4'].includes(event.key)) {
          const speedMap = { '1': 0.5, '2': 1, '3': 1.5, '4': 2 };
          setSpeed(speedMap[event.key]);
        }
      });

      if (dom.hamBtn && dom.navLinks) {
        dom.hamBtn.addEventListener('click', () => {
          const isOpen = dom.navLinks.classList.toggle('open');
          dom.hamBtn.setAttribute('aria-expanded', String(isOpen));
        });
        dom.navLinks.querySelectorAll('a').forEach(link => {
          link.addEventListener('click', () => {
            dom.navLinks.classList.remove('open');
            dom.hamBtn.setAttribute('aria-expanded', 'false');
          });
        });
        document.addEventListener('keydown', event => {
          if (event.key === 'Escape' && dom.navLinks.classList.contains('open')) {
            dom.navLinks.classList.remove('open');
            dom.hamBtn.setAttribute('aria-expanded', 'false');
            dom.hamBtn.focus();
          }
        });
      }

      if (typeof ResizeObserver === 'function' && dom.moveSelector) {
        state.selectorObserver = new ResizeObserver(redrawAllThumbs);
        state.selectorObserver.observe(dom.moveSelector);
      }

      global.addEventListener('pagehide', destroy);
    }

    function init() {
      if (state.initialized) return;
      if (!bindDom()) return;
      state.initialized = true;

      state.activeMoveId = readInitialMoveId();
      const initialMove = getActiveMove();
      const reduced = prefersReducedMotion();
      state.playing = !reduced;

      if (dom.reducedMotionNote) dom.reducedMotionNote.hidden = !reduced;

      renderMoveSelector();
      renderMoveDetails(initialMove);
      renderSpeedButtons(state.speed);

      state.player = new ClipPreviewPlayer(dom.canvas, initialMove, {
        autoplay: state.playing,
        active: false,
        onUpdate: snapshot => {
          if (state.viewerMode === 'canvas') updateTelemetry(snapshot);
        },
        onRep: () => {
          if (state.viewerMode === 'canvas') pulseRepCounter();
        }
      });

      bindEvents();

      const startMode = initialMove.glbUrl ? 'model3d' : 'canvas';
      applyViewerMode(startMode);
    }

    function destroy() {
      clearModelLoadTimer();
      stopModelLoop();
      if (state.repPulseTimer) {
        global.clearTimeout(state.repPulseTimer);
        state.repPulseTimer = null;
      }
      if (state.selectorObserver) {
        state.selectorObserver.disconnect();
        state.selectorObserver = null;
      }
      if (state.player) {
        state.player.destroy();
        state.player = null;
      }
    }

    return {
      init,
      destroy,
      selectMove,
      setSpeed,
      togglePlay,
      reset: resetSimulation,
      setViewerMode: applyViewerMode,
      getMoves: () => MOVES.map(m => Object.assign({}, m)),
      getState: () => ({
        activeMoveId: state.activeMoveId,
        viewerMode: state.viewerMode,
        playing: state.playing,
        speed: state.speed,
        reps: state.viewerMode === 'model3d' ? state.modelReps : (state.player ? state.player.getReps() : 0),
        modelReady: state.modelReady
      }),
      ClipPreviewPlayer
    };
  }

  const app = createClipPreviewApp();
  global.SportCoachClipPreview = app;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', app.init);
  } else {
    app.init();
  }
})(window);
