"""Matte a phone recording of the face (shot on the red background) and crop it like lapflip-v2.

  <comfy venv python> tools/phone-matte.py <loop.mp4> <out_dir>

Input = a one-loop cut from face-trim.py. Output = out_dir/0001.png ... RGBA 850x1280 (straight alpha),
plus out_dir/../<name>-check.jpg (contact sheet on grey) and a report of frames where the head touches
the edge of the phone frame or of the crop.

Key: background = bright red (max(G,B)/R < 0.30). The head is the connected non-red blob nearest the
centre (drops the taskbar, bezel and room), holes filled (eyes, lips), soft edge from the colour ratio.
Crop: one fixed box for the whole loop (no tracking), sized so the median head height is 57% of the frame
height and centred on the head's median centre, like lapflip-v2 (850x1280, head ~57% tall).
"""
import os, sys, subprocess, json
import numpy as np, cv2
from scipy import ndimage as ndi
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
PW, PH = 1080, 1920  # work size (portrait)
OW, OH = 850, 1280
HEAD_FRAC = 0.573

raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vf", f"scale={PW}:{PH}:flags=area", "-f", "rawvideo",
                      "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, PH, PW, 3).copy()
print(len(F), "frames")

ker = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))
alphas, boxes, touch = [], [], []
for i, fr in enumerate(F):
    f = fr.astype(np.float32)
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    q = np.maximum(g, b) / (r + 1.0)
    bg = (q < 0.42) & (r > 60)  # 0.42 also drops the orange glow round blurry pops; skin sits ~0.55+
    dark = np.maximum(np.maximum(r, g), b) < 55  # bezel, taskbar, room shadows: never part of the head blob
    fg = cv2.morphologyEx((~bg & ~dark).astype(np.uint8), cv2.MORPH_OPEN, ker)
    lab, n = ndi.label(fg)
    if n == 0:
        alphas.append(np.zeros((PH, PW), np.float32)); boxes.append(None); continue
    # blob nearest the centre: score = area / (1 + distance of its centroid from centre)
    idx = np.arange(1, n + 1)
    area = ndi.sum(fg, lab, idx)
    cyx = np.array(ndi.center_of_mass(fg, lab, idx))
    dist = np.hypot(cyx[:, 0] - PH * 0.45, cyx[:, 1] - PW / 2) / PH
    k = idx[np.argmax(area * (area > 2000) / (0.05 + dist))]
    m = ndi.binary_fill_holes(lab == k)
    inner = cv2.erode(m.astype(np.uint8), ker).astype(bool)
    outer = cv2.dilate(m.astype(np.uint8), ker).astype(bool)
    soft = np.clip((q - 0.42) / 0.14, 0, 1)
    a = np.where(inner, 1.0, soft * outer).astype(np.float32)
    # despill: edge pixels are part red background; cap red against green/blue there (skin keeps R ~1.5-2x G)
    edge = a < 0.999
    capr = np.minimum(r, 1.55 * np.maximum(g, b) + 8)
    fr = fr.copy(); fr[..., 0] = np.where(edge, capr, r).astype(np.uint8); F[i] = fr
    a = cv2.GaussianBlur(a, (3, 3), 0)
    alphas.append(a)
    ys, xs = np.where(m.any(1))[0], np.where(m.any(0))[0]
    boxes.append((xs[0], ys[0], xs[-1], ys[-1]))
    if xs[0] <= 2 or ys[0] <= 2 or xs[-1] >= PW - 3 or ys[-1] >= PH - 3:
        touch.append(i)

hs = np.array([b[3] - b[1] for b in boxes if b])
cx = np.median([(b[0] + b[2]) / 2 for b in boxes if b])
cy = np.median([(b[1] + b[3]) / 2 for b in boxes if b])
ch = np.median(hs) / HEAD_FRAC
cw = ch * OW / OH
x0, y0 = cx - cw / 2, cy - ch / 2
print(f"head median h {np.median(hs):.0f}px, crop {cw:.0f}x{ch:.0f} at ({x0:.0f},{y0:.0f}) of {PW}x{PH}")
# affine: crop box -> 850x1280; outside the phone frame = transparent
M = np.array([[OW / cw, 0, -x0 * OW / cw], [0, OH / ch, -y0 * OH / ch]], np.float32)
crop_touch = []
for i, (fr, a) in enumerate(zip(F, alphas)):
    rgba = np.dstack([fr, (a * 255 + 0.5).astype(np.uint8)])
    o = cv2.warpAffine(rgba, M, (OW, OH), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
    al = o[..., 3]
    if al[0].max() > 128 or al[-1].max() > 128 or al[:, 0].max() > 128 or al[:, -1].max() > 128:
        crop_touch.append(i)
    Image.fromarray(o).save(os.path.join(out, f"{i + 1:04d}.png"))

# contact sheet on grey
sel = np.linspace(0, len(F) - 1, 12).astype(int)
tiles = []
for i in sel:
    o = np.asarray(Image.open(os.path.join(out, f"{i + 1:04d}.png"))).astype(np.float32) / 255
    t = o[..., :3] * o[..., 3:] + 0.5 * (1 - o[..., 3:])
    tiles.append(cv2.resize((t * 255).astype(np.uint8), (OW // 4, OH // 4), interpolation=cv2.INTER_AREA))
sheet = np.vstack([np.hstack(tiles[j:j + 6]) for j in (0, 6)])
name = os.path.basename(os.path.normpath(out))
Image.fromarray(sheet).save(os.path.join(os.path.dirname(os.path.normpath(out)), f"{name}-check.jpg"), quality=88)
print(json.dumps({"touches_phone_frame": touch, "touches_crop": crop_touch}))
