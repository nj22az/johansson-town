#!/usr/bin/env python3
"""Read final generated native arrays only; no player/product import or simulation."""
import hashlib,json,math
from pathlib import Path
B=Path('/workspace/johansson-checks/can-release-key-bake-r1')
O=Path('/tmp/can-release-key-native-independent-r1')
if O.exists():raise RuntimeError('Fresh independent output required')
O.mkdir();inputs={};sha=lambda b:hashlib.sha256(b).hexdigest()
def read(p):
 p=Path(p).resolve();b=p.read_bytes();inputs[str(p)]={'sha256':sha(b),'bytes':len(b)};return b
def load(p):return json.loads(read(p))
def motion(p):
 text=read(p).decode();assert text.count('export default ')==1
 return json.loads(text.split('export default ',1)[1].strip()[:-1])
completion=load(B/'completion.json');preflight=load(B/'preflight.json')
roots={'candidate':Path(preflight['town']),
 'control':Path('/workspace/johansson-checks/can-native-bake-r1/control-office/johansson-town'),
 'published':Path('/workspace/nj22az.github.io/johansson-town')}
M={role:motion(root/'src/avatars/motions/drink-can.js')for role,root in roots.items()}
V={role:load(root/'tests/drink-can.verify.json')for role,root in roots.items()}
for relative in ('src/avatars/motions/drink-can.js','tests/drink-can.verify.json'):
 for role,records in (('candidate',completion['outputs']),('control',preflight['closedControlOutputs'])):
  if inputs[str(roots[role]/relative)]['sha256']!=records[relative]['sha256']:raise RuntimeError('Closed native output changed')
 expected=preflight['motionInputSha256']if relative.endswith('.js')else preflight['verifyInputSha256']
 if inputs[str(roots['published']/relative)]['sha256']!=expected:raise RuntimeError('Retained live input changed')
def norm(v):return math.sqrt(sum(x*x for x in v))
def sub(a,b):return[x-y for x,y in zip(a,b)]
def qn(q):n=norm(q);return[x/n for x in q]
def qm(a,b):
 x,y,z,w=a;u,v,t,s=b;return[w*u+x*s+y*t-z*v,w*v-x*t+y*s+z*u,w*t+x*v-y*u+z*s,w*s-x*u-y*v-z*t]
def qlog(q):
 q=qn(q)
 if q[3]<0:q=[-x for x in q]
 n=norm(q[:3]);a=2*math.atan2(n,q[3]);return[x*a/n for x in q[:3]]if n>1e-15 else[0.,0.,0.]
def delta(a,b):
 if a==b:return[0.,0.,0.]
 b=qn(b);return qlog(qm(qn(a),[-b[0],-b[1],-b[2],b[3]]))
def qs(a):return[qn(a[i:i+4])for i in range(0,len(a),4)]
def loc(i):return{'index':i,'sourceFrame':i+1,'nativeTime':i/30}
def peak(a,inds):
 i=max(inds,key=lambda i:a[i]);return{**loc(i),'value':a[i]}
def support(a,b):
 changed=[i for i,(x,y)in enumerate(zip(a,b))if x!=y];ranges=[]
 for i in changed:
  if ranges and ranges[-1][1]+1==i:ranges[-1][1]=i
  else:ranges.append([i,i])
 return{'count':len(changed),'ranges':[{'first':loc(a),'last':loc(b)}for a,b in ranges],
        'before8_25':[loc(i)for i in changed if i/30<8.25],'after8_95':[loc(i)for i in changed if i/30>8.95]}
metrics={};N=394
for role,m in M.items():
 assert len(m['times'])==N and m['fps']==30 and m['times'][-1]==13.1
 metrics[role]={}
 for j,flat in m['joints'].items():
  a=qs(flat);omega=[[0.,0.,0.]]+[[v*30 for v in delta(a[i],a[i-1])]for i in range(1,N)]
  speed=[norm(v)for v in omega];step=[0.,0.]+[norm(sub(omega[i],omega[i-1]))for i in range(2,N)]
  scalar=[0.,0.]+[abs(speed[i]-speed[i-1])/30 for i in range(2,N)]
  metrics[role][j]={'all':{'speed':peak(speed,range(1,N)),'deltaOmega':peak(step,range(2,N)),'scalarTurnStep':peak(scalar,range(2,N))},
   'release':{'speed':peak(speed,[i for i in range(1,N) if 8.25<=i/30<=8.95]),
              'deltaOmega':peak(step,[i for i in range(2,N) if 8.25<=i/30<=8.95])},
   'releaseStencil':[{**loc(i),'q':a[i],'omega':omega[i],'speed':speed[i],'deltaOmega':sub(omega[i],omega[i-1]),
                      'deltaOmegaNorm':step[i],'scalarTurnStep':scalar[i]}for i in range(253,273)]}
ab={};historical={}
for label,rolea,roleb,out in (('control-to-candidate','control','candidate',ab),('published-to-fresh-control','published','control',historical)):
 for j in M[rolea]['joints']:
  a,b=qs(M[rolea]['joints'][j]),qs(M[roleb]['joints'][j]);angles=[norm(delta(x,y))for x,y in zip(a,b)]
  out[j]={'support':support([M[rolea]['joints'][j][i:i+4]for i in range(0,N*4,4)],
                           [M[roleb]['joints'][j][i:i+4]for i in range(0,N*4,4)]),
          'maxAngle':peak(angles,range(N))}
invariants={k:M['candidate'].get(k)==M['control'].get(k)for k in('format','version','name','fps','times','shapes','face','prop','contact','fill','events','markers','props','by')}
invariants.update({'verify.'+k:V['candidate'][k]==V['control'][k]for k in('name','times','lipWeight','ringWeight')})
wrists={}
for role,v in V.items():
 wrists[role]={}
 for side,rows in v['wrist'].items():
  mirror=[[q[0],q[1]if side=='R'else-q[1],q[2]if side=='R'else-q[2]]for q in rows]
  excess=[max([0.]+[max(lo-q[i],q[i]-hi)for i,(lo,hi)in enumerate(((-.35,.5),(-.45,.45),(-1.1,1.25)))])for q in mirror]
  wrists[role][side]={'maxExcess':peak(excess,range(N)),'axisRanges':[[min(q[i]for q in mirror),max(q[i]for q in mirror)]for i in range(3)]}
adverse=[]
for j in metrics['control']:
 for measure in('speed','deltaOmega','scalarTurnStep'):
  a,b=metrics['control'][j]['all'][measure],metrics['candidate'][j]['all'][measure]
  if b['value']>a['value']:adverse.append({'joint':j,'metric':measure,'control':a,'candidate':b})
stable=all(sha(Path(p).read_bytes())==v['sha256']for p,v in inputs.items());assert stable
report={'scope':'Independent final30fps native arrays only; no60fps player/actor/audit/clearance inference.',
 'inputs':inputs,'inputsStable':stable,'completionStatus':completion['status'],'choreography':invariants,
 'allChoreographyExact':all(invariants.values()),'metrics':metrics,'controlToCandidate':ab,'publishedToFreshControl':historical,
 'nativeWristBounds':wrists,'adverseNewGlobalExtrema':adverse,
 'limits':['Every small new peak/support is retained; size does not waive it.',
 'Parent separately resolves fresh GLB UUID differences/input identity and whole-range native fields.',
 'No causal Rpole-history attribution is inferred solely from downstream changed native Qs.']}
(O/'report.json').write_text(json.dumps(report,indent=2,allow_nan=False)+'\n');(O/'analysis.py').write_bytes(Path(__file__).read_bytes())
print(json.dumps({'report':str(O/'report.json'),'stable':stable,'choreographyExact':all(invariants.values()),
 'keyStencils':{role:{j:[{k:v for k,v in x.items() if k in('sourceFrame','nativeTime','speed','deltaOmegaNorm')} for x in metrics[role][j]['releaseStencil']if x['sourceFrame']in(257,258,259,260,261,262)]for j in('elbowR','handR')}for role in('control','candidate')},
 'adverseNewGlobalExtrema':adverse},allow_nan=False))
