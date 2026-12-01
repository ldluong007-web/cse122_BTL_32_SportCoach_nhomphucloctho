# Báo cáo kiểm tra dự án SportCoach

- Ngày kiểm tra: 30/11/2026
- Phạm vi: mã nguồn hiện có trong thư mục dự án, đối chiếu với `decuong`
- Hình thức: kiểm tra tĩnh và kiểm thử trình duyệt ở chế độ chỉ đọc
- Trạng thái: chưa sửa source, chưa cài thư viện, chưa commit, chưa push

> **Cập nhật bổ sung 01/12/2026:** Báo cáo bên dưới giữ nguyên kết quả kiểm tra source ngày 30/11/2026. Sau thời điểm đó nhóm đã bổ sung tài liệu và bộ thiết kế Mốc 1 trong `docs/` và `design/` (sitemap, user-flow, 3 tệp wireframe, `design-system.svg` và 3 tệp UI mockup; phủ đủ 24 mã, trong đó V-03 có trong wireframe và UI mockup). Link Figma đã được ghi tại `design/figma-link.txt` nhưng nội dung file Figma chưa được đối chiếu từng khung. Các kết luận về source và mức hoàn thành kỹ thuật không thay đổi.
>
> Lưu ý cách đếm: mục 4.1 bên dưới tính V-01 (Sport Overview) vào nhóm "tương đương rõ ràng" (9/15 màn hình nghiệp vụ). `docs/screen-list.md` xếp V-01 vào nhóm "Một phần" vì chưa tách thành màn hình riêng, nên kiểm kê chuẩn của 24 màn hình là **11 đã có / 3 một phần (V-01 → V-03) / 10 dự kiến (SH-04 → SH-09, T-05, A-01 → A-03)**.

## Tóm tắt điều hành

SportCoach hiện là một **prototype frontend tĩnh dạng SPA**, không phải sản phẩm nhiều trang được mô tả trong tài liệu. Giao diện có đầu tư rõ nét, các luồng chính của học sinh và giáo viên đã hoạt động tương đối trọn vẹn trên dữ liệu mẫu.

Tuy nhiên, dự án chưa đáp ứng đầy đủ đề bài:

- Mới có 2 vai trò hoạt động đầy đủ là Học sinh và Giáo viên; Khách chỉ có trang tổng hợp; Quản trị viên chưa có.
- Có 9/15 màn hình nghiệp vụ ở dạng tương đương rõ ràng; 2 màn hình Khách chỉ nằm dưới dạng khu vực trong `index.html`; 4 màn hình còn thiếu gồm Giải thi đấu và 3 màn hình Quản trị viên.
- Có 3/9 màn hình dùng chung; thiếu `forgot-password.html`, `profile.html`, `settings.html`, `notifications.html`, `403.html`, `404.html`.
- LocalStorage đã được dùng như mock API, nhưng chưa có `db.json`, JSON Server hoặc tầng dữ liệu thống nhất.
- Canvas biểu đồ và player hoạt động; chưa có video thật, chưa có sơ đồ sân SVG tương tác và chưa có đồng hồ/hẹn giờ tập.
- Tồn tại lỗi đăng nhập lần đầu, lưu mật khẩu plaintext, dùng chung dữ liệu giữa các tài khoản và nuốt lỗi localStorage.
- Chưa có bằng chứng OBS, Figma/Canva, Trello/Notion hoặc quy trình Git/GitHub theo nhánh và pull request trong source hiện tại.

**Kết luận:** prototype có nền tảng frontend khá tốt nhưng chưa thể coi là đã hoàn thành bài tập lớn. Ước tính mức hoàn thành kỹ thuật hiện có khoảng **35–45%** so với toàn bộ phạm vi bắt buộc; nếu tính cả minh chứng OBS và quy trình nhóm thì mức đáp ứng còn thấp hơn.

---

## 1. Cấu trúc source hiện tại

### 1.1. Cây thư mục thực tế

```text
.
├── README.md
├── decuong
├── demon/
│   ├── README.md
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   └── sportcoach.html
└── docs/
    └── current-project-audit.md
```

Trước khi tạo báo cáo này, dự án chỉ có 7 file: 1 README gốc, 1 file đề bài và 5 file trong `demon/`.

### 1.2. Kiểm kê file

| Loại | Số lượng | File |
|---|---:|---|
| HTML | 4 | `demon/index.html`, `demon/login.html`, `demon/register.html`, `demon/sportcoach.html` |
| CSS ngoài | 0 | Toàn bộ CSS đang inline trong HTML |
| JavaScript ngoài | 0 | Toàn bộ JavaScript đang inline trong HTML |
| JSON | 0 | Không có `db.json` |
| SVG độc lập | 0 | Chỉ có icon SVG inline |
| Ảnh/video | 0 | Không có tài nguyên media thật |
| Package/config | 0 | Không có `package.json`, Vite, Webpack hoặc cấu hình build |
| Tài liệu thiết kế/minh chứng | 0 | Không thấy mockup, OBS, bảng kiểm kê, báo cáo AI |
| Git cục bộ | 0 | Không có thư mục `.git` trong bản source đang kiểm tra |

### 1.3. Công nghệ đang sử dụng

- HTML5.
- CSS inline: CSS Grid, Flexbox, CSS custom properties, media query.
- JavaScript thuần: DOM, event delegation, template string, hash router.
- Canvas 2D: hoạt ảnh động tác và biểu đồ.
- Web Audio API: âm thanh phản hồi thao tác.
- LocalStorage: lưu phiên đăng nhập, người dùng đăng ký, góp ý và toàn bộ dữ liệu SPA.
- Google Fonts: Be Vietnam Pro và Bungee.
- Không dùng framework, thư viện UI, backend, database thật hoặc Mock API qua HTTP.

### 1.4. Kiến trúc và tổ chức code

| File | Vai trò | CSS | JavaScript |
|---|---|---|---|
| `demon/index.html` | Trang Khách: giới thiệu, bảng giá, preview động tác, góp ý | Dòng 10–224 | Dòng 564–749 |
| `demon/login.html` | Đăng nhập riêng, demo nhanh, kiểm tra tài khoản đã đăng ký | Dòng 10–97 | Dòng 173–235 |
| `demon/register.html` | Đăng ký tài khoản Học sinh/Giáo viên | Dòng 10–88 | Dòng 174–224 |
| `demon/sportcoach.html` | SPA tích hợp toàn bộ nghiệp vụ Học sinh/Giáo viên | Dòng 11–431 | Dòng 447–1631 |

`demon/sportcoach.html` chứa:

- Dữ liệu mẫu: dòng 486–573.
- Mock API LocalStorage: dòng 575–595.
- Player Canvas: dòng 620–735.
- Biểu đồ Canvas: dòng 738–834.
- Hash router: dòng 866–956.
- Định nghĩa các trang: dòng 996–1330.
- Form và action xử lý CRUD: dòng 1388–1574.
- Khởi động ứng dụng: dòng 1623–1629.

### 1.5. Dữ liệu và lưu trữ

| Khóa LocalStorage | Nội dung | Nơi sử dụng |
|---|---|---|
| `sportcoach_guest_feedback` | Danh sách góp ý của Khách | `demon/index.html:632-636` |
| `sportcoach_users` | Tài khoản đăng ký, gồm mật khẩu plaintext | `demon/register.html:210-218`, `demon/login.html:214-226` |
| `sportcoach_db_v1` | Session, người dùng mẫu, video, giáo án, nhật ký, thể lực, bài chấm | `demon/sportcoach.html:575-595` |

Dữ liệu SPA hiện gồm:

- 12 video/động tác mô phỏng.
- 4 giáo án tuần mẫu.
- 8 bài nộp/chấm điểm.
- 8 nhật ký mẫu.
- 8 bản ghi thể lực mẫu.
- 2 người dùng mẫu: giáo viên và học sinh.
- Tiến độ hoàn thành động tác.
- Điểm trung bình lớp và dữ liệu so sánh.

Chưa có dữ liệu độc lập cho `users`, `sports`, `tournaments` theo ma trận thực thể của đề bài.

### 1.6. CSS và responsive

- CSS đang được lặp lại giữa các file, chưa có tách biệt giữa design token, component và responsive.
- `demon/index.html`: breakpoint 1024px và 760px.
- `demon/login.html`: breakpoint 900px.
- `demon/register.html`: breakpoint 900px và 520px.
- `demon/sportcoach.html`: breakpoint 1080px, 920px và `prefers-reduced-motion`.
- Có sidebar chuyển thành menu mobile, lưới card và form responsive.
- Chưa thể xác nhận trực quan chất lượng responsive vì trình duyệt kiểm thử có viewport ẩn, kích thước 0×0.

### 1.7. Điều hướng hiện có

| Nguồn | Đích |
|---|---|
| `index.html` | `login.html`, `register.html`, `sportcoach.html#/student/library` |
| `login.html` | `sportcoach.html#/{role}/home` |
| `register.html` | `login.html` |
| SPA Giáo viên | `#/teacher/home`, `#/teacher/plans`, `#/teacher/library`, `#/teacher/grading` |
| SPA Học sinh | `#/student/home`, `#/student/library`, `#/student/diary`, `#/student/progress` |

Router chưa có xử lý 403/404. Route không khớp vai trò bị đưa về trang chủ của vai trò; route con không tồn tại cũng âm thầm rơi về `home` tại `demon/sportcoach.html:868-875,942,950`.

---

## 2. Những phần đã hoàn thành

Các mục dưới đây là **đã có trong prototype**, không đồng nghĩa đã đạt toàn bộ tiêu chí hoàn thành của đề bài.

### 2.1. Vai trò Khách

- Trang giới thiệu SportCoach.
- Điều hướng mobile.
- Bảng giá và chuyển đổi chu kỳ thanh toán.
- Modal chọn gói dịch vụ.
- Biểu mẫu góp ý có kiểm tra tên tối thiểu 2 ký tự và nội dung tối thiểu 10 ký tự.
- Lưu góp ý vào LocalStorage.
- Canvas preview 4 động tác: Jumping Jacks, Squat, High Knees, Vertical Jump.
- Điều khiển phát/tạm dừng, tốc độ và bộ đếm số lần.

Hạn chế: góp ý mới có Create, chưa có Read; clip preview và feedback chỉ là khu vực trong `index.html`, không phải màn hình riêng.

### 2.2. Xác thực và đăng ký

- Trang đăng nhập riêng với kiểm tra email/tên đăng nhập và mật khẩu.
- Đăng nhập nhanh theo vai trò Học sinh/Giáo viên.
- Trang đăng ký với kiểm tra họ tên, email, mật khẩu, xác nhận mật khẩu và email trùng.
- Lưu tài khoản đăng ký vào LocalStorage.
- Có trạng thái lỗi trên field.

Hạn chế: chưa có Quản trị viên, quên mật khẩu, hồ sơ, cài đặt hoặc phân quyệt thực sự.

### 2.3. Giáo viên

- Bảng điều khiển tổng quan lớp, bài chờ chấm, giáo án và video.
- Giáo án theo tuần:
  - Tạo tuần.
  - Sửa thông tin, mục tiêu.
  - Thêm/bỏ động tác.
  - Xuất bản/gỡ xuất bản.
  - Xóa và hoàn tác.
- Thư viện động tác:
  - Tìm kiếm.
  - Lọc danh mục.
  - Sắp xếp.
  - Xem chi tiết.
  - Tăng lượt xem.
  - Thêm/sửa/xóa video mô phỏng.
  - Hoàn tác xóa.
- Chấm điểm kỹ thuật:
  - Lọc chờ chấm/đã chấm/tất cả.
  - Tìm học sinh.
  - Chấm 4 tiêu chí Rubric.
  - Tính tổng điểm trực tiếp.
  - Lưu nhận xét.
  - Chuyển bài về chờ chấm.

### 2.4. Học sinh

- Bảng điều khiển/bài học tuần.
- Chọn giáo án đã xuất bản.
- Xem mục tiêu và các khối bài tập.
- Mở rộng động tác và mount player.
- Đánh dấu hoàn thành động tác, lưu tiến độ.
- Thư viện động tác dùng chung với giáo viên.
- Nhật ký luyện tập:
  - Tạo.
  - Đọc danh sách.
  - Sửa.
  - Xóa và hoàn tác.
  - Điền sẵn nhật ký từ video.
- Tiến độ thể lực:
  - 5 chỉ số.
  - Biểu đồ đường theo tuần.
  - Biểu đồ radar so với trung bình lớp.
  - Biểu đồ cột khối lượng tập 7 ngày.
  - Thêm kết quả đo mới.

### 2.5. Chức năng kỹ thuật dùng chung

- Mock API bất đồng bộ bằng `setTimeout` và LocalStorage.
- Hash router đơn giản.
- Event delegation cho click/input/change/submit.
- Template string dựng giao diện.
- Undo cho thao tác xóa.
- Toast phản hồi.
- Player Canvas có play/pause, tua, tốc độ, bộ đếm và resize.
- Biểu đồ Canvas có tooltip cho biểu đồ đường/cột.
- Âm thanh tương tác bằng Web Audio API.
- Có một số trạng thái rỗng và trạng thái chờ chấm.

---

## 3. Những phần đang làm

Các phần sau đã có khung hoặc hành vi một phần nhưng chưa hoàn chỉnh:

1. **Chuyển prototype SPA thành sản phẩm nhiều trang**
   - `demon/README.md:168` nói rõ `sportcoach.html` chỉ là prototype tham khảo và sản phẩm chính sẽ tách sau.
   - Hiện chưa có `pages/`, `css/`, `js/`, `db.json`.

2. **Xác thực và đồng bộ phiên**
   - Có trang login/register riêng và SPA có màn hình chọn vai trò.
   - Hai luồng chưa được tích hợp ổn định, đặc biệt khi chưa có `sportcoach_db_v1`.

3. **Dữ liệu người dùng**
   - Có đăng ký tài khoản nhưng dữ liệu tài khoản chưa liên kết với dữ liệu học tập cá nhân.
   - Tài khoản mới chỉ thay tên hiển thị trong database mẫu, không có hồ sơ/lớp/dữ liệu riêng.

4. **Góp ý Khách**
   - Đã có tạo và lưu, chưa có màn hình đọc/danh sách cho Quản trị viên hoặc Khách.

5. **Đo thể lực**
   - Có thêm bản ghi và xem biểu đồ, chưa có sửa/xóa/lưu trữ bản ghi.

6. **Chấm điểm**
   - Giáo viên đã lưu điểm và nhận xét, nhưng học sinh chưa có màn hình xem lại điểm/phản hồi.

7. **Trạng thái giao diện**
   - Đã có toast, empty state và trạng thái pending của bài chấm.
   - Chưa có hệ thống loading/error/disabled/forbidden nhất quán.

8. **Responsive và khả năng tiếp cận**
   - Đã có media query và một số thuộc tính ARIA.
   - Chưa kiểm thử trực quan đầy đủ; thiếu focus trap, xử lý bàn phím cho card có `role="button"`.

---

## 4. Những phần còn thiếu

### 4.1. Vai trò và màn hình

| Vai trò | Màn hình đề bài | Hiện trạng |
|---|---|---|
| Khách | Sport Overview | Có tương đương trong `index.html` |
| Khách | Clip Preview | Có preview Canvas trong `index.html`, chưa phải màn hình riêng |
| Khách | Sport Feedback | Có form trong `index.html`, chưa có Read |
| Học sinh | Dashboard | Có tại `#/student/home` |
| Học sinh | Lesson View | Có tại `#/student/home` |
| Học sinh | Training Log | Có tại `#/student/diary` |
| Học sinh | Progress | Có tại `#/student/progress` |
| Giáo viên | Dashboard | Có tại `#/teacher/home` |
| Giáo viên | Lesson Plan | Có tại `#/teacher/plans` |
| Giáo viên | Move Video | Có tại `#/teacher/library` |
| Giáo viên | Skill Grading | Có tại `#/teacher/grading` |
| Giáo viên | Tournament | Chưa có |
| Quản trị viên | Dashboard | Chưa có |
| Quản trị viên | User Management | Chưa có |
| Quản trị viên | Sport Config | Chưa có |

Về tên file bắt buộc, hiện **0/15 file HTML nghiệp vụ** tồn tại đúng tên như đề bài. Về chức năng, có **9/15 màn hình tương đương rõ ràng**, 2 màn hình Khách chỉ có một phần trong trang tổng hợp và 4 màn hình chưa có.

### 4.2. Màn hình dùng chung

| File | Hiện trạng |
|---|---|
| `index.html` | Có, nằm trong `demon/` |
| `login.html` | Có, nằm trong `demon/` |
| `register.html` | Có, nằm trong `demon/` |
| `forgot-password.html` | Chưa có |
| `profile.html` | Chưa có |
| `settings.html` | Chưa có |
| `notifications.html` | Chưa có |
| `403.html` | Chưa có |
| `404.html` | Chưa có |

### 4.3. CRUD và thực thể

| Thực thể | Tạo | Đọc | Sửa | Xóa/lưu trữ | Đánh giá |
|---|---|---|---|---|---|
| `users` | Có ở register | Có ở login | Không có giao diện | Không có | Chưa đạt |
| `sports` | Không | Không | Không | Không | Chưa có |
| `lessonPlans` | Có | Có | Có | Có/Undo | Tương đối đạt |
| `moves` | Có | Có | Có | Có/Undo | Tương đối đạt |
| `trainingLogs` | Có | Có | Có hạn chế | Có/Undo | Gần đạt, cần sửa lỗi |
| `skillScores` | Có | Chỉ giáo viên | Có | Chuyển về chờ | Học sinh chưa đọc được |
| `tournaments` | Không | Không | Không | Không | Chưa có |
| `db.json` | Không | Không | Không | Không | Chưa có |

### 4.4. Các cách truyền đạt trực quan

| Yêu cầu | Hiện trạng |
|---|---|
| Video động tác có dừng/tua/tốc độ | Có điều khiển tương tự trên Canvas, nhưng không có `<video>` hoặc media thật |
| Sơ đồ sân tập SVG tương tác có tooltip | Chưa có |
| Biểu đồ tiến độ Canvas | Đã có biểu đồ đường, cột, radar |
| Đồng hồ/hẹn giờ tập | Chưa có |
| Flashcard/trắc nghiệm | Chưa có, thuộc phần nên có |

Như vậy chỉ có **1/3 phương thức bắt buộc** đạt rõ ràng; video mới đạt một phần.

### 4.5. Trạng thái và chất lượng màn hình

Các trạng thái được đề bài yêu cầu gồm: đang tải, rỗng, thành công, lỗi, vô hiệu hóa, đang chờ, bị từ chối, hoàn thành, hủy/lưu trữ.

Hiện có:

- Thành công: toast.
- Rỗng: một số danh sách.
- Đang chờ: bài chấm.
- Hoàn thành: động tác/bài học.
- Hủy: Undo xóa.

Chưa có hoặc chưa nhất quán:

- Loading hiển thị rõ ràng.
- Lỗi tải/lưu dữ liệu.
- Trạng thái vô hiệu hóa.
- Bị từ chối/403.
- Không tìm thấy/404.
- Trạng thái lỗi form thống nhất.

### 4.6. Mock API và dữ liệu

- LocalStorage phù hợp với mục tiêu O5 của đề bài.
- Tuy nhiên, cấu trúc thư mục mục tiêu và ma trận thực thể đều đề cập `db.json`.
- Chưa có API adapter, schema kiểm tra dữ liệu, version migration hoặc tách dữ liệu theo người dùng.

### 4.7. Minh chứng và quy trình

Chưa thấy trong source:

- Mockup Figma/Canva.
- Bảng kiểm kê màn hình.
- Video OBS cho từng màn hình.
- Minh chứng Trello/Jira/Notion.
- Báo cáo sử dụng AI.
- Lịch sử Git, nhánh, pull request, review.
- Tài liệu kiểm thử và kết quả kiểm thử.

Trạng thái GitHub từ xa chưa xác minh được do lỗi TLS khi gọi `git ls-remote` và môi trường không có `gh` CLI. Vì vậy không kết luận repository từ xa có hay không có nhánh/PR; chỉ xác nhận bản source cục bộ không có `.git`.

---

## 5. Những lỗi cần sửa

### 5.1. Lỗi nghiêm trọng

#### Lỗi 1 — Đăng nhập lần đầu từ `login.html` không tạo session SPA

- Vị trí: `demon/login.html:180-193`, `demon/sportcoach.html:1625-1629`.
- `enterDemo()` chỉ cập nhật `sportcoach_db_v1` nếu khóa này đã tồn tại.
- Nếu người dùng mới mở thẳng `login.html`, hàm không tạo database, sau đó chuyển sang `sportcoach.html#/student/home`.
- SPA nạp seed mới với `session.role = null`, router trả về màn hình chọn vai trò.
- Đã tái hiện trong trình duyệt.

#### Lỗi 2 — Mật khẩu được lưu plaintext

- Vị trí: `demon/register.html:217-218`, `demon/login.html:217-220`.
- Mật khẩu đăng ký được lưu trực tiếp trong LocalStorage.
- Đây là lỗi bảo mật rõ ràng, kể cả với sản phẩm demo.
- Cần loại bỏ lưu mật khẩu plaintext; nếu chỉ là demo nên dùng tài khoản mẫu cố định hoặc mock auth có giới hạn, không giả lập xác thực thật bằng plaintext.

#### Lỗi 3 — Mọi tài khoản dùng chung dữ liệu học tập

- Vị trí: `demon/login.html:180-191`.
- Tài khoản mới chỉ cập nhật `db.users[role].name`.
- Nhật ký, thể lực, tiến độ và bài nộp vẫn là dữ liệu mẫu chung.
- Đã kiểm thử: tài khoản học sinh mới thấy toàn bộ nhật ký và dữ liệu của Nguyễn Thu Hà.
- Điều này phá vỡ hành vi nhiều người dùng và không phản ánh nghiệp vụ thật.

### 5.2. Lỗi cao

#### Lỗi 4 — Nuốt lỗi localStorage nhưng vẫn báo thành công

- Vị trí: `demon/index.html:632-639`, `demon/login.html:180-192,214-226`, `demon/register.html:210-221`, `demon/sportcoach.html:581-595`.
- Lỗi parse/storage bị bắt bằng `catch` rỗng.
- Người dùng vẫn thấy “Đăng nhập thành công”, “Tạo tài khoản thành công” hoặc “Đã đồng bộ”.
- Cần trả lỗi về UI và không chuyển trạng thái thành công khi lưu thất bại.

#### Lỗi 5 — Học sinh không xem được điểm và nhận xét của giáo viên

- Chấm điểm chỉ tồn tại trong route giáo viên.
- Dữ liệu `submissions` đã có điểm/nhận xét nhưng không có màn hình học sinh đọc lại.
- Luồng nghiệp vụ “nộp/chấm/phản hồi/theo dõi” chưa khép kín.

#### Lỗi 6 — Link “Xem đầy đủ” của Khách dẫn vào route học trạch cần đăng nhập

- Vị trí: `demon/index.html:309`.
- Khách bấm vào `sportcoach.html#/student/library` nhưng không có session nên chỉ thấy màn hình chọn vai trò.
- Cần route xem công khai hoặc điều hướng rõ ràng sang đăng nhập.

### 5.3. Lỗi trung bình

#### Lỗi 7 — Đăng nhập chấp nhận tài khoản không tồn tại

- Vị trí: `demon/login.html:213-229`.
- Nếu email không có trong `sportcoach_users`, chỉ cần email dài ≥ 3 và mật khẩu dài ≥ 6 là vào được vai trò demo.
- Có thể chấp nhận nếu đây là demo, nhưng phải ghi rõ là “demo bypass”, không được trình bày như xác thực thật.

#### Lỗi 8 — Vai trò người dùng chọn bị vai trò tài khoản ghi đè

- Vị trí: `demon/login.html:200,223`.
- Người dùng chọn Giáo viên nhưng tài khoản học sinh vẫn đăng nhập thành Học sinh.
- Đã kiểm thử và xác nhận.
- Cần bỏ chọn vai trò khi đăng nhập bằng tài khoản, hoặc thông báo rõ vai trò được dùng.

#### Lỗi 9 — Không có 403/404

- Route sai vai trò bị đưa về trang chủ.
- Route con sai bị thay bằng `home`.
- Người dùng không nhận được thông báo không có quyền hoặc không tìm thấy trang.

#### Lỗi 10 — Sửa nhật ký không cập nhật đầy đủ field

- Vị trí: `demon/sportcoach.html:1562-1565`.
- Form sửa chỉ cập nhật ngày, phút, hoạt động và ghi chú.
- `videoId`, cường độ và cảm nhận cơ thể không được cập nhật.
- Người dùng có thể thấy dữ liệu sau khi sửa khác dự kiến.

#### Lỗi 11 — Không thể ghi giá trị thể lực bằng 0

- Vị trí: `demon/sportcoach.html:1567-1570`.
- Biểu thức `+f[k].value || giá_trị_cũ` coi số 0 là không hợp lệ và thay bằng giá trị cũ.
- Chưa kiểm tra trùng tuần hoặc giá trị âm.

#### Lỗi 12 — Lớp học bị hardcode

- Vị trí: `demon/sportcoach.html:1532-1535`.
- Giáo án mới luôn mang lớp `10A1`.
- Chưa đáp ứng yêu cầu soạn giáo án theo lớp.

#### Lỗi 13 — Tham chiếu video đã xóa không được xử lý nhất quán

- Xóa video không kiểm tra video đang được gắn trong giáo án hoặc nhật ký.
- Giao diện chỉ hiển thị “video đã xoá” ở một số nơi.
- Cần chặn xóa, lưu trữ hoặc xử lý tham chiếu.

### 5.4. Lỗi và rủi ro nhỏ

- Card video và header động tác có `role="button"`/`tabindex="0"` nhưng chưa xử lý phím Enter/Space tại `demon/sportcoach.html:1100,1228`.
- Modal có `role="dialog"` nhưng chưa thấy focus trap hoặc khôi phục focus.
- Một số thông báo lỗi field giữ nguyên nội dung cũ sau khi người dùng sửa và nhập lại.
- Chưa có skeleton/spinner dù mock API có độ trễ giả lập.
- Chưa có xác nhận trước khi thao tác nguy hiểm ngoài Undo.
- Chưa có kiểm thử tự động.
- Responsive chưa được xác nhận trực quan.

---

## 6. Mức độ đáp ứng đề bài

### 6.1. Ma trận đáp ứng

| Nhóm yêu cầu | Mức độ | Nhận xét |
|---|---|---|
| 4 vai trò | Một phần | Học sinh, Giáo viên có; Khách gộp một trang; Quản trị viên chưa có |
| 15 màn hình nghiệp vụ | Một phần | 9 tương đương rõ ràng, 2 chỉ là khu vực, 4 chưa có |
| Màn hình dùng chung | Một phần | 3/9 |
| CRUD giáo án | Đạt cơ bản | Có C/R/U/D và Undo |
| CRUD video/động tác | Đạt cơ bản | Có C/R/U/D và Undo |
| CRUD nhật ký | Gần đạt | Có C/R/U/D nhưng lỗi sửa field |
| Chấm điểm | Một phần | Giáo viên có; học sinh chưa xem được |
| Quản lý người dùng | Chưa đạt | Chỉ có đăng ký, không có quản trị |
| Quản lý môn thể thao | Chưa đạt | Không có |
| Giải thi đấu | Chưa đạt | Không có |
| Mock API/LocalStorage | Đạt mục tiêu O5 | Chưa có `db.json` hoặc tầng API rõ ràng |
| Điều khiển video | Một phần | Canvas mô phỏng, không có video thật |
| SVG sân tập + tooltip | Chưa đạt | Không có |
| Canvas biểu đồ thể lực | Đạt | Có đường, cột, radar |
| Đồng hồ/hẹn giờ tập | Chưa đạt | Không có |
| Bộ đếm | Đạt một phần | Có trong player Canvas |
| Kiểm tra hợp lệ | Một phần | Có ở form chính, chưa nhất quán |
| Responsive | Một phần | Có CSS, chưa xác nhận trực quan |
| Tìm kiếm/lọc | Đạt cơ bản | Thư viện và chấm điểm |
| Trạng thái giao diện | Một phần | Thiếu loading/error/403/404 |
| Git/GitHub nhánh/PR | Chưa xác minh | Bản local không có `.git`; remote lỗi TLS |
| Trello/Notion | Chưa có minh chứng | Không thấy tài liệu |
| Video OBS | Chưa có minh chứng | Không có media/tài liệu |
| Figma/Canva | Chưa có minh chứng | Không có mockup |
| Khả năng tiếp cận | Một phần | Có nhãn/ARIA một phần, thiếu bàn phím/focus |

### 6.2. Ước lượng tổng thể

- **Nền tảng frontend và nghiệp vụ lõi:** khoảng 45–55% phạm vi kỹ thuật.
- **Cách truyền đại kiến thức trực quan:** khoảng 30–35% vì mới Canvas đạt rõ, video chỉ mô phỏng, thiếu SVG và timer.
- **Minh chứng OBS và khả năng làm lại:** chưa có bằng chứng trong source.
- **Quy trình nhóm và tài liệu:** chưa có bằng chứng đầy đủ.

**Mức hoàn thành toàn dự án ước tính: 35–45%.** Đây là ước lượng theo phạm vi source, không phải điểm số chính thức của giảng viên.

### 6.3. Giới hạn kiểm tra

- Kiểm thử trình duyệt thực hiện qua `file://`.
- Không thể chụp màn hình hoặc kiểm tra trực quan responsive vì viewport của trình duyệt công cụ là 0×0 và trang ở trạng thái ẩn.
- `requestAnimationFrame` không tiến triển bình thường trong môi trường ẩn nên chưa xác nhận trực quan hoạt ảnh.
- Không có Python để chạy static server.
- Không có Node.js trong PATH để chạy syntax check độc lập.
- Không có `gh` CLI; kiểm tra GitHub từ xa bị lỗi TLS.
- Các thao tác tạo/sửa/xóa trong kiểm thử chỉ thay đổi LocalStorage của trình duyệt, không thay đổi file dự án.

---

## 7. Đề xuất thứ tự cải thiện

### Ưu tiên 0 — Ổn định nền tảng trước khi thêm màn hình

1. Sửa luồng đăng nhập lần đầu để luôn khởi tạo database/session đúng.
2. Thống nhất một nguồn dữ liệu và một API adapter duy nhất.
3. Tách dữ liệu theo tài khoản; không dùng chung nhật ký/thể lực/bài nộp giữa người dùng.
4. Loại bỏ lưu mật khẩu plaintext; dùng cơ chế demo giới hạn hoặc mock auth phù hợp.
5. Không nuốt lỗi localStorage; báo lỗi và không hiển thị trạng thái thành công giả.
6. Thêm trang 403/404 và xử lý route không tồn tại.

### Ưu tiên 1 — Hoàn thiện dữ liệu và nghiệp vụ lõi

1. Định nghĩa schema cho `users`, `sports`, `lessonPlans`, `moves`, `trainingLogs`, `skillScores`, `tournaments`.
2. Bổ sung `db.json` hoặc mock API tương đương nếu muốn khớp cấu trúc đề bài.
3. Cho học sinh xem điểm Rubric và nhận xét của giáo viên.
4. Sửa form sửa nhật ký, xử lý giá trị 0, kiểm tra trùng tuần.
5. Cho phép chọn lớp khi tạo giáo án.
6. Xử lý tham chiếu khi xóa video hoặc dùng lưu trữ/vô hiệu hóa.
7. Bổ sung trạng thái loading, empty, error, disabled nhất quán.

### Ưu tiên 2 — Bổ sung màn hình còn thiếu

1. Giáo viên: Tournament.
2. Quản trị viên: Dashboard.
3. Quản trị viên: User Management.
4. Quản trị viên: Sport Config.
5. Màn hình dùng chung còn thiếu: Forgot Password, Profile, Settings, Notifications, 403, 404.
6. Tách hoặc làm rõ ba màn hình Khách theo đúng tên file/yêu cầu.

### Ưu tiên 3 — Hoàn thiện phương thức truyền đạt trực quan

1. Dùng `<video>` với nguồn media thật hoặc rõ ràng ghi đây là hoạt ảnh thay thế.
2. Xây dựng sơ đồ sân tập SVG tương tác với vị trí đứng, đường chạy, khu vực kỹ thuật và tooltip.
3. Thêm đồng hồ/hẹn giờ tập, liên kết kết quả với nhật ký.
4. Giữ nguyên Canvas biểu đồ đang hoạt động, bổ sung trạng thái rỗng/lỗi.

### Ưu tiên 4 — Tổ chức lại source nhưng không viết lại chức năng

1. Tách CSS dùng chung và responsive.
2. Tách JavaScript theo module: API, router, player, charts, pages.
3. Chuyển dần các trang SPA sang cấu trúc `pages/` theo đề bài.
4. Tái sử dụng component hiện có; không làm lại các luồng CRUD đã chạy tốt.
5. Chuẩn hóa design token và trạng thái focus/hover/disabled.

### Ưu tiên 5 — Kiểm thử, responsive, khả năng tiếp cận và minh chứng

1. Kiểm thử desktop/mobile thật, không chỉ qua DOM.
2. Kiểm thử bàn phím, focus trap, nhãn form và tương phản.
3. Viết test cho đăng nhập, phân quyền, CRUD và lỗi storage.
4. Cập nhật README theo trạng thái thực tế.
5. Bổ sung minh chứng Git nhánh/PR, Trello/Notion, Figma/Canva, AI usage và video OBS.

---

## 8. Danh sách file cần chỉnh sửa

### 8.1. File hiện có cần sửa

| File | Lý do chính |
|---|---|
| `demon/login.html` | Sửa lỗi session lần đầu, vai trò, xử lý lỗi, làm rõ demo bypass |
| `demon/register.html` | Loại bỏ plaintext, xử lý lỗi storage, liên kết dữ liệu tài khoản |
| `demon/index.html` | Sửa link Khách, hoàn thiện feedback, trạng thái lỗi, tách màn hình Khách nếu cần |
| `demon/sportcoach.html` | Dữ liệu theo người dùng, route 403/404, màn hình còn thiếu, SVG/timer, sửa lỗi CRUD, accessibility |
| `demon/README.md` | Cập nhật trạng thái thực tế, cấu trúc và hướng dẫn chạy |
| `README.md` | Mô tả đúng sản phẩm hiện có và trạng thái hoàn thành |

### 8.2. File mới cần bổ sung theo đề bài

| Nhóm | File/thư mục đề xuất |
|---|---|
| Trang nghiệp vụ | 15 file HTML đúng tên trong `decuong`, hoặc tương đương nếu giảng viên chấp nhận SPA |
| Trang dùng chung | `forgot-password.html`, `profile.html`, `settings.html`, `notifications.html`, `403.html`, `404.html` |
| CSS | `css/style.css`, `css/responsive.css` |
| JavaScript | `js/main.js`, `js/api.js`, `js/modules/` |
| Dữ liệu | `db.json` hoặc mock API/schema tương đương |
| Media | `assets/videos/`, `assets/images/`, `assets/icons/` |
| Minh chứng thiết kế | `design/figma-link.txt`, `design/mockups/` |
| Minh chứng quy trình | `docs/screen-list/`, `docs/team-assignment/`, `docs/ai-usage-report.md` |
| Video | Link hoặc file OBS cho từng màn hình |

### 8.3. File không cần sửa trong giai đoạn kiểm tra

- `decuong`: là tài liệu yêu cầu, không thay đổi.
- Source hiện có: chưa chỉnh sửa ở giai đoạn này.
- Dependency: chưa cài thêm.
- Git: chưa commit, chưa push.

---

**Kết thúc kiểm tra.** Báo cáo này chỉ được tạo để phục vụ rà soát; mọi thay đổi source hoặc triển khai cần chờ xác nhận riêng.
