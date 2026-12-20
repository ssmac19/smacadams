"""Cut exactly one loop out of a synced phone recording, choosing the window whose seam (last frame -> first frame)
differs least, so camera drift / moire jumps at the loop point are as small as possible.

  python tools/face-trim.py <recording.MOV> <loop_frames> <out.mp4> [preview_width]

Recording is resampled to 24 fps (the source clips are 24 fps). loop_frames = the source clip's frame count
(face-sync.py tells you which clip it is). Writes a high-quality H.264 of the loop (CRF 12) at full size, plus
<out>-preview.mp4 at preview_width (default 720). Prints the chosen start frame (at 24 fps).
"""
import subprocess, sys
import numpy as np

rec, n, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
pw = int(sys.argv[4]) if len(sys.argv) > 4 else 720
W, H = 90, 160
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", rec, "-vf", f"fps=24,scale={W}:{H}:flags=area", "-f", "rawvideo",
                      "-pix_fmt", "gray", "-"], capture_output=True).stdout
f = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
spare = len(f) - n
if spare < 0:
    sys.exit(f"recording has {len(f)} frames at 24 fps, less than one loop ({n})")
# seam cost: frame k0+n would be frame k0 again; compare the loop's last frame + 1 with its first
cost = [np.abs(f[k] - f[k + n]).mean() if k + n < len(f) else np.abs(f[k] - f[k + n - 1]).mean() for k in range(spare + 1)]
k0 = int(np.argmin(cost))
print(f"{len(f)} frames @24, loop {n}, start {k0}, seam diff {cost[k0]:.2f} (worst {max(cost):.2f})")
vf = f"fps=24,trim=start_frame={k0}:end_frame={k0 + n},setpts=PTS-STARTPTS"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", rec, "-vf", vf, "-c:v", "libx264", "-crf", "12", "-preset", "slow",
                "-pix_fmt", "yuv420p", "-an", out], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", out, "-vf", f"scale={pw}:-2", "-c:v", "libx264", "-crf", "23",
                "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", out.replace(".mp4", "-preview.mp4")], check=True)
print("wrote", out)
