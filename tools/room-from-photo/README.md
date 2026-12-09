# Room from photo

One photo of a room in, a measured interior out: `room.json` (sizes, openings, pieces, colours) and a Blender-built
`.glb` in the World's conventions (metres, Y up, named pieces, flat colours), plus a `.blend` to refine by hand.

It is a port of the first half of [Open Scenes](https://github.com/egeozin/open-scenes) (MIT): its MoGe-2 depth read
(`harness/stages/read_depth.py`) and its Blender depth proxy (`harness/stages/proxy_depth.py`). Open Scenes stops at a
2.5D street lit in WebGPU from custom binaries; here the read is fitted to a room box and rebuilt as clean geometry.

```
photo.jpg ──read_photo.py (MoGe-2)──▶ read.npz ──fit_room.py (numpy)──▶ room.json ──build_room.py (Blender)──▶ room.glb
```

## Run

```sh
python3 -m venv .venv && . .venv/bin/activate
pip install torch torchvision pillow numpy bpy        # bpy 5.x wheels need Python 3.13; or run build_room.py with Blender
pip install opencv-python-headless scipy trimesh huggingface-hub
pip install --no-deps git+https://github.com/microsoft/MoGe.git   # MoGe 3's flex-gemm/triton have no Mac build; MoGe-2 doesn't need them
pip install "utils3d_moge @ git+https://github.com/EasternJournalist/utils3d-moge.git@62f09d58509485564e24d5d9f6aac9ee9ebc0c37"
python3 tools/room-from-photo/read_photo.py my-room.jpg out/my-room          # ~1.3 GB weights, once
python3 tools/room-from-photo/fit_room.py out/my-room
python3 tools/room-from-photo/build_room.py out/my-room --name my-room --relief --render
```

`build_room.py` options: `--width/--depth` give the true size where the wall behind the camera was not seen (the seen
wall stays put), `--height`, `--soften 0.15` (how far colours are calmed toward the World's cream), `--no-ceiling`, `--scale` (a single photo's metric scale can be 15–25% off: if a tatami reads 1.1 m, pass 0.83).
`--relief` also writes `<name>-photo-relief.glb`, the photo as a coloured depth surface, to lay over the blockout and
check it. It is a reference, not a game asset.

Self-test (no model needed, only `bpy`): `python3 tools/room-from-photo/selftest.py` builds synthetic rooms with known
sizes, reads them from a camera with model-like depth error, and checks the fit: pieces within 12 cm (20 cm in the
cluttered room, whose read is bent by 4%), windows within 10 cm, ceiling height within 8 cm. The cluttered room has
furniture touching along the walls, a sofa side that must not pass for a wall, a pendant lamp and a building seen
through the window.

## What it is good for, and what not

- **Good:** the measured layout of a real room in minutes: how big it is, where the window and door are, what stands
  where and how big, the colours of the walls and floor. That is the step the hand-built interiors start from
  (`tools/blender/build-tatami-home.py` is "based on the user's room reference"), and it is the "measured and recorded as
  data" route AGENTS.md asks for with New Yokosuka.
- **Not:** finished furniture. Pieces are boxes with a guessed kind (`table or counter`, `tall storage`, ...). Model them
  properly in Blender or with the Meshy route (`docs/qa/kissaten-meshy/`), at the boxes' sizes.
- One photo sees two or three walls. The rest are placed just past the farthest point seen and flagged
  `seen: false`; pass `--width/--depth` if you know the room.
- Scale: the depth model's metres can be 15–25% off. Check one known size (a tatami is about 0.9 x 1.8 m, a door
  about 0.8 x 2.0 m, a table top about 0.72 m high) and pass `--scale`.
- Clutter standing off the walls (curtains, plants, a lamp beside a cabinet) can merge into one big piece. Delete or
  split it in the `.blend`; the photo relief shows what is what.
- Glass is read as a surface, so windows can come out narrower than they are.
- The room is assumed square-cornered. Sloped ceilings, bay windows and round rooms come out as boxes.
- The game asset carries no photo texture, by design (flat cartoon look; real rooms are recorded, not copied).

## Licences (checked 9 Dec 2026)

| Part | Licence | Commercial use |
|---|---|---|
| Open Scenes code (ported ideas) | MIT | yes |
| MoGe code (microsoft/MoGe) | MIT | yes |
| MoGe-2 weights `Ruicheng/moge-2-vitl-normal` | MIT (DINOv2 base, Apache-2.0) | yes |
| Blender / `bpy` | GPL (the tool); your `.glb` and `.blend` are yours | yes |
| *Not used:* SegFormer-B5 (`nvidia/segformer-b5-*`, Open Scenes' sky matte) | NVIDIA Source Code License, non-commercial | **no**: left out |
| *Not used:* ViTMatte | Apache-2.0 | (not needed indoors) |
| *Not used:* Open Scenes' scene bundles, Gemini/Anthropic/fal/Tripo stages | study only / paid APIs | not needed |
