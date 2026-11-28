"""Saved bytes only: full r2 dense output identity against the failed r1 export.

The unchanged strict even-projection checker must pass first. Every allowed
hidden ring row is validated, then restored ONLY for full literal comparison.
No model/curve/pose sampling, Town imports, re-export or tolerance change.
"""
from pathlib import Path
import json,traceback
import lexical as L
from shared import BASE,HERE,MOTION,VERIFY,sha,digest,preflight,integrity,successful_native,file_info
OUT=HERE/'readout-delta';OUT.mkdir(exist_ok=True);RECEIPT=OUT/'completion.json'
if RECEIPT.exists():raise RuntimeError('Fresh readout-delta receipt required')
checks=[];error=None;before=None;after=None;bound={};report={}
def check(name,ok,detail=None):
 checks.append({'name':name,'pass':bool(ok),'detail':detail})
 if not ok:raise AssertionError(name)
def bind(path,expected=None):
 info=file_info(path);check('bound input '+str(path),expected is None or info['sha256']==expected,info)
 bound[str(path)]=info['sha256'];return Path(path).read_bytes()
def token(raw,parser,path):
 n=parser.nodes[path];return raw[n['start']:n['end']]
def substitute(raw,parser,replacements):
 spans=sorted((parser.nodes[path]['start'],parser.nodes[path]['end'],value)for path,value in replacements.items())
 check('nonoverlapping literal replacements',all(b<=c for(a,b,_),(c,d,_)in zip(spans,spans[1:])))
 for lo,hi,value in reversed(spans):raw=raw[:lo]+value+raw[hi:]
 return raw
try:
 p=preflight();town=Path(p['town']);before=integrity(True);check('immutable inputs before dense delta check',before['pass'])
 native=successful_native();bind(BASE/'logs/native-export.status.json')
 for info in native['outputs'].values():bind(info['path'],info['sha256'])
 post=HERE/'postcheck/completion.json';post_raw=bind(post);post_data=json.loads(post_raw)
 check('UNCHANGED strict M266/Vcca projection gate passed',post_data['status']=='PASS_EXACT_NATIVE_PROJECTION_AND_DENSE_DIAGNOSTICS_NOT_MOTION_ACCEPTANCE'and post_data['error']is None and post_data['before']['pass']and post_data['after']['pass']and all(x['pass']for x in post_data['checks']))
 failed=bind(p['r1FailedPostcheck'],p['r1FailedPostcheckSha256']);failed_data=json.loads(failed)
 check('failed r1 evidence remains labelled failed',failed_data['status']=='FAILED_RETAINED'and failed_data['error']is not None)
 r1status_raw=bind(Path(p['r1Root'])/'logs/native-export.status.json');r1status=json.loads(r1status_raw)
 check('failed r1 native itself exited zero with stable pins',r1status['nativeExitCode']==0 and r1status['error']is None and r1status['before']['pass']and r1status['after']['pass'])
 old_m_info=p['r1NativeOutputs'][MOTION];old_v_info=p['r1NativeOutputs'][VERIFY]
 check('r1 status matches independently protected output pins',all(r1status['outputs'][rel]==info for rel,info in p['r1NativeOutputs'].items()))
 old_m_raw=bind(old_m_info['path'],old_m_info['sha256']);old_v_raw=bind(old_v_info['path'],old_v_info['sha256'])
 new_m_raw=Path(town/MOTION).read_bytes();new_v_raw=Path(town/VERIFY).read_bytes()
 old,op=L.parse_motion(old_m_raw);new,np=L.parse_motion(new_m_raw)
 gp=('props','can','made','referenceFK','provenance','generatorSha256')
 check('r1 motion has actual r1 generator provenance',op.nodes[gp]['value']==p['readoutOnlyVsR1Generator']['old'])
 check('r2 motion has actual r2 generator provenance',np.nodes[gp]['value']==p['expectedSourceHashes']['tools/blender/drink-can.py']==p['readoutOnlyVsR1Generator']['new'])
 restored_m=substitute(new_m_raw,np,{gp:token(old_m_raw,op,gp)})
 check('FULL dense M63 identity after ONLY actual generator SHA restoration',restored_m==old_m_raw,{'restoredSha256':digest(restored_m),'r1Sha256':digest(old_m_raw)})
 old_v,ovp=L.parse_json(old_v_raw);new_v,nvp=L.parse_json(new_v_raw)
 check('both full dense grids are fps60 with787 samples',old['fps']==new['fps']==60 and len(old['times'])==len(new['times'])==787)
 check('both verification time grids match unchanged actual dense motion',old_v['times']==new_v['times']==new['times'])
 events=[e for e in old['events']if e['name']=='tabPocketed'];check('unique unchanged tabPocketed event',len(events)==1 and events==[e for e in new['events']if e['name']=='tabPocketed'])
 # The frozen source uses FPS30 and F(t)=round(t*FPS)+1. The held ring is
 # hidden at F(tabPocketed+1/FPS). Dense sample i is frame1+i/2.
 authoring_fps=30;hidden_frame=round((events[0]['t']+1/authoring_fps)*authoring_fps)+1
 first_hidden=2*(hidden_frame-1);last_visible_integer=first_hidden-2
 check('event-derived hidden boundary lies on an original integer',first_hidden%2==0 and 0<=last_visible_integer<first_hidden<len(new['times']))
 cache=token(old_v_raw,ovp,('ringAt',last_visible_integer))
 check('last visible ORIGINAL integer point remains actual and literal-exact',token(new_v_raw,nvp,('ringAt',last_visible_integer))==cache)
 replacements={};changed=[]
 for i in range(first_hidden,len(new['times'])):
  check('inactive hidden ring weight '+str(i),type(new_v['ringWeight'][i])in(int,float)and type(old_v['ringWeight'][i])in(int,float)and new_v['ringWeight'][i]==old_v['ringWeight'][i]==0)
  path=('ringAt',i);actual=token(new_v_raw,nvp,path);prior=token(old_v_raw,ovp,path)
  check('hidden row equals last visible ORIGINAL integer lexemes '+str(i),actual==cache)
  replacements[path]=prior
  if actual!=prior:changed.append(i)
 restored_v=substitute(new_v_raw,nvp,replacements)
 check('FULL V identity except validated inactive hidden ring readout; ALL visible halves exact',restored_v==old_v_raw,{'restoredSha256':digest(restored_v),'r1Sha256':digest(old_v_raw)})
 report={'motionIdentity':'All787 full dense samples and all other M bytes exact after ONLY actual generator provenance SHA restoration; fps60 retained.',
  'verifyIdentity':'All full dense V bytes exact after restoring ONLY individually validated inactive hidden ring rows. No row excluded.',
  'r1Motion':old_m_info,'newMotion':file_info(town/MOTION),'r1Verify':old_v_info,'newVerify':file_info(town/VERIFY),
  'strictPostcheck':file_info(post),'tabPocketed':events[0],'authoringFps':authoring_fps,'hiddenNativeFrame':hidden_frame,'firstHiddenDenseIndex':first_hidden,
  'lastVisibleOriginalIntegerDenseIndex':last_visible_integer,'cacheRawLexeme':cache.decode('ascii'),'validatedHiddenRows':len(replacements),
  'changedHiddenRows':len(changed),'changedDenseIndexRange':[changed[0],changed[-1]]if changed else None,
  'lastVisibleHalfPointLiteralExact':token(new_v_raw,nvp,('ringAt',first_hidden-1))==token(old_v_raw,ovp,('ringAt',first_hidden-1)),
  'scope':'Saved output identity only. No native curve/actual caller/runtime contact/principles/visual acceptance.'}
except Exception as exc:error={'name':type(exc).__name__,'message':str(exc),'traceback':traceback.format_exc()}
finally:
 after=integrity(True)
 for path,h in bound.items():
  try:ok=sha(path)==h
  except Exception:ok=False
  checks.append({'name':'bound input stable after dense delta check '+path,'pass':ok})
 if before and before.get('executionSealSha256')!=after.get('executionSealSha256')and error is None:error={'name':'IntegrityError','message':'Execution seal changed across saved-data command'}
 if error is None and(not after['pass']or any(not c['pass']for c in checks)):error={'name':'IntegrityError','message':'Dense delta check inputs/dependencies/baselines changed'}
 receipt={'status':'PASS_FULL_DENSE_IDENTITY_WITH_ONLY_VALIDATED_INACTIVE_RING_READOUT_DELTA'if error is None else'FAILED_RETAINED',
  'scriptSha256':sha(__file__),'before':before,'after':after,'checks':checks,'inputPins':bound,'report':report,'error':error}
 with RECEIPT.open('x')as handle:json.dump(receipt,handle,indent=2);handle.write('\n')
 print(json.dumps({'status':receipt['status'],'receipt':str(RECEIPT),'sha256':sha(RECEIPT),'checks':len(checks),'error':error}))
if error is not None:raise SystemExit(1)
