"""Measure a room from one photo's depth read and record it as data (room.json).

Run:  python3 tools/room-from-photo/fit_room.py <work_dir>
reads   <work_dir>/read.npz   (points HxWx3 in metres, OpenCV camera frame: x right, y down, z forward; mask HxW;
                               image HxWx3 uint8; intrinsics 3x3 normalised) — written by read_photo.py or synth_room.py
writes  <work_dir>/room.json  (Three.js frame: metres, y up, floor at y=0, room centred on x and z)

Only numpy. The room is taken to be a box (Manhattan world): one up axis, two wall axes at right angles. Everything
the depth read sees that is not floor, wall or ceiling becomes a piece: an axis-aligned box with its measured size and
its median colour. Openings are found where the read sees through a wall (points well behind the wall's plane).
Unseen walls (behind the camera) are placed just beyond the farthest point seen on that side, and flagged `seen: false`.
"""
import json, math, sys
from pathlib import Path
import numpy as np

CELL = 0.05            # piece occupancy grid, metres
SHELL_TOL = 0.07       # a point this close to a shell plane belongs to it
MIN_PIECE_AREA = 0.04  # m², footprint
MIN_PIECE_PTS = 150


def unit(v):
    return v / np.linalg.norm(v)


def normals_from_points(P, valid):
    """Per-pixel normals from the point map's own gradients (camera frame), oriented to face the camera.
    The stencil is a few pixels wide (k), so the small per-pixel jitter of a depth model does not swamp it."""
    H, W = valid.shape; k = max(1, W // 160)
    dx = np.zeros_like(P); dy = np.zeros_like(P)
    dx[:, k:-k] = P[:, 2 * k:] - P[:, :-2 * k]
    dy[k:-k] = P[2 * k:] - P[:-2 * k]
    n = np.cross(dx, dy)
    ln = np.linalg.norm(n, axis=-1, keepdims=True)
    n = n / np.maximum(ln, 1e-9)
    ok = valid.copy(); ok[:, k:-k] &= valid[:, 2 * k:] & valid[:, :-2 * k]; ok[k:-k] &= valid[2 * k:] & valid[:-2 * k]
    ok[:k] = ok[-k:] = False; ok[:, :k] = ok[:, -k:] = False
    # reject normals across depth jumps
    d = np.linalg.norm(P, axis=-1)
    jump = np.zeros_like(ok)
    jump[:, k:-k] |= np.abs(d[:, 2 * k:] - d[:, :-2 * k]) > 0.06 * k * d[:, k:-k]
    jump[k:-k] |= np.abs(d[2 * k:] - d[:-2 * k]) > 0.06 * k * d[k:-k]
    ok &= ~jump
    flip = (n * P).sum(-1) > 0
    n[flip] *= -1
    return n, ok


def peaks(values, weights=None, lo=None, hi=None, bin_w=0.02, min_frac=0.01):
    """Histogram peaks (centre, support) of a 1-D sample, strongest first."""
    if len(values) == 0:
        return []
    lo = values.min() if lo is None else lo; hi = values.max() if hi is None else hi
    nb = max(1, int(math.ceil((hi - lo) / bin_w)) + 1)
    h, edges = np.histogram(values, bins=nb, range=(lo, lo + nb * bin_w), weights=weights)
    hs = np.convolve(h, [1, 2, 1], mode='same')
    out = []
    for i in range(nb):
        if hs[i] >= hs[max(0, i - 1)] and hs[i] >= hs[min(nb - 1, i + 1)] and hs[i] > 0:
            sel = (values >= edges[max(0, i - 1)]) & (values < edges[min(nb, i + 2)])
            out.append((float(np.median(values[sel])), float(hs[i])))
    tot = float(hs.sum()) or 1.0
    out = [(c, s / tot) for c, s in out if s / tot >= min_frac]
    return sorted(out, key=lambda t: -t[1])


def hexcol(rgb):
    r, g, b = (int(round(float(c))) for c in rgb)
    return '#%02x%02x%02x' % (r, g, b)


def components(grid):
    """4-connected components of a boolean 2-D grid (no scipy)."""
    lab = np.zeros(grid.shape, np.int32); n = 0
    H, W = grid.shape
    for y0 in range(H):
        for x0 in range(W):
            if not grid[y0, x0] or lab[y0, x0]:
                continue
            n += 1; stack = [(y0, x0)]; lab[y0, x0] = n
            while stack:
                y, x = stack.pop()
                for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                    if 0 <= yy < H and 0 <= xx < W and grid[yy, xx] and not lab[yy, xx]:
                        lab[yy, xx] = n; stack.append((yy, xx))
    return lab, n


def guess_kind(size, bottom):
    w, h, d = size; top = bottom + h; area = w * d
    if bottom > 0.35:
        return 'wall-hung'
    if h > 1.2:
        return 'tall storage'
    if 0.6 <= top <= 0.95 and h < 0.95 and max(w, d) > 0.6:
        return 'table or counter'
    if top < 0.6 and area > 1.2:
        return 'bed or low seat'
    if top < 1.0 and area > 0.6:
        return 'seat or cabinet'
    return 'object'


def fit(work):
    z = np.load(work / 'read.npz')
    P = z['points'].astype(np.float64); img = z['image']; mask = z['mask'].astype(bool)
    valid = mask & np.isfinite(P).all(-1) & (P[..., 2] > 0.05)
    N, nok = normals_from_points(P, valid)
    if 'normal' in z.files and z['normal'].shape == P.shape:
        Nm = z['normal'].astype(np.float64)
        flip = (Nm * P).sum(-1) > 0; Nm[flip] *= -1
        good = np.isfinite(Nm).all(-1) & valid
        N = np.where(good[..., None], Nm, N); nok = nok | good

    sel = valid & nok
    p = P[sel]; n = N[sel]; c = img[sel].astype(np.float64)

    # ---- up axis: normals near the camera's up (OpenCV y down) or its opposite
    up0 = np.array([0.0, -1.0, 0.0])
    near = np.abs(n @ up0) > math.cos(math.radians(35))
    if near.sum() > 50:
        s = n[near] * np.sign(n[near] @ up0)[:, None]
        up = unit(np.median(s, 0)); up = unit(s[np.abs(s @ up) > 0.9].mean(0)) if (np.abs(s @ up) > 0.9).sum() > 20 else up
    else:
        up = up0
    # ---- wall axes: horizontal normals, folded to 90 degrees
    ref = unit(np.cross(up, [0.0, 0.0, 1.0])) if abs(up[2]) < 0.9 else unit(np.cross(up, [1.0, 0.0, 0.0]))
    ref2 = np.cross(up, ref)
    horiz = np.abs(n @ up) < 0.3
    hn = n[horiz]
    ang = np.arctan2(hn @ ref2, hn @ ref)
    th = np.angle(np.mean(np.exp(4j * ang))) / 4 if len(ang) > 50 else 0.0
    e1 = unit(math.cos(th) * ref + math.sin(th) * ref2)
    e2 = unit(np.cross(e1, up))
    # make e2 point away from the camera's view (so +z is toward the viewer in Three: camera looks to -z)
    if e2 @ np.array([0, 0, 1.0]) > 0:
        e2 = -e2; e1 = -e1
    R = np.stack([e1, up, e2])            # rows: room x, y, z in camera coordinates
    q = p @ R.T; m = n @ R.T              # room-frame points and normals
    allq = P[valid] @ R.T; allc = img[valid].astype(np.float64)

    # ---- floor and ceiling
    upf = m[:, 1] > 0.85; dnf = m[:, 1] < -0.85
    fl = peaks(q[upf, 1]) if upf.sum() > 50 else []
    floor = min((c_ for c_, s in fl if s > 0.08), default=float(np.percentile(allq[:, 1], 0.5)))
    floor = min(floor, float(np.percentile(allq[:, 1], 0.3)))
    cl = peaks(q[dnf, 1]) if dnf.sum() > 50 else []
    def spans(c_, sel_, ax, others, need):
        band = sel_ & (np.abs(q[:, ax] - c_) < 0.04)
        if band.sum() < max(200, 0.004 * len(q)):
            return False
        return all(np.percentile(q[band, o], 95) - np.percentile(q[band, o], 5) > need for o in others)
    cl = [(c_, s) for c_, s in cl if spans(c_, dnf, 1, (0, 2), 0.6)]   # not a lintel or a shelf's underside
    ceil_seen = any(s > 0.08 and c_ > floor + 1.8 for c_, s in cl)
    ceiling = max((c_ for c_, s in cl if s > 0.08 and c_ > floor + 1.8), default=max(floor + 2.4, float(np.percentile(allq[:, 1], 99.7))))

    # ---- walls: on each axis, the outermost well-supported plane whose normal faces into the room
    cam = -np.zeros(3) @ R.T  # camera at origin
    walls = {}
    for ax, nm in ((0, 'x'), (2, 'z')):
        for side, sgn in (('min', -1), ('max', 1)):
            facing = m[:, ax] * (-sgn) > 0.85          # a wall on the max side faces -axis
            cand = peaks(q[facing, ax], min_frac=0.03) if facing.sum() > 80 else []
            cand = [(c_, s) for c_, s in cand if (c_ - cam[ax]) * sgn > 0.3]
            # a wall is wide: drop the reveals of windows and the sides of furniture (narrow along the other axis)
            other = 2 if ax == 0 else 0
            def wide(c_):
                band = facing & (np.abs(q[:, ax] - c_) < 0.04)
                if band.sum() < max(200, 0.004 * len(q)):
                    return False
                o = q[band, other]; return np.percentile(o, 95) - np.percentile(o, 5) > 0.45
            cand = [(c_, s) for c_, s in cand if wide(c_)]
            pct = float(np.percentile(allq[:, ax], 99.5 if sgn > 0 else 0.5))
            if cand:
                pos = max(cand, key=lambda t: (t[0] * sgn) if t[1] > 0.1 else -1e9)[0] if any(s > 0.1 for _, s in cand) else max(cand, key=lambda t: t[1])[0]
                walls[nm + side] = {'pos': pos, 'seen': True}
            else:
                walls[nm + side] = {'pos': (max(pct, cam[ax] + 0.6) if sgn > 0 else min(pct, cam[ax] - 0.6)), 'seen': False}

    x0, x1 = walls['xmin']['pos'], walls['xmax']['pos']; z0, z1 = walls['zmin']['pos'], walls['zmax']['pos']
    cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
    shift = np.array([-cx, -floor, -cz])
    W_, D_, H_ = x1 - x0, z1 - z0, ceiling - floor

    def to_room(v):
        return v + shift

    Q = allq + shift
    planes = {'floor': (1, 0.0), 'ceiling': (1, H_), 'xmin': (0, -W_ / 2), 'xmax': (0, W_ / 2), 'zmin': (2, -D_ / 2), 'zmax': (2, D_ / 2)}
    on = {k: np.abs(Q[:, a] - v) < SHELL_TOL for k, (a, v) in planes.items()}
    inside = (Q[:, 0] > -W_ / 2 + SHELL_TOL) & (Q[:, 0] < W_ / 2 - SHELL_TOL) & (Q[:, 2] > -D_ / 2 + SHELL_TOL) & \
             (Q[:, 2] < D_ / 2 - SHELL_TOL) & (Q[:, 1] > SHELL_TOL * 0.6) & (Q[:, 1] < H_ - SHELL_TOL)

    surf = {}
    for k in planes:
        sel_ = on[k]
        surf[k] = hexcol(np.median(allc[sel_], 0)) if sel_.sum() > 30 else None

    # ---- openings: points seen through a wall, at least 0.15 m beyond its plane
    openings = []
    for k, (a, v) in planes.items():
        if k in ('floor', 'ceiling') or not walls[k]['seen']:
            continue
        sgn = 1 if v > 0 else -1
        beyond = (Q[:, a] - v) * sgn > 0.15
        if beyond.sum() < 60:
            continue
        # project onto the wall along the ray from the camera (camera at shift in room frame)
        camr = shift.copy(); Pb = Q[beyond]
        t = (v - camr[a]) / (Pb[:, a] - camr[a])
        hit = camr + (Pb - camr) * t[:, None]
        ua = 2 if a == 0 else 0
        g = 0.05; uu = hit[:, ua]; vv = hit[:, 1]
        if len(uu) == 0:
            continue
        gx = np.floor((uu - uu.min()) / g).astype(int); gy = np.floor((vv - vv.min()) / g).astype(int)
        grid = np.zeros((gy.max() + 1, gx.max() + 1), bool); grid[gy, gx] = True
        lab, nl = components(grid)
        for i in range(1, nl + 1):
            ys, xs = np.nonzero(lab == i)
            if len(ys) < 12:
                continue
            u0, u1 = uu.min() + xs.min() * g, uu.min() + (xs.max() + 1) * g
            v0, v1 = vv.min() + ys.min() * g, vv.min() + (ys.max() + 1) * g
            v0 = max(v0, 0.0); v1 = min(v1, H_)
            if (u1 - u0) < 0.3 or (v1 - v0) < 0.3:
                continue
            openings.append({'wall': k, 'kind': 'door' if v0 < 0.15 else 'window',
                             'along': round((u0 + u1) / 2, 3), 'width': round(u1 - u0, 3),
                             'sill': round(v0, 3), 'height': round(v1 - v0, 3)})

    # ---- pieces: what is inside the room and on no shell plane, as footprint components
    shell_any = np.zeros(len(Q), bool)
    for k in planes:
        shell_any |= on[k]
    fp = inside & ~shell_any
    pts = Q[fp]; cols = allc[fp]
    pieces = []
    if len(pts) > MIN_PIECE_PTS:
        gx = np.floor((pts[:, 0] + W_ / 2) / CELL).astype(int); gz = np.floor((pts[:, 2] + D_ / 2) / CELL).astype(int)
        Gx, Gz = gx.max() + 1, gz.max() + 1
        cnt = np.zeros((Gz, Gx), np.int32); np.add.at(cnt, (gz, gx), 1)
        occ = cnt >= 3
        # close one-cell gaps so a table top and its legs stay one piece
        occ2 = occ.copy(); occ2[1:] |= occ[:-1]; occ2[:-1] |= occ[1:]; occ2[:, 1:] |= occ[:, :-1]; occ2[:, :-1] |= occ[:, 1:]
        lab, nl = components(occ2)
        pl = lab[gz, gx]
        for i in range(1, nl + 1):
            s_ = pl == i
            if s_.sum() < MIN_PIECE_PTS:
                continue
            pp = pts[s_]
            lo = np.percentile(pp, 2, 0); hi = np.percentile(pp, 98, 0)
            # rest it on the floor if its underside is hidden near the floor (most furniture)
            bottom = 0.0 if lo[1] < 0.3 else float(lo[1])
            if bottom > 0:
                # hung, or standing with its foot hidden? Hung if the floor under its footprint is seen
                fl_ = on['floor'] & (Q[:, 0] > lo[0] + 0.05) & (Q[:, 0] < hi[0] - 0.05) & (Q[:, 2] > lo[2] + 0.05) & (Q[:, 2] < hi[2] - 0.05)
                fc = np.unique(np.floor(Q[fl_][:, [0, 2]] / CELL).astype(int), axis=0) if fl_.any() else np.zeros((0, 2))
                cells = max(1.0, (hi[0] - lo[0] - 0.1) * (hi[2] - lo[2] - 0.1) / CELL ** 2)
                if len(fc) / cells < 0.3:
                    bottom = 0.0
            size = [float(hi[0] - lo[0]), float(hi[1] - bottom), float(hi[2] - lo[2])]
            if size[0] * size[2] < MIN_PIECE_AREA or size[1] < 0.05:
                continue
            centre = [float((lo[0] + hi[0]) / 2), bottom + size[1] / 2, float((lo[2] + hi[2]) / 2)]
            pieces.append({'name': f'piece-{len(pieces) + 1:02d}', 'kind': guess_kind(size, bottom),
                           'centre': [round(v, 3) for v in centre], 'size': [round(v, 3) for v in size],
                           'colour': hexcol(np.median(cols[s_], 0)), 'points': int(s_.sum())})
    pieces.sort(key=lambda r: -r['size'][0] * r['size'][2])
    for i, r in enumerate(pieces):
        r['name'] = f'piece-{i + 1:02d}'

    # ---- the photo's camera in the room frame (for review renders and for placing the room in the game)
    fwd = np.array([0, 0, 1.0]) @ R.T; upc = np.array([0, -1.0, 0]) @ R.T
    K = z['intrinsics']; H, W = mask.shape
    fov_y = math.degrees(2 * math.atan(0.5 / float(K[1, 1])))
    room = {
        'source': str(z['source']) if 'source' in z.files else None,
        'frame': 'three: metres, y up, floor y=0, room centred on x and z',
        'size': {'width_x': round(W_, 3), 'depth_z': round(D_, 3), 'height_y': round(H_, 3)},
        'walls': {k: {'seen': walls[k]['seen'], 'colour': surf[k]} for k in ('xmin', 'xmax', 'zmin', 'zmax')},
        'floor': {'colour': surf['floor']}, 'ceiling': {'seen': bool(ceil_seen), 'colour': surf['ceiling']},
        'openings': openings, 'pieces': pieces,
        'camera': {'position': [round(v, 3) for v in shift], 'forward': [round(v, 4) for v in fwd],
                   'up': [round(v, 4) for v in upc], 'fov_y_deg': round(fov_y, 2), 'aspect': round(W / H, 4)},
        'stats': {'points': int(valid.sum()), 'piece_points': int(fp.sum()),
                  'shell_points': int(shell_any.sum()), 'up_tilt_deg': round(math.degrees(math.acos(min(1, up @ up0))), 2)},
    }
    (work / 'room.json').write_text(json.dumps(room, indent=1))
    # the measured point cloud in the room frame, for the reference layer of the GLB
    G = np.full(P.shape, np.nan, np.float32); G[valid] = Q
    np.savez_compressed(work / 'room_points.npz', grid=G, image=img.astype(np.uint8))
    return room


if __name__ == '__main__':
    r = fit(Path(sys.argv[1]))
    s = r['size']
    print(f"room {s['width_x']:.2f} x {s['depth_z']:.2f} m, {s['height_y']:.2f} m high; "
          f"{len(r['pieces'])} pieces, {len(r['openings'])} openings")
