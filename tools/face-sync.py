"""Find where a phone recording of the face lines up with the source loop.

  python tools/face-sync.py <recording.MOV> [source.mov ...]

Measures the head's size per frame (sqrt of non-red / opaque area) in the recording and in each source clip,
resamples the recording to 24 fps, then slides it along the (looping) source and reports the best match
(Pearson correlation of the size curves, slow camera drift removed). Prints: source, best source frame for the
recording's frame 0, correlation, and how many whole loops the recording covers.
"""
import subprocess, sys, json
import numpy as np

W, H = 96, 96  # tiny frames are plenty for a size curve


def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                          "stream=avg_frame_rate,pix_fmt", "-of", "json", path], capture_output=True, text=True).stdout
    s = json.loads(out)["streams"][0]
    n, d = s["avg_frame_rate"].split("/")
    return float(n) / float(d), "a" in s["pix_fmt"].replace("yuv", "")


def frames(path, alpha):
    fmt = "rgba" if alpha else "rgb24"
    ch = 4 if alpha else 3
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", f"scale={W}:{H}:flags=area", "-f", "rawvideo",
                          "-pix_fmt", fmt, "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W, ch).astype(np.float32)


def size_curve(path):
    fps, alpha = probe(path)
    f = frames(path, alpha)
    if alpha:
        m = f[..., 3] > 128
    else:
        r, g = f[..., 0], f[..., 1]
        m = ~((r > 120) & (g < 0.45 * r))  # not red background
        m[:, int(H * 0.9):, :] = False     # drop the bottom strip (taskbar)
        m[:, :int(H * 0.04), :] = False    # and the top bezel
        m[:, :, :int(W * 0.04)] = False
        m[:, :, int(W * 0.96):] = False
    return fps, np.sqrt(m.reshape(len(m), -1).sum(1))


def detrend(x, fps, sec=1.5):
    k = max(3, int(fps * sec) | 1)
    pad = np.pad(x, k // 2, mode="edge")
    return x - np.convolve(pad, np.ones(k) / k, mode="valid")


rec = sys.argv[1]
srcs = sys.argv[2:]
rfps, rc = size_curve(rec)
t = np.arange(0, len(rc) / rfps, 1 / 24)
r24 = np.interp(t * rfps, np.arange(len(rc)), rc)
rd = detrend(r24, 24)
print(f"{rec}: {len(rc)} frames @ {rfps:.3f} fps -> {len(r24)} @ 24")
for s in srcs:
    _, sc = size_curve(s)
    sd = detrend(sc, 24)
    n = len(sc)
    idx = np.arange(len(rd))
    best = (-2, 0)
    for off in range(n):
        c = np.corrcoef(rd, sd[(idx + off) % n])[0, 1]
        if c > best[0]:
            best = (c, off)
    print(f"  {s.split('/')[-1]}: start at source frame {best[1]} (of {n}), corr {best[0]:.3f}, covers {len(r24)/n:.2f} loops")
