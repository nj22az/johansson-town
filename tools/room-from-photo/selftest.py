"""Self-test: synthetic rooms with known sizes must come back within tolerance. Needs bpy (pip install bpy).

Run:  python3 tools/room-from-photo/selftest.py [/tmp/room-selftest]
"""
import json, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
base = Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/room-selftest')
# each case: camera, and which pieces are wholly in its view (only those are measured against the truth)
CASES = {'level': ([], ('table', 'cabinet')),
         'turned': (['--yaw', '-25', '--pitch', '-15', '--noise', '0.03'], ()),
         'wide': (['--yaw', '5', '--pitch', '0', '--fov', '90'], ('table', 'cabinet')),
         # furniture touching along the walls, a sofa side that must not be taken for a wall, a pendant lamp, a window
         # looking out on a building that must not be taken for a wall, and a bent depth read
         'cluttered': (['--scene', 'cluttered', '--yaw', '-12', '--pitch', '-6', '--noise', '0.04', '--fov', '90'], ('table', 'bookcase'))}
fails = []
for name, (extra, in_view) in CASES.items():
    w = base / name
    subprocess.run([sys.executable, HERE / 'synth_room.py', w, *extra], check=True, capture_output=True)
    subprocess.run([sys.executable, HERE / 'fit_room.py', w], check=True, capture_output=True)
    r = json.loads((w / 'room.json').read_text()); t = json.loads((w / 'truth.json').read_text())
    got = []
    if r['ceiling']['seen'] and abs(r['size']['height_y'] - t['room']['H']) > 0.08:
        fails.append(f"{name}: height {r['size']['height_y']} vs {t['room']['H']}")
    if name == 'cluttered' and abs(r['size']['width_x'] - t['room']['W']) > 0.15:
        fails.append(f"{name}: width {r['size']['width_x']} vs {t['room']['W']} (a sofa side or the view out taken for a wall?)")
    if name == 'cluttered' and not any(p['kind'] == 'hanging' for p in r['pieces']):
        fails.append(f'{name}: the pendant lamp is not a hanging piece')
    win = [o for o in r['openings'] if o['kind'] == 'window']
    if win and not any(abs(o['width'] - t['window']['width']) < 0.1 and abs(o['sill'] - t['window']['sill']) < 0.1 for o in win):
        fails.append(f'{name}: window {win} vs {t["window"]}')
    for tp in t['pieces']:
        best = min(r['pieces'], key=lambda p: sum(abs(sorted(p['size'])[i] - sorted(tp['size'])[i]) for i in range(3)), default=None)
        if tp['name'] not in in_view:
            continue
        err = max(abs(sorted(best['size'])[i] - sorted(tp['size'])[i]) for i in range(3)) if best else 9
        got.append(f"{tp['name']} ±{err:.2f}")
        if err > (0.2 if name == 'cluttered' else 0.12):   # cluttered has a 4% bent read: the wall it snaps to moves
            fails.append(f"{name}: {tp['name']} size {best and best['size']} vs {tp['size']}")
    print(f"{name}: {r['size']}  {', '.join(got)}")
print('FAIL\n  ' + '\n  '.join(fails) if fails else 'ok')
sys.exit(1 if fails else 0)
