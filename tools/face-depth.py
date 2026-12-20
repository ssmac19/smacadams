"""Depth map + packed video for the cursor-tilt face prototype (site/tilttest.html).

Run with the ComfyUI venv (has torch + the DepthAnythingV2 node pack):
  C:/Users/steve/Documents/ComfyUI/.venv/Scripts/python.exe tools/face-depth.py <src.mov> <out.mp4> [workdir]

src = a folder of RGBA 850x1280 PNGs (tools/phone-matte.py), or Steve's AE ProRes 4444 with alpha (lapFlipCut_v2.mov, 1280x1280). Cropped centred to 850x1280 like lapflip-v2.
out = one H.264 mp4, 1700x1280: left half colour (premultiplied on black), right top = matte (850x640),
right bottom = depth (850x640, white = near). One file so the three stay frame-locked; works in Safari too.
"""
import os, sys, subprocess, glob
import numpy as np
import torch, torch.nn.functional as F
from PIL import Image

NODE = r"C:/Users/steve/Documents/ComfyUI/custom_nodes/ComfyUI-DepthAnythingV2"
WEIGHTS = r"C:/Users/steve/Documents/ComfyUI/models/depthanything/depth_anything_v2_vitl_fp32.safetensors"
COMFY = r"C:/Users/steve/AppData/Local/Programs/ComfyUI/resources/ComfyUI"  # Comfy Desktop's core (the node uses comfy.ops)
sys.path[:0] = [NODE, COMFY]
_argv, sys.argv = sys.argv, sys.argv[:1]  # comfy parses sys.argv on import
from depth_anything_v2.dpt import DepthAnythingV2  # noqa: E402
sys.argv = _argv
from safetensors.torch import load_file  # noqa: E402

src, out = sys.argv[1], sys.argv[2]
work = sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(out), "_depthwork")
if os.path.isdir(src):  # already an RGBA 850x1280 PNG sequence (phone-matte.py output)
    fr = src
else:
    fr = os.path.join(work, "rgba")
os.makedirs(fr, exist_ok=True)
os.makedirs(work, exist_ok=True)

if not glob.glob(os.path.join(fr, "*.png")):
    subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vf", "crop=850:1280:(iw-850)/2:0",
                    "-pix_fmt", "rgba", os.path.join(fr, "%04d.png")], check=True)
files = sorted(glob.glob(os.path.join(fr, "*.png")))
print(len(files), "frames")

model = DepthAnythingV2(encoder="vitl", features=256, out_channels=[256, 512, 1024, 1024])
model.load_state_dict(load_file(WEIGHTS), strict=False)
model = model.cuda().eval()
mean = torch.tensor([0.485, 0.456, 0.406]).view(3, 1, 1).cuda()
std = torch.tensor([0.229, 0.224, 0.225]).view(3, 1, 1).cuda()

H, W = 1280, 850
IH, IW = 1274, 840  # multiples of 14
depths, alphas, colours = [], [], []
with torch.no_grad():
    for i, f in enumerate(files):
        a = np.asarray(Image.open(f), dtype=np.float32) / 255.0
        rgb, al = a[..., :3], a[..., 3]
        pm = rgb * al[..., None]  # premultiplied on black
        t = torch.from_numpy(pm).permute(2, 0, 1).cuda()
        t = F.interpolate(t[None], size=(IH, IW), mode="bilinear")[0]
        d = model(((t - mean) / std)[None])  # relative inverse depth, big = near
        d = F.interpolate(d[:, None], size=(H, W), mode="bilinear")[0, 0].cpu().numpy()
        m = al > 0.5
        if m.sum() > 100:
            lo, hi = np.percentile(d[m], [2, 99.5])
        else:
            lo, hi = d.min(), d.max()
        depths.append(np.clip((d - lo) / max(hi - lo, 1e-6), 0, 1).astype(np.float32))
        alphas.append(al)
        colours.append((pm * 255 + 0.5).astype(np.uint8))
        if i % 50 == 0:
            print("depth", i)

# temporal smoothing (the clip loops, so wrap around) to calm per-frame flicker
D = np.stack(depths)
k = np.array([1, 4, 6, 4, 1], np.float32); k /= k.sum()
S = sum(w * np.roll(D, s, axis=0) for w, s in zip(k, range(-2, 3)))

proc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{2*W}x{H}",
                         "-r", "24", "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "20",
                         "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", out], stdin=subprocess.PIPE)
for c, al, d in zip(colours, alphas, S):
    frame = np.zeros((H, 2 * W, 3), np.uint8)
    frame[:, :W] = c
    a_half = np.asarray(Image.fromarray((al * 255).astype(np.uint8)).resize((W, H // 2), Image.BILINEAR))
    # depth outside the matte: pull to the head's edge depth-ish (0) so the rim tapers back
    d8 = (d * al * 255).astype(np.uint8)
    d_half = np.asarray(Image.fromarray(d8).resize((W, H // 2), Image.BILINEAR))
    frame[:H // 2, W:] = a_half[..., None]
    frame[H // 2:, W:] = d_half[..., None]
    proc.stdin.write(frame.tobytes())
proc.stdin.close()
proc.wait()
# one still of the depth for a quick look
Image.fromarray((S[len(S) // 3] * 255).astype(np.uint8)).save(os.path.join(work, "depth_sample.png"))
print("wrote", out)
