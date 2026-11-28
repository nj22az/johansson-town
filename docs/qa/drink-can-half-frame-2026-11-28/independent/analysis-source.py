"""Saved Action JSON/raw keys only; no Blender, curve/pose evaluation or product import."""
from pathlib import Path
import hashlib
import json
import math

CURVES=Path('/tmp/can-reference-dense-execution-r2/stored-curves/all-twelve-curves.json')
VERIFY=Path('/workspace/johansson-checks/can-reference-dense-export-r2/candidate-office/johansson-town/tests/drink-can.verify.json')
DIAG=Path('/tmp/can-reference-dense-execution-r2/postcheck/dense-physical-diagnostics.json')
OUT=Path('/tmp/can-dense-raw-key-antipodal-independent-r1')
if OUT.exists():raise RuntimeError('Fresh independent output required')
sha=lambda b:hashlib.sha256(b).hexdigest()
paths=[CURVES,VERIFY,DIAG];raw={str(p):p.read_bytes() for p in paths}
data=json.loads(raw[str(CURVES)]);verify=json.loads(raw[str(VERIFY)]);diag=json.loads(raw[str(DIAG)])
def at(curve,frame):
    values=[k for k in curve['keys'] if k['co'][0]==frame]
    assert len(values)==1
    return values[0]
result=[]
for bone in ['shoulderR','elbowR','handR']:
    roles={}
    for role in ['old','new']:
        channels=[data[role][bone+'#'+str(c)] for c in range(4)]
        assert all(c['dataPath']=='pose.bones["'+bone+'"].rotation_quaternion' and c['arrayIndex']==i for i,c in enumerate(channels))
        assert all(len(c['keys'])==394 for c in channels)
        keys={str(frame):[at(c,frame) for c in channels] for frame in [157,158]}
        a=[k['co'][1] for k in keys['157']];b=[k['co'][1] for k in keys['158']]
        dot=sum(x*y for x,y in zip(a,b));na=math.hypot(*a);nb=math.hypot(*b)
        roles[role]={'keysWXYZ':{'157':a,'158':b},'norms':[na,nb],'rawDot':dot,
                     'dotDividedByNormProduct':dot/(na*nb),
                     'rawComponentDistance':math.dist(a,b),'signNegatedEndpointDistance':math.hypot(*(x+y for x,y in zip(a,b))),
                     'storedKeysAndHandlesByWXYZ':keys,
                     'curveFlags':[{'index':c['arrayIndex'],'extrapolation':c['extrapolation'],'autoSmoothing':c['autoSmoothing'],'mute':c['mute'],'modifierTypes':c['modifierTypes']} for c in channels]}
    exact=json.dumps(roles['old'],separators=(',',':'))==json.dumps(roles['new'],separators=(',',':'))
    result.append({'bone':bone,'oldAndNewExtractedKeysHandlesAndRawMetricsExactlyEqual':exact,'roles':roles})
physical=[]
for i in [312,313,314]:
    physical.append({'denseSample':i,'nativeFrame':1+i/2,'time':verify['times'][i],
                     'lipWeight':verify['lipWeight'][i],'rim':verify['rim'][i],'lip':verify['lip'][i],
                     'savedRimLipDistanceM':math.dist(verify['rim'][i],verify['lip'][i]),
                     'wristEulerR':verify['wrist']['R'][i]})
assert all(p.read_bytes()==raw[str(p)] for p in paths)
receipt={'status':'SAVED_STORED_QUATERNION_KEY_DIAGNOSTIC_ONLY_NO_CURVE_OR_POSE_EVALUATION',
         'inputs':{str(p):{'sha256':sha(raw[str(p)]),'bytes':len(raw[str(p)])} for p in paths},
         'frames':[157,158],'componentOrder':'WXYZ, raw Blender rotation_quaternion channel indices0..3',
         'keyPairs':result,'existingDenseNativeReadouts':physical,'originalDenseDiagnosticMax':diag['all']['lip']['max'],
         'inputsStable':True,
         'limits':['Raw key dot/norm/distance metrics only; neither FCurve nor Bezier nor quaternion pose interpolation was evaluated.',
                   'Saved native XYZ distance is an existing-output readout, not a new native sample.',
                   'A negative endpoint dot identifies stored hemisphere discontinuity; no unobserved intermediate pose is synthesized.',
                   'No repair proposal or source modification.']}
OUT.mkdir();(OUT/'receipt.json').write_text(json.dumps(receipt,indent=2,allow_nan=False)+'\n')
(OUT/'analysis-source.py').write_bytes(Path(__file__).read_bytes())
print(json.dumps({'receipt':str(OUT/'receipt.json'),'inputsStable':True,
                  'keys':[{'bone':r['bone'],'oldNewEqual':r['oldAndNewExtractedKeysHandlesAndRawMetricsExactlyEqual'],
                           **{k:v for k,v in r['roles']['new'].items() if k not in ['storedKeysAndHandlesByWXYZ','curveFlags']}} for r in result],
                  'existingDenseNativeReadouts':physical},indent=2))
