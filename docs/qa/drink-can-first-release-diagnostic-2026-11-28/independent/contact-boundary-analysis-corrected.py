#!/usr/bin/env python3
"""Saved local geometry at a vanishing contact; no actor/solver/product import."""
import hashlib
import json
import math
from pathlib import Path

B = Path('/tmp/can-production-actor-first-release-r1')
OUT = Path('/tmp/can-first-pull-local-stage-review-r1')
raw = (B/'results/observe/observations.json').read_bytes()
source_sha = hashlib.sha256(raw).hexdigest()
if source_sha != '9781fe077b83cfb63ad5b9cda61b43d2b5f6bdec9860704407c7d9092cd5e4eb':
    raise RuntimeError('Eligible trace changed')
events = json.loads(raw)

def norm(v):
    return math.sqrt(sum(x*x for x in v))
def sub(a,b):
    return [x-y for x,y in zip(a,b)]
def add(a,b):
    return [x+y for x,y in zip(a,b)]
def cross(a,b):
    return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]
def qn(q):
    n = norm(q)
    return [x/n for x in q]
def mul(a,b):
    x,y,z,w = a
    u,v,t,s = b
    return [w*u+x*s+y*t-z*v, w*v-x*t+y*s+z*u, w*t+x*v-y*u+z*s, w*s-x*u-y*v-z*t]
def inv(q):
    x,y,z,w = qn(q)
    return [-x,-y,-z,w]
def rot(q,v):
    return mul(mul(qn(q),[*v,0]),inv(q))[:3]
def angle(a,b):
    if a == b:
        return 0.
    q = qn(mul(qn(a),inv(b)))
    return 2*math.atan2(norm(q[:3]),abs(q[3]))
def q(e,j):
    return e['nodes'][j]['quaternion']
def arm_points(e):
    nodes = e['nodes']
    for name in ('shoulderR','elbowR','handR'):
        if nodes[name]['scale'] != [1,1,1]:
            raise RuntimeError('Unexpected arm scale')
    S = nodes['shoulderR']['position']
    E = add(S,rot(q(e,'shoulderR'),nodes['elbowR']['position']))
    W = add(E,rot(mul(q(e,'shoulderR'),q(e,'elbowR')),nodes['handR']['position']))
    return {'shoulder':S,'elbow':E,'wrist':W}
def find(es,tag,event):
    return next((e for e in es if e['tag']==tag and e['event']==event),None)

rows = []
ticks = sorted({e['frame']['tick'] for e in events if e['frame']['phase']=='play' and
                e['rawClipTime'] is not None and 6.58 <= e['rawClipTime'] <= 6.68})
for tick in ticks:
    es = [e for e in events if e['frame']['tick']==tick]
    before = find(es,'lip','physical-target')
    contact = find(es,'lip','before-contact')
    after = find(es,'lip','after-contact')
    weighted = find(es,'lip','bring-weighted-point')
    reach = find(es,'lip','pose-after-reach')
    turn = find(es,'lip','pose-after-world-turn')
    first_twist = find(es,'lip','pose-after-twist')
    pole_in = find(es,'lip','bring-pole-input')
    pole = find(es,'lip','bring-pole')
    row = {'tick':tick,'playFrame':before['frame']['index'],'rawClipTime':before['rawClipTime'],
           'on':contact['data']['on'],'contact':contact['data']['contact'],
           'arm_after_contact_equals_before':all(q(before,j)==q(after,j) for j in ('shoulderR','elbowR','handR')),
           'physical_target':before['data'],'offset_target':contact['data'],
           'terminal_reach_executed':reach is not None}
    if weighted:
        d = weighted['data']
        row['weighted_point'] = d
        row['weighted_target_distance_metres'] = d['w']*d['d']
        row['aim_equals_at_exactly'] = d['aim']==d['at']
    if reach:
        stages = {'before':before,'first_reach':reach,'first_world_turn':turn,'first_twist':first_twist,'after_contact':after}
        row['same_frame_angles_from_before'] = {name:{j:angle(q(before,j),q(e,j)) for j in ('shoulderR','elbowR','handR')} for name,e in stages.items()}
        points = {name:arm_points(e) for name,e in stages.items()}
        row['same_frame_chest_point_displacement_mm'] = {name:{j:norm(sub(v[j],points['before'][j]))*1000 for j in ('elbow','wrist')} for name,v in points.items()}
        row['points_chest'] = points
        pre = pole_in['data']['out']
        # Source out is normalized IN PLACE by `pole=out.addScaledVector(...).normalize()`.
        # Recover its pre-normalization scalar from the observed direction, not by
        # subtracting a unit vector from a metre-valued projection.
        direction = pole['data']['pole']
        bend = pole_in['data']['bend']
        cp = cross(pre,direction)
        cb = cross(bend,direction)
        denominator = sum(x*x for x in cb)
        if denominator < 1e-15:
            raise RuntimeError('Cannot recover bias from parallel directions')
        scalar = -sum(x*y for x,y in zip(cp,cb))/denominator
        bias = [scalar*x for x in bend]
        biased = add(pre,bias)
        cosine = sum(x*y for x,y in zip(pre,biased))/(norm(pre)*norm(biased))
        row['pole'] = {'input':pole_in['data'],'after':pole['data'],
                       'bias_vector_metres':bias,'bias_vector_mm':norm(bias)*1000,
                       'recovered_bias_scalar_mm':scalar*1000,
                       'recovered_direction_residual':norm(sub([x/norm(biased) for x in biased],direction)),
                       'post_out_alias_note':'Post out is already normalized and must not be subtracted as a metre-valued projection.',
                       'unbiased_out_mm':norm(pre)*1000,
                       'pole_rotation_degrees':math.degrees(math.acos(max(-1,min(1,cosine))))}
    rows.append(row)
result = {'kind':'Observed first-pull terminal vanishing-contact geometry; no replay or variant',
          'source_sha256':source_sha,'source':str(B/'results/observe/observations.json'),
          'coordinates':'Arm points are reconstructed in chest coordinates using only saved local Q/positions and unit scales; no cached world matrices or getter refreshes.',
          'rows':rows,'future_base':'Any repair must preserve selected1f440/ed4; no source edit is performed here.'}
destination = OUT/'contact-boundary-geometry-corrected.json'
destination.write_text(json.dumps(result,indent=2,allow_nan=False)+'\n')
(OUT/'contact-boundary-analysis-corrected.py').write_bytes(Path(__file__).read_bytes())
summary = []
for row in rows:
    summary.append({k:row.get(k) for k in ('rawClipTime','on','terminal_reach_executed','weighted_target_distance_metres','aim_equals_at_exactly')} |
                   {'correction':row.get('same_frame_angles_from_before'),
                    'point_mm':row.get('same_frame_chest_point_displacement_mm'),
                    'bias_mm':row.get('pole',{}).get('bias_vector_mm')})
print(json.dumps({'report':str(destination),'summary':summary},allow_nan=False))
