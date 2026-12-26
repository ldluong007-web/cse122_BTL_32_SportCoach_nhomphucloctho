"""Generate <=10s dark-studio 3D human exercise MP4 videos from Nano Banana pose sheets."""
import math
import os
import subprocess
import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
POSES_DIR = os.path.join(ROOT_DIR, "demon", "assets", "poses")
OUT_DIR = os.path.join(ROOT_DIR, "demon", "assets", "videos")
os.makedirs(OUT_DIR, exist_ok=True)

W, H = 640, 360
STAGE_W, STAGE_H = 448, 320
FPS = 24

SPECS = [
    ("v1", "JUMPING JACKS", "jumpingJacks", 8, 1.1, "3x15", "core"),
    ("v2", "SQUAT CHUAN", "squat", 9, 1.8, "3x12", "legs"),
    ("v3", "LUNGE XEN KE", "lunge", 9, 2.0, "3x10", "legs"),
    ("v4", "NANG CAO DUI", "highKnees", 8, 1.0, "3x20", "legs"),
    ("v5", "XOAY KHOP VAI", "armCircles", 8, 1.6, "2x10", "arms"),
    ("v6", "CHONG DAY", "pushUp", 10, 2.0, "3x10", "arms"),
    ("v7", "VAN MINH", "torsoTwist", 8, 1.6, "3x12", "core"),
    ("v8", "BAT NHAY TAI CHO", "verticalJump", 8, 1.3, "4x8", "legs"),
    ("v9", "SQUAT CHAM", "squat", 10, 2.4, "3x10", "legs"),
    ("v10", "NANG DUI TANG TOC", "highKnees", 8, 0.8, "3x25", "legs"),
    ("v11", "JACKS BIEN THE", "jumpingJacks", 9, 0.9, "3x15", "core"),
    ("v12", "THA LONG THO SAU", "torsoTwist", 8, 2.2, "2x8", "core"),
]

try:
    FONT_BIG = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 22)
    FONT_SM = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 12)
except Exception:
    FONT_BIG = ImageFont.load_default()
    FONT_SM = ImageFont.load_default()

def ease_io(t):
    return 2*t*t if t < 0.5 else 1 - ((-2*t + 2)**2) / 2

def load_pose_pair(anim_key):
    path = os.path.join(POSES_DIR, f"{anim_key}.jpg")
    im = Image.open(path).convert("RGB")
    iw, ih = im.size
    half = iw // 2
    # Crop left and right panels with slight inner margin to avoid center seam
    pad_x = int(half * 0.03)
    left = im.crop((pad_x, 0, half - pad_x, ih))
    right = im.crop((half + pad_x, 0, iw - pad_x, ih))
    left = left.resize((STAGE_W, STAGE_H), Image.Resampling.LANCZOS)
    right = right.resize((STAGE_W, STAGE_H), Image.Resampling.LANCZOS)
    return left, right

def make_overlay_bg():
    img = Image.new("RGB", (W, H), (20, 23, 28))
    d = ImageDraw.Draw(img)
    # Right-side glass anatomy panel
    d.rounded_rectangle([466, 20, 620, 340], radius=18, fill=(26, 30, 36), outline=(72, 78, 86), width=2)
    d.rounded_rectangle([478, 122, 608, 294], radius=14, fill=(44, 26, 18), outline=(244, 99, 46), width=2)
    return img

BASE_BG = make_overlay_bg()
PAIR_CACHE = {}

def render_frame(vid_id, title, anim_key, sets_label, muscle, blend_alpha, progress_frac):
    if anim_key not in PAIR_CACHE:
        PAIR_CACHE[anim_key] = load_pose_pair(anim_key)
    left, right = PAIR_CACHE[anim_key]
    stage = Image.blend(left, right, blend_alpha)

    img = BASE_BG.copy()
    img.paste(stage, (12, 20))
    d = ImageDraw.Draw(img)
    # Subtle border around 3D human stage
    d.rounded_rectangle([12, 20, 12 + STAGE_W, 20 + STAGE_H], radius=14, outline=(52, 58, 66), width=2)

    # Top-left label badge
    d.rounded_rectangle([24, 30, 226, 74], radius=10, fill=(16, 19, 24))
    d.text((34, 36), title, fill=(238, 244, 236), font=FONT_SM)
    d.text((34, 53), "SPORTCOACH 3D STUDIO", fill=(163, 230, 53), font=FONT_SM)

    # Right panel: muscle anatomy + sets badge
    d.text((488, 36), "NHOM CO CHINH", fill=(175, 185, 195), font=FONT_SM)
    cx, cy = 543, 178
    d.rounded_rectangle([cx-24, cy-34, cx+24, cy+26], radius=12, fill=(140, 146, 155))
    d.line([cx-28, cy-26, cx-38, cy+16], fill=(130, 136, 145), width=8)
    d.line([cx+28, cy-26, cx+38, cy+16], fill=(130, 136, 145), width=8)
    if muscle == "core":
        d.rounded_rectangle([cx-13, cy-12, cx+13, cy+18], radius=5, fill=(244, 99, 46), outline=(255, 195, 110), width=2)
    elif muscle == "legs":
        d.rounded_rectangle([cx-18, cy+22, cx-4, cy+44], radius=4, fill=(244, 99, 46))
        d.rounded_rectangle([cx+4, cy+22, cx+18, cy+44], radius=4, fill=(244, 99, 46))
    else:
        d.rounded_rectangle([cx-22, cy-28, cx+22, cy-8], radius=6, fill=(244, 99, 46), outline=(255, 195, 110), width=2)

    d.text((516, 248), sets_label, fill=(255, 255, 255), font=FONT_BIG)

    # Bottom progress bar
    d.rounded_rectangle([484, 310, 602, 318], radius=4, fill=(45, 52, 60))
    pw = max(8, int(118 * progress_frac))
    d.rounded_rectangle([484, 310, 484 + pw, 318], radius=4, fill=(244, 99, 46))
    return img

ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()

for vid_id, title, anim_key, dur, tempo, sets_label, muscle in SPECS:
    out_mp4 = os.path.join(OUT_DIR, f"{vid_id}.mp4")
    total_frames = dur * FPS
    cmd = [
        ffmpeg_exe, "-y",
        "-f", "rawvideo", "-vcodec", "rawvideo",
        "-s", f"{W}x{H}", "-pix_fmt", "rgb24", "-r", str(FPS),
        "-i", "-",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "fast", "-movflags", "+faststart",
        out_mp4
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for fi in range(total_frames):
        t = fi / FPS
        # Oscillate smoothly 0 -> 1 -> 0 per tempo cycle
        phase = (t % tempo) / tempo
        tri = 2 * phase if phase < 0.5 else 2 * (1 - phase)
        alpha = ease_io(tri)
        im = render_frame(vid_id, title, anim_key, sets_label, muscle, alpha, (fi + 1) / total_frames)
        proc.stdin.write(im.tobytes())
    proc.stdin.close()
    proc.wait()
    print(f"GENERATED {vid_id}.mp4 ({dur}s, {os.path.getsize(out_mp4)} bytes)")
