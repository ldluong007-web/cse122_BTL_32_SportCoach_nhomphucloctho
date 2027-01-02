"""Upload the 12 generated <=10s studio exercise MP4s to MinIO bucket `sportcoach-lectures`."""
import os
import requests

API_URL = os.getenv("SPORTCOACH_API", "http://localhost:8080/api")
VID_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "demon", "assets", "videos")

LECTURES = [
    ("v1", "Nhảy tay chân — Jumping Jacks", "Thể dục cơ bản", "Cơ bản"),
    ("v2", "Ngồi xổm đứng lên — Squat chuẩn", "Thể lực", "Cơ bản"),
    ("v3", "Chùng chân trước — Lunge xen kẽ", "Thể lực", "Trung bình"),
    ("v4", "Nâng cao đùi tại chỗ", "Điền kinh", "Cơ bản"),
    ("v5", "Xoay khớp vai — khởi động vai", "Khởi động", "Cơ bản"),
    ("v6", "Chống đẩy đúng tư thế", "Thể lực", "Nâng cao"),
    ("v7", "Vặn mình sang hai bên", "Thể dục cơ bản", "Cơ bản"),
    ("v8", "Bật nhảy tại chỗ — vertical jump", "Điền kinh", "Trung bình"),
    ("v9", "Squat nhịp chậm kiểm soát", "Thể lực", "Nâng cao"),
    ("v10", "Nâng cao đùi tăng tốc dần", "Điền kinh", "Nâng cao"),
    ("v11", "Jumping Jacks chạm gối biến thể", "Thể dục cơ bản", "Trung bình"),
    ("v12", "Thả lỏng vặn mình + thở sâu", "Thả lỏng", "Cơ bản"),
]

def main():
    health = requests.get(f"{API_URL}/health", timeout=3)
    health.raise_for_status()
    for vid_id, title, cat, level in LECTURES:
        path = os.path.join(VID_DIR, f"{vid_id}.mp4")
        with open(path, "rb") as f:
            res = requests.post(
                f"{API_URL}/lectures/upload",
                files={"file": (f"{vid_id}.mp4", f, "video/mp4")},
                data={"title": title, "category": cat, "level": level, "teacher": "Trần Minh Đức"},
                timeout=30,
            )
            res.raise_for_status()
            print(f"UPLOADED {vid_id}.mp4 -> {res.json().get('key')}")

if __name__ == "__main__":
    main()
