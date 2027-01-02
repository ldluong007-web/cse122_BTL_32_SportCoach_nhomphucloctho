# SportCoach — Hệ thống hỗ trợ giảng dạy và học tập Giáo dục thể chất

> **Môn học:** CSE122 — Bài tập lớn  
> **Nhóm:** Phúc Lộc Thọ  
> **Đề tài:** BTL-32 — SportCoach  
> **Mốc hiện tại:** Mốc 1 (tài liệu và thiết kế) — hạn 23:59 ngày 06/12/2026

---

## 1. Thành viên nhóm

| STT | Họ và tên | Vai trò | Phụ trách chính |
|---|---|---|---|
| 1 | PHUNG VU QUYEN | Nhóm trưởng | Quản trị viên và tích hợp |
| 2 | HOANG LINH CHI | Thành viên | Khách và Học sinh |
| 3 | LUONG DUC LUONG | Thành viên | Giáo viên và phần dùng chung |

Chi tiết phân công: [`docs/team-assignment.md`](docs/team-assignment.md).

---

## 2. Mô tả sản phẩm

**SportCoach** là hệ thống frontend hỗ trợ giảng dạy và học tập môn Giáo dục thể chất ở trường phổ thông.

Sản phẩm hướng tới các vấn đề:

- Học sinh thiếu kênh ôn lại động tác giữa các buổi học.
- Giáo án, video và sơ đồ sân tập nằm rải rác, khó quản lý.
- Chấm điểm kỹ thuật thiếu dữ liệu khách quan.
- Học sinh không có nhật ký luyện tập và biểu đồ theo dõi tiến bộ.

Hệ thống có bốn vai trò:

| Vai trò | Chức năng chính |
|---|---|
| Khách | Xem giới thiệu bộ môn, xem thử video, gửi góp ý |
| Học sinh | Xem giáo án, ôn video, ghi nhật ký, theo dõi thể lực |
| Giáo viên | Soạn giáo án, quản lý video, chấm điểm, tổ chức thi đấu |
| Quản trị viên | Quản lý tài khoản, khối/lớp, môn thể thao và cấu hình |

### Hiện trạng

- Đã hoàn thiện hệ thống **SportCoach** trong thư mục `demon/` với đầy đủ 4 vai trò (Khách, Học sinh, Giáo viên, Quản trị viên), gồm ứng dụng tích hợp `demon/sportcoach.html`, `demon/admin.html`, các trang độc lập theo bảng kiểm kê (`profile.html`, `settings.html`, `notifications.html`, `404.html`, `403.html`, `500.html`, `coming-soon.html`, `maintenance.html`, `blank.html`, ...) và `demon/db.json`.
- Tích hợp **WebRTC Live Call** (tạo phòng theo mã cho giáo viên & học sinh tham gia), **AI Pose Recognition** (`demon/js/sportcoach/pose-ai.js` nhận diện tư thế trực tiếp khi live video và khi nộp bài), **Chatbot AI** (cấu hình API từ trang Quản trị viên), và lưu trữ video qua **MinIO** (`storage/`).
- Giữ nguyên bộ tài liệu phân tích thiết kế trong `docs/` và `design/` từ các nhánh `feature/*` của nhóm.

Chi tiết hiện trạng: [`docs/current-project-audit.md`](docs/current-project-audit.md) và [`docs/screen-list.md`](docs/screen-list.md).

---

## 3. Công nghệ sử dụng

| Thành phần | Công nghệ hiện tại |
|---|---|
| Giao diện | HTML5, CSS3 (Grid, Flexbox, biến CSS, media queries) |
| Tương tác | JavaScript thuần (DOM, sự kiện, template string) |
| Điều hướng | Hash router tự viết trong prototype |
| Đồ hoạ | Canvas 2D, SVG |
| Âm thanh | Web Audio API (âm báo khi chấm điểm) |
| Lưu trữ | LocalStorage, `demon/db.json`, MinIO (`storage/`) |
| Realtime & AI | WebRTC Live Call, MediaPipe/Canvas Pose AI (`pose-ai.js`), Gemini API (Admin) |
| Phông chữ | Google Fonts: Be Vietnam Pro, Bungee |
| Công cụ | Không dùng framework, không có bước build |

> **Ghi chú:** Bảng công nghệ trên mô tả prototype hiện tại trong `demon/`, chưa phải kiến trúc hoàn thiện cuối cùng. Khi tách dự án ở các mốc tiếp theo, cấu trúc HTML/CSS/JS có thể được tổ chức lại.

---

## 4. Cấu trúc dự án hiện tại

```text
BTL_32_SportCoach_nhomphucloctho/
├── README.md
├── demon/
│   ├── index.html                       ← Trang giới thiệu & xem thử (V-01..V-03)
│   ├── login.html                       ← Đăng nhập (SH-02)
│   ├── register.html                    ← Đăng ký (SH-03)
│   ├── sportcoach.html                  ← Ứng dụng chính Học sinh & Giáo viên (S-01..S-04, T-01..T-05)
│   ├── admin.html                       ← Trang Quản trị viên & cấu hình AI API (A-01..A-03)
│   ├── profile.html / settings.html / notifications.html ← Trang cá nhân, cài đặt, thông báo
│   ├── 404.html / 403.html / 500.html / coming-soon.html / maintenance.html / blank.html ← Các trang trạng thái
│   ├── db.json                          ← Dữ liệu mẫu chuẩn hóa
│   ├── css/                             ← Stylesheet theo từng module
│   ├── js/                              ← Logic chia module (sportcoach/, admin/, shared/, pose-ai.js...)
│   └── assets/                          ← Video & tài nguyên giao diện
├── storage/                             ← Docker MinIO & script đồng bộ lưu trữ video
├── docs/
│   ├── current-project-audit.md         ← Báo cáo kiểm tra hiện trạng
│   ├── project-proposal.md              ← Đề cương dự án
│   ├── team-assignment.md               ← Phân công nhóm
│   └── screen-list.md                   ← Bảng kiểm kê màn hình
└── design/
    ├── figma-link.txt                   ← Link thiết kế Figma và trạng thái xác minh
    ├── sitemap.svg                      ← Sơ đồ trang
    ├── user-flow.svg                    ← Luồng người dùng
    ├── wireframe/                       ← Wireframe màn hình dùng chung, Học sinh, Giáo viên/Admin
    └── ui-design/                       ← Design system & UI mockup
```

---

## 5. Thiết kế giao diện Figma

File thiết kế UI/UX của SportCoach trên Figma:

**Link Figma:** https://www.figma.com/design/vieVYNJpHOzApbkQsEHH5e/SportCoach-%E2%80%93-UI-UX-Design?node-id=1-535

File Figma gồm 3 Page:

1. **Sitemap & User Flow** — sơ đồ trang và luồng người dùng.
2. **Wireframe** — bố cục khung các màn hình.
3. **UI Design & Components** — giao diện hoàn chỉnh và thư viện thành phần dùng chung.

Bộ thiết kế Mốc 1 trong thư mục `design/` gồm `design-system.svg` dùng chung; `sitemap.svg` và `user-flow.svg` phủ đủ 24 mã màn hình; ba tệp wireframe có đủ 24 khung (9 dùng chung, 7 Khách và Học sinh, 8 Giáo viên và Quản trị); ba tệp UI mockup hiện có 18 khung (3 dùng chung, 7 Khách và Học sinh, 8 Giáo viên và Quản trị). Riêng SH-04 → SH-09 mới có wireframe, chưa có UI mockup riêng. **V-03 (Góp ý môn thể thao) đã được bổ sung vào cả wireframe và UI mockup.** Đây là thiết kế, chưa phải màn hình đã được lập trình.

Trạng thái từng nội dung (đã tạo / cần kiểm tra) và checklist xác minh: [`design/figma-link.txt`](design/figma-link.txt).

---

## 6. Hướng dẫn chạy

Không cần cài đặt thư viện hay công cụ build.

### Cách 1: Mở trực tiếp bằng trình duyệt

1. Mở `demon/index.html` để xem trang giới thiệu.
2. Mở `demon/login.html` để đăng nhập.
3. Dùng nút đăng nhập nhanh để vào vai trò Giáo viên hoặc Học sinh.
   Các nút này chỉ phục vụ thử nghiệm prototype, không phải cơ chế xác thực tài khoản thực tế.
4. Hoặc mở `demon/register.html` để tạo tài khoản mới.

### Cách 2: Chạy máy chủ tĩnh (khuyến nghị)

```bash
# Tại thư mục gốc dự án
python -m http.server 8000
```

Sau đó mở `http://localhost:8000/demon/index.html`.

> Lưu ý: nếu mở `demon/sportcoach.html` trực tiếp mà chưa đăng nhập, prototype sẽ chuyển về màn hình đăng nhập.

---

## 7. Liên kết

- **GitHub:** https://github.com/ldluong007-web/cse122_BTL_32_SportCoach_nhomphucloctho
- **Figma:** https://www.figma.com/design/vieVYNJpHOzApbkQsEHH5e/SportCoach-%E2%80%93-UI-UX-Design?node-id=1-535 — chi tiết tại [`design/figma-link.txt`](design/figma-link.txt).
- **link demom ** https://ldluong007-web.github.io/cse122_BTL_32_SportCoach_nhomphucloctho/demon/index.html
- **link phân admin ** https://ldluong007-web.github.io/cse122_BTL_32_SportCoach_nhomphucloctho/demon/admin.htm
---

## 8. Tài liệu

| Tài liệu | Nội dung |
|---|---|
| [`docs/project-proposal.md`](docs/project-proposal.md) | Đề cương chi tiết của nhóm |
| [`docs/team-assignment.md`](docs/team-assignment.md) | Phân công công việc và nhánh Git |
| [`docs/screen-list.md`](docs/screen-list.md) | 24 màn hình và trạng thái thực tế |
| [`docs/current-project-audit.md`](docs/current-project-audit.md) | Kết quả kiểm tra mã nguồn |

---

*Cập nhật: 01/12/2026 — Nhóm Phúc Lộc Thọ*
