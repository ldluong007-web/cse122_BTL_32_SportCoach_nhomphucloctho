# Bảng kiểm kê màn hình — SportCoach

> **Môn học:** CSE122 — Bài tập lớn  
> **Nhóm:** Phúc Lộc Thọ  
> **Đề tài:** BTL-32 — SportCoach  
> **Cập nhật:** 01/12/2026 (Mốc 1)

---

## 1. Quy ước trạng thái

| Trạng thái | Ý nghĩa |
|---|---|
| **Chưa có** | Chưa có tệp hoặc chức năng tương ứng trong kho mã nguồn. |
| **Một phần** | Có nội dung tương tự trong `demon/index.html` hoặc prototype nhưng chưa thành màn hình riêng. |
| **Có trang riêng trong prototype** | Đã có tệp HTML riêng trong `demon/` nhưng chưa đúng cấu trúc đích và chưa đáp ứng tiêu chí hoàn thành. |
| **Tương đương prototype** | Có route hoạt động trong `demon/sportcoach.html`, nhưng chưa tách thành tệp trong `pages/`, chưa đủ trạng thái, kiểm tra dữ liệu và dữ liệu mẫu theo yêu cầu. |
| **Hoàn thành** | Chỉ dùng khi đáp ứng đủ định nghĩa hoàn thành của đề cương. |

> **Lưu ý:** Tại thời điểm lập bảng này, **chưa có màn hình nào được đánh dấu hoàn thành**.  
> Hiện trạng chỉ gồm prototype SPA tích hợp trong `demon/sportcoach.html` và các trang `demon/index.html`, `demon/login.html`, `demon/register.html`. Các thư mục `pages/`, `css/`, `js/`, `db.json`, `assets/` chưa tồn tại.

---

## 2. Lịch mốc chính thức

| Mốc | Nội dung | Thời hạn |
|---|---|---|
| Mốc 1 | Tài liệu, phân công, thiết kế | 06/12/2026 |
| Mốc 2 | HTML/CSS, responsive, design system | 20/12/2026 |
| Mốc 3 | JavaScript, Mock API, luồng nghiệp vụ | 03/01/2027 |
| Mốc 4 | OBS, báo cáo AI, kiểm thử, triển khai | 15/01/2027 |

**Phạm vi từng mốc**

- **Mốc 1:** Hoàn thiện tài liệu, phân công và mockup; không viết lại mã nguồn hiện có.
- **Mốc 2:** Xây dựng HTML/CSS, responsive và design system dùng chung.
- **Mốc 3:** Hoàn thiện JavaScript, Mock API và các luồng nghiệp vụ.
- **Mốc 4:** Video OBS, `docs/ai-usage-report.md`, kiểm thử, merge mã ổn định vào `main` và triển khai demo công khai.

**Điều kiện hoàn tất Mốc 4**

- Video OBS giảng giải cho từng màn hình đã duyệt, đặt tên đúng quy tắc `SV1-01-ten-man-hinh.mp4`, `SV2-01-ten-man-hinh.mp4`, `SV3-01-ten-man-hinh.mp4`.
- `docs/ai-usage-report.md` ghi rõ công cụ AI, prompt chính, phần AI tạo ra, phần tự chỉnh sửa, lỗi gặp phải, cách kiểm chứng và phần nào là mock.
- Kiểm thử đa trình duyệt, responsive, kiểm tra biểu mẫu và các luồng nghiệp vụ chính.
- Merge mã đã ổn định vào nhánh `main` sau khi pull request được review và kiểm thử.
- Triển khai demo công khai; chỉ ghi link demo thật vào README sau khi triển khai thành công.
- Cập nhật README và bảng kiểm kê màn hình theo kết quả thực tế.

> Cột “Dự kiến hoàn thành” bên dưới chỉ là kế hoạch theo mốc. Trạng thái thực tế của màn hình căn cứ vào cột “Hiện tại”; **không màn hình nào được đánh dấu hoàn thành ở Mốc 1**.

---

## 3. Tổng hợp

| Nhóm vai trò | Số màn hình | Có trang riêng/tương đương prototype | Một phần | Chưa có |
|---|---:|---:|---:|---:|
| Dùng chung | 9 | 3 | 0 | 6 |
| Khách | 3 | 0 | 3 | 0 |
| Học sinh | 4 | 4 | 0 | 0 |
| Giáo viên | 5 | 4 | 0 | 1 |
| Quản trị viên | 3 | 0 | 0 | 3 |
| **Tổng** | **24** | **11** | **3** | **10** |

Đối chiếu: 9 màn hình dùng chung + 3 Khách + 4 Học sinh + 5 Giáo viên + 3 Quản trị viên = **24 màn hình**.

**Đối chiếu với bộ thiết kế Mốc 1:** 11 mã đã có trong prototype (SH-01 → SH-03, S-01 → S-04, T-01 → T-04), 3 mã một phần (V-01 → V-03) và 10 mã chưa có/dự kiến (SH-04 → SH-09, T-05, A-01 → A-03). Bộ thiết kế trong `design/` bao phủ đủ 24 mã; **V-03 (Góp ý môn thể thao) đã được bổ sung vào cả wireframe và UI mockup**. Thiết kế không đồng nghĩa màn hình đã được lập trình hoặc đã hoàn thành.

---

## 4. Màn hình dùng chung (9)

| Mã | Màn hình | Tệp dự kiến | Mục đích | Chức năng chính | Phụ trách | Hiện tại | Dự kiến hoàn thành |
|---|---|---|---|---|---|---|---|
| SH-01 | Trang chủ | `pages/index.html` | Giới thiệu hệ thống và vai trò | Giới thiệu, điểm nổi bật, điều hướng đăng nhập | HOANG LINH CHI | Có trang riêng trong prototype (`demon/index.html`) | Mockup Mốc 1 · Giao diện Mốc 2 · Chức năng Mốc 3 |
| SH-02 | Đăng nhập | `pages/login.html` | Đăng nhập theo vai trò | Kiểm tra biểu mẫu, chọn vai trò, chuyển hướng | PHUNG VU QUYEN | Có trang riêng trong prototype (`demon/login.html`) | Mockup Mốc 1 · Giao diện Mốc 2 · Chức năng Mốc 3 |
| SH-03 | Đăng ký | `pages/register.html` | Tạo tài khoản mới | Kiểm tra dữ liệu, chống trùng email, chọn vai trò | PHUNG VU QUYEN | Có trang riêng trong prototype (`demon/register.html`) | Mockup Mốc 1 · Giao diện Mốc 2 · Chức năng Mốc 3 |
| SH-04 | Quên mật khẩu | `pages/forgot-password.html` | Khôi phục tài khoản | Gửi yêu cầu, thông báo trạng thái | PHUNG VU QUYEN | Chưa có | Mockup Mốc 1 · Giao diện Mốc 2 · Chức năng Mốc 3 |
| SH-05 | Hồ sơ | `pages/profile.html` | Xem thông tin cá nhân | Xem/sửa hồ sơ, ảnh đại diện | LUONG DUC LUONG | Chưa có | Mockup Mốc 1 · Giao diện Mốc 2 · Chức năng Mốc 3 |
| SH-06 | Cài đặt | `pages/settings.html` | Tuỳ chỉnh tài khoản | Đổi mật khẩu, thông báo, giao diện | LUONG DUC LUONG | Chưa có | Mockup Mốc 1 · Giao diện Mốc 2 · Chức năng Mốc 3 |
| SH-07 | Thông báo | `pages/notifications.html` | Xem thông báo | Danh sách, đã đọc/chưa đọc, lọc | LUONG DUC LUONG | Chưa có | Mockup Mốc 1 · Giao diện Mốc 2 · Chức năng Mốc 3 |
| SH-08 | Lỗi 403 | `pages/403.html` | Không có quyền truy cập | Thông báo và quay lại | PHUNG VU QUYEN | Chưa có | Mockup Mốc 1 · Giao diện Mốc 2 · Chức năng Mốc 3 |
| SH-09 | Lỗi 404 | `pages/404.html` | Trang không tồn tại | Thông báo và quay lại | PHUNG VU QUYEN | Chưa có | Mockup Mốc 1 · Giao diện Mốc 2 · Chức năng Mốc 3 |

**Ghi chú:** SH-02 và SH-03 hiện chỉ là các trang giao diện prototype; luồng xác thực, quản lý session và bảo vệ dữ liệu tài khoản chưa đáp ứng yêu cầu hoàn chỉnh. Các nội dung này sẽ được kiểm tra và hoàn thiện ở Mốc 3.

---

## 5. Vai trò Khách (3)

| Mã | Màn hình | Tệp dự kiến | Mục đích | Chức năng chính | Phụ trách | Hiện tại | Dự kiến hoàn thành |
|---|---|---|---|---|---|---|---|
| V-01 | Sport Overview | `pages/visitor-sport-overview.html` | Xem giới thiệu bộ môn | Danh sách môn, mô tả, lợi ích | HOANG LINH CHI | Một phần (khối giới thiệu trong `demon/index.html`) | Mockup Mốc 1 · Giao diện Mốc 2 · Chức năng Mốc 3 |
| V-02 | Clip Preview | `pages/visitor-clip-preview.html` | Xem thử động tác công khai | Danh sách clip, player xem thử | HOANG LINH CHI | Một phần (preview trong `demon/index.html`, liên kết sang SPA) | Mockup Mốc 1 · Giao diện Mốc 2 · Chức năng Mốc 3 |
| V-03 | Sport Feedback | `pages/visitor-sport-feedback.html` | Góp ý môn thể thao | Biểu mẫu góp ý, lưu LocalStorage, thông báo | HOANG LINH CHI | Một phần (`demon/index.html` lưu `sportcoach_guest_feedback`) | Mockup Mốc 1 · Giao diện Mốc 2 · Chức năng Mốc 3 |

**Ghi chú:** Ba màn hình Khách chưa có tệp riêng, chưa có kiểm tra dữ liệu đầy đủ và chưa có trạng thái rỗng/lỗi độc lập.

---

## 6. Vai trò Học sinh (4)

| Mã | Màn hình | Tệp dự kiến | Mục đích | Chức năng chính | Phụ trách | Hiện tại | Dự kiến hoàn thành |
|---|---|---|---|---|---|---|---|
| S-01 | Dashboard | `pages/student-dashboard.html` | Tổng quan học tập | Tiến độ, lịch tập, thông báo, lối tắt | HOANG LINH CHI | Tương đương prototype (`#/student/home`) | Mockup Mốc 1 · Giao diện Mốc 2 · Chức năng Mốc 3 |
| S-02 | Lesson View | `pages/student-lesson-view.html` | Học giáo án và động tác | Giáo án tuần, video, sơ đồ sân, flashcard | HOANG LINH CHI | Tương đương prototype (`#/student/library`, drawer tuần) | Mockup Mốc 1 · Giao diện Mốc 2 · Chức năng Mốc 3 |
| S-03 | Training Log | `pages/student-training-log.html` | Ghi nhật ký luyện tập | Thêm/sửa nhật ký, đồng hồ tập, kiểm tra dữ liệu | HOANG LINH CHI | Tương đương prototype (`#/student/diary`) | Mockup Mốc 1 · Giao diện Mốc 2 · Chức năng Mốc 3 |
| S-04 | Progress | `pages/student-progress.html` | Theo dõi thể lực | Biểu đồ Canvas theo tuần, so sánh lớp | HOANG LINH CHI | Tương đương prototype (`#/student/progress`) | Mockup Mốc 1 · Giao diện Mốc 2 · Chức năng Mốc 3 |

**Ghi chú:** Các route trong SPA dùng dữ liệu mẫu chung, chưa tách theo tài khoản, chưa có đủ trạng thái rỗng/lỗi theo yêu cầu.

---

## 7. Vai trò Giáo viên (5)

| Mã | Màn hình | Tệp dự kiến | Mục đích | Chức năng chính | Phụ trách | Hiện tại | Dự kiến hoàn thành |
|---|---|---|---|---|---|---|---|
| T-01 | Dashboard | `pages/teacher-dashboard.html` | Tổng quan lớp | Sĩ số, giáo án, mức độ tập, bài chờ chấm | LUONG DUC LUONG | Tương đương prototype (`#/teacher/home`) | Mockup Mốc 1 · Giao diện Mốc 2 · Chức năng Mốc 3 |
| T-02 | Lesson Plan | `pages/teacher-lesson-plan.html` | Soạn giáo án tuần | CRUD giáo án, gắn động tác, sơ đồ, xuất bản | LUONG DUC LUONG | Tương đương prototype (`#/teacher/plans`) | Mockup Mốc 1 · Giao diện Mốc 2 · Chức năng Mốc 3 |
| T-03 | Move Video | `pages/teacher-move-video.html` | Quản lý video động tác | CRUD video, tìm kiếm, lọc theo môn | LUONG DUC LUONG | Tương đương prototype (`#/teacher/library`) | Mockup Mốc 1 · Giao diện Mốc 2 · Chức năng Mốc 3 |
| T-04 | Skill Grading | `pages/teacher-skill-grading.html` | Chấm điểm kỹ thuật | Rubric 4 tiêu chí, nhận xét, trạng thái | LUONG DUC LUONG | Tương đương prototype (`#/teacher/grading`) | Mockup Mốc 1 · Giao diện Mốc 2 · Chức năng Mốc 3 |
| T-05 | Tournament | `pages/teacher-tournament.html` | Tổ chức thi đấu | Tạo giải, bảng thành tích, cập nhật kết quả | LUONG DUC LUONG | Chưa có | Mockup Mốc 1 · Giao diện Mốc 2 · Chức năng Mốc 3 |

---

## 8. Vai trò Quản trị viên (3)

| Mã | Màn hình | Tệp dự kiến | Mục đích | Chức năng chính | Phụ trách | Hiện tại | Dự kiến hoàn thành |
|---|---|---|---|---|---|---|---|
| A-01 | Dashboard | `pages/admin-dashboard.html` | Tổng quan hệ thống | Thống kê người dùng, lớp, môn, trạng thái | PHUNG VU QUYEN | Chưa có | Mockup Mốc 1 · Giao diện Mốc 2 · Chức năng Mốc 3 |
| A-02 | User Management | `pages/admin-user-management.html` | Quản lý tài khoản | CRUD tài khoản, vai trò, khối/lớp, lưu trữ | PHUNG VU QUYEN | Chưa có | Mockup Mốc 1 · Giao diện Mốc 2 · Chức năng Mốc 3 |
| A-03 | Sport Config | `pages/admin-sport-config.html` | Cấu hình môn thể thao | Cấu hình môn, tiết học, thiết bị sân bãi | PHUNG VU QUYEN | Chưa có | Mockup Mốc 1 · Giao diện Mốc 2 · Chức năng Mốc 3 |

---

## 9. Điều kiện chuyển trạng thái sang “Hoàn thành”

**Đánh giá theo từng mốc:** Chỉ kiểm tra sản phẩm và minh chứng thuộc phạm vi mốc tương ứng.

**Hoàn thành cuối cùng sau Mốc 4:** Một màn hình chỉ được đánh dấu hoàn thành khi đáp ứng đầy đủ toàn bộ checklist, bao gồm video OBS và chứng minh thao tác làm lại:

- [ ] Bản mô phỏng Figma/Canva
- [ ] HTML ngữ nghĩa đúng tên tệp
- [ ] CSS hoàn chỉnh và responsive
- [ ] Tương tác JavaScript có ý nghĩa
- [ ] Kiểm tra hợp lệ biểu mẫu
- [ ] Dữ liệu Mock API/JSON
- [ ] Trạng thái rỗng, đang tải, lỗi
- [ ] Khả năng tiếp cận cơ bản
- [ ] Pull request đã review và merge vào `dev`
- [ ] Video OBS giảng giải
- [ ] Chứng minh thao tác làm lại
- [ ] README và bảng kiểm kê đã cập nhật

Video OBS và chứng minh thao tác làm lại là yêu cầu của Mốc 4; không phải điều kiện bàn giao của Mốc 1, Mốc 2 hoặc Mốc 3.

---

## 10. Khoảng trống cần xử lý

- 10 màn hình chưa có nội dung/chức năng tương ứng trong prototype: SH-04, SH-05, SH-06, SH-07, SH-08, SH-09, T-05, A-01, A-02, A-03.
- 11 màn hình có trang riêng hoặc chức năng tương đương nhưng chưa tách thành file trong `pages/`.
- 3 màn hình Khách mới có nội dung một phần trong `demon/index.html`.
- Chưa có hệ thống CSS/JS dùng chung tách riêng.
- Chưa có `db.json` hoặc Mock API chính thức.
- Chưa có minh chứng Figma/Canva, video OBS, pull request.
- Mốc 2 cần tách prototype thành các màn hình riêng; Mốc 3 hoàn thiện JavaScript và Mock API.
