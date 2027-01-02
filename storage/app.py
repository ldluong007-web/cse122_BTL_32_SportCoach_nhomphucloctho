"""MinIO storage API for SportCoach lecture videos, student submissions, and grading results."""

from datetime import datetime, timedelta, timezone
import hashlib
import io
import json
import os
import re
from typing import Any
import urllib.error
import urllib.request

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, Header, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from minio import Minio
from minio.error import S3Error
from pydantic import BaseModel, Field

load_dotenv()

MINIO_ENDPOINT = os.getenv("MINIO_ENDPOINT", "localhost:9000")
MINIO_ACCESS_KEY = os.getenv("MINIO_ACCESS_KEY", "sportcoach")
MINIO_SECRET_KEY = os.getenv("MINIO_SECRET_KEY", "sportcoach123")
MINIO_SECURE = os.getenv("MINIO_SECURE", "false").lower() == "true"

BUCKET_LECTURES = os.getenv("MINIO_BUCKET_LECTURES", "sportcoach-lectures")
BUCKET_SUBMISSIONS = os.getenv("MINIO_BUCKET_SUBMISSIONS", "sportcoach-submissions")
BUCKET_RESULTS = os.getenv("MINIO_BUCKET_RESULTS", "sportcoach-results")
ALLOWED_BUCKETS = {BUCKET_LECTURES, BUCKET_SUBMISSIONS, BUCKET_RESULTS}
POLICY_KEY = "_policy.json"
PRESIGN_EXPIRY = timedelta(hours=int(os.getenv("PRESIGN_EXPIRY_HOURS", "12")))

app = FastAPI(title="SportCoach MinIO Storage API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_minio_client() -> Minio:
    """Create a configured MinIO client instance."""
    return Minio(
        MINIO_ENDPOINT,
        access_key=MINIO_ACCESS_KEY,
        secret_key=MINIO_SECRET_KEY,
        secure=MINIO_SECURE,
    )


def ensure_buckets(client: Minio) -> None:
    """Ensure all required SportCoach buckets exist in MinIO."""
    for bucket in ALLOWED_BUCKETS:
        if not client.bucket_exists(bucket):
            client.make_bucket(bucket)


def slugify(text: str) -> str:
    """Sanitize a string for safe use inside MinIO object keys."""
    cleaned = re.sub(r"[^a-zA-Z0-9._-]+", "_", text.strip())
    return cleaned.strip("._") or "item"


def presign_get(client: Minio, bucket: str, key: str) -> str:
    """Generate a temporary presigned GET URL for an object."""
    return client.presigned_get_object(bucket, key, expires=PRESIGN_EXPIRY)


def find_duplicate_submission(client: Minio, file_hash: str) -> list[str]:
    """Return existing submission object keys that share the same SHA-256 hash."""
    matches: list[str] = []
    for obj in client.list_objects(BUCKET_SUBMISSIONS, recursive=True):
        if obj.object_name.endswith(".json"):
            continue
        stat = client.stat_object(BUCKET_SUBMISSIONS, obj.object_name)
        meta_hash = (stat.metadata or {}).get("x-amz-meta-sha256", "")
        if meta_hash == file_hash:
            matches.append(obj.object_name)
    return matches


def read_json_object(client: Minio, bucket: str, key: str) -> dict[str, Any]:
    """Read and parse a JSON object from MinIO."""
    resp = client.get_object(bucket, key)
    try:
        return json.loads(resp.read().decode("utf-8"))
    finally:
        resp.close()
        resp.release_conn()


def write_json_object(client: Minio, bucket: str, key: str, payload: dict[str, Any]) -> None:
    """Serialize and store a JSON object in MinIO."""
    raw = json.dumps(payload, ensure_ascii=False, indent=2).encode("utf-8")
    client.put_object(
        bucket,
        key,
        io.BytesIO(raw),
        length=len(raw),
        content_type="application/json; charset=utf-8",
    )


class GradingResultPayload(BaseModel):
    """Schema for teacher grading results stored alongside student submissions."""

    submission_id: str
    student: str
    class_name: str = "10A1"
    video_id: str = ""
    week_id: str = ""
    submission_key: str = ""
    scores: dict[str, float] = Field(default_factory=dict)
    total: float
    grade_label: str = ""
    comment: str = ""
    teacher: str = ""
    is_duplicate: bool = False


class RetentionPolicyPayload(BaseModel):
    """Schema for auto-delete retention policy on graded submissions."""

    enabled: bool = False
    retention_days: int = Field(default=30, ge=1, le=3650)
    delete_video_too: bool = True


def load_retention_policy(client: Minio) -> dict[str, Any]:
    """Read retention policy from sportcoach-results/_policy.json or return defaults."""
    try:
        return read_json_object(client, BUCKET_RESULTS, POLICY_KEY)
    except Exception:
        return {
            "enabled": False,
            "retention_days": 30,
            "delete_video_too": True,
            "updated_at": None,
        }


@app.get("/api/health")
def health() -> dict[str, Any]:
    """Verify MinIO connectivity and return bucket readiness."""
    try:
        client = get_minio_client()
        ensure_buckets(client)
        buckets = {b: client.bucket_exists(b) for b in sorted(ALLOWED_BUCKETS)}
        return {"status": "ok", "endpoint": MINIO_ENDPOINT, "buckets": buckets}
    except Exception as exc:
        raise HTTPException(status_code=503, detail=f"MinIO unavailable: {exc}") from exc


@app.post("/api/lectures/upload")
async def upload_lecture(
    file: UploadFile = File(...),
    title: str = Form(...),
    category: str = Form("Điền kinh"),
    level: str = Form("Cơ bản"),
    teacher: str = Form("Giáo viên"),
    week_id: str = Form(""),
) -> dict[str, Any]:
    """Upload a teacher lecture video and store its metadata JSON in MinIO."""
    data = await file.read()
    if not data:
        raise HTTPException(status_code=400, detail="Empty file")

    client = get_minio_client()
    ensure_buckets(client)

    ts = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
    safe_name = slugify(file.filename or "lecture.mp4")
    key = f"{slugify(category)}/{ts}_{safe_name}"
    sha256 = hashlib.sha256(data).hexdigest()

    client.put_object(
        BUCKET_LECTURES,
        key,
        io.BytesIO(data),
        length=len(data),
        content_type=file.content_type or "video/mp4",
        metadata={"sha256": sha256, "teacher": teacher, "title": title},
    )

    meta = {
        "key": key,
        "bucket": BUCKET_LECTURES,
        "fileName": file.filename or safe_name,
        "size": len(data),
        "sha256": sha256,
        "title": title,
        "category": category,
        "level": level,
        "teacher": teacher,
        "weekId": week_id,
        "uploadedAt": datetime.now(timezone.utc).isoformat(),
    }
    write_json_object(client, BUCKET_LECTURES, f"{key}.meta.json", meta)
    meta["url"] = presign_get(client, BUCKET_LECTURES, key)
    return meta


@app.get("/api/lectures")
def list_lectures() -> list[dict[str, Any]]:
    """List uploaded lecture videos with fresh presigned playback URLs."""
    client = get_minio_client()
    ensure_buckets(client)
    items: list[dict[str, Any]] = []
    for obj in client.list_objects(BUCKET_LECTURES, recursive=True):
        if obj.object_name.endswith(".meta.json"):
            meta = read_json_object(client, BUCKET_LECTURES, obj.object_name)
            meta["url"] = presign_get(client, BUCKET_LECTURES, meta["key"])
            items.append(meta)
    items.sort(key=lambda x: x.get("uploadedAt", ""), reverse=True)
    return items


@app.post("/api/submissions/upload")
async def upload_submission(
    file: UploadFile = File(...),
    student: str = Form(...),
    class_name: str = Form("10A1"),
    video_id: str = Form(""),
    week_id: str = Form(""),
    student_note: str = Form(""),
) -> dict[str, Any]:
    """Upload a student exercise video, compute SHA-256, and flag duplicates."""
    data = await file.read()
    if not data:
        raise HTTPException(status_code=400, detail="Empty file")

    client = get_minio_client()
    ensure_buckets(client)

    sha256 = hashlib.sha256(data).hexdigest()
    duplicates = find_duplicate_submission(client, sha256)

    ts = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
    safe_name = slugify(file.filename or "submission.mp4")
    key = f"{slugify(class_name)}/{slugify(student)}/{ts}_{safe_name}"

    client.put_object(
        BUCKET_SUBMISSIONS,
        key,
        io.BytesIO(data),
        length=len(data),
        content_type=file.content_type or "video/mp4",
        metadata={"sha256": sha256, "student": student, "class": class_name},
    )

    meta = {
        "key": key,
        "bucket": BUCKET_SUBMISSIONS,
        "fileName": file.filename or safe_name,
        "size": len(data),
        "sha256": sha256,
        "isDuplicate": len(duplicates) > 0,
        "duplicateOf": duplicates,
        "student": student,
        "className": class_name,
        "videoId": video_id,
        "weekId": week_id,
        "studentNote": student_note,
        "uploadedAt": datetime.now(timezone.utc).isoformat(),
    }
    write_json_object(client, BUCKET_SUBMISSIONS, f"{key}.meta.json", meta)
    meta["url"] = presign_get(client, BUCKET_SUBMISSIONS, key)
    return meta


@app.get("/api/submissions")
def list_submissions() -> list[dict[str, Any]]:
    """List student exercise submissions with presigned URLs and duplicate info."""
    client = get_minio_client()
    ensure_buckets(client)
    items: list[dict[str, Any]] = []
    for obj in client.list_objects(BUCKET_SUBMISSIONS, recursive=True):
        if obj.object_name.endswith(".meta.json"):
            meta = read_json_object(client, BUCKET_SUBMISSIONS, obj.object_name)
            meta["url"] = presign_get(client, BUCKET_SUBMISSIONS, meta["key"])
            items.append(meta)
    items.sort(key=lambda x: x.get("uploadedAt", ""), reverse=True)
    return items


@app.post("/api/results/{submission_id}")
def save_result(submission_id: str, payload: GradingResultPayload) -> dict[str, Any]:
    """Save or update a grading result JSON object in sportcoach-results."""
    client = get_minio_client()
    ensure_buckets(client)
    key = f"{slugify(submission_id)}.json"
    record = payload.model_dump()
    record["savedAt"] = datetime.now(timezone.utc).isoformat()
    record["bucket"] = BUCKET_RESULTS
    record["key"] = key
    write_json_object(client, BUCKET_RESULTS, key, record)
    return record


@app.get("/api/results")
def list_results() -> list[dict[str, Any]]:
    """List all grading results stored in MinIO."""
    client = get_minio_client()
    ensure_buckets(client)
    results: list[dict[str, Any]] = []
    for obj in client.list_objects(BUCKET_RESULTS, recursive=True):
        if obj.object_name.endswith(".json") and obj.object_name != POLICY_KEY:
            results.append(read_json_object(client, BUCKET_RESULTS, obj.object_name))
    results.sort(key=lambda x: x.get("savedAt", ""), reverse=True)
    return results


@app.get("/api/objects/presign")
def presign_object(
    bucket: str = Query(...),
    key: str = Query(...),
) -> dict[str, str]:
    """Return a fresh presigned URL for playback or download."""
    if bucket not in ALLOWED_BUCKETS:
        raise HTTPException(status_code=400, detail="Invalid bucket")
    client = get_minio_client()
    try:
        client.stat_object(bucket, key)
    except S3Error as exc:
        raise HTTPException(status_code=404, detail="Object not found") from exc
    return {"bucket": bucket, "key": key, "url": presign_get(client, bucket, key)}


@app.delete("/api/objects")
def delete_object(
    bucket: str = Query(...),
    key: str = Query(...),
) -> dict[str, str]:
    """Delete an object (and its .meta.json sidecar if present) from MinIO."""
    if bucket not in ALLOWED_BUCKETS:
        raise HTTPException(status_code=400, detail="Invalid bucket")
    client = get_minio_client()
    client.remove_object(bucket, key)
    try:
        client.remove_object(bucket, f"{key}.meta.json")
    except S3Error:
        pass
    return {"status": "deleted", "bucket": bucket, "key": key}


@app.get("/api/admin/overview")
def admin_overview() -> dict[str, Any]:
    """Return bucket counts, total storage bytes, and current retention policy."""
    client = get_minio_client()
    ensure_buckets(client)
    bucket_stats: dict[str, dict[str, int]] = {}
    total_bytes = 0
    total_objects = 0

    for b in sorted(ALLOWED_BUCKETS):
        count = 0
        size = 0
        for obj in client.list_objects(b, recursive=True):
            if obj.object_name.endswith(".meta.json") or obj.object_name == POLICY_KEY:
                continue
            count += 1
            size += int(obj.size or 0)
        bucket_stats[b] = {"count": count, "bytes": size}
        total_objects += count
        total_bytes += size

    return {
        "endpoint": MINIO_ENDPOINT,
        "totalObjects": total_objects,
        "totalBytes": total_bytes,
        "buckets": bucket_stats,
        "policy": load_retention_policy(client),
    }


@app.get("/api/admin/retention")
def get_retention() -> dict[str, Any]:
    """Get auto-delete retention policy for graded submissions."""
    client = get_minio_client()
    ensure_buckets(client)
    return load_retention_policy(client)


@app.put("/api/admin/retention")
def update_retention(payload: RetentionPolicyPayload) -> dict[str, Any]:
    """Save auto-delete retention policy to MinIO."""
    client = get_minio_client()
    ensure_buckets(client)
    policy = payload.model_dump()
    policy["updated_at"] = datetime.now(timezone.utc).isoformat()
    write_json_object(client, BUCKET_RESULTS, POLICY_KEY, policy)
    return policy


@app.post("/api/admin/cleanup")
def run_retention_cleanup(
    days: int | None = Query(default=None, ge=1, le=3650),
    delete_video_too: bool | None = Query(default=None),
    dry_run: bool = Query(default=False),
) -> dict[str, Any]:
    """Delete graded results (and optionally their submission videos) older than retention_days."""
    client = get_minio_client()
    ensure_buckets(client)
    policy = load_retention_policy(client)
    eff_days = days if days is not None else int(policy.get("retention_days", 30))
    eff_del_video = delete_video_too if delete_video_too is not None else bool(policy.get("delete_video_too", True))
    cutoff = datetime.now(timezone.utc) - timedelta(days=eff_days)

    expired: list[dict[str, Any]] = []
    for obj in client.list_objects(BUCKET_RESULTS, recursive=True):
        if not obj.object_name.endswith(".json") or obj.object_name == POLICY_KEY:
            continue
        rec = read_json_object(client, BUCKET_RESULTS, obj.object_name)
        saved_raw = rec.get("savedAt")
        if not saved_raw:
            continue
        try:
            saved_dt = datetime.fromisoformat(saved_raw.replace("Z", "+00:00"))
        except ValueError:
            continue
        if saved_dt < cutoff:
            item_info = {
                "submission_id": rec.get("submission_id"),
                "student": rec.get("student"),
                "result_key": obj.object_name,
                "submission_key": rec.get("submission_key", ""),
                "savedAt": saved_raw,
            }
            if not dry_run:
                client.remove_object(BUCKET_RESULTS, obj.object_name)
                sub_key = rec.get("submission_key")
                if eff_del_video and sub_key:
                    try:
                        client.remove_object(BUCKET_SUBMISSIONS, sub_key)
                        client.remove_object(BUCKET_SUBMISSIONS, f"{sub_key}.meta.json")
                    except S3Error:
                        pass
            expired.append(item_info)

    return {
        "dry_run": dry_run,
        "retention_days": eff_days,
        "delete_video_too": eff_del_video,
        "deleted_count": len(expired),
        "items": expired,
    }


class AIChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000)
    system: str = Field(default="Bạn là trợ lý giáo dục thể chất SportCoach, trả lời ngắn gọn bằng tiếng Việt.")
    history: list[dict[str, str]] = Field(default_factory=list)
    provider: str | None = None
    model: str | None = None


@app.post("/api/ai/chat")
def ai_chat(req: AIChatRequest) -> dict[str, Any]:
    """Proxy chatbot requests using the Admin-configured server-side API key from .env."""
    provider = (req.provider or os.getenv("AI_PROVIDER", "gemini")).strip().lower()
    gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
    openai_key = os.getenv("OPENAI_API_KEY", "").strip()

    if provider == "gemini" and gemini_key:
        model = (req.model or os.getenv("GEMINI_MODEL", "gemini-2.5-flash")).strip()
        contents = []
        for h in req.history[-8:]:
            role = "model" if h.get("role") == "assistant" else "user"
            txt = (h.get("text") or "").strip()
            if txt:
                contents.append({"role": role, "parts": [{"text": txt}]})
        contents.append({"role": "user", "parts": [{"text": req.message}]})
        payload = {
            "systemInstruction": {"parts": [{"text": req.system}]},
            "contents": contents,
            "generationConfig": {"temperature": 0.6, "maxOutputTokens": 600},
        }
        endpoints = [
            f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={gemini_key}",
            f"https://aiplatform.googleapis.com/v1/publishers/google/models/{model}:generateContent?key={gemini_key}",
        ]
        last_exc: Exception | None = None
        for url in endpoints:
            http_req = urllib.request.Request(
                url,
                data=json.dumps(payload).encode("utf-8"),
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            try:
                with urllib.request.urlopen(http_req, timeout=25) as resp:
                    data = json.loads(resp.read().decode("utf-8"))
                reply = data["candidates"][0]["content"]["parts"][0]["text"].strip()
                return {"reply": reply, "provider": "gemini", "model": model}
            except Exception as exc:
                last_exc = exc
        raise HTTPException(status_code=502, detail=f"Gemini API error: {last_exc}") from last_exc

    if openai_key:
        base_url = os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1").rstrip("/")
        model = (req.model or os.getenv("OPENAI_MODEL", "gpt-4o-mini")).strip()
        messages = [{"role": "system", "content": req.system}]
        for h in req.history[-8:]:
            role = "assistant" if h.get("role") == "assistant" else "user"
            txt = (h.get("text") or "").strip()
            if txt:
                messages.append({"role": role, "content": txt})
        messages.append({"role": "user", "content": req.message})
        http_req = urllib.request.Request(
            f"{base_url}/chat/completions",
            data=json.dumps({"model": model, "messages": messages, "temperature": 0.6, "max_tokens": 600}).encode("utf-8"),
            headers={"Content-Type": "application/json", "Authorization": f"Bearer {openai_key}"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(http_req, timeout=25) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            reply = data["choices"][0]["message"]["content"].strip()
            return {"reply": reply, "provider": "openai", "model": model}
        except Exception as exc:
            raise HTTPException(status_code=502, detail=f"OpenAI API error: {exc}") from exc

    raise HTTPException(status_code=503, detail="Chưa cấu hình GEMINI_API_KEY hoặc OPENAI_API_KEY trên server.")
