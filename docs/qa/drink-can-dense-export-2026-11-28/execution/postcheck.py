"""Saved native bytes only: exact even-sample lexical projection and dense diagnostics."""
from pathlib import Path
import json,math,traceback
import lexical as L
from shared import BASE,HERE,MOTION,VERIFY,sha,digest,preflight,integrity,successful_native,file_info
OUT=HERE/'postcheck';OUT.mkdir(exist_ok=True)
RECEIPT=OUT/'completion.json'
if RECEIPT.exists():raise RuntimeError('Fresh saved postcheck receipt required')
checks=[];error=None;before=None;after=None;bound={};report={}
def check(name,ok,detail=None):
 checks.append({'name':name,'pass':bool(ok),'detail':detail})
 if not ok:raise AssertionError(name)
def pin_bound(path,expected=None):
 info=file_info(path);check('bound input '+str(path),expected is None or info['sha256']==expected,info)
 bound[str(path)]=info['sha256'];return Path(path).read_bytes()
def token(raw,p,path):
 n=p.nodes[path];return raw[n['start']:n['end']]
def substitute(raw,p,replacements):
 spans=[(p.nodes[path]['start'],p.nodes[path]['end'],value)for path,value in replacements.items()]
 for (a,b,_),(c,d,_)in zip(sorted(spans),sorted(spans)[1:]):check('nonoverlapping replacement spans',b<=c)
 for lo,hi,value in sorted(spans,reverse=True):raw=raw[:lo]+value+raw[hi:]
 return raw
def projected_array(raw,parser,path,new_count,width=1):
 v=parser.nodes[path]['value'];check('dense array length '+repr(path),len(v)==new_count*width)
 # Copy original candidate token BYTES, never float-reserialize them. This
 # retains negative zero and every numeric/string lexeme in the old samples.
 indices=[2*i*width+r for i in range((new_count+1)//2)for r in range(width)]
 return b'['+b','.join(token(raw,parser,path+(i,))for i in indices)+b']'
def scalar_group(m,n,name):
 check('same '+name+' keys',list(m[name])==list(n[name]))
 for k,v in m[name].items():
  check('legal scalar '+name+'/'+k,len(v)==787 and all(L.finite_number(x)and-1e-6<=x<=1+1e-6 for x in v))
def contact_metrics(m,v,parity=None):
 def series(a,b,w):
  rows=[{'sample':i,'t':m['times'][i],'errorM':math.dist(a[i],b[i])}for i,x in enumerate(w)if x>.99 and(parity is None or i%2==parity)]
  return{'count':len(rows),'max':max(rows,key=lambda r:r['errorM'])if rows else None,'meanM':sum(r['errorM']for r in rows)/len(rows)if rows else None}
 out={'lip':series(v['rim'],v['lip'],v['lipWeight']),'ring':series(v['hook'],v['ringAt'],v['ringWeight']),'pocket':series(v['hook'],v['pocket'],m['contact']['pocket'])}
 limits=[[-.35,.5],[-.45,.45],[-1.1,1.25]]
 out['wrists']={}
 for side in ['R','L']:
  rows=[]
  for i,e in enumerate(v['wrist'][side]):
   if parity is not None and i%2!=parity:continue
   values=[e[0],e[1]if side=='R'else-e[1],e[2]if side=='R'else-e[2]]
   rows.append({'sample':i,'t':m['times'][i],'excessRad':max([0]+[max(lo-x,x-hi)for x,(lo,hi)in zip(values,limits)])})
  out['wrists'][side]=max(rows,key=lambda r:r['excessRad'])
 return out
try:
 p=preflight();town=Path(p['town']);before=integrity(True);check('immutable inputs before saved postcheck',before['pass'])
 native=successful_native();pin_bound(BASE/'logs/native-export.status.json')
 for v in native['outputs'].values():pin_bound(v['path'],v['sha256'])
 old_m_raw=pin_bound(Path(p['baseRoot'])/MOTION,p['baseHashes'][MOTION]);new_m_raw=Path(town/MOTION).read_bytes()
 old_v_raw=pin_bound(Path(p['baseRoot'])/VERIFY,p['baseHashes'][VERIFY]);new_v_raw=Path(town/VERIFY).read_bytes()
 old,op=L.parse_motion(old_m_raw);m,np=L.parse_motion(new_m_raw);oldv,ovp=L.parse_json(old_v_raw);v,nvp=L.parse_json(new_v_raw)
 N=len(m['times']);check('394→787 source sampling',len(old['times'])==394 and N==787 and N==2*len(old['times'])-1)
 check('only export fps60',m['fps']==60 and old['fps']==30)
 check('exact uniform exported times',m['times']==[round(i/60,5)for i in range(787)])
 check('parallel verification grid',v['times']==m['times'])
 check('same root motion/verify fields',list(m)==list(old)and list(v)==list(oldv))
 check('same joint and reach fields',list(m['joints'])==list(old['joints'])and list(m['reach'])==list(old['reach']))
 repl={('times',):projected_array(new_m_raw,np,('times',),N)}
 for name,data in m['joints'].items():
  check('joint length/domain '+name,len(data)==N*4 and all(L.finite_number(x)for x in data))
  check('legal quaternion norms '+name,all(.1<=math.hypot(*data[i:i+4])<=2 for i in range(0,len(data),4)))
  repl[('joints',name)]=projected_array(new_m_raw,np,('joints',name),N,4)
 for group in ['shapes','face','prop','contact']:
  scalar_group(m,old,group)
  for name in m[group]:repl[(group,name)]=projected_array(new_m_raw,np,(group,name),N)
 check('legal fill',len(m['fill'])==N and all(L.finite_number(x)and-1e-6<=x<=1+1e-6 for x in m['fill']))
 repl[('fill',)]=projected_array(new_m_raw,np,('fill',),N)
 for name,data in m['reach'].items():
  check('reach length/domain '+name,len(data)==N*3 and all(L.finite_number(x)and abs(x)<=2 for x in data));repl[('reach',name)]=projected_array(new_m_raw,np,('reach',name),N,3)
 gp=('props','can','made','referenceFK','provenance','generatorSha256')
 check('actual new generator metadata SHA',np.nodes[gp]['value']==p['expectedSourceHashes']['tools/blender/drink-can.py'])
 repl[gp]=token(old_m_raw,op,gp);repl[('fps',)]=token(old_m_raw,op,('fps',))
 projected_m=substitute(new_m_raw,np,repl)
 check('EXACT266 reconstruction incl all integer lexemes/metadata/header',projected_m==old_m_raw)
 vr={}
 for name in ['times','lipWeight','ringWeight','rim','lip','canUp','hook','ringAt','pocket']:
  vr[(name,)]=projected_array(new_v_raw,nvp,(name,),N)
  if name in ['rim','lip','canUp','hook','ringAt','pocket']:check('finite verification vectors '+name,all(L.vector(x,3)for x in v[name]))
 for side in ['R','L']:
  vr[('wrist',side)]=projected_array(new_v_raw,nvp,('wrist',side),N);check('finite wrist rows '+side,all(L.vector(x,3)for x in v['wrist'][side]))
 check('verification weights parallel to actual tracks',v['lipWeight']==m['contact']['lip']and v['ringWeight']==m['contact']['ring'])
 projected_v=substitute(new_v_raw,nvp,vr);check('EXACTcca reconstruction incl ringWeight/negative-zero lexemes',projected_v==old_v_raw)
 old_kit=p['closedNativeOutputs']['output/drink-can-native/kit.json'];check('kit bytes exact',sha(town/'output/drink-can-native/kit.json')==old_kit['sha256'])
 old_glb=p['closedNativeOutputs']['output/drink-can-native/body.glb'];a=L.glb_parts(pin_bound(old_glb['path'],old_glb['sha256']));b=L.glb_parts((town/'output/drink-can-native/body.glb').read_bytes())
 oj,ojp=L.parse_json(a[0][1]);nj,njp=L.parse_json(b[0][1]);allowed=[('materials',0,'extras','garment','texture','uuid'),('materials',0,'extras','garment','texture','image')]
 diffs=L.differences(oj,nj);check('only declared GLB UUID JSON paths',all(tuple(d['path'])in allowed for d in diffs),diffs)
 gr={}
 for path in allowed:
  check('canonical GLB UUID strings '+repr(path),L.uuid_text(ojp.nodes[path]['value'])and L.uuid_text(njp.nodes[path]['value']));gr[path]=token(a[0][1],ojp,path)
 check('all other GLB JSON literal bytes exact',substitute(b[0][1],njp,gr)==a[0][1]);check('entire GLB nonJSON chunks exact',a[1:]==b[1:])
 diagnostics={'all':contact_metrics(m,v),'originalInteger':contact_metrics(m,v,0),'newHalfFrames':contact_metrics(m,v,1),
  'scope':'Actual exported native points only. Diagnostics do not replace unchanged runtime contact/anatomy/principle tests.'}
 (OUT/'dense-physical-diagnostics.json').write_text(json.dumps(diagnostics,indent=2)+'\n')
 report={'samples':N,'fps':m['fps'],'projectedMotionSha256':digest(projected_m),'projectedVerifySha256':digest(projected_v),'actualNewMotion':file_info(town/MOTION),'actualNewVerify':file_info(town/VERIFY),'diagnostics':diagnostics,'glbDifferences':diffs,'literalGLBIdentityClaim':False,'curveIdentityStillRequiresSeparateActionOnlyReader':True}
except Exception as exc:error={'name':type(exc).__name__,'message':str(exc),'traceback':traceback.format_exc()}
finally:
 after=integrity(True)
 for path,h in bound.items():
  try:ok=sha(path)==h
  except Exception:ok=False
  checks.append({'name':'input stable after saved analysis '+path,'pass':ok})
 if before and before.get('executionSealSha256')!=after.get('executionSealSha256')and error is None:error={'name':'IntegrityError','message':'Execution seal changed across saved-data command'}
 if(error is None and(not after['pass']or any(not c['pass']for c in checks))):error={'name':'IntegrityError','message':'Postcheck input/dependency/baseline changed'}
 receipt={'status':'PASS_EXACT_NATIVE_PROJECTION_AND_DENSE_DIAGNOSTICS_NOT_MOTION_ACCEPTANCE'if error is None else'FAILED_RETAINED','scriptSha256':sha(__file__),'before':before,'after':after,'checks':checks,'inputPins':bound,'report':report,'error':error}
 with RECEIPT.open('x')as handle:json.dump(receipt,handle,indent=2);handle.write('\n')
 print(json.dumps({'status':receipt['status'],'receipt':str(RECEIPT),'sha256':sha(RECEIPT),'checks':len(checks),'error':error}))
if error is not None:raise SystemExit(1)
