"""Motion track of the face clip, so the page's camera can react to the clip's own pops.

  python tools/face-motion.py <rgba_dir> <out.json>

Per frame (24 fps): s = head size (sqrt of matte area) / its median, x/y = matte centre (0..1 of the 850x1280 frame).
The page reads s and its rate of change (pops = big jumps) at the video's current frame.
"""
import sys, glob, json
import numpy as np
from PIL import Image

files = sorted(glob.glob(sys.argv[1] + "/*.png"))
s, x, y = [], [], []
for f in files:
    a = np.asarray(Image.open(f).reduce(4))[..., 3].astype(np.float32) / 255
    m = a.sum()
    s.append(np.sqrt(m))
    ys, xs = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    x.append(float((a * xs).sum() / max(m, 1) / a.shape[1]))
    y.append(float((a * ys).sum() / max(m, 1) / a.shape[0]))
s = np.array(s) / np.median(s)
json.dump({"fps": 24, "n": len(files), "s": [round(float(v), 4) for v in s],
           "x": [round(v, 4) for v in x], "y": [round(v, 4) for v in y]}, open(sys.argv[2], "w"))
print(len(files), "frames; size range", round(float(s.min()), 3), "-", round(float(s.max()), 3))
