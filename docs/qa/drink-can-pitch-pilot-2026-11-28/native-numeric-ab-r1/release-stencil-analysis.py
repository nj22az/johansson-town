#!/usr/bin/env python3
"""Saved-array extraction only; no motion/player execution."""
import hashlib,json,math
from pathlib import Path
ROOT=Path('/workspace/johansson-checks/can-native-bake-r1/native-numeric-ab-r1')
report=json.loads((ROOT/'report.json').read_text());detail=json.loads((ROOT/'native-details.json').read_text())
sha=lambda data:hashlib.sha256(data).hexdigest()
def native(role):
    path=Path('/workspace/johansson-checks/can-native-bake-r1')/(role+'-office/johansson-town/src/avatars/motions/drink-can.js')
    data=path.read_bytes()
    if sha(data)!=report['used_inputs'][str(path)]['sha256']:raise RuntimeError('Native input changed')
    return json.loads(data.decode().split('export default ',1)[1].strip()[:-1])
def qs(m,j):
    flat=m['joints'][j];out=[]
    for i in range(0,len(flat),4):
        q=flat[i:i+4];n=math.sqrt(sum(v*v for v in q));out.append([v/n for v in q])
    return out
def euler(q):
    x,y,z,w=q;m13=2*(x*z+w*y)
    if abs(m13)>=.9999999:raise RuntimeError('Unplanned XYZ Euler chart singularity')
    return [math.atan2(2*(w*x-y*z),1-2*(x*x+y*y)),math.asin(max(-1,min(1,m13))),
            math.atan2(2*(w*z-x*y),1-2*(y*y+z*z))]
motions={r:native(r) for r in ('control','candidate')}
stencil={};later={}
for joint in ('neck','head','shoulderR','elbowR','handR'):
    stencil[joint]={}
    for role in motions:
        rows=detail['metrics'][role]['local_joint_angular'][joint]['release_rows']
        byframe={row['source_frame']:row for row in rows};out=[]
        for f in range(256,261):
            row=byframe[f];previous=byframe[f-1]
            out.append({**row,'omega_vector_change_parent_local':[a-b for a,b in zip(row['omega_parent_local'],previous['omega_parent_local'])],
                        'native_30fps_increment_only':True})
        stencil[joint][role]=out
for joint in ('neck','head'):
    a,b=(qs(motions[r],joint) for r in ('control','candidate'))
    later[joint]={'raw_normalized_quaternions_exact_frames270_to394':all(x==y for x,y in zip(a[269:],b[269:])),
                  'three_XYZ_yaw_exact_frames270_to394':all(euler(x)[1]==euler(y)[1] for x,y in zip(a[269:],b[269:])),
                  'later_three_XYZ_yaw_range_radians':[min(euler(q)[1] for q in a[269:]),max(euler(q)[1] for q in a[269:])],
                  'end':{r:{'source_frame':394,'native_time':13.1,'normalized_q_xyzw':qs(m,joint)[-1],
                            'three_XYZ_radians':euler(qs(m,joint)[-1])} for r,m in motions.items()},
                  'tail_native_poses':{r:[{'source_frame':i+1,'native_time':i/30,'normalized_q_xyzw':q,'three_XYZ_radians':euler(q)}
                                            for i,q in enumerate(qs(m,joint)) if i>=388] for r,m in motions.items()},
                  'limitation':'Native local orientation/yaw only. No body/world or runtime-rest claim.'}
    control_rows={row['source_frame']:row for row in detail['metrics']['control']['local_joint_angular'][joint]['release_rows']}
    candidate_rows={row['source_frame']:row for row in detail['metrics']['candidate']['local_joint_angular'][joint]['release_rows']}
    later[joint]['post_support_derivative_rows']=[{'source_frame':f,'native_time':(f-1)/30,
           'control_turn':control_rows[f]['turn_radians'],'candidate_turn':candidate_rows[f]['turn_radians'],
           'control_omega_step':control_rows[f]['omega_vector_step_change'],
           'candidate_omega_step':candidate_rows[f]['omega_vector_step_change']} for f in range(268,274)]
result={'kind':'Native saved-array release stencil; no new bake/playback',
        'clock':'30fps;8.55 lies between nativeframes257(8.533333) and258(8.566667), no interpolated8.55 sample was created.',
        'local_spatial_vector_basis':'Parent-local coordinate chart; never summed over hierarchy or labelled world motion.',
        'release_stencil_256_to260':stencil,'later_local_yaw_and_end':later,
        'analysis_source_sha256':sha(Path(__file__).read_bytes()),
        'original_report_sha256':sha((ROOT/'report.json').read_bytes()),
        'details_sha256':sha((ROOT/'native-details.json').read_bytes())}
(ROOT/'release-stencil.json').write_text(json.dumps(result,indent=2,allow_nan=False)+'\n')
(ROOT/'release-stencil-analysis.py').write_bytes(Path(__file__).read_bytes())
print(json.dumps({'report':str(ROOT/'release-stencil.json'),'later':later,'head_stencil':stencil['head']},allow_nan=False))
