"""UNRUN. Compare the two separately authorized rest-only JSON captures, no imports."""
import argparse
import hashlib
import json
import math
from pathlib import Path

ap = argparse.ArgumentParser()
ap.add_argument('--authored', type=Path, required=True)
ap.add_argument('--runtime', type=Path, required=True)
ap.add_argument('--out', type=Path, required=True)
args = ap.parse_args()
assert not args.out.exists(), 'Preserve prior measurement'
paths = [args.authored, args.runtime, Path(__file__)]
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
before = {str(p): sha(p) for p in paths}
a, b = (json.loads(p.read_text()) for p in [args.authored, args.runtime])
assert a['inputsStable'] and b['inputsStable']
assert a['frame'] == b['frame'] == 'johansson-game-y-up-z-forward'
assert a['units'] == b['units'] == 'metres'
assert set(a['bones']) == set(b['bones'])
rows = []
for n, source in a['bones'].items():
    target = b['bones'][n]
    delta = [y-x for x, y in zip(source['position'], target['position'])]
    rows.append({'bone': n, 'authoredParent': source['parent'], 'runtimeParent': target['parent'],
                 'parentEqual': source['parent'] == target['parent'], 'positionDeltaM': delta,
                 'positionDistanceM': math.hypot(*delta), 'authoredPosition': source['position'], 'runtimePosition': target['position'],
                 'runtimeRestQuaternion': target['quaternion'], 'runtimeRestScale': target['scale']})
lip_delta = [y-x for x, y in zip(a['lowerLip'], b['lowerLip'])]
assert all(sha(Path(p)) == value for p, value in before.items())
report = {'status': 'REST_OFFSETS_MEASURED_NOT_REFERENCE_FK_OR_MOTION_ACCEPTANCE',
          'rows': rows, 'worstOffset': max(rows, key=lambda x: x['positionDistanceM']),
          'kAuthored': a['k'], 'kRuntime': b['k'], 'kExactlyEqual': a['k'] == b['k'],
          'lowerLipDeltaM': lip_delta, 'lowerLipDistanceM': math.hypot(*lip_delta),
          'authoredRigWorldScale': a['rigWorldScale'], 'requiredBoneLocationScale': a['requiredBoneLocationScale'],
          'authoredRigWorldOrthogonal': a['rigWorldOrthogonal'], 'rigAncestorScale': a['rigAncestorScale'],
          'sourceFixedDefaults': a['sourceFixedDefaults'], 'actionAPI': a['actionAPI'],
          'sourcePins': before, 'inputsStable': True,
          'limits': ['No numerical tolerance or pass was invented for unequal authored/runtime representations.',
                     'Nonzero rest/lip differences must be reviewed before an exact same-made-body FK claim.',
                     'Source fixed root/hips game-default assumptions remain separate from stored channel/driver and current RNA readouts; no pose evaluation was performed.',
                     'Later exact Float32 sampled-Q/source references, native contacts and actual motion still need proof.']}
args.out.parent.mkdir(parents=True, exist_ok=True)
args.out.write_text(json.dumps(report, indent=2) + '\n')
