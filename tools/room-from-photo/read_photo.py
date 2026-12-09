"""Read one room photo with MoGe-2: metric point map, normals, mask and field of view -> <work_dir>/read.npz.

Run:  python3 tools/room-from-photo/read_photo.py <photo.jpg> <work_dir> [--model Ruicheng/moge-2-vitl-normal] [--max-side 1280]
Needs: pip install torch torchvision pillow numpy opencv-python-headless scipy trimesh huggingface-hub
       pip install --no-deps git+https://github.com/microsoft/MoGe.git   (MoGe 3 pulls flex-gemm/triton, no Mac build;
       MoGe-2 does not need them) and the utils3d_moge commit its pyproject pins (README)
Device: Apple GPU (mps) on a Mac, CUDA when present, else CPU (slow but works: about a minute per photo).
The weights (about 1.3 GB, MIT licence) download once from Hugging Face into its usual cache.

This is Open Scenes' first stage (harness/stages/read_depth.py, MIT) without its CUDA-only parts and sky matting.
"""
import argparse, math
from pathlib import Path
import numpy as np
from PIL import Image, ImageOps
import torch
from moge.model.v2 import MoGeModel

ap = argparse.ArgumentParser(); ap.add_argument('photo'); ap.add_argument('work')
ap.add_argument('--model', default='Ruicheng/moge-2-vitl-normal'); ap.add_argument('--max-side', type=int, default=1280)
a = ap.parse_args()
work = Path(a.work); work.mkdir(parents=True, exist_ok=True)

dev = torch.device('mps' if torch.backends.mps.is_available() else 'cuda' if torch.cuda.is_available() else 'cpu')
im = ImageOps.exif_transpose(Image.open(a.photo)).convert('RGB')
s = a.max_side / max(im.size)
if s < 1:
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
im.save(work / 'photo.png')
rgb = np.asarray(im)

model = MoGeModel.from_pretrained(a.model).to(dev).eval()
x = torch.tensor(rgb / 255, dtype=torch.float32, device=dev).permute(2, 0, 1)
with torch.no_grad():
    o = model.infer(x, use_fp16=dev.type == 'cuda')   # half precision breaks on Apple's mps
o = {k: v.float().cpu().numpy() if torch.is_tensor(v) else v for k, v in o.items()}
pts, mask, K = o['points'], o['mask'].astype(bool), o['intrinsics']
normal = o.get('normal')
mask &= np.isfinite(pts).all(-1)
np.savez_compressed(work / 'read.npz', points=pts.astype(np.float32), mask=mask, image=rgb, intrinsics=K.astype(np.float32),
                    normal=normal.astype(np.float32) if normal is not None else np.zeros(0, np.float32),
                    source=np.array(Path(a.photo).name), model=np.array(a.model))
fov = math.degrees(2 * math.atan(0.5 / float(K[0, 0])))
print(f'read {Path(a.photo).name} on {dev}: {rgb.shape[1]}x{rgb.shape[0]}, {mask.mean() * 100:.0f}% valid, horizontal fov {fov:.0f} deg')
