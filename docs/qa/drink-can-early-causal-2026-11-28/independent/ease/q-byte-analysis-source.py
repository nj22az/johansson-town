"""Saved raw-byte comparison only; no product import or animation execution."""
import base64
import hashlib
import json
import math
import struct
import sys
from pathlib import Path

B=Path('/tmp/can-reference-early-canonical-r1')
OUT=Path('/tmp/can-reference-early-independent-r1')
if OUT.exists():raise RuntimeError('Fresh independent receipt directory required')
sha=lambda b:hashlib.sha256(b).hexdigest()
inputs={}
def read(path):
    path=Path(path);raw=path.read_bytes();inputs[str(path)]={'sha256':sha(raw),'bytes':len(raw)};return json.loads(raw)
records=read(B/'results/control/records.json')
observations=read(B/'results/observe/observations.json')
neutral=read(B/'neutrality.json')
assert inputs[str(B/'results/control/records.json')]['sha256']=='04dd8bc22ffa4e47cfcea664a7b1a0ed79a7e35f3597c96649a068c06b8b458a'
assert inputs[str(B/'results/observe/observations.json')]['sha256']=='43441076c1e4337f182352b4bc7f5b3c52ba06be1ec1d7e7f2eefb6f23c6eb48'
assert neutral['status']=='PASS_FULL_CANONICAL_RECORD_AND_42PAYLOAD_NEUTRALITY'
assert len(neutral['checks'])==10273 and all(c['pass'] is True for c in neutral['checks'])
assert records['architecture']=='x64' and sys.byteorder=='little'
def number(value):
    if isinstance(value,dict):
        assert value=={'$negativeZero':True},value
        return -0.0
    assert isinstance(value,(int,float)) and not isinstance(value,bool) and math.isfinite(value),value
    return float(value)
rows=[];mismatch=None;total=0;negative_zero_tags=0
for body in ['Johansson','Sverker']:
    rec=next(r for r in records['records'] if r['move']=='DrinkCan' and r['body']==body)
    events=[e for e in observations['traces'] if e['body']==body and e['move']=='DrinkCan' and e['event']=='can-return']
    assert len(events)==28
    per={'body':body,'move':'DrinkCan','recordFrames':[62,89],'calls':28,'joints':{}}
    for joint in ['shoulderR','elbowR','handR']:
        value=rec['joints'][joint]
        raw=base64.b64decode(value['base64'],validate=True)
        assert value['type']=='Float64Array' and len(raw)==value['byteLength']==value['length']*8
        assert sha(raw)==value['sha256']
        actual=[];expected=[];nz=0
        for frame,event in zip(range(62,90),events):
            q=event['state']['bones'][joint]['quaternion'];assert q['type']=='Quaternion'
            components=q['components'];assert len(components)==4
            nz+=sum(isinstance(v,dict) and v=={'$negativeZero':True} for v in components)
            observed=struct.pack('<4d',*(number(v) for v in components))
            canonical=raw[frame*32:frame*32+32]
            if observed!=canonical:
                mismatch={'body':body,'joint':joint,'recordFrame':frame,'actualRawTime':event['actualRawTime'],
                          'observedComponents':components,'canonicalHex':canonical.hex(),'observedHex':observed.hex()}
                break
            actual.append(observed);expected.append(canonical);total+=4
        per['joints'][joint]={'allFrameBytesExactlyEqual':mismatch is None,'arraySha256':value['sha256'],
                              'canonicalSelectedBytesSha256':sha(b''.join(expected)),
                              'observedSelectedBytesSha256':sha(b''.join(actual)),'negativeZeroTags':nz}
        negative_zero_tags+=nz
        if mismatch:break
    rows.append(per)
    if mismatch:break
for path,pin in inputs.items():assert sha(Path(path).read_bytes())==pin['sha256']
OUT.mkdir()
result={'status':'PASS_CAN_RETURN_Q_COMPONENT_BYTES_EXACT' if mismatch is None else 'BLOCKED_Q_COMPONENT_BYTE_MISMATCH_STOP',
        'inputs':inputs,'neutralityChecks':10273,'architecture':'x64 little-endian Float64',
        'componentComparisons':total,'negativeZeroTagsRetained':negative_zero_tags,'rows':rows,'mismatch':mismatch,
        'inputsStable':True,'derivedAngularAnalysisPerformed':False,
        'limits':['Exact can-return joint bits only; canonical direct animator, not real actor/player proof.',
                  'Negative-zero tags decode to IEEE754 negative zero; no quaternion normalization.']}
(OUT/'q-byte-verification.json').write_text(json.dumps(result,indent=2)+'\n')
(OUT/'q-byte-analysis-source.py').write_bytes(Path(__file__).read_bytes())
print(json.dumps(result,indent=2))
if mismatch:raise SystemExit(1)
