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

- Đã có prototype SPA tích hợp trong `demon/sportcoach.html` với 8 route nghiệp vụ (4 route Học sinh, 4 route Giáo viên).
- Đã có trang giới thiệu, đăng nhập và đăng ký trong thư mục `demon/`.
- Kiểm kê 24 màn hình: **11 màn hình đã có trong prototype** (SH-01 → SH-03, S-01 → S-04, T-01 → T-04), **3 màn hình một phần** (V-01 → V-03, nội dung nằm trong `demon/index.html`) và **10 màn hình dự kiến** (SH-04 → SH-09, T-05, A-01 → A-03).
- **Chưa có màn hình nào đạt đầy đủ định nghĩa hoàn thành của đề cương.**
- Các thư mục `pages/`, `css/`, `js/`, `assets/`, `db.json` chưa được tách riêng.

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
| Lưu trữ | LocalStorage |
| Phông chữ | Google Fonts: Be Vietnam Pro, Bungee |
| Công cụ | Không dùng framework, không có bước build |

> **Ghi chú:** Bảng công nghệ trên mô tả prototype hiện tại trong `demon/`, chưa phải kiến trúc hoàn thiện cuối cùng. Khi tách dự án ở các mốc tiếp theo, cấu trúc HTML/CSS/JS có thể được tổ chức lại.

---

## 4. Cấu trúc dự án hiện tại

```text
BTL_32_SportCoach_nhomphucloctho/
├── README.md
├── decuong                              ← Đề cương môn học (tệp văn bản UTF-8, không có phần mở rộng)
├── demon/
│   ├── index.html                       ← Trang giới thiệu
│   ├── login.html                       ← Đăng nhập
│   ├── register.html                    ← Đăng ký
│   ├── sportcoach.html                  ← Prototype SPA tích hợp
│   └── README.md                        ← Mô tả prototype
├── docs/
│   ├── current-project-audit.md         ← Báo cáo kiểm tra hiện trạng
│   ├── project-proposal.md              ← Đề cương dự án
│   ├── team-assignment.md               ← Phân công nhóm
│   └── screen-list.md                   ← Bảng kiểm kê màn hình
└── design/
    ├── figma-link.txt                   ← Link thiết kế Figma và trạng thái xác minh
    ├── sitemap.svg                      ← Sơ đồ trang
    ├── user-flow.svg                    ← Luồng người dùng
    ├── wireframe/
    │   ├── wireframe-shared.svg         ← Wireframe màn hình dùng chung
    │   ├── wireframe-guest-student.svg  ← Wireframe Khách và Học sinh
    │   └── wireframe-teacher-admin.svg  ← Wireframe Giáo viên và Quản trị viên
    └── ui-design/
        ├── design-system.svg            ← Design system dùng chung
        ├── ui-shared-01.svg             ← UI mockup màn hình dùng chung
        ├── ui-guest-student.svg         ← UI mockup Khách và Học sinh
        └── ui-teacher-admin.svg         ← UI mockup Giáo viên và Quản trị viên
```

> Cấu trúc đích theo đề cương (`pages/`, `css/`, `js/`, `assets/`, `db.json`) sẽ được bổ sung khi tách prototype ở các mốc tiếp theo.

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
link xem qua web bằng githud page: https://ldluong007-web.github.io/cse122_BTL_32_SportCoach_nhomphucloctho/demon/index.html

## 7. Liên kết

- **GitHub:** https://github.com/ldluong007-web/cse122_BTL_32_SportCoach_nhomphucloctho
- **Figma:** https://www.figma.com/design/vieVYNJpHOzApbkQsEHH5e/SportCoach-%E2%80%93-UI-UX-Design?node-id=1-535 — chi tiết tại [`design/figma-link.txt`](design/figma-link.txt).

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
