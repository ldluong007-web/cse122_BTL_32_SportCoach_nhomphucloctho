# Project Proposal — SportCoach

> **Môn học:** CSE122 — Bài tập lớn  
> **Nhóm:** Phúc Lộc Thọ  
> **Đề tài:** BTL-32 — SportCoach  
> **Sản phẩm:** Hệ thống hỗ trợ giảng dạy và học tập môn Giáo dục thể chất  
> **Mốc tài liệu:** Mốc 1 — hạn 23:59 ngày 06/12/2026  
> **Ngày lập:** 01/12/2026

---

## 1. Giới thiệu đề tài

SportCoach là hệ thống frontend hỗ trợ giáo viên và học sinh trong quá trình dạy — học môn Giáo dục thể chất ở trường phổ thông. Hệ thống hướng đến việc số hóa giáo án, tài liệu động tác, nhật ký luyện tập, kết quả thể lực và phản hồi kỹ thuật.

Sản phẩm được thiết kế theo bốn vai trò:

- Khách: tìm hiểu bộ môn, xem trước động tác và gửi góp ý.
- Học sinh: học giáo án, ôn động tác, ghi nhật ký và theo dõi tiến độ.
- Giáo viên: soạn giáo án, quản lý video, chấm điểm và tổ chức thi đấu.
- Quản trị viên: quản lý tài khoản, lớp, môn thể thao và cấu hình hệ thống.

---

## 2. Lý do chọn đề tài

Giáo dục thể chất là môn bắt buộc nhưng thời gian thực hành trên lớp còn hạn chế. Học sinh thường không có kênh ôn lại động tác giữa các buổi học, trong khi giáo viên phải quản lý giáo án, video và kết quả đánh giá bằng nhiều nguồn rời rạc.

Đề tài phù hợp với mục tiêu của môn CSE122 vì:

- Có đủ bốn vai trò và nhiều luồng nghiệp vụ.
- Có thể triển khai mạnh bằng HTML, CSS và JavaScript thuần.
- Có không gian để áp dụng Canvas, SVG, biểu mẫu, tìm kiếm, lọc và Mock API.
- Gắn với nghiệp vụ giáo dục thực tế, dễ xây dựng dữ liệu mẫu và kịch bản kiểm thử.
- Có thể chia việc rõ ràng cho ba thành viên.

---

## 3. Vấn đề cần giải quyết

| Mã | Vấn đề |
|---|---|
| P1 | Học sinh không có kênh ôn lại động tác giữa các buổi học. |
| P2 | Giáo án, video và sơ đồ sân tập nằm rải rác, khó quản lý theo lớp, tuần và môn. |
| P3 | Giáo viên chấm điểm kỹ thuật chủ yếu bằng quan sát kinh nghiệm, thiếu dữ liệu đối chiếu. |
| P4 | Học sinh thiếu nhật ký và công cụ trực quan để theo dõi tiến bộ thể lực. |

---

## 4. Mục tiêu hệ thống

1. Số hóa giáo án Giáo dục thể chất theo tuần và theo lớp.
2. Cung cấp thư viện động tác trực quan có điều khiển xem lại.
3. Cho phép học sinh ghi nhật ký luyện tập và theo dõi tiến độ.
4. Hỗ trợ giáo viên chấm điểm kỹ thuật theo rubric và gửi phản hồi.
5. Quản lý tài khoản, lớp, môn thể thao và cấu hình hệ thống.
6. Đáp ứng tối thiểu ba phương thức truyền đạt trực quan của đề cương.
7. Xây dựng giao diện responsive, có kiểm tra dữ liệu và trạng thái lỗi phù hợp.

---

## 5. Đối tượng sử dụng

| Vai trò | Nhu cầu chính |
|---|---|
| Khách | Xem giới thiệu bộ môn, preview động tác, gửi góp ý. |
| Học sinh | Học giáo án, xem động tác, ghi nhật ký, xem điểm và tiến độ. |
| Giáo viên | Soạn giáo án, quản lý video, chấm điểm, tổ chức thi đấu. |
| Quản trị viên | Quản lý người dùng, lớp, môn thể thao và cấu hình. |

---

## 6. Phạm vi chức năng

### 6.1. Phạm vi bắt buộc

Tổng cộng 24 màn hình, gồm 15 màn hình nghiệp vụ thuộc bốn vai trò và 9 màn hình dùng chung.

- 4 vai trò: Khách, Học sinh, Giáo viên, Quản trị viên.
- 15 màn hình nghiệp vụ theo danh sách của đề cương.
- 9 màn hình dùng chung.
- CRUD hoặc trạng thái nghiệp vụ cho giáo án, video, nhật ký, chấm điểm, thi đấu, người dùng và môn thể thao.
- Mock API, JSON Server hoặc LocalStorage.
- Ba phương thức truyền đạt trực quan: video/hoạt ảnh động tác có điều khiển, sơ đồ sân SVG tương tác và biểu đồ Canvas.
- Đồng hồ/hẹn giờ tập.
- Tìm kiếm, lọc, kiểm tra biểu mẫu và responsive.
- Git/GitHub, minh chứng quản lý công việc và video OBS.

### 6.2. Ngoài phạm vi giai đoạn hiện tại

- Backend thật, cơ sở dữ liệu máy chủ và xác thực bảo mật thật.
- Thanh toán thật hoặc đồng bộ dữ liệu giữa nhiều thiết bị.
- Xử lý video/vision thật để tự động đánh giá kỹ thuật.
- AI bắt buộc; các ý tưởng AI chỉ là phần mở rộng không bắt buộc.

### 6.3. Phân biệt phạm vi toàn dự án và yêu cầu theo mốc

Phạm vi toàn dự án gồm 4 vai trò, 24 màn hình (15 nghiệp vụ và 9 dùng chung), các chức năng CRUD, dữ liệu Mock API, ba phương thức truyền đạt trực quan, responsive, Git/GitHub, minh chứng và video OBS. Các hạng mục này được phân bổ theo mốc; không phải tất cả đều bắt buộc ở Mốc 1.

Tính đến Mốc 1: 11 màn hình đã có nội dung trong prototype (SH-01 → SH-03, S-01 → S-04, T-01 → T-04), 3 màn hình một phần (V-01 → V-03) và 10 màn hình dự kiến (SH-04 → SH-09, T-05, A-01 → A-03); chưa màn hình nào đạt định nghĩa hoàn thành. Bộ thiết kế trong `design/` đã bao phủ đủ 24 mã, trong đó V-03 có trong cả wireframe và UI mockup.

| Mốc | Thời hạn | Yêu cầu chính |
|---|---|---|
| Mốc 1 | 06/12/2026 | Tài liệu, phân công, thiết kế/mockup; chưa yêu cầu viết code mới. |
| Mốc 2 | 20/12/2026 | HTML/CSS, responsive và design system. |
| Mốc 3 | 03/01/2027 | JavaScript, Mock API và các luồng nghiệp vụ. |
| Mốc 4 | 15/01/2027 | Video OBS, `docs/ai-usage-report.md`, kiểm thử, merge mã ổn định vào `main` và triển khai demo công khai. |

Yêu cầu của từng mốc là các giai đoạn bàn giao, không thay thế phạm vi toàn dự án.

---

## 7. Chức năng đã có trong prototype

Các nội dung dưới đây là **bằng chứng hiện có trong source**, không đồng nghĩa màn hình đã đạt định nghĩa hoàn thành của đề cương.

| Khu vực | Hiện trạng | Bằng chứng |
|---|---|---|
| Trang Khách | Giới thiệu, bảng giá, preview Canvas, form góp ý | `demon/index.html` |
| Đăng nhập/Đăng ký | Có giao diện, kiểm tra biểu mẫu, lưu LocalStorage | `demon/login.html`, `demon/register.html` |
| Học sinh | Bài học tuần, thư viện, nhật ký, tiến độ | Các route `#/student/*` trong `demon/sportcoach.html` |
| Giáo viên | Dashboard, giáo án tuần, thư viện video, chấm điểm | Các route `#/teacher/*` trong `demon/sportcoach.html` |
| Giáo án | Tạo, sửa, thêm/bỏ động tác, xuất bản, xóa, hoàn tác | `demon/sportcoach.html` |
| Video động tác | Thêm, sửa, xóa, tìm kiếm, lọc, sắp xếp | `demon/sportcoach.html` |
| Nhật ký | Tạo, đọc, sửa một phần, xóa, hoàn tác | `demon/sportcoach.html` |
| Chấm điểm | Rubric bốn tiêu chí, lưu điểm và nhận xét | `demon/sportcoach.html` |
| Biểu đồ | Biểu đồ đường, cột và radar bằng Canvas | `demon/sportcoach.html` |
| Player động tác | Hoạt ảnh Canvas có phát/dừng, tua và đổi tốc độ | `demon/sportcoach.html`, `demon/index.html` |
| Dữ liệu | Mock API cục bộ bằng LocalStorage | `demon/sportcoach.html` |
| Responsive | Media query cho các màn hình chính | CSS inline trong các file HTML |

### Hạn chế đã được ghi nhận

- Prototype là một SPA, chưa tách thành 15 file nghiệp vụ và 9 file dùng chung.
- Chưa có màn hình Quản trị viên và Giải thi đấu.
- Chưa có sơ đồ sân SVG tương tác và đồng hồ/hẹn giờ tập.
- Video động tác hiện là hoạt ảnh Canvas, không phải tệp video thật.
- LocalStorage đang dùng chung dữ liệu cá nhân giữa các tài khoản.
- Còn lỗi đăng nhập lần đầu và lưu mật khẩu plaintext trong luồng đăng ký cũ.

  Đây là hạn chế của prototype hiện tại; không sử dụng dữ liệu tài khoản thật trong quá trình thử nghiệm.

- Figma đã có link và bộ thiết kế Mốc 1 nằm trong `design/` (chưa đối chiếu từng khung với file Figma); chưa có bằng chứng OBS, Trello/Notion hoặc pull request trong source hiện tại.

Chi tiết đầy đủ nằm trong `docs/current-project-audit.md`.

---

## 8. Chức năng dự kiến phát triển

| Vai trò/khu vực | Chức năng dự kiến |
|---|---|
| Khách | Tách ba màn hình riêng; hoàn thiện đọc/gửi góp ý; preview công khai rõ ràng. |
| Học sinh | Hoàn thiện dashboard, bài học, nhật ký có đồng hồ tập, tiến độ và xem phản hồi chấm điểm. |
| Giáo viên | Hoàn thiện giáo án, quản lý video, chấm điểm và bổ sung màn hình giải thi đấu. |
| Quản trị viên | Dashboard, quản lý người dùng/lớp và cấu hình môn thể thao. |
| Dùng chung | Quên mật khẩu, hồ sơ, cài đặt, thông báo, 403 và 404. |
| Trực quan | Sơ đồ sân SVG có tooltip, video/hoạt ảnh có điều khiển, đồng hồ tập và Canvas. |
| Dữ liệu | Tách Mock API, chuẩn hóa entity và bổ sung `db.json` nếu nhóm chọn JSON Server. |
| Chất lượng | Trạng thái tải/rỗng/lỗi, responsive thực tế, kiểm thử và khả năng tiếp cận. |
| Minh chứng | Figma/Canva, Trello/Notion, Git nhánh/PR và video OBS cho từng màn hình. |

---

## 9. Công nghệ dự kiến

### Hiện đang sử dụng

- HTML5.
- CSS3 thuần: Grid, Flexbox, custom properties, media query.
- JavaScript thuần: DOM, event delegation, hash router.
- Canvas 2D.
- Web Audio API.
- LocalStorage.
- Google Fonts.

### Dự kiến bổ sung khi cần

- JSON Server hoặc Mock API cục bộ nếu nhóm chuyển khỏi LocalStorage.
- SVG tương tác cho sơ đồ sân tập.
- Web Crypto (nếu dùng) chỉ để giảm việc lưu mật khẩu plaintext trong prototype; không thay thế xác thực phía máy chủ và không được xem là cơ chế bảo mật thật.
- Git/GitHub cho quản lý phiên bản và pull request.

Nguyên tắc: Không lưu mật khẩu dạng văn bản thuần trong LocalStorage ở phiên bản phát triển tiếp theo.

Không dự kiến sử dụng framework nếu chưa được nhóm thống nhất, nhằm giữ khả năng giải thích và làm lại khi bảo vệ.

---

## 10. Phương pháp triển khai

1. **Khảo sát và đặc tả**
   - Đọc đề cương, xác định vai trò, màn hình, entity và tiêu chí hoàn thành.
2. **Thiết kế**
   - Xây dựng sơ đồ trang, luồng người dùng, wireframe và mockup Figma/Canva.
3. **Phát triển theo lát cắt dọc**
   - Với mỗi màn hình: mockup → HTML → CSS → JavaScript → dữ liệu → responsive → kiểm thử.
4. **Quản lý công việc**
   - Mỗi task có mã, người phụ trách, nhánh Git, deadline và minh chứng.
5. **Quy trình Git**
   - `main` ổn định, `dev` tích hợp, mỗi thành viên làm trên `feature/...`.
   - Tạo pull request, review chéo trước khi merge.
6. **Kiểm thử**
   - Kiểm tra biểu mẫu, CRUD, trạng thái rỗng/lỗi, responsive và các luồng chính.
7. **Minh chứng**
   - Ghi video OBS, cập nhật README, bảng kiểm kê màn hình và báo cáo sử dụng AI.

---

## 11. Sản phẩm dự kiến

- Bộ tài liệu đề cương, phân công và bảng kiểm kê màn hình.
- Thiết kế Figma/Canva và các mockup responsive.
- Website frontend nhiều trang, đủ bốn vai trò.
- Mock API/dữ liệu mẫu cho các entity chính.
- Các phương thức trực quan: player động tác, sơ đồ sân SVG, biểu đồ Canvas, đồng hồ tập.
- Video OBS giảng giải cho từng màn hình.
- README, minh chứng Git/GitHub và báo cáo AI usage.

---

## 12. Kết quả mong đợi

- Giáo viên có thể soạn, cập nhật và xuất bản giáo án theo tuần.
- Học sinh có thể học theo giáo án, ôn động tác và ghi nhật ký.
- Học sinh nhìn thấy tiến bộ thể lực qua biểu đồ và phản hồi của giáo viên.
- Quản trị viên quản lý được người dùng, lớp và môn thể thao.
- Hệ thống có điều hướng rõ ràng, responsive và trạng thái lỗi phù hợp.
- Nhóm có đủ minh chứng để giải thích, kiểm chứng và làm lại sản phẩm khi bảo vệ.

---

## 13. Tiêu chí đánh giá mức hoàn thành

Một màn hình chỉ được đánh dấu hoàn thành khi có đủ:

- Mockup Figma/Canva.
- File HTML đúng tên.
- CSS responsive.
- Tương tác JavaScript.
- Kiểm tra dữ liệu.
- Dữ liệu Mock API/JSON.
- Trạng thái rỗng/tải/lỗi phù hợp.
- Pull request đã review và merge vào `dev`.
- Minh chứng có thể làm lại.

Tiêu chí trên dùng để đánh dấu hoàn thành chức năng. Video OBS giảng giải là yêu cầu bàn giao của **Mốc 4**, không phải điều kiện bắt buộc của Mốc 1–3.

Các tiêu chí được kiểm tra theo từng giai đoạn triển khai; trạng thái hoàn thành cuối cùng chỉ được xác nhận sau khi đáp ứng đầy đủ yêu cầu của dự án.

Tại thời điểm lập tài liệu này, **chưa có màn hình nào được đánh dấu hoàn thành** theo định nghĩa trên.

---

## 14. Rủi ro và cách giảm thiểu

| Rủi ro | Cách giảm thiểu |
|---|---|
| Prototype SPA khó tách thành nhiều trang | Tách dần theo module, giữ nguyên chức năng đang chạy, kiểm thử sau từng màn hình. |
| Thiếu thời gian cho 24 màn hình | Ưu tiên luồng cốt lõi trước, dùng chung component và dữ liệu mẫu. |
| Dữ liệu LocalStorage bị lẫn giữa tài khoản | Thiết kế khóa dữ liệu theo tài khoản trước khi mở rộng màn hình. |
| Thiếu minh chứng OBS/Git | Chốt lịch quay và tạo nhánh/PR ngay khi bắt đầu từng màn hình. |
| Thiết kế chưa được kiểm chứng đủ 24 màn hình | Đối chiếu bộ SVG trong `design/` với `docs/screen-list.md` và kiểm tra link Figma bằng cửa sổ ẩn danh; không tạo link giả. |
