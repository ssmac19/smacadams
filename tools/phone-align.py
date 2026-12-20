"""Line a matted phone take up with its source clip: same frame 0 and the same framing, so the two can be blended.

  <comfy venv python> tools/phone-align.py <phone_rgba_dir> <source_rgba_dir> <offset> <out_dir>

phone_rgba_dir = phone-matte.py output (RGBA 850x1280). source_rgba_dir = the source clip as RGBA 850x1280 PNGs
(face-depth.py leaves lapflip-v2's in <workdir>/rgba). offset = source frame that phone loop frame 0 shows
(from face-sync + face-trim; 1507 -> 165). One global scale + shift for the whole loop (no tracking), fitted to the
matte bounding boxes and refined by matte overlap (IoU). The offset is re-checked +-4 frames. Writes out_dir/0001.png...
in source order (out frame j = source frame j) and prints the fit + mean IoU.
"""
import os, sys, glob
import numpy as np, cv2
from PIL import Image

ph_dir, src_dir, off0, out = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
os.makedirs(out, exist_ok=True)
ph_files = sorted(glob.glob(os.path.join(ph_dir, "*.png")))
src_files = sorted(glob.glob(os.path.join(src_dir, "*.png")))
n = len(src_files)
assert len(ph_files) == n, (len(ph_files), n)
W, H = 850, 1280
q = 4  # fit at quarter size


def alpha(f):
    a = np.asarray(Image.open(f))[..., 3]
    return cv2.resize(a, (W // q, H // q), interpolation=cv2.INTER_AREA).astype(np.float32) / 255


PA = np.stack([alpha(f) for f in ph_files])
SA = np.stack([alpha(f) for f in src_files])


def bbox(a):
    ys, xs = np.where((a > 0.5).any(1))[0], np.where((a > 0.5).any(0))[0]
    return xs[0], ys[0], xs[-1], ys[-1]


def clipped(a):
    m = a > 0.5
    return m[0].any() or m[-1].any() or m[:, 0].any() or m[:, -1].any()


def fit(off):
    ss, cs = [], []
    for k in range(n):
        p, s = PA[k], SA[(k + off) % n]
        if clipped(p) or clipped(s) or p.max() < 0.5 or s.max() < 0.5:
            continue
        px0, py0, px1, py1 = bbox(p); sx0, sy0, sx1, sy1 = bbox(s)
        sc = np.sqrt(((sx1 - sx0) / max(px1 - px0, 1)) * ((sy1 - sy0) / max(py1 - py0, 1)))
        ss.append(sc); cs.append((((sx0 + sx1) - sc * (px0 + px1)) / 2, ((sy0 + sy1) - sc * (py0 + py1)) / 2))
    sc = float(np.median(ss)); tx, ty = np.median(np.array(cs), 0)
    return sc, float(tx), float(ty)


def iou(off, sc, tx, ty, step=6):
    M = np.array([[sc, 0, tx], [0, sc, ty]], np.float32)
    v = []
    for k in range(0, n, step):
        p = cv2.warpAffine(PA[k], M, (W // q, H // q), flags=cv2.INTER_LINEAR) > 0.5
        s = SA[(k + off) % n] > 0.5
        v.append((p & s).sum() / max((p | s).sum(), 1))
    return float(np.mean(v))


best = None
for off in range(off0 - 4, off0 + 5):
    sc, tx, ty = fit(off)
    # refine scale/shift by overlap
    for _ in range(2):
        for dsc in np.linspace(-0.04, 0.04, 9):
            for dx in (-3, -1.5, 0, 1.5, 3):
                for dy in (-3, -1.5, 0, 1.5, 3):
                    v = iou(off, sc * (1 + dsc), tx + dx, ty + dy, step=12)
                    if best is None or v > best[0]:
                        best = (v, off, sc * (1 + dsc), tx + dx, ty + dy)
        if best[1] == off:
            sc, tx, ty = best[2:]
v, off, sc, tx, ty = best
full = iou(off, sc, tx, ty, step=1)
print(f"offset {off}, scale {sc:.4f}, shift ({tx * q:.1f}, {ty * q:.1f}) px, mean matte IoU {full:.3f}")
M = np.array([[sc, 0, tx * q], [0, sc, ty * q]], np.float32)
for j in range(n):
    k = (j - off) % n
    rgba = np.asarray(Image.open(ph_files[k]))
    o = cv2.warpAffine(rgba, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
    Image.fromarray(o).save(os.path.join(out, f"{j + 1:04d}.png"))
print("wrote", out)
