# SportCoach — Không gian lưu trữ MinIO

Hệ thống lưu trữ đối tượng (Object Storage) bằng **MinIO** cho:
- `sportcoach-lectures`: Video bài giảng của giáo viên (kèm file `.meta.json`).
- `sportcoach-submissions`: Video bài tập học sinh gửi lên (tự động tính mã băm `SHA-256` để phát hiện trùng lặp video sai quy định).
- `sportcoach-results`: Kết quả chấm điểm 4 tiêu chí, điểm tổng và nhận xét của giáo viên (lưu dạng JSON theo từng `submission_id`).

## 1. Khởi chạy MinIO bằng Docker

```powershell
cd storage
docker compose up -d
```

- **MinIO API:** `http://localhost:9000`
- **MinIO Console UI:** `http://localhost:9001` (tài khoản mặc định: `sportcoach` / `sportcoach123`)

## 2. Chạy API kết nối (`FastAPI`)

```powershell
cd storage
python -m pip install -r requirements.txt
uvicorn app:app --reload --port 8080
```

Kiểm tra nhanh trạng thái kết nối:
- Mở `http://localhost:8080/api/health` hoặc `http://localhost:8080/docs` (Swagger UI).

## 3. Tích hợp với giao diện `demon/sportcoach.html`

- Khi API tại `http://localhost:8080/api` hoạt động, thanh trạng thái trên cùng của `demon/sportcoach.html` sẽ chuyển sang **MinIO Online**.
- Video bài giảng (mục **Thư viện động tác**), video bài nộp học sinh (mục **Giám sát & Kiểm tra**) và kết quả chấm điểm (mục **Chấm điểm kỹ thuật**) sẽ tự động đồng bộ lên 3 bucket của MinIO.
- Nếu chưa bật MinIO/API, giao diện tự động chuyển về chế độ **Lưu cục bộ** (`localStorage`) mà không làm gián đoạn thao tác.
