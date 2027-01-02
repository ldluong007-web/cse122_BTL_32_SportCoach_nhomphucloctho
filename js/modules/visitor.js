/*
 * SportCoach — V-01 Sport Overview (Khám phá môn thể thao)
 * Owner: HOANG LINH CHI (SV1)
 *
 * Mock API Integration Contract (chờ SV2 — LUONG DUC LUONG cung cấp js/api.js / db.json):
 * --------------------------------------------------------------------------------------
 * Nếu tồn tại `window.SportCoachAPI.getSports()`, module này sẽ gọi hàm đó:
 *   SportCoachAPI.getSports() => Promise<Sport[] | { data: Sport[] }>
 *
 * Schema khuyến nghị cho mỗi bản ghi `Sport`:
 *   {
 *     id: string,              // vd: 'dien-kinh'
 *     name: string,            // vd: 'Điền kinh'
 *     category: string,        // vd: 'ngoai-troi' | 'duoi-nuoc' | 'trong-nha'
 *     categoryLabel: string,   // vd: 'Ngoài trời'
 *     levelKey: string,        // vd: 'co-ban' | 'trung-binh'
 *     level: string,           // vd: 'Cơ bản' | 'Trung bình'
 *     levelTone?: string,      // 'ok' | 'warn' | 'info'
 *     chipText?: string,       // vd: 'Có video mô phỏng'
 *     chipClass?: string,      // 'ok' | 'blue' | 'orange' | 'purple'
 *     mediaClass?: string,     // 'sport-media--dien-kinh' | ...
 *     duration?: string,       // vd: 'Thời lượng tham khảo: 35–45 phút/buổi · 4 tuần'
 *     shortDesc: string,       // mô tả ngắn hiển thị trên thẻ
 *     fullDesc?: string,       // mô tả đầy đủ hiển thị trong modal
 *     benefits?: string[],     // danh sách lợi ích nổi bật
 *     highlights?: string[],   // nội dung / kỹ thuật tiêu biểu
 *     equipment?: string,      // dụng cụ cần thiết / gợi ý
 *     safety?: string          // lưu ý an toàn
 *   }
 *
 * Khi `window.SportCoachAPI` chưa có sẵn, module tự động dùng FALLBACK_SPORTS (4 môn chuẩn
 * theo `decuong` và `docs/screen-list.md`) và hiển thị nhãn nguồn dữ liệu rõ ràng trên UI.
 *
 * Không dùng `innerHTML` cho dữ liệu động — toàn bộ DOM và SVG được dựng bằng DOM API an toàn.
 */
(function (global) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  /** Dữ liệu mẫu dự phòng (4 môn thống nhất trong đề cương và screen-list). */
  const FALLBACK_SPORTS = [
    {
      id: 'dien-kinh',
      name: 'Điền kinh',
      category: 'ngoai-troi',
      categoryLabel: 'Ngoài trời',
      levelKey: 'trung-binh',
      level: 'Trung bình',
      levelTone: 'warn',
      chipText: 'Có video mô phỏng',
      chipClass: 'ok',
      mediaClass: 'sport-media--dien-kinh',
      duration: 'Thời lượng tham khảo: 35–45 phút/buổi · 4 tuần',
      shortDesc: 'Chạy cự ly ngắn, nâng cao đùi, bật xa tại chỗ và kỹ thuật tiếp đất an toàn.',
      fullDesc: 'Điền kinh là nhóm nội dung nền tảng giúp phát triển sức nhanh, sức bền và khả năng phối hợp vận động. Khi luyện tập đúng tư thế và nhịp thở, học sinh cải thiện hiệu quả chuyển động và hạn chế chấn thương.',
      benefits: [
        'Tăng sức bền, tốc độ và sức khỏe tim mạch.',
        'Cải thiện tư thế và khả năng giữ thăng bằng.',
        'Rèn tính kỷ luật và kiên trì.'
      ],
      highlights: [
        'Kỹ thuật xuất phát và chạy bước ngắn đúng tư thế.',
        'Động tác nâng cao đùi, đánh tay nhịp nhàng giữ thẳng lưng.',
        'Bật xa tại chỗ và tiếp đất êm giảm chấn.'
      ],
      equipment: 'Giày thể thao bám sân, đồng hồ bấm giờ, cọc mốc hoặc phấn kẻ vạch chạy.',
      safety: 'Khởi động kỹ khớp cổ chân, gối và hông tối thiểu 8–10 phút; tiếp đất bằng nửa trước bàn chân và thả lỏng sau buổi tập.'
    },
    {
      id: 'bong-da',
      name: 'Bóng đá',
      category: 'ngoai-troi',
      categoryLabel: 'Ngoài trời',
      levelKey: 'co-ban',
      level: 'Cơ bản',
      levelTone: 'ok',
      chipText: 'Có giáo án theo tuần',
      chipClass: 'blue',
      mediaClass: 'sport-media--bong-da',
      duration: 'Thời lượng tham khảo: 45 phút/buổi · 4 tuần',
      shortDesc: 'Dẫn bóng, chuyền bóng cơ bản, phối hợp nhóm và sơ đồ vị trí trên sân tập.',
      fullDesc: 'Bóng đá kết hợp rèn luyện thể lực với kỹ năng xử lý bóng và tư duy phối hợp tập thể. Học sinh được làm quen từ các động tác kiểm soát bóng cơ bản đến chuyền bóng nhóm nhỏ trên sân tập.',
      benefits: [
        'Phát triển thể lực toàn thân và phản xạ.',
        'Rèn phối hợp đồng đội và giao tiếp.',
        'Hình thành tinh thần thi đấu tích cực.'
      ],
      highlights: [
        'Dẫn bóng bằng lòng trong và mu bàn chân có kiểm soát.',
        'Chuyền bóng ngắn chính xác trong cự ly 5–10 m.',
        'Di chuyển không bóng và giữ cự ly đội hình cơ bản.'
      ],
      equipment: 'Bóng đá tiêu chuẩn học đường, cọc mốc (cone), áo phân đội và giày thể thao phù hợp mặt sân.',
      safety: 'Kiểm tra mặt sân khô ráo, không trơn trượt; tránh vào bóng nguy hiểm và luôn tuân thủ quy tắc an toàn khi va chạm.'
    },
    {
      id: 'boi-loi',
      name: 'Bơi lội',
      category: 'duoi-nuoc',
      categoryLabel: 'Dưới nước',
      levelKey: 'trung-binh',
      level: 'Trung bình',
      levelTone: 'warn',
      chipText: 'Kèm hướng dẫn an toàn',
      chipClass: 'orange',
      mediaClass: 'sport-media--boi-loi',
      duration: 'Thời lượng tham khảo: 40–45 phút/buổi · 4 tuần',
      shortDesc: 'Kỹ thuật thở nước, đạp chân ếch/sải và quy tắc an toàn dưới nước cho học sinh.',
      fullDesc: 'Bơi lội là môn vận động toàn thân giúp tăng dung tích phổi và cải thiện sức bền mà ít gây áp lực lên khớp. Bên cạnh kỹ thuật động tác, học sinh được trang bị nguyên tắc an toàn trong môi trường nước.',
      benefits: [
        'Vận động toàn thân, tăng sức bền hô hấp.',
        'Ít áp lực lên khớp, phù hợp nhiều thể trạng.',
        'Trang bị kỹ năng an toàn dưới nước.'
      ],
      highlights: [
        'Làm quen nước, nín thở và thở ra đều dưới mặt nước.',
        'Kỹ thuật đạp chân ếch và chân sải kết hợp phao tập.',
        'Phối hợp nhịp tay – chân – thở cơ bản ổn định.'
      ],
      equipment: 'Kính bơi, mũ bơi, phao tập tay/lưng và trang phục bơi phù hợp.',
      safety: 'Chỉ tập khi có giáo viên hoặc người giám sát; khởi động kỹ trên bờ, không ăn no trước khi xuống nước và tuân thủ độ sâu quy định.'
    },
    {
      id: 'the-duc-nhip-dieu',
      name: 'Thể dục nhịp điệu',
      category: 'trong-nha',
      categoryLabel: 'Trong nhà / Tự tập',
      levelKey: 'co-ban',
      level: 'Cơ bản',
      levelTone: 'ok',
      chipText: 'Phù hợp tự tập tại nhà',
      chipClass: 'purple',
      mediaClass: 'sport-media--the-duc-nhip-dieu',
      duration: 'Thời lượng tham khảo: 20–30 phút/buổi · 3–4 tuần',
      shortDesc: 'Jumping Jacks, Squat, Lunge, chống đẩy và bài tập thả lỏng phục hồi cơ bắp.',
      fullDesc: 'Thể dục nhịp điệu gồm chuỗi động tác đơn giản kết hợp nhịp đếm đều đặn, không cần dụng cụ phức tạp. Đây là lựa chọn linh hoạt giúp học sinh rèn thể lực nền và dễ dàng duy trì tự tập tại nhà.',
      benefits: [
        'Tăng độ dẻo dai, thăng bằng và cảm nhận nhịp điệu.',
        'Cải thiện tư thế, giảm căng thẳng.',
        'Dễ duy trì tự tập tại nhà.'
      ],
      highlights: [
        'Khởi động toàn thân với Jumping Jacks theo nhịp đều.',
        'Nhóm bài sức mạnh cơ bản: Squat, Lunge và chống đẩy.',
        'Thả lỏng, giãn cơ và hít thở điều hòa phục hồi.'
      ],
      equipment: 'Thảm tập cá nhân (tùy chọn), trang phục thoáng mát và bình nước.',
      safety: 'Giữ lưng thẳng, kiểm soát biên độ động tác; tập vừa sức, không khóa khớp đột ngột và bổ sung nước sau buổi tập.'
    }
  ];

  /* -------------------- Tiện ích chuẩn hóa & DOM an toàn -------------------- */

  function normalizeSportText(value) {
    return String(value == null ? '' : value)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .replace(/\s+/g, ' ')
      .toLowerCase()
      .trim();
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

  function domEl(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function toStringArray(value) {
    if (!Array.isArray(value)) return [];
    return value
      .map(item => String(item == null ? '' : item).trim())
      .filter(Boolean);
  }

  function safeChipClass(cls) {
    const allowed = ['ok', 'blue', 'orange', 'purple', 'warn'];
    return allowed.includes(cls) ? cls : 'ok';
  }

  function sanitizeSportRecord(raw, index) {
    if (!raw || typeof raw !== 'object') return null;
    const name = String(raw.name || '').trim();
    if (!name) return null;

    const id = String(raw.id || normalizeSportText(name).replace(/\s+/g, '-') || ('sport-' + index)).trim();
    const category = String(raw.category || 'khac').trim();
    const categoryLabel = String(raw.categoryLabel || 'Chung').trim();
    const level = String(raw.level || '').trim();
    const levelKey = String(raw.levelKey || normalizeSportText(level).replace(/\s+/g, '-')).trim();
    const levelTone = raw.levelTone === 'warn' || normalizeSportText(level) === 'trung binh' ? 'warn' : 'ok';
    const shortDesc = String(raw.shortDesc || raw.desc || 'Chưa có mô tả ngắn cho môn thể thao này.').trim();
    const fullDesc = String(raw.fullDesc || shortDesc).trim();
    const benefits = toStringArray(raw.benefits);
    const highlights = toStringArray(raw.highlights);

    return {
      id,
      name,
      category,
      categoryLabel,
      level,
      levelKey,
      levelTone,
      chipText: String(raw.chipText || '').trim(),
      chipClass: safeChipClass(raw.chipClass),
      mediaClass: String(raw.mediaClass || ('sport-media--' + id)).trim(),
      duration: String(raw.duration || '').trim(),
      shortDesc,
      fullDesc,
      benefits,
      highlights,
      equipment: String(raw.equipment || '').trim(),
      safety: String(raw.safety || '').trim(),
      searchText: normalizeSportText(
        [name, categoryLabel, level, shortDesc, fullDesc].concat(benefits).concat(highlights).join(' ')
      )
    };
  }

  /* -------------------- Minh họa SVG inline (DOM API) -------------------- */

  function createSportSvg(sportId) {
    const svg = svgEl('svg', { viewBox: '0 0 400 176', 'aria-hidden': 'true', focusable: 'false' });

    if (sportId === 'dien-kinh') {
      svgEl('path', { d: 'M-20 148 Q120 120 260 132 T420 108', fill: 'none', stroke: '#0e7a3d', 'stroke-opacity': '0.22', 'stroke-width': '20' }, svg);
      svgEl('path', { d: 'M-20 148 Q120 120 260 132 T420 108', fill: 'none', stroke: '#ffffff', 'stroke-opacity': '0.7', 'stroke-width': '2', 'stroke-dasharray': '10 8' }, svg);
      svgEl('path', { d: 'M-20 122 Q120 94 260 106 T420 82', fill: 'none', stroke: '#0e7a3d', 'stroke-opacity': '0.16', 'stroke-width': '14' }, svg);
      svgEl('circle', { cx: '298', cy: '54', r: '24', fill: '#a3e635', 'fill-opacity': '0.45' }, svg);
      const runner = svgEl('g', { class: 'sport-anim-runner', stroke: '#0c2b18', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' }, svg);
      svgEl('circle', { cx: '212', cy: '48', r: '10', fill: '#0c2b18' }, runner);
      svgEl('path', { d: 'M206 60 L192 92', 'stroke-width': '7' }, runner);
      svgEl('path', { d: 'M201 70 L226 64 L238 50', 'stroke-width': '5.5', stroke: '#0e7a3d' }, runner);
      svgEl('path', { d: 'M201 70 L178 78 L166 94', 'stroke-width': '5.5', stroke: '#0e7a3d' }, runner);
      svgEl('path', { d: 'M192 92 L222 104 L214 134', 'stroke-width': '6.5' }, runner);
      svgEl('path', { d: 'M192 92 L166 112 L144 108', 'stroke-width': '6.5' }, runner);
      const lines = svgEl('g', { class: 'sport-anim-speedline', stroke: '#14934b', 'stroke-width': '3', 'stroke-linecap': 'round', opacity: '0.65' }, svg);
      svgEl('line', { x1: '118', y1: '74', x2: '152', y2: '74' }, lines);
      svgEl('line', { x1: '106', y1: '90', x2: '146', y2: '90' }, lines);
      svgEl('line', { x1: '126', y1: '106', x2: '142', y2: '106' }, lines);
      svgEl('line', { x1: '302', y1: '42', x2: '302', y2: '128', stroke: '#0c2b18', 'stroke-width': '3.5', 'stroke-linecap': 'round' }, svg);
      svgEl('path', { class: 'sport-anim-flag', d: 'M302 44 H338 L328 56 L338 68 H302 Z', fill: '#f4632e', stroke: '#0c2b18', 'stroke-width': '2', 'stroke-linejoin': 'round' }, svg);
      return svg;
    }

    if (sportId === 'bong-da') {
      svgEl('rect', { x: '34', y: '24', width: '332', height: '128', rx: '14', fill: 'none', stroke: '#1d6fe0', 'stroke-opacity': '0.22', 'stroke-width': '2.5' }, svg);
      svgEl('line', { x1: '200', y1: '24', x2: '200', y2: '152', stroke: '#1d6fe0', 'stroke-opacity': '0.22', 'stroke-width': '2' }, svg);
      svgEl('circle', { cx: '200', cy: '88', r: '34', fill: 'none', stroke: '#1d6fe0', 'stroke-opacity': '0.22', 'stroke-width': '2' }, svg);
      svgEl('rect', { x: '34', y: '54', width: '44', height: '68', fill: 'none', stroke: '#1d6fe0', 'stroke-opacity': '0.18', 'stroke-width': '2' }, svg);
      svgEl('rect', { x: '322', y: '54', width: '44', height: '68', fill: 'none', stroke: '#1d6fe0', 'stroke-opacity': '0.18', 'stroke-width': '2' }, svg);
      svgEl('path', { class: 'sport-anim-passline', d: 'M104 128 Q144 82 178 96', fill: 'none', stroke: '#1d6fe0', 'stroke-opacity': '0.45', 'stroke-width': '2.5', 'stroke-dasharray': '6 5', 'stroke-linecap': 'round' }, svg);
      svgEl('circle', { cx: '104', cy: '128', r: '6', fill: '#f4632e' }, svg);
      svgEl('circle', { class: 'sport-anim-dot', cx: '294', cy: '52', r: '10', fill: '#a3e635', 'fill-opacity': '0.6', stroke: '#0c2b18', 'stroke-width': '1.5' }, svg);
      const ball = svgEl('g', { class: 'sport-anim-ball', transform: 'translate(200,88)' }, svg);
      svgEl('circle', { r: '30', fill: '#ffffff', stroke: '#0c2b18', 'stroke-width': '3' }, ball);
      svgEl('path', { d: 'M0 -13 L12 -4 L7 10 L-7 10 L-12 -4 Z', fill: '#0c2b18' }, ball);
      svgEl('line', { x1: '0', y1: '-13', x2: '0', y2: '-29', stroke: '#0c2b18', 'stroke-width': '2.2' }, ball);
      svgEl('line', { x1: '12', y1: '-4', x2: '27', y2: '-10', stroke: '#0c2b18', 'stroke-width': '2.2' }, ball);
      svgEl('line', { x1: '7', y1: '10', x2: '18', y2: '24', stroke: '#0c2b18', 'stroke-width': '2.2' }, ball);
      svgEl('line', { x1: '-7', y1: '10', x2: '-18', y2: '24', stroke: '#0c2b18', 'stroke-width': '2.2' }, ball);
      svgEl('line', { x1: '-12', y1: '-4', x2: '-27', y2: '-10', stroke: '#0c2b18', 'stroke-width': '2.2' }, ball);
      svgEl('path', { d: 'M242 74 Q264 62 282 70', fill: 'none', stroke: '#0e7a3d', 'stroke-width': '2.5', 'stroke-linecap': 'round', opacity: '0.55' }, svg);
      return svg;
    }

    if (sportId === 'boi-loi') {
      svgEl('line', { x1: '0', y1: '62', x2: '400', y2: '62', stroke: '#0ea5e9', 'stroke-opacity': '0.16', 'stroke-width': '2', 'stroke-dasharray': '12 10' }, svg);
      svgEl('line', { x1: '0', y1: '144', x2: '400', y2: '144', stroke: '#0ea5e9', 'stroke-opacity': '0.22', 'stroke-width': '2', 'stroke-dasharray': '12 10' }, svg);
      svgEl('circle', { cx: '316', cy: '48', r: '18', fill: '#f5b301', 'fill-opacity': '0.32' }, svg);
      const swimmer = svgEl('g', { class: 'sport-anim-swimmer' }, svg);
      svgEl('circle', { cx: '152', cy: '70', r: '11', fill: '#0c2b18' }, swimmer);
      svgEl('path', { d: 'M166 76 Q194 58 228 66 L262 76', fill: 'none', stroke: '#0c2b18', 'stroke-width': '6.5', 'stroke-linecap': 'round' }, swimmer);
      svgEl('path', { d: 'M180 74 Q198 46 230 56', fill: 'none', stroke: '#0e7a3d', 'stroke-width': '5.5', 'stroke-linecap': 'round' }, swimmer);
      svgEl('path', { d: 'M220 74 L244 90', fill: 'none', stroke: '#0c2b18', 'stroke-width': '5', 'stroke-linecap': 'round' }, swimmer);
      svgEl('circle', { class: 'sport-anim-bubble', cx: '132', cy: '54', r: '3.5', fill: '#0ea5e9' }, svg);
      svgEl('circle', { class: 'sport-anim-bubble sport-anim-bubble--delay', cx: '122', cy: '64', r: '2.5', fill: '#0ea5e9' }, svg);
      svgEl('circle', { class: 'sport-anim-bubble sport-anim-bubble--delay', cx: '242', cy: '44', r: '3', fill: '#0ea5e9', opacity: '0.7' }, svg);
      svgEl('path', { class: 'sport-anim-wave', d: 'M-10 92 Q25 76 60 92 T130 92 T200 92 T270 92 T340 92 T410 92', fill: 'none', stroke: '#0ea5e9', 'stroke-width': '4', 'stroke-linecap': 'round' }, svg);
      svgEl('path', { class: 'sport-anim-wave--alt', d: 'M-10 112 Q25 96 60 112 T130 112 T200 112 T270 112 T340 112 T410 112', fill: 'none', stroke: '#1d6fe0', 'stroke-opacity': '0.65', 'stroke-width': '3.5', 'stroke-linecap': 'round' }, svg);
      svgEl('path', { class: 'sport-anim-wave', d: 'M-10 132 Q25 116 60 132 T130 132 T200 132 T270 132 T340 132 T410 132', fill: 'none', stroke: '#0e7a3d', 'stroke-opacity': '0.3', 'stroke-width': '3', 'stroke-linecap': 'round' }, svg);
      return svg;
    }

    if (sportId === 'the-duc-nhip-dieu') {
      svgEl('ellipse', { cx: '200', cy: '144', rx: '112', ry: '12', fill: '#8b5cf6', 'fill-opacity': '0.22' }, svg);
      svgEl('path', { d: 'M98 118 Q138 38 200 38 T302 118', fill: 'none', stroke: '#8b5cf6', 'stroke-opacity': '0.26', 'stroke-width': '2.5', 'stroke-dasharray': '7 6' }, svg);
      svgEl('circle', { cx: '96', cy: '54', r: '14', fill: '#a3e635', 'fill-opacity': '0.45' }, svg);
      const bars = svgEl('g', { fill: '#8b5cf6', opacity: '0.55' }, svg);
      svgEl('rect', { class: 'sport-anim-bar', x: '292', y: '84', width: '6', height: '26', rx: '3' }, bars);
      svgEl('rect', { class: 'sport-anim-bar sport-anim-bar--d1', x: '304', y: '68', width: '6', height: '42', rx: '3' }, bars);
      svgEl('rect', { class: 'sport-anim-bar sport-anim-bar--d2', x: '316', y: '78', width: '6', height: '32', rx: '3' }, bars);
      svgEl('rect', { class: 'sport-anim-bar sport-anim-bar--d3', x: '328', y: '92', width: '6', height: '18', rx: '3' }, bars);
      const dancer = svgEl('g', { class: 'sport-anim-dancer', stroke: '#0c2b18', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' }, svg);
      svgEl('circle', { cx: '200', cy: '48', r: '10.5', fill: '#0c2b18' }, dancer);
      svgEl('line', { x1: '200', y1: '60', x2: '200', y2: '98', 'stroke-width': '7' }, dancer);
      svgEl('path', { d: 'M200 68 L176 48 L160 28', 'stroke-width': '5.5', stroke: '#8b5cf6' }, dancer);
      svgEl('path', { d: 'M200 68 L224 48 L240 28', 'stroke-width': '5.5', stroke: '#8b5cf6' }, dancer);
      svgEl('path', { d: 'M200 98 L180 120 L168 142', 'stroke-width': '6.5' }, dancer);
      svgEl('path', { d: 'M200 98 L220 120 L232 142', 'stroke-width': '6.5' }, dancer);
      svgEl('circle', { cx: '200', cy: '98', r: '4', fill: '#f4632e' }, dancer);
      const dots = svgEl('g', { fill: '#0e7a3d', opacity: '0.6' }, svg);
      svgEl('circle', { class: 'sport-anim-dot', cx: '130', cy: '90', r: '4' }, dots);
      svgEl('circle', { class: 'sport-anim-dot', cx: '268', cy: '54', r: '4.5' }, dots);
      return svg;
    }

    // Hình minh họa mặc định nếu Mock API trả về môn khác trong tương lai
    svgEl('circle', { cx: '200', cy: '88', r: '44', fill: '#a3e635', 'fill-opacity': '0.3' }, svg);
    svgEl('circle', { cx: '200', cy: '88', r: '26', fill: 'none', stroke: '#0e7a3d', 'stroke-width': '4' }, svg);
    svgEl('path', { d: 'M188 88 L197 97 L214 78', fill: 'none', stroke: '#0c2b18', 'stroke-width': '4', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
    return svg;
  }

  /* -------------------- Tầng dữ liệu (sẵn sàng tích hợp Mock API) -------------------- */

  function readDemoStateParam() {
    try {
      const params = new URLSearchParams(global.location.search || '');
      const val = (params.get('demoState') || '').toLowerCase();
      if (val === 'loading' || val === 'empty' || val === 'error') return val;
    } catch (err) {}
    return '';
  }

  function readSportParam() {
    try {
      const params = new URLSearchParams(global.location.search || '');
      return (params.get('sport') || '').trim();
    } catch (err) {
      return '';
    }
  }

  async function loadSportsData(options) {
    const mode = options && options.mode ? options.mode : '';

    if (mode === 'error') {
      throw new Error('Không thể tải danh sách môn thể thao (mô phỏng trạng thái lỗi).');
    }
    if (mode === 'empty') {
      return { items: [], source: 'fallback-empty' };
    }

    // Hook tích hợp Mock API chính thức do SV2 phụ trách (`js/api.js`)
    if (global.SportCoachAPI && typeof global.SportCoachAPI.getSports === 'function') {
      const payload = await global.SportCoachAPI.getSports();
      const rawList = Array.isArray(payload)
        ? payload
        : (payload && Array.isArray(payload.data) ? payload.data : null);

      if (!rawList) {
        throw new Error('Dữ liệu từ SportCoachAPI.getSports() không đúng định dạng mảng.');
      }

      const items = rawList.map(sanitizeSportRecord).filter(Boolean);
      return { items, source: 'api' };
    }

    // Dữ liệu mẫu cục bộ dự phòng (trung thực, không giả lập backend)
    const items = FALLBACK_SPORTS.map(sanitizeSportRecord).filter(Boolean);
    return { items, source: 'fallback' };
  }

  /* -------------------- Lọc & tìm kiếm thuần (dễ kiểm thử) -------------------- */

  function filterSports(list, criteria) {
    const safeList = Array.isArray(list) ? list : [];
    const query = normalizeSportText(criteria && criteria.query);
    const category = (criteria && criteria.category) || 'all';
    const level = (criteria && criteria.level) || 'all';

    return safeList.filter(sport => {
      const matchCat = category === 'all' || sport.category === category;
      const matchLevel = level === 'all' || sport.levelKey === level;
      const matchQuery = !query || sport.searchText.includes(query);
      return matchCat && matchLevel && matchQuery;
    });
  }

  /* -------------------- Controller màn hình V-01 -------------------- */

  function createVisitorController() {
    const dom = {};
    const state = {
      sports: [],
      source: 'fallback',
      activeCategory: 'all',
      activeLevel: 'all',
      query: '',
      lastTriggerBtn: null,
      prevBodyOverflow: '',
      initialized: false
    };

    function bindDom() {
      dom.root = document.getElementById('sportOverviewApp');
      if (!dom.root) return false;

      dom.dataSourceNote = document.getElementById('sportDataSourceNote');
      dom.statTotal = document.getElementById('sportStatTotal');
      dom.statGroups = document.getElementById('sportStatGroups');
      dom.controls = document.getElementById('sportControls');
      dom.searchInput = document.getElementById('sportSearch');
      dom.levelSelect = document.getElementById('sportLevelFilter');
      dom.filterRow = document.getElementById('sportCategoryFilters');
      dom.statusText = document.getElementById('sportSearchStatus');
      dom.resetBtn = document.getElementById('sportResetBtn');
      dom.grid = document.getElementById('sportGrid');

      dom.loadingBox = document.getElementById('sportLoading');
      dom.errorBox = document.getElementById('sportError');
      dom.errorMsg = document.getElementById('sportErrorMsg');
      dom.retryBtn = document.getElementById('sportRetryBtn');
      dom.dataEmptyBox = document.getElementById('sportDataEmpty');
      dom.emptyBox = document.getElementById('sportEmpty');
      dom.emptyResetBtn = document.getElementById('sportEmptyResetBtn');

      dom.modalWrap = document.getElementById('sportDetailModal');
      dom.modalDialog = dom.modalWrap ? dom.modalWrap.querySelector('.sport-modal') : null;
      dom.modalScrim = document.getElementById('sportModalScrim');
      dom.modalBanner = document.getElementById('sportModalBanner');
      dom.modalCloseBtn = document.getElementById('sportModalClose');
      dom.modalCloseFoot = document.getElementById('sportModalCloseFoot');
      dom.modalTags = document.getElementById('sportModalTags');
      dom.modalTitle = document.getElementById('sportModalTitle');
      dom.modalMeta = document.getElementById('sportModalMeta');
      dom.modalDesc = document.getElementById('sportModalDesc');
      dom.modalBenefits = document.getElementById('sportModalBenefits');
      dom.modalHighlights = document.getElementById('sportModalHighlights');
      dom.modalEquipment = document.getElementById('sportModalEquipment');
      dom.modalSafety = document.getElementById('sportModalSafety');
      dom.modalBenefitsBox = document.getElementById('sportModalBenefitsBox');
      dom.modalHighlightsBox = document.getElementById('sportModalHighlightsBox');
      dom.modalEquipmentBox = document.getElementById('sportModalEquipmentBox');
      dom.modalSafetyBox = document.getElementById('sportModalSafetyBox');

      dom.hamBtn = document.getElementById('hamBtn');
      dom.navLinks = document.getElementById('navLinks');
      return true;
    }

    function setViewState(viewName, errorMessage) {
      const isLoading = viewName === 'loading';
      const isError = viewName === 'error';
      const isDataEmpty = viewName === 'data-empty';
      const isReady = viewName === 'ready';

      if (dom.loadingBox) dom.loadingBox.hidden = !isLoading;
      if (dom.errorBox) dom.errorBox.hidden = !isError;
      if (dom.errorMsg && errorMessage) dom.errorMsg.textContent = errorMessage;
      if (dom.dataEmptyBox) dom.dataEmptyBox.hidden = !isDataEmpty;
      if (dom.controls) dom.controls.hidden = !isReady;
      if (dom.grid) {
        dom.grid.hidden = !isReady;
        dom.grid.setAttribute('aria-busy', String(isLoading));
      }
      if (!isReady && dom.emptyBox) dom.emptyBox.hidden = true;
    }

    function updateSummaryStats() {
      const categories = new Set(state.sports.map(s => s.category));
      if (dom.statTotal) dom.statTotal.textContent = state.sports.length + ' môn';
      if (dom.statGroups) dom.statGroups.textContent = categories.size + ' nhóm';
      if (dom.dataSourceNote) {
        if (state.source === 'api') {
          dom.dataSourceNote.textContent = 'Nguồn dữ liệu: Mock API (SportCoachAPI)';
        } else if (state.source === 'fallback-empty') {
          dom.dataSourceNote.textContent = 'Chế độ kiểm thử: danh sách rỗng';
        } else {
          dom.dataSourceNote.textContent = 'Dữ liệu mẫu cục bộ · Chờ tích hợp Mock API (SV2)';
        }
      }
    }

    function renderFilterChips() {
      if (!dom.filterRow) return;
      dom.filterRow.replaceChildren();
      dom.filterRow.appendChild(domEl('span', 'sport-filter-label', 'Danh mục:'));

      const countMap = new Map();
      const labelMap = new Map();
      state.sports.forEach(sport => {
        countMap.set(sport.category, (countMap.get(sport.category) || 0) + 1);
        if (!labelMap.has(sport.category)) labelMap.set(sport.category, sport.categoryLabel);
      });

      const options = [{ key: 'all', label: 'Tất cả', count: state.sports.length }];
      countMap.forEach((count, key) => {
        options.push({ key, label: labelMap.get(key) || key, count });
      });

      if (!options.some(opt => opt.key === state.activeCategory)) {
        state.activeCategory = 'all';
      }

      options.forEach(opt => {
        const btn = domEl('button', 'sport-filter-chip', `${opt.label} (${opt.count})`);
        btn.type = 'button';
        btn.dataset.category = opt.key;
        const isActive = state.activeCategory === opt.key;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
        dom.filterRow.appendChild(btn);
      });
    }

    function renderLevelOptions() {
      if (!dom.levelSelect) return;
      const labelMap = new Map();
      state.sports.forEach(sport => {
        if (sport.levelKey && sport.level && !labelMap.has(sport.levelKey)) {
          labelMap.set(sport.levelKey, sport.level);
        }
      });

      dom.levelSelect.replaceChildren();
      const allOpt = domEl('option', '', 'Mọi cấp độ');
      allOpt.value = 'all';
      dom.levelSelect.appendChild(allOpt);

      labelMap.forEach((label, key) => {
        const opt = domEl('option', '', label);
        opt.value = key;
        dom.levelSelect.appendChild(opt);
      });

      if (!labelMap.has(state.activeLevel)) state.activeLevel = 'all';
      dom.levelSelect.value = state.activeLevel;
      dom.levelSelect.disabled = labelMap.size === 0;
    }

    function buildSportCard(sport) {
      const article = domEl('article', 'card sport-card sport-item');
      article.dataset.sportId = sport.id;
      article.dataset.category = sport.category;
      const headingId = 'sportTitle-' + sport.id;
      article.setAttribute('aria-labelledby', headingId);

      // Media banner + badges
      const media = domEl('div', 'sport-media ' + sport.mediaClass);
      media.appendChild(createSportSvg(sport.id));

      const badges = domEl('div', 'sport-badges');
      badges.appendChild(domEl('span', 'sport-badge', sport.categoryLabel));
      if (sport.level) {
        const toneCls = sport.levelTone === 'warn' ? 'sport-badge--level-warn' : 'sport-badge--level-ok';
        badges.appendChild(domEl('span', 'sport-badge ' + toneCls, sport.level));
      }
      media.appendChild(badges);
      article.appendChild(media);

      // Body
      const body = domEl('div', 'sport-body');
      const headRow = domEl('div', 'sport-head-row');
      const h3 = domEl('h3', '', sport.name);
      h3.id = headingId;
      headRow.appendChild(h3);
      body.appendChild(headRow);

      body.appendChild(domEl('p', 'sport-desc', sport.shortDesc));

      if (sport.benefits.length > 0) {
        body.appendChild(domEl('div', 'sport-benefits-label', 'Lợi ích nổi bật'));
        const ul = domEl('ul', 'sport-benefits');
        sport.benefits.forEach(benefit => {
          ul.appendChild(domEl('li', '', benefit));
        });
        body.appendChild(ul);
      }

      // Footer (đẩy xuống đáy thẻ bằng margin-top:auto để thẳng hàng)
      const foot = domEl('div', 'sport-card-foot');
      if (sport.chipText) {
        foot.appendChild(domEl('span', 'chip ' + sport.chipClass, sport.chipText));
      } else {
        foot.appendChild(domEl('span', 'chip ok', sport.categoryLabel));
      }

      const detailBtn = domEl('button', 'sport-detail-btn', 'Xem chi tiết →');
      detailBtn.type = 'button';
      detailBtn.dataset.sportOpen = sport.id;
      detailBtn.setAttribute('aria-haspopup', 'dialog');
      detailBtn.setAttribute('aria-controls', 'sportDetailModal');
      detailBtn.setAttribute('aria-label', `Xem chi tiết môn ${sport.name}`);
      foot.appendChild(detailBtn);

      body.appendChild(foot);
      article.appendChild(body);
      return article;
    }

    function renderSportCards(list) {
      if (!dom.grid) return;
      dom.grid.replaceChildren();
      list.forEach(sport => {
        dom.grid.appendChild(buildSportCard(sport));
      });
    }

    function applyFilters() {
      const filtered = filterSports(state.sports, {
        query: state.query,
        category: state.activeCategory,
        level: state.activeLevel
      });

      renderSportCards(filtered);

      if (dom.statusText) {
        dom.statusText.textContent = `Hiển thị ${filtered.length}/${state.sports.length} môn`;
      }

      const hasActiveFilter = state.activeCategory !== 'all'
        || state.activeLevel !== 'all'
        || Boolean(normalizeSportText(state.query));

      if (dom.resetBtn) dom.resetBtn.hidden = !hasActiveFilter;
      if (dom.emptyBox) dom.emptyBox.hidden = filtered.length !== 0;
      if (dom.grid) dom.grid.hidden = filtered.length === 0;
    }

    function syncFilterChipState() {
      if (!dom.filterRow) return;
      dom.filterRow.querySelectorAll('.sport-filter-chip').forEach(btn => {
        const active = btn.dataset.category === state.activeCategory;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
    }

    function resetFilters() {
      state.activeCategory = 'all';
      state.activeLevel = 'all';
      state.query = '';
      if (dom.searchInput) dom.searchInput.value = '';
      if (dom.levelSelect) dom.levelSelect.value = 'all';
      syncFilterChipState();
      applyFilters();
      if (dom.searchInput) dom.searchInput.focus();
    }

    function renderModalList(ulEl, items, boxEl) {
      if (!ulEl) return;
      ulEl.replaceChildren();
      if (!items || items.length === 0) {
        if (boxEl) boxEl.hidden = true;
        return;
      }
      if (boxEl) boxEl.hidden = false;
      items.forEach(text => {
        ulEl.appendChild(domEl('li', '', text));
      });
    }

    function renderModalTextBox(pEl, text, boxEl) {
      if (!pEl) return;
      if (!text) {
        pEl.textContent = '';
        if (boxEl) boxEl.hidden = true;
        return;
      }
      pEl.textContent = text;
      if (boxEl) boxEl.hidden = false;
    }

    function openSportModal(sportId, triggerEl) {
      if (!dom.modalWrap || !dom.modalDialog) return false;
      const sport = state.sports.find(item => item.id === sportId);
      if (!sport) return false;

      state.lastTriggerBtn = triggerEl || null;

      if (dom.modalBanner) {
        dom.modalBanner.className = 'sport-modal-banner ' + sport.mediaClass;
        const oldSvg = dom.modalBanner.querySelector('svg');
        if (oldSvg) oldSvg.remove();
        dom.modalBanner.insertBefore(createSportSvg(sport.id), dom.modalCloseBtn || null);
      }

      if (dom.modalTags) {
        dom.modalTags.replaceChildren();
        dom.modalTags.appendChild(domEl('span', 'chip blue', sport.categoryLabel));
        if (sport.level) {
          const levelChipCls = sport.levelTone === 'warn' ? 'warn' : 'ok';
          dom.modalTags.appendChild(domEl('span', 'chip ' + levelChipCls, 'Cấp độ: ' + sport.level));
        }
        if (sport.chipText) {
          dom.modalTags.appendChild(domEl('span', 'chip ' + sport.chipClass, sport.chipText));
        }
      }

      if (dom.modalTitle) dom.modalTitle.textContent = sport.name;
      if (dom.modalMeta) {
        dom.modalMeta.textContent = sport.duration;
        dom.modalMeta.hidden = !sport.duration;
      }
      if (dom.modalDesc) dom.modalDesc.textContent = sport.fullDesc;

      renderModalList(dom.modalBenefits, sport.benefits, dom.modalBenefitsBox);
      renderModalList(dom.modalHighlights, sport.highlights, dom.modalHighlightsBox);
      renderModalTextBox(dom.modalEquipment, sport.equipment, dom.modalEquipmentBox);
      renderModalTextBox(dom.modalSafety, sport.safety, dom.modalSafetyBox);

      state.prevBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      dom.modalWrap.classList.add('open');
      dom.modalWrap.setAttribute('aria-hidden', 'false');
      if (dom.modalCloseBtn) dom.modalCloseBtn.focus();
      return true;
    }

    function closeSportModal() {
      if (!dom.modalWrap || !dom.modalWrap.classList.contains('open')) return;
      dom.modalWrap.classList.remove('open');
      dom.modalWrap.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = state.prevBodyOverflow;

      const trigger = state.lastTriggerBtn;
      state.lastTriggerBtn = null;
      if (trigger && document.contains(trigger) && typeof trigger.focus === 'function') {
        trigger.focus();
      }
    }

    function handleModalKeydown(event) {
      if (!dom.modalWrap || !dom.modalWrap.classList.contains('open')) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        closeSportModal();
        return;
      }

      if (event.key === 'Tab' && dom.modalDialog) {
        const focusable = Array.from(
          dom.modalDialog.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
        ).filter(el => !el.disabled && el.offsetParent !== null);
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;
        const outsideOrDialog = !dom.modalDialog.contains(active) || active === dom.modalDialog;

        if (event.shiftKey) {
          if (outsideOrDialog || active === first) {
            event.preventDefault();
            last.focus();
          }
        } else if (outsideOrDialog || active === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    function bindEvents() {
      if (dom.searchInput) {
        dom.searchInput.addEventListener('input', () => {
          state.query = dom.searchInput.value;
          applyFilters();
        });
      }

      if (dom.levelSelect) {
        dom.levelSelect.addEventListener('change', () => {
          state.activeLevel = dom.levelSelect.value || 'all';
          applyFilters();
        });
      }

      if (dom.filterRow) {
        dom.filterRow.addEventListener('click', event => {
          const btn = event.target.closest('.sport-filter-chip');
          if (!btn || !dom.filterRow.contains(btn)) return;
          state.activeCategory = btn.dataset.category || 'all';
          syncFilterChipState();
          applyFilters();
        });
      }

      if (dom.resetBtn) dom.resetBtn.addEventListener('click', resetFilters);
      if (dom.emptyResetBtn) dom.emptyResetBtn.addEventListener('click', resetFilters);
      if (dom.retryBtn) {
        dom.retryBtn.addEventListener('click', () => {
          loadAndRender({ mode: '' });
        });
      }

      if (dom.grid) {
        dom.grid.addEventListener('click', event => {
          const btn = event.target.closest('[data-sport-open]');
          if (!btn || !dom.grid.contains(btn)) return;
          openSportModal(btn.dataset.sportOpen, btn);
        });
      }

      if (dom.modalCloseBtn) dom.modalCloseBtn.addEventListener('click', closeSportModal);
      if (dom.modalCloseFoot) dom.modalCloseFoot.addEventListener('click', closeSportModal);
      if (dom.modalScrim) dom.modalScrim.addEventListener('click', closeSportModal);
      if (dom.modalDialog) {
        dom.modalDialog.addEventListener('click', event => {
          event.stopPropagation();
        });
      }

      document.addEventListener('keydown', handleModalKeydown);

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
    }

    async function loadAndRender(options) {
      const mode = options && options.mode !== undefined ? options.mode : readDemoStateParam();
      setViewState('loading');

      if (mode === 'loading') {
        if (dom.dataSourceNote) dom.dataSourceNote.textContent = 'Chế độ kiểm thử: đang tải';
        return;
      }

      try {
        // Nhường 1 khung vẽ để trạng thái loading dễ nhận biết với dữ liệu bất đồng bộ
        await new Promise(resolve => global.setTimeout(resolve, 120));
        const result = await loadSportsData({ mode });
        state.sports = result.items;
        state.source = result.source;
        updateSummaryStats();

        if (state.sports.length === 0) {
          setViewState('data-empty');
          return;
        }

        renderFilterChips();
        renderLevelOptions();
        setViewState('ready');
        applyFilters();

        // Hỗ trợ mở nhanh modal qua query string `?sport=dien-kinh`
        const requestedSport = readSportParam();
        if (requestedSport && state.sports.some(item => item.id === requestedSport)) {
          const trigger = dom.grid ? dom.grid.querySelector(`[data-sport-open="${requestedSport}"]`) : null;
          openSportModal(requestedSport, trigger);
        }
      } catch (err) {
        const message = (err && err.message) ? err.message : 'Đã xảy ra lỗi khi tải danh sách môn thể thao.';
        setViewState('error', message);
      }
    }

    function init() {
      if (state.initialized) return;
      if (!bindDom()) return;
      state.initialized = true;
      bindEvents();
      loadAndRender();
    }

    return {
      init,
      loadSports: loadAndRender,
      normalizeSportText,
      filterSports,
      openSportModal,
      closeSportModal,
      getFallbackSports: () => FALLBACK_SPORTS.slice()
    };
  }

  const controller = createVisitorController();
  global.SportCoachVisitor = controller;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', controller.init);
  } else {
    controller.init();
  }
})(window);
