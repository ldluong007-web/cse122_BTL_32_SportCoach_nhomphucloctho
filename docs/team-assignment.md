# Phân công nhóm — SportCoach

> **Môn học:** CSE122 — Bài tập lớn  
> **Nhóm:** Phúc Lộc Thọ  
> **Đề tài:** BTL-32 — SportCoach  
> **Mốc 1:** Hoàn thiện bộ khung tài liệu và thiết kế  
> **Hạn Mốc 1:** 23:59 ngày 06/12/2026

---

## 1. Nguyên tắc phân công

- Mỗi thành viên phụ trách một nhóm vai trò và một phần việc tích hợp.
- Mỗi màn hình có đúng một người chịu trách nhiệm chính.
- Các phần dùng chung phải được review chéo trước khi merge.
- Không đánh dấu hoàn thành nếu chưa đủ file, chức năng, dữ liệu, minh chứng và các điều kiện kiểm thử; video OBS là điều kiện của Mốc 4.
- Thành viên commit và push trên nhánh `feature/...` của mình; mọi thay đổi vào `dev` phải qua pull request và review; chỉ nhóm trưởng hoặc người được ủy quyền mới phát hành lên `main`.
- Tài liệu Mốc 1 chỉ ghi nhận hiện trạng; các màn hình dự kiến không được mô tả như đã hoàn thành.

---

## 2. Tổng quan phân công

| Thành viên | Vai trò nhóm | Phụ trách chính | Trách nhiệm chéo |
|---|---|---|---|
| PHUNG VU QUYEN | Nhóm trưởng | Quản trị viên và tích hợp | Router, điều hướng, review, phát hành |
| HOANG LINH CHI | Thành viên | Khách và Học sinh | Thiết kế giao diện, kiểm thử responsive, kiểm thử biểu mẫu |
| LUONG DUC LUONG | Thành viên | Giáo viên và một phần dùng chung | JavaScript, Mock API, review PR |

**Phạm vi theo mốc:** Ba thành viên phụ trách tổng cộng 24 màn hình (8 màn hình/người). Mốc 1 gồm tài liệu, phân công, mockup và thiết lập task, minh chứng trên LMS. HTML/CSS thuộc Mốc 2; JavaScript, Mock API và luồng nghiệp vụ thuộc Mốc 3; video OBS, kiểm thử và triển khai thuộc Mốc 4. Video OBS không phải yêu cầu của Mốc 1.

### 2.1. Quyền sở hữu file dùng chung

| File | Người sở hữu |
|---|---|
| `css/style.css`, `css/responsive.css` | PHUNG VU QUYEN |
| `js/main.js` | PHUNG VU QUYEN |
| `js/modules/student.js`, `js/modules/visitor.js` | HOANG LINH CHI |
| `js/api.js` | LUONG DUC LUONG |
| `js/modules/teacher.js`, `js/modules/shared.js` | LUONG DUC LUONG |

Chỉ người sở hữu sửa trực tiếp file dùng chung. Thành viên khác cần thay đổi thì tạo issue hoặc pull request và người sở hữu review. HOANG LINH CHI kiểm thử responsive cho các màn hình của mình; không sửa trực tiếp `css/style.css` hoặc `css/responsive.css`, mà gửi đề xuất qua issue hoặc pull request. PHUNG VU QUYEN chịu trách nhiệm cập nhật và kiểm tra cuối đối với hai file CSS dùng chung.

---

## 3. Phân công chi tiết

### 3.1. PHUNG VU QUYEN — Quản trị viên và tích hợp

**Màn hình phụ trách**

| Mã | Màn hình | File dự kiến |
|---|---|---|
| A-01 | Dashboard quản trị | `pages/admin-dashboard.html` |
| A-02 | Quản lý người dùng | `pages/admin-user-management.html` |
| A-03 | Cấu hình môn thể thao | `pages/admin-sport-config.html` |
| SH-02 | Đăng nhập | `pages/login.html` |
| SH-03 | Đăng ký | `pages/register.html` |
| SH-04 | Quên mật khẩu | `pages/forgot-password.html` |
| SH-08 | Lỗi 403 | `pages/403.html` |
| SH-09 | Lỗi 404 | `pages/404.html` |

**Chức năng phụ trách**

- Dashboard thống kê người dùng, lớp, môn thể thao và trạng thái hệ thống.
- CRUD tài khoản, gán vai trò, khối/lớp và trạng thái lưu trữ.
- Cấu hình môn thể thao, tiết học và thiết bị sân bãi.
- Luồng đăng nhập, đăng ký, quên mật khẩu và phân quyền điều hướng.
- Trạng thái 403/404 và xử lý route không hợp lệ.
- Tích hợp layout dùng chung, cập nhật và kiểm tra cuối `css/style.css`, `css/responsive.css`, điều hướng, review pull request và phát hành bản ổn định.

**File dự kiến thực hiện**

- `pages/admin-dashboard.html`
- `pages/admin-user-management.html`
- `pages/admin-sport-config.html`
- `pages/login.html`
- `pages/register.html`
- `pages/forgot-password.html`
- `pages/403.html`
- `pages/404.html`
- `css/style.css`, `css/responsive.css`
- `js/main.js`
- `docs/team-assignment.md`, `README.md`

**Kết quả cần bàn giao**

- **Mốc 1:** Mockup Figma/Canva cho tám màn hình; hoàn thiện `README.md`, `docs/team-assignment.md` và báo cáo tích hợp tài liệu.
- **Mốc 2:** HTML/CSS cho tám màn hình; layout, điều hướng và hai tệp CSS dùng chung `css/style.css`, `css/responsive.css`.
- **Mốc 3:** JavaScript và Mock API cho đăng nhập/đăng ký/quên mật khẩu, 403/404, CRUD quản trị; route và phân quyền điều hướng; không lưu mật khẩu plaintext.
- **Mốc 4:** Video OBS, kiểm thử tích hợp, review pull request và phát hành.

**Hạn hoàn thành**

- Hoàn thiện mockup và tài liệu phần mình: **05/12/2026**.
- Review và tổng hợp Mốc 1: **06/12/2026**.
- Giao diện tại Mốc 2 (20/12/2026), chức năng tại Mốc 3 (03/01/2027), OBS và kiểm thử tại Mốc 4 (15/01/2027).

**Nhánh Git dự kiến**

- `feature/admin-integration`
- `feature/auth-shared`
- `docs/milestone-1`

---

### 3.2. HOANG LINH CHI — Khách và Học sinh

**Màn hình phụ trách**

| Mã | Màn hình | File dự kiến |
|---|---|---|
| SH-01 | Trang chủ | `pages/index.html` |
| V-01 | Sport Overview | `pages/visitor-sport-overview.html` |
| V-02 | Clip Preview | `pages/visitor-clip-preview.html` |
| V-03 | Sport Feedback | `pages/visitor-sport-feedback.html` |
| S-01 | Dashboard học sinh | `pages/student-dashboard.html` |
| S-02 | Lesson View | `pages/student-lesson-view.html` |
| S-03 | Training Log | `pages/student-training-log.html` |
| S-04 | Progress | `pages/student-progress.html` |

**Chức năng phụ trách**

- Trang chủ giới thiệu hệ thống, vai trò và điểm nổi bật.
- Giới thiệu bộ môn, preview động tác công khai và gửi góp ý.
- Dashboard học sinh: lịch tập, tiến độ, thông báo và lối tắt.
- Lesson View: xem giáo án, động tác, player và sơ đồ sân.
- Training Log: tạo, đọc, sửa nhật ký và đồng hồ/hẹn giờ tập.
- Progress: biểu đồ thể lực bằng Canvas và so sánh với lớp.
- Kiểm thử responsive và trạng thái rỗng/lỗi cho các màn hình phụ trách; đề xuất thay đổi CSS dùng chung qua issue hoặc pull request, không sửa trực tiếp.

**File dự kiến thực hiện**

- `pages/index.html`
- `pages/visitor-sport-overview.html`
- `pages/visitor-clip-preview.html`
- `pages/visitor-sport-feedback.html`
- `pages/student-dashboard.html`
- `pages/student-lesson-view.html`
- `pages/student-training-log.html`
- `pages/student-progress.html`
- `js/modules/student.js`, `js/modules/visitor.js`
- `docs/screen-list.md`

**Kết quả cần bàn giao**

- **Mốc 1:** Mockup Figma/Canva cho tám màn hình; cập nhật `docs/screen-list.md` theo bằng chứng thực tế.
- **Mốc 2:** HTML/CSS cho tám màn hình Khách và Học sinh; dùng CSS dùng chung do Quyen sở hữu, đề xuất thay đổi qua issue hoặc pull request và không sửa trực tiếp `css/style.css`, `css/responsive.css`.
- **Mốc 3:** JavaScript cho `js/modules/visitor.js` và `js/modules/student.js`; kiểm tra biểu mẫu, trạng thái rỗng/lỗi, player động tác và biểu đồ Canvas; dữ liệu mẫu.
- **Mốc 4:** Video OBS, kiểm thử responsive và biểu mẫu, review pull request.

**Hạn hoàn thành**

- Hoàn thiện mockup và tài liệu phần mình: **05/12/2026**.
- Review và tổng hợp Mốc 1: **06/12/2026**.
- Giao diện tại Mốc 2 (20/12/2026), chức năng tại Mốc 3 (03/01/2027), OBS và kiểm thử tại Mốc 4 (15/01/2027).

**Nhánh Git dự kiến**

- `feature/visitor`
- `feature/student`

---

### 3.3. LUONG DUC LUONG — Giáo viên và một phần dùng chung

**Màn hình phụ trách**

| Mã | Màn hình | File dự kiến |
|---|---|---|
| T-01 | Dashboard giáo viên | `pages/teacher-dashboard.html` |
| T-02 | Lesson Plan | `pages/teacher-lesson-plan.html` |
| T-03 | Move Video | `pages/teacher-move-video.html` |
| T-04 | Skill Grading | `pages/teacher-skill-grading.html` |
| T-05 | Tournament | `pages/teacher-tournament.html` |
| SH-05 | Hồ sơ | `pages/profile.html` |
| SH-06 | Cài đặt | `pages/settings.html` |
| SH-07 | Thông báo | `pages/notifications.html` |

**Chức năng phụ trách**

- Dashboard lớp, giáo án, mức độ tập luyện và bài chờ chấm.
- CRUD giáo án tuần, gắn động tác và xuất bản.
- CRUD video động tác, tìm kiếm, lọc và phân loại.
- Chấm điểm Rubric, nhận xét và trạng thái chờ/hoàn thành.
- Tổ chức thi đấu và bảng thành tích.
- Hồ sơ, cài đặt tài khoản và danh sách thông báo.
- Hỗ trợ JavaScript, Mock API, dữ liệu mẫu và review pull request.

**File dự kiến thực hiện**

- `pages/teacher-dashboard.html`
- `pages/teacher-lesson-plan.html`
- `pages/teacher-move-video.html`
- `pages/teacher-skill-grading.html`
- `pages/teacher-tournament.html`
- `pages/profile.html`
- `pages/settings.html`
- `pages/notifications.html`
- `js/api.js`
- `js/modules/teacher.js`, `js/modules/shared.js`
- `db.json` nếu nhóm chọn JSON Server

**Kết quả cần bàn giao**

- **Mốc 1:** Mockup Figma/Canva cho tám màn hình phụ trách.
- **Mốc 2:** HTML/CSS cho năm màn hình Giáo viên và ba màn hình dùng chung được phân công.
- **Mốc 3:** JavaScript cho `js/api.js`, `js/modules/teacher.js`, `js/modules/shared.js`; CRUD giáo án, video, chấm điểm, Tournament, hồ sơ/cài đặt/thông báo; dữ liệu mẫu hoặc `db.json`.
- **Mốc 4:** Video OBS, kiểm thử CRUD và review pull request.

**Hạn hoàn thành**

- Hoàn thiện mockup và tài liệu phần mình: **05/12/2026**.
- Review và tổng hợp Mốc 1: **06/12/2026**.
- Giao diện tại Mốc 2 (20/12/2026), chức năng tại Mốc 3 (03/01/2027), OBS và kiểm thử tại Mốc 4 (15/01/2027).

**Nhánh Git dự kiến**

- `feature/teacher`
- `feature/tournament`
- `feature/shared-account`

---

## 4. Trách nhiệm chéo bắt buộc

| Thành viên | Trách nhiệm chéo |
|---|---|
| PHUNG VU QUYEN | Tích hợp, điều hướng, router, cập nhật và kiểm tra cuối CSS dùng chung, review PR, phát hành, kiểm tra tiến độ. |
| HOANG LINH CHI | Thiết kế giao diện, kiểm thử responsive, kiểm tra biểu mẫu và khả năng tiếp cận. Đề xuất thay đổi CSS dùng chung qua issue hoặc pull request; PHUNG VU QUYEN cập nhật và kiểm tra cuối. |
| LUONG DUC LUONG | JavaScript dùng chung, Mock API, dữ liệu mẫu, review PR và kiểm thử CRUD. |

Mỗi thành viên đều phải có:

- Phần HTML/CSS/JavaScript trong phạm vi màn hình phụ trách; file dùng chung chỉ người sở hữu được sửa.
- Ít nhất một nhánh Git và pull request.
- Ít nhất một video OBS cho màn hình phụ trách tại Mốc 4.
- Khả năng giải thích và làm lại phần mình khi bảo vệ.

**Trách nhiệm tài liệu Mốc 1:**

- PHUNG VU QUYEN: Tổng hợp và kiểm tra `README.md`, `docs/team-assignment.md`, `docs/project-proposal.md`, `design/figma-link.txt`.
- HOANG LINH CHI: Cập nhật và đối chiếu `docs/screen-list.md` với danh sách màn hình, mã màn hình và người phụ trách.
- LUONG DUC LUONG: Review chéo proposal, screen list và thiết kế; góp ý về tính thống nhất và khả năng triển khai.

---

## 5. Quy trình Git đề xuất

```text
Tạo task
→ Tạo nhánh feature/...
→ Code và kiểm thử cục bộ
→ Commit theo Conventional Commits
→ Push nhánh
→ Tạo pull request vào dev
→ Thành viên khác review
→ Merge dev
→ Kiểm thử tích hợp
→ Nhóm trưởng hoặc người được ủy quyền phát hành lên main khi đủ điều kiện
```

**Quy ước nhánh:**

- `main`: nhánh phiên bản ổn định.
- `dev`: nhánh tích hợp.
- `feature/...`: nhánh làm việc của thành viên.

Trước khi bắt đầu Mốc 2, nhóm trưởng kiểm tra repository GitHub đã có hai nhánh `main` và `dev`. Các thành viên tạo nhánh `feature/...` từ `dev` để thực hiện phần việc được giao. Nếu nhánh chưa tồn tại, nhóm trưởng thiết lập trước khi nhóm bắt đầu phát triển giao diện.

**Quy định commit/push:**

- Thành viên được commit và push trên nhánh `feature/...` của mình.
- Merge vào `dev` phải thông qua pull request và review.
- Chỉ nhóm trưởng hoặc người được ủy quyền mới phát hành lên `main`.

Quy ước commit:

- `feat:` thêm chức năng.
- `fix:` sửa lỗi.
- `style:` chỉnh giao diện.
- `refactor:` tái cấu trúc.
- `docs:` cập nhật tài liệu.
- `test:` bổ sung kiểm thử.

Không dùng commit mơ hồ như `update`, `done`, `final` hoặc `fix code`.

---

## 6. Lịch Mốc 1

| Thời gian | Công việc | Người phụ trách |
|---|---|---|
| 01–02/12/2026 | Đọc source, đối chiếu đề cương, thống nhất phạm vi | Cả nhóm |
| 03/12/2026 | Hoàn thiện proposal, phân công, screen list | Quyen tổng hợp |
| 04–05/12/2026 | Hoàn thiện mockup Figma/Canva cho phần mình | Cả nhóm |
| 05/12/2026 | Review chéo tài liệu và thiết kế | Quyen, Luong |
| 06/12/2026 | Chốt README, trạng thái link Figma/Canva, kiểm tra checklist và nộp Mốc 1 | Cả nhóm |

**Hạn cuối Mốc 1:** 23:59 ngày 06/12/2026.

Các mốc tiếp theo: Mốc 2 — HTML/CSS, responsive, design system (20/12/2026); Mốc 3 — JavaScript, Mock API, luồng nghiệp vụ (03/01/2027); Mốc 4 — OBS, báo cáo AI, kiểm thử, triển khai (15/01/2027). Chi tiết tại `docs/screen-list.md`.

---

## 7. Điều kiện bàn giao Mốc 1

- `README.md` phản ánh đúng hiện trạng.
- `docs/project-proposal.md` đủ mười nội dung yêu cầu.
- `docs/team-assignment.md` phân công đủ ba thành viên.
- `docs/screen-list.md` liệt kê đủ 15 màn hình nghiệp vụ và 9 màn hình dùng chung.
- `design/figma-link.txt` ghi rõ trạng thái chưa có hoặc link thật do nhóm cung cấp.
- Mỗi thành viên phải có task riêng trên LMS.
- Mỗi task ghi rõ màn hình/chức năng, người phụ trách, deadline, trạng thái và link minh chứng phù hợp.
- Sử dụng các trạng thái Todo, Doing, Review, Done theo tiến độ thực tế.
- Chỉ chuyển sang Done khi đã có sản phẩm hoặc minh chứng đáp ứng yêu cầu.
- Không tạo task chung chung hoặc khai báo công việc chưa thực hiện.
- Cập nhật link GitHub và link Figma/Canva thật lên LMS; nếu chưa có link Figma/Canva thì ghi rõ trạng thái chưa có, không dùng link giả.
- Không tạo minh chứng, link Figma, link PR hoặc trạng thái công việc giả.
- Không đánh dấu màn hình hoàn thành khi chưa có bằng chứng.
- Tuân thủ quy định nhánh, commit/push và phát hành tại mục 5.
