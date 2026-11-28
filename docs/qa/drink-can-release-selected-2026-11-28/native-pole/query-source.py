"""Read two already saved Blender files. No frame_set, generation, Town import or save."""
from pathlib import Path
import hashlib
import json
import math
import bpy

BASE = Path('/workspace/johansson-checks/can-release-key-bake-r1')
OUT = BASE / 'native-pole-curves-r1'
FILES = {
    'control': (Path('/workspace/johansson-checks/can-native-bake-r1/control-office/johansson-town/output/drink-can-native/drink-can.blend'),
                'f3c10e9f3f10d433d30e2b9f1d4d58717cdf29d6c4818ae601754d6f83097366'),
    'candidate': (BASE / 'candidate-office/johansson-town/output/drink-can-native/drink-can.blend',
                  '97ac782b9044dcee457b9e50bec9433e41bfd6b92ee414410590f63bdd41579e')}
EXE = Path('/usr/bin/blender')
EXE_SHA = '0dfe9af0f3e67643ecf15327fa5e14e7315f61d1a81afdcafe76a71b1918e2b4'
SELF = Path(__file__).resolve()
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
SELF_SHA = sha(SELF)


def check_inputs():
    assert sha(SELF) == SELF_SHA
    assert sha(EXE) == EXE_SHA
    for path, expected in FILES.values():
        assert sha(path) == expected, str(path)


check_inputs()
assert not OUT.exists(), 'Fresh evidence directory required; do not overwrite'
OUT.mkdir()
report = {'status': 'READ_ONLY_SAVED_NATIVE_CONTROL_CURVES', 'blender': bpy.app.version_string,
          'inputs': {str(SELF): SELF_SHA, str(EXE): EXE_SHA, **{str(p): h for p, h in FILES.values()}},
          'scope': 'Local controller FCurves survive the native bake. evaluate(frame) reads scalar curves only; scene poses are never stepped.',
          'roles': {}, 'comparison': {}, 'noFrameSetOrSaveOrTownImport': True}
roles = {}
for role, (path, expected) in FILES.items():
    bpy.ops.wm.open_mainfile(filepath=str(path), load_ui=False, use_scripts=False)
    rigs = [obj for obj in bpy.data.objects if obj.type == 'ARMATURE' and obj.pose.bones.get('pole.R') and obj.animation_data and obj.animation_data.action]
    assert len(rigs) == 1, (role, len(rigs))
    rig = rigs[0]
    action = rig.animation_data.action
    curves = list(action.fcurves)  # Supported legacy action API in pinned Blender 4.3.2.
    selected = {}
    for curve in curves:
        if not any(curve.data_path.startswith('pose.bones["'+bone+'"].') for bone in ['pole.R', 'pole.L', 'ik.R', 'ik.L']):
            continue
        key = curve.data_path + '#' + str(curve.array_index)
        assert key not in selected, key
        samples = [float(curve.evaluate(frame)) for frame in range(1, 395)]
        assert all(math.isfinite(value) for value in samples)
        selected[key] = {'dataPath': curve.data_path, 'arrayIndex': curve.array_index,
                         'extrapolation': curve.extrapolation, 'autoSmoothing': curve.auto_smoothing,
                         'modifiers': [modifier.type for modifier in curve.modifiers],
                         'keys': [{'co': list(point.co), 'left': list(point.handle_left), 'right': list(point.handle_right),
                                   'leftType': point.handle_left_type, 'rightType': point.handle_right_type,
                                   'interpolation': point.interpolation, 'easing': point.easing} for point in curve.keyframe_points],
                         'samplesFrame1Through394': samples}
    for bone in ['pole.R', 'pole.L', 'ik.R', 'ik.L']:
        for axis in range(3):
            assert 'pose.bones["'+bone+'"].location#'+str(axis) in selected, (role, bone, axis)
    roles[role] = selected
    report['roles'][role] = {'rig': rig.name, 'action': action.name, 'frameRange': list(action.frame_range),
                             'controllerCurveCount': len(selected), 'curves': selected}
    (OUT / (role+'-curves.json')).write_text(json.dumps(report['roles'][role], indent=2)+'\n')

assert set(roles['control']) == set(roles['candidate'])
for key, control in roles['control'].items():
    candidate = roles['candidate'][key]
    values = list(zip(control['samplesFrame1Through394'], candidate['samplesFrame1Through394']))
    changed = [i+1 for i, (a, b) in enumerate(values) if a != b]
    differences = [abs(a-b) for a, b in values]
    at = max(range(len(differences)), key=differences.__getitem__)
    report['comparison'][key] = {'rawCurveRecordExact': control == candidate,
                                 'controlKeyCount': len(control['keys']), 'candidateKeyCount': len(candidate['keys']),
                                 'changedBlenderFrames': changed,
                                 'outsideAuthoredReleaseFrames258Through266': [f for f in changed if not 258 <= f <= 266],
                                 'maxScalarChannelDifference': {'blenderFrame': at+1, 'nativeIndex': at,
                                                                'rawSeconds': at/30, 'value': differences[at]}}
check_inputs()
report['inputsStable'] = True
report['interpretationLimit'] = ('The new target controls and extra same-frame pole-settle history entry are coupled in this native pair. '
                                 'Final curve differences do not isolate their individual contributions; no additional bake/counterfactual was run.')
(OUT / 'report.json').write_text(json.dumps(report, indent=2)+'\n')
print(json.dumps({'report': str(OUT / 'report.json'), 'inputsStable': True,
                  'changedControllerCurves': [key for key, value in report['comparison'].items() if not value['rawCurveRecordExact']]}))
