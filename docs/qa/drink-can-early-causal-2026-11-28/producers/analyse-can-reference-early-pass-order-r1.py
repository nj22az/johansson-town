"""Saved actual candidate-pass order only; no product import or solver rerun."""
from pathlib import Path
import json,hashlib,math
B=Path('/tmp/can-reference-early-canonical-r1');O=Path('/tmp/can-reference-early-causal-r1')
P=B/'results/observe/observations.json';sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest();before=sha(P);assert before=='43441076c1e4337f182352b4bc7f5b3c52ba06be1ec1d7e7f2eefb6f23c6eb48'
d=json.loads(P.read_bytes())
def uq(e):
 return[-0.0 if x=={'$negativeZero':True}else x for x in e['state']['bones']['elbowR']['quaternion']['components']]
def mul(a,b):
 x,y,z,w=a;X,Y,Z,W=b;return[w*X+x*W+y*Z-z*Y,w*Y-x*Z+y*W+z*X,w*Z+x*Y-y*X+z*W,w*W-x*X-y*Y-z*Z]
def delta(q,p):
 x,y,z,w=mul(q,[-p[0],-p[1],-p[2],p[3]])
 if w<0:x,y,z,w=-x,-y,-z,-w
 s=math.hypot(x,y,z);return[2*x,2*y,2*z]if s<1e-12 else[v*2*math.atan2(s,w)/s for v in [x,y,z]]
rows=[]
for body in ['Johansson','Sverker']:
 ids=[x for x in d['eligibleInputs']if x['body']==body];prev=None;prevw=None
 for i,item in enumerate(ids):
  es=[e for e in d['traces']if e['callId']==item['callId']];phases={}
  for kind in ['reach','turn','twist']:
   a=[e for e in es if e['event']=='pose-after-'+kind and e['data'].get('tag')=='R'];assert len(a)==2
   for j,e in enumerate(a):phases['pass'+str(j+1)+'-'+kind]=uq(e)
  phases['return']=uq(next(e for e in es if e['event']=='can-return'))
  row={'body':body,'recordIndex':62+i,'actualRawTime':item['actualRawTime'],'q':phases,'withinFrameFromFirstReachRad':{k:math.hypot(*delta(q,phases['pass1-reach']))for k,q in phases.items()}}
  if prev:
   w={k:[v*60 for v in delta(q,prev[k])]for k,q in phases.items()};row['speed']={k:math.hypot(*v)for k,v in w.items()}
   if prevw:row['vectorVelocityStep']={k:math.hypot(*[x-y for x,y in zip(v,prevw[k])])for k,v in w.items()}
   prevw=w
  prev=phases;rows.append(row)
assert sha(P)==before
out=O/'actual-pass-order.json';assert not out.exists();out.write_text(json.dumps({'status':'SAVED_ACTUAL_TWO_PASS_BREAKDOWN','input':{str(P):before},'scriptSha256':sha(__file__),'rows':rows,'limits':['These are original search/final passes within a frame; no timestep is assigned between them.','Cross-frame velocities compare the same ordered phase at original60fps only.']},indent=2)+'\n');print('sha',sha(out))
for r in rows:
 if r['recordIndex']in[77,78]:print(json.dumps(r))
