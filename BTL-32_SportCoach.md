# BTL-32 — SportCoach
**Hệ thống hỗ trợ giảng dạy và học tập môn Giáo dục thể chất**

*Môn:* Giáo dục thể chất (Phổ thông) | *Nhóm:* 3 sinh viên | *Loại:* Frontend · mock API

---

## Thông tin chung

* **Học phần:** PHÁT TRIỂN ỨNG DỤNG WEB CƠ BẢN – CSE122
* **Nhóm thực hiện:** 3 sinh viên
* **Loại sản phẩm:** Sản phẩm Web Frontend (nguyên mẫu) có nhiều vai trò, CRUD, responsive, tương tác JavaScript; AI là tùy chọn nâng cao
* **CSDL:** Xây dựng qua **mock API** (JSON Server / MockAPI / LocalStorage)
* **Nguyên tắc minh chứng:** Mỗi giao diện thực tế đã được duyệt trong bảng kiểm kê màn hình = 1 video OBS giảng giải, trong đó sinh viên phải *giải mã và làm lại được* những gì đã dựng.

---

## 01. Lĩnh vực
Giáo dục phổ thông / Giảng dạy Giáo dục thể chất (thể dục thể thao, rèn luyện thể lực).

## 02. Tóm tắt sản phẩm
**SportCoach – Hệ thống hỗ trợ giảng dạy và học tập môn Giáo dục thể chất** giúp **giáo viên thể dục** dựng giáo án theo tuần, quản lý thư viện video động tác và chấm điểm kỹ thuật, đồng thời giúp **học sinh** ôn tập động tác qua giáo án trực quan, ghi nhật ký luyện tập và theo dõi tiến độ thể lực bằng biểu đồ. Sản phẩm tập trung phát triển **frontend nhiều trang, nhiều vai trò**, dữ liệu qua mock API.

## 03. Ngữ cảnh
Giáo dục thể chất là môn bắt buộc ở phổ thông nhưng thời gian thực hành trên lớp hạn chế. Giáo án thường được soạn trên giấy, video và sơ đồ động tác nằm rải rác; học sinh ít có kênh ôn lại kỹ thuật động tác giữa các buổi và khó thấy được sự tiến bộ của bản thân. Giáo viên dựa vào quan sát kinh nghiệm để chấm điểm, khó theo dõi khách quan diễn tiến thể lực của từng em.

## 04. Phát biểu vấn đề
* **P1.** Học sinh không có kênh ôn lại động tác (chạy, bơi, bóng đá, thể dục nhịp điệu) giữa các buổi lên lớp.
* **P2.** Giáo án, video động tác và sơ đồ sân tập nằm rải rác ở nhiều file, khó quản lý và cập nhật theo từng lớp, từng tuần.
* **P3.** Giáo viên chấm điểm kỹ thuật dựa trên quan sát kinh nghiệm, thiếu khách quan và khó theo dõi diễn tiến của học sinh.
* **P4.** Học sinh không có nhật ký luyện tập để tự theo dõi thể lực (quãng chạy, số vòng, thời gian) và chưa được gợi ý bài tập phù hợp năng lực.

## 05. Mục tiêu
* **O1.** Biến bài toán dạy-học Giáo dục thể chất thành sản phẩm Frontend có hành trình người dùng rõ ràng.
* **O2.** Thiết kế đầy đủ giao diện cho từng vai trò với ít nhất 3 màn hình/role.
* **O3.** Thể hiện CRUD hoặc trạng thái nghiệp vụ phù hợp (giáo án, video động tác, nhật ký luyện tập, chấm điểm kỹ thuật, giải thi đấu).
* **O4.** Sử dụng JavaScript/DOM cho video động tác, đồ thị tiến độ thể lực vẽ bằng canvas, đồng hồ/hẹn giờ tập, bộ đếm và kiểm tra hợp lệ.
* **O5.** Xây dựng dữ liệu qua mock API / LocalStorage / MockAPI.
* **O6.** Thiết kế tối thiểu 3 cách truyền đạt kiến thức trực quan (mục 11) và các ý tưởng AI tùy chọn (mục 12).
* **O7.** Tổ chức làm việc nhóm bằng Trello/Jira/Notion và Git/GitHub theo nhánh + yêu cầu hợp nhất.

## 06. Các vai trò

| VAI TRÒ | TRÁCH NHIỆM CHÍNH |
| :--- | :--- |
| Khách | Xem giới thiệu khóa thể chất, thư viện video động tác công khai |
| Học sinh | Học giáo án, ôn video động tác, ghi nhật ký luyện tập, theo dõi tiến độ thể lực |
| Giáo viên | Xây giáo án, quản lý video động tác, chấm & phản hồi kỹ thuật, tổ chức thi đấu |
| Quản trị viên | Quản lý tài khoản, đội/khối lớp, môn thể thao, cấu hình tiết học |

## 07. Hành trình người dùng tổng quát
1. Khám phá / đăng nhập
2. Thực hiện nghiệp vụ chính theo vai trò (học giáo án, ôn video, ghi nhật ký, chấm điểm)
3. Xem trạng thái / dữ liệu / phản hồi (tiến độ thể lực, điểm kỹ thuật)
4. (Tùy chọn) AI hỗ trợ phân tích, gợi ý hoặc tạo nội dung
5. Người dùng Chấp nhận / Sửa / Từ chối / Lưu
6. Vai trò vận hành duyệt / xử lý
7. Bảng điều khiển / báo cáo / hoàn tất

---

## § NGUYÊN TẮC PHẠM VI – BẮT BUỘC ÁP DỤNG
*"3 giao diện/vai trò" là ngưỡng tối thiểu chống làm ít, KHÔNG phải mục tiêu.* Phải xây dựng **toàn bộ màn hình cần thiết** để nghiệp vụ chạy từ đầu đến cuối. Tiêu chí: **ĐỘ ĐẦY ĐỦ CỦA NGHIỆP VỤ > SỐ LƯỢNG GIAO DIỆN.**

### Bảng kiểm kê màn hình bắt buộc trước khi viết mã

| VAI TRÒ | MỤC TIÊU | NHIỆM VỤ | MÀN HÌNH | TỆP | CRUD/TRẠNG THÁI | NGƯỜI PHỤ TRÁCH |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Học sinh | Ôn đúng động tác | Xem giáo án + video động tác có dừng/điều chỉnh tốc độ | Màn hình học giáo án & video động tác | `student-lesson-view.html` | R (tải/rỗng/lỗi) | SV1 |
| Học sinh | Ghi nhật ký luyện tập | Nhập quãng chạy, số vòng, thời gian theo buổi | Màn hình nhật ký luyện tập | `student-training-log.html` | C/R/U (hoàn thành, lỗi) | SV1 |
| Học sinh | Theo dõi tiến độ thể lực | Xem biểu đồ canvas tiến bộ theo tuần | Màn hình tiến độ thể lực | `student-progress.html` | R (rỗng, tải) | SV1 |
| Giáo viên | Soạn giáo án theo tuần | Tạo giáo án, gắn video + sơ đồ sân tập | Màn hình soạn giáo án | `teacher-lesson-plan.html` | C/R/U/D (lưu trữ, đã hủy) | SV2 |
| Giáo viên | Quản lý video động tác | Thêm/sửa/xóa video, phân loại theo môn | Màn hình quản lý video động tác | `teacher-move-video.html` | C/R/U/D (vô hiệu hóa) | SV2 |
| Giáo viên | Chấm điểm kỹ thuật | Chấm điểm, ghi nhận xét cho từng học sinh | Màn hình chấm điểm kỹ thuật | `teacher-skill-grading.html` | R/U (đang chờ, hoàn thành) | SV2 |
| Quản trị viên | Quản lý tài khoản, khối lớp | Tạo/sửa/xóa tài khoản, gán khối lớp | Màn hình quản lý người dùng | `admin-user-management.html` | C/R/U/D (lưu trữ) | SV3 |
| Quản trị viên | Cấu hình môn thể thao | Cấu hình môn, tiết học, thiết bị sân bãi | Màn hình cấu hình môn thể thao | `admin-sport-config.html` | R/U (vô hiệu hóa) | SV3 |

### Bao phủ trạng thái bắt buộc
Đang tải; Rỗng; Thành công; Lỗi; Vô hiệu hóa; Đang chờ; Bị từ chối; Hoàn thành; Đã hủy/Lưu trữ khi phù hợp.

### Màn hình dùng chung
`index.html`, `login.html`, `register.html`, `forgot-password.html`, `profile.html`, `settings.html`, `notifications.html`, `403.html`, `404.html` (xem xét trong bảng kiểm kê).

### Định nghĩa hoàn thành mỗi màn hình
- [ ] Bản mô phỏng Figma/Canva
- [ ] HTML ngữ nghĩa
- [ ] CSS hoàn chỉnh + Responsive
- [ ] Tương tác JavaScript
- [ ] Kiểm tra hợp lệ biểu mẫu
- [ ] Dữ liệu mock API / JSON
- [ ] Trạng thái rỗng + tải/lỗi khi hợp lý
- [ ] Khả năng tiếp cận cơ bản
- [ ] PR đã review, merge dev
- [ ] Video OBS giảng giải + chứng minh "làm lại được"
- [ ] README / bảng kiểm kê cập nhật

### Lát cắt dọc bắt buộc cho từng sinh viên
Bản mô phỏng → HTML → CSS → JavaScript → Dữ liệu → Responsive → Nhánh Git → Commit → PR → Video OBS giảng giải.
Mỗi sinh viên phải tự hoàn thành ít nhất một luồng end-to-end và giảng giải được nó.

### (Tùy chọn) Trải nghiệm khi AI thất bại
Nếu nhóm làm AI, mỗi AI feature cần có trạng thái không đủ dữ liệu / không chắc chắn / lỗi, kèm thao tác Chỉnh sửa / Thử lại / Bỏ qua / Báo cáo / Dùng thủ công.

### Bảo vệ / Chỉnh sửa ngẫu nhiên
Giảng viên có thể yêu cầu thay đổi nhỏ 5–10 phút (thêm filter, đổi table thành card, thêm field + validation, xử lý API rỗng, đổi responsive, thêm trạng thái). Mục tiêu: kiểm tra khả năng *làm lại* và hiểu sản phẩm.

---

## 08. Danh sách giao diện nền tảng bắt buộc (khởi tạo bảng kiểm kê)

### Khách
| # | TỆP | GIAO DIỆN | CRUD | CHỨC NĂNG CHÍNH |
| :-: | :--- | :--- | :-: | :--- |
| 1 | `visitor-sport-overview.html` | Sport Overview | R | Xem giới thiệu bộ môn thể chất, các môn thể thao trong hệ thống. |
| 2 | `visitor-clip-preview.html` | Clip Preview | R | Xem thử một video động tác công khai. |
| 3 | `visitor-sport-feedback.html` | Sport Feedback | C/R | Góp ý môn thể thao cần bổ sung bài tập. |

### Học sinh
| # | TỆP | GIAO DIỆN | CRUD | CHỨC NĂNG CHÍNH |
| :-: | :--- | :--- | :-: | :--- |
| 4 | `student-dashboard.html` | Dashboard | R | Theo dõi tiến độ thể lực, lịch tập, thông báo. |
| 5 | `student-lesson-view.html` | Lesson View | R | Xem giáo án + video động tác, sơ đồ sân tập. |
| 6 | `student-training-log.html` | Training Log | C/R/U | Ghi nhật ký luyện tập (quãng chạy, số vòng, thời gian). |
| 7 | `student-progress.html` | Progress | R | Xem biểu đồ tiến bộ thể lực vẽ bằng canvas. |

### Giáo viên
| # | TỆP | GIAO DIỆN | CRUD | CHỨC NĂNG CHÍNH |
| :-: | :--- | :--- | :-: | :--- |
| 8 | `teacher-dashboard.html` | Dashboard | R | Tổng quan lớp, giáo án, độ tập luyện của lớp. |
| 9 | `teacher-lesson-plan.html` | Lesson Plan | C/R/U/D | Soạn giáo án theo tuần, gắn video và sơ đồ sân tập. |
| 10 | `teacher-move-video.html` | Move Video | C/R/U/D | Quản lý video động tác, phân loại theo môn thể thao. |
| 11 | `teacher-skill-grading.html` | Skill Grading | R/U | Chấm điểm kỹ thuật, ghi nhận xét từng học sinh. |
| 12 | `teacher-tournament.html` | Tournament | C/R/U | Tổ chức thi đấu/bảng thành tích lớp, xếp hạng. |

### Quản trị viên
| # | TỆP | GIAO DIỆN | CRUD | CHỨC NĂNG CHÍNH |
| :-: | :--- | :--- | :-: | :--- |
| 13 | `admin-dashboard.html` | Dashboard | R | Quản trị hệ thống. |
| 14 | `admin-user-management.html` | User Management | C/R/U/D | Quản lý tài khoản giáo viên, học sinh, khối lớp. |
| 15 | `admin-sport-config.html` | Sport Config | R/U | Cấu hình môn thể thao, tiết học, thiết bị sân bãi. |

---

## 09. Chuẩn chi tiết cho từng giao diện đã duyệt
Mỗi màn hình phải có: tệp HTML đúng tên; điều hướng nhất quán; nội dung chính (card/list/table/form/dashboard/mô phỏng học liệu); trạng thái tải/rỗng/lỗi; responsive; tương tác JS có ý nghĩa (video, đồng hồ tập, đồ thị canvas); kiểm tra hợp lệ; dữ liệu mock API; (nếu có) giao diện AI Nhập → Xử lý → Kết quả → Giải thích → Người dùng kiểm soát.

### Quy tắc CRUD
C = Tạo, R = Đọc, U = Sửa, D = Xóa; với dữ liệu nghiệp vụ thay Xóa bằng **Hủy / Lưu trữ / Vô hiệu hóa / Đóng** khi hợp lý.

## 10. Ma trận thực thể & CRUD gợi ý

| THỰC THỂ | TẠO | ĐỌC | SỬA | XÓA/LƯU TRỮ | GHI CHÚ |
| :--- | :-: | :-: | :-: | :-: | :--- |
| `users` | ✓ | ✓ | ✓ | ✓/Lưu trữ | Tài khoản giáo viên, học sinh, quản trị. |
| `sports` | ✓ | ✓ | ✓ | ✓/Lưu trữ | Môn thể thao (điền kinh, bóng đá, bơi...). |
| `lessonPlans` | ✓ | ✓ | ✓ | ✓/Lưu trữ | Giáo án theo tuần/lớp, gắn video và sơ đồ sân. |
| `moves` | ✓ | ✓ | ✓ | ✓/Lưu trữ | Video + mô tả kỹ thuật động tác. |
| `trainingLogs` | ✓ | ✓ | ✓ | ✓/Lưu trữ | Nhật ký luyện tập (quãng chạy, số vòng, thời gian). |
| `skillScores` | ✓ | ✓ | ✓ | ✓/Lưu trữ | Điểm kỹ thuật và nhận xét của giáo viên. |
| `tournaments` | ✓ | ✓ | ✓ | ✓/Lưu trữ | Thi đấu và bảng xếp hạng lớp. |
| `db.json` | — | ✓ | — | — | File mock API chứa toàn bộ các entity trên (JSON Server). |

---

## 11. Kĩ năng truyền đạt kiến thức (Điểm nhấn sáng tạo)
Đây là mục *quan trọng mới* của bộ đề tài: bên cạnh CRUD thông thường, sản phẩm phải thể hiện **cách truyền đạt kiến thức trực quan, sinh động, dễ hiểu** cho môn Giáo dục thể chất.
Liệt kê tối thiểu **3 cách truyền đạt** mà nhóm sẽ thực hiện, mỗi cách gắn với một màn hình:

### Cách 1 – Video động tác có điều khiển từng bước (Step-by-step)
* **Màn hình áp dụng:** `student-lesson-view.html`.
* **Vì sao giúp hiểu hơn:** học sinh xem được video động tác, dừng/điều chỉnh tốc độ và xem lại từng cử động kỹ thuật (nhịp chạy, tư thế đá bóng, động tác thể dục nhịp điệu), giúp nắm đúng biên độ và nhịp điệu thay vì chỉ xem một lần trên lớp.

### Cách 2 – Sơ đồ sân tập / Hình động tác tương tác (Hình ảnh có tooltip)
* **Màn hình áp dụng:** `student-lesson-view.html` và `teacher-lesson-plan.html`.
* **Vì sao giúp hiểu hơn:** sơ đồ sân tập SVG có chú thích vị trí đứng, đường chạy, khu vực kỹ thuật và tooltip động tác giúp học sinh định vị luồng vận động, giáo viên soạn bài trực quan hơn.

### Cách 3 – Đồ thị tiến độ thể lực vẽ bằng Canvas (Trực quan hóa dữ liệu)
* **Màn hình áp dụng:** `student-progress.html`.
* **Vì sao giúp hiểu hơn:** biểu đồ đường/cột canvas minh họa diễn biến quãng chạy, số vòng, thời gian theo tuần; học sinh thấy rõ sự tiến bộ, tạo động lực và hiểu mối quan hệ giữa rèn luyện và thể lực.

### Cách 4 – Đồng hồ tập + Nhật ký luyện tập có phản hồi nhanh
* **Màn hình áp dụng:** `student-training-log.html`.
* **Vì sao giúp hiểu hơn:** học sinh ghi số liệu buổi tập theo form có kiểm tra hợp lệ và xem lời khuyên nhanh, hình thành thói quen theo dõi thể lực, gắn lý thuyết (cường độ, quãng nghỉ) với thực hành.

### Cách 5 – Thẻ Flashcard kỹ thuật & Trắc nghiệm nhanh động tác
* **Màn hình áp dụng:** `student-lesson-view.html` (mục luyện tập nhanh).
* **Vì sao giúp hiểu hơn:** học sinh tự kiểm tra lại kiến thức về thứ tự động tác, biên độ, lỗi thường gặp qua thẻ lật và câu đố nhanh, củng cố nhớ lâu.

---

> **Lưu ý:** Nội dung từ mục 12 đến mục 25 hiện bị giới hạn/chưa hiển thị đầy đủ trên màn hình chia sẻ. Bạn có thể cuộn trang xuống và yêu cầu mình bổ sung tiếp nếu cần.
