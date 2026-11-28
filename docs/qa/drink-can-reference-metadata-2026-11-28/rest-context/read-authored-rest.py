"""UNRUN. Read selected saved rig rest data only; no frame_set/bake/export/save."""
import argparse
import hashlib
import json
import sys
from pathlib import Path

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
ap = argparse.ArgumentParser()
ap.add_argument('--out', type=Path, required=True)
args = ap.parse_args(argv)
if args.out.exists():
    raise RuntimeError('Fresh measurement output required')
ROOT = Path('/workspace/johansson-checks/can-release-key-bake-r1/candidate-office/johansson-town')
BLEND = ROOT / 'output/drink-can-native/drink-can.blend'
KIT = ROOT / 'output/drink-can-native/kit.json'
GEN = ROOT / 'tools/blender/drink-can.py'
expected = {BLEND: '97ac782b9044dcee457b9e50bec9433e41bfd6b92ee414410590f63bdd41579e',
            KIT: '15aec18341606dc939fffd5b55fea4f6273797a9401753cac0c444344cf09951',
            GEN: '1f440a2a84133c89192a11c407ce7ab35214f7faec5bbb103a7f08231fe45d6f'}
sha = lambda p: hashlib.sha256(Path(p).read_bytes()).hexdigest()
before = {str(p): sha(p) for p in [*expected, Path(__file__)]}
for p, wanted in expected.items():
    assert before[str(p)] == wanted, str(p)
import bpy  # Only the separately authorized future Blender read imports bpy.
bpy.ops.wm.open_mainfile(filepath=str(BLEND), load_ui=False, use_scripts=False)
rigs = [o for o in bpy.context.scene.objects if o.type == 'ARMATURE']
assert len(rigs) == 1
rig = rigs[0]
names = ['root', 'hips', 'spine', 'chest', 'neck', 'head', 'shoulderR', 'elbowR', 'handR', 'shoulderL', 'elbowL', 'handL']
B2G = lambda v: [float(v[0]), float(v[2]), float(-v[1])]
origins = {n: B2G(rig.data.bones[n].matrix_local.to_translation()) for n in names}
bones = {}
for n in names:
    b = rig.data.bones[n]
    parent = b.parent.name if b.parent else None
    assert parent is None or parent in names
    offset = [origins[n][j] - origins[parent][j] for j in range(3)] if parent else origins[n]
    bones[n] = {'parent': parent, 'position': offset, 'quaternion': [0, 0, 0, 1], 'scale': [1, 1, 1],
                'actualBlenderRestMatrix': [float(x) for row in b.matrix_local for x in row],
                'currentPoseLocation': list(rig.pose.bones[n].location), 'currentPoseScale': list(rig.pose.bones[n].scale)}
def action_curves(action, label, required=False):
    if action is None:
        if required:
            raise ValueError('Required saved authored action missing: ' + label)
        return []
    if not hasattr(action, 'fcurves'):
        raise ValueError('Unsupported saved action FCurve API: ' + label)
    return list(action.fcurves)


def channel_record(fc):
    # Read stored channel data only: no evaluate(), frame_set or dependency update.
    return {'path': fc.data_path, 'index': fc.array_index,
            'mute': bool(fc.mute), 'extrapolation': fc.extrapolation,
            'keyframes': [{'co': list(k.co), 'left': list(k.handle_left), 'right': list(k.handle_right),
                           'leftType': k.handle_left_type, 'rightType': k.handle_right_type,
                           'interpolation': k.interpolation, 'easing': k.easing}
                          for k in fc.keyframe_points],
            'sampledPoints': [list(k.co) for k in fc.sampled_points],
            'modifierTypes': [m.type for m in fc.modifiers]}


def driver_record(fc):
    driver = fc.driver
    variables = []
    for variable in driver.variables:
        targets = []
        for target in variable.targets:
            target_id = target.id
            fields = ['id_type', 'data_path', 'bone_target', 'transform_type',
                      'transform_space', 'rotation_mode', 'context_property',
                      'use_fallback_value', 'fallback_value']
            available = [field for field in fields if hasattr(target, field)]
            targets.append({'availableFields': available,
                            'id': {'name': target_id.name_full,
                                   'library': target_id.library.filepath if target_id.library else None}
                                  if target_id is not None else None,
                            'fields': {field: getattr(target, field) for field in available}})
        variables.append({'name': variable.name, 'type': variable.type, 'targets': targets})
    return {**channel_record(fc), 'driverType': driver.type,
            'expression': driver.expression, 'useSelf': bool(driver.use_self),
            'variables': variables}


rig_anim = rig.animation_data
if rig_anim is None:
    raise ValueError('Required saved rig animation data missing')
curves = action_curves(rig_anim.action, rig.name, required=True)
drivers = list(rig_anim.drivers)
required_paths = {path for n in names for path in
                  (f'pose.bones["{n}"].location', f'pose.bones["{n}"].scale')}
bone_channels = [channel_record(fc) for fc in curves if fc.data_path in required_paths]
bone_drivers = [driver_record(fc) for fc in drivers if fc.data_path in required_paths]
ancestor_scale_channels, ancestor_scale_drivers = [], []
ob = rig
while ob is not None:
    anim = ob.animation_data
    object_curves = action_curves(anim.action if anim else None, ob.name)
    object_drivers = list(anim.drivers) if anim else []
    ancestor_scale_channels.extend({'object': ob.name, **channel_record(fc)}
                                   for fc in object_curves if fc.data_path == 'scale')
    ancestor_scale_drivers.extend({'object': ob.name, **driver_record(fc)}
                                  for fc in object_drivers if fc.data_path == 'scale')
    ob = ob.parent
fixed_names = ['root', 'hips']
fixed_rotation_paths = {f'pose.bones["{n}"].{prop}' for n in fixed_names
                        for prop in ['rotation_quaternion', 'rotation_euler', 'rotation_axis_angle']}
fixed_defaults = {
    'declaredSourceAssumptions': {
        'root': {'declaredGameQuaternion': [0, 0, 0, 1],
                 'sourceCodeBasis': 'Pinned1f440 resets every pose-bone quaternion/location at98–102; root has no exported UPPER rotation track.'},
        'hips': {'declaredGameQuaternion': [0, 0, 0, 1],
                 'sourceCodeBasis': 'Pinned1f440 keys hips/legs Euler(0,0,0) at0 andduration near499; hips is omitted from exported UPPER.'}},
    'observedCurrentChannels': {n: {'location': list(rig.pose.bones[n].location),
                                   'scale': list(rig.pose.bones[n].scale),
                                   'rotationMode': rig.pose.bones[n].rotation_mode,
                                   'rotationQuaternionWXYZ': list(rig.pose.bones[n].rotation_quaternion),
                                   'rotationEuler': list(rig.pose.bones[n].rotation_euler),
                                   'rotationAxisAngle': list(rig.pose.bones[n].rotation_axis_angle)}
                               for n in fixed_names},
    'storedActionRotationChannels': [channel_record(fc) for fc in curves if fc.data_path in fixed_rotation_paths],
    'storedRotationDrivers': [driver_record(fc) for fc in drivers if fc.data_path in fixed_rotation_paths],
    'savedSceneFrameReadOnly': bpy.context.scene.frame_current,
    'notEvaluatedPoseOrWholeClipProof': True,
    'scope': 'Declared game defaults are source-code assumptions; current RNA channel values and stored FCurves/drivers are separate observations. No game_world/game_local/frame_set/evaluate call was made.'}
kit = json.loads(KIT.read_text())
assert all(sha(p) == value for p, value in before.items())
report = {'status': 'SAVED_SELECTED_AUTHORED_REST_READ_NOT_REFERENCE_ACCEPTANCE',
          'frame': 'johansson-game-y-up-z-forward', 'units': 'metres', 'k': kit['measure']['k'],
          'bones': bones, 'origins': origins, 'lowerLip': kit['lip']['lower'],
          'rigWorldMatrix': [float(x) for row in rig.matrix_world for x in row],
          'rigWorldScale': list(rig.matrix_world.to_scale()),
          'requiredBoneLocationScale': {'actionFCurves': bone_channels, 'drivers': bone_drivers},
          'rigWorldOrthogonal': bool(rig.matrix_world.to_3x3().is_orthogonal),
          'rigAncestorScale': {'actionFCurves': ancestor_scale_channels, 'drivers': ancestor_scale_drivers},
          'sourceFixedDefaults': fixed_defaults,
          'actionAPI': 'Required/encountered non-null actions expose fcurves; unsupported API raises, never interpreted as empty.',
          'sourcePins': before, 'inputsStable': True, 'blender': bpy.app.version_string,
          'noFrameSetBakeExportSaveOrTownImport': True,
          'limits': ['Actual saved rig rest origins, not current recipe offsets.',
                     'The K lip is the original authored5dp physical head-local reference.',
                     'Stored channel/driver records distinguish presence from current RNA values; no frame or driver expression was evaluated.',
                     'Modifier types are listed for channel presence diagnostics; this is not a complete modifier-parameter reconstruction.',
                     'Root/hips declared game-default assumptions are not proved by observing current Blender channel values.',
                     'No source-pose or contact equivalence inferred from this rest-only read.']}
args.out.parent.mkdir(parents=True, exist_ok=True)
args.out.write_text(json.dumps(report, indent=2) + '\n')
