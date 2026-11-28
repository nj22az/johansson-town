"""Read retained JSON/source only; no Blender/Town import or curve evaluation.

All FK below composes the EXPORTED rounded game quaternions and actual metadata
rest offsets. It is an offline consistency check, not an exact native resample.
Stored Action controls, when supplied by the separate approved read, are only
read/dotted; no FCurve/Bezier interpolation is evaluated here.
"""
from pathlib import Path
import json,math,hashlib,traceback
B=Path('/workspace/johansson-checks/can-reference-dense-export-r2');T=B/'candidate-office/johansson-town';E=Path('/tmp/can-reference-dense-execution-r2');O=Path(__file__).resolve().parent
RECEIPT=O/'receipt.json'
if RECEIPT.exists():raise RuntimeError('Fresh saved diagnosis receipt required')
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
inputs={};checks=[];error=None;report={}
def load(p):
 p=Path(p);raw=p.read_bytes();inputs[str(p)]=sha(p);return raw
def check(n,ok,detail=None):
 checks.append({'name':n,'pass':bool(ok),'detail':detail})
 if not ok:raise AssertionError(n)
def norm(q):return math.sqrt(sum(x*x for x in q))
def qangle(a,b):return 2*math.acos(max(-1,min(1,abs(sum(x*y for x,y in zip(a,b)))/(norm(a)*norm(b)))))
def mm(a,b):return[[sum(a[r][k]*b[k][c]for k in range(4))for c in range(4)]for r in range(4)]
def compose(p,q):
 x,y,z,w=q;return[[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),p[0]],
 [2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),p[1]],
 [2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y),p[2]],[0,0,0,1]]
def point(m,p):return[sum(m[r][k]*p[k]for k in range(3))+m[r][3]for r in range(3)]
def vec(m,p):return[sum(m[r][k]*p[k]for k in range(3))for r in range(3)]
def fk(m,i,normalize):
 out={}
 for name,bone in m['props']['can']['made']['referenceFK']['bones'].items():
  q=m['joints'][name][4*i:4*i+4]if name in m['joints']else bone['quaternion'];q=[x/norm(q)for x in q]if normalize else q
  a=compose(bone['position'],q);out[name]=mm(out[bone['parent']],a)if bone['parent']else a
 return out
try:
 pf=json.loads(load(B/'preflight.json'));status=json.loads(load(B/'logs/native-export.status.json'));strict=json.loads(load(E/'postcheck/completion.json'));diagnostics=json.loads(load(E/'postcheck/dense-physical-diagnostics.json'))
 check('normal native and strict projection closed zero',status['nativeExitCode']==0 and status['error']is None and strict['error']is None and strict['status']=='PASS_EXACT_NATIVE_PROJECTION_AND_DENSE_DIAGNOSTICS_NOT_MOTION_ACCEPTANCE')
 raw=load(T/'src/avatars/motions/drink-can.js');m=json.loads(raw.split(b'export default ',1)[1].rstrip()[:-1]);v=json.loads(load(T/'tests/drink-can.verify.json'));kit=json.loads(load(T/'output/drink-can-native/kit.json'));source=load(T/'tools/blender/drink-can.py').decode()
 for rel in ['src/avatars/motions/drink-can.js','tests/drink-can.verify.json','output/drink-can-native/kit.json']:check('native output pin '+rel,sha(T/rel)==status['outputs'][rel]['sha256'])
 check('actual source pin',sha(T/'tools/blender/drink-can.py')==pf['expectedSourceHashes']['tools/blender/drink-can.py'])
 check('suspect index/time/contact',m['times'][313]==5.21667 and m['contact']['lip'][313]==v['lipWeight'][313]==1)
 rows=[];socket=kit['socket']['R'];rim=[0,kit['can']['rim']-.003,kit['can']['rimRadius']]
 for i in range(308,319):
  row={'sample':i,'rawTimeRounded':m['times'][i],'nativeFrame':1+i/2,'parity':'originalInteger'if i%2==0 else'newHalf','allJoints':{n:a[4*i:4*i+4]for n,a in m['joints'].items()},
   'allShapes':{n:a[i]for n,a in m['shapes'].items()},'allFace':{n:a[i]for n,a in m['face'].items()},'allProp':{n:a[i]for n,a in m['prop'].items()},'allContact':{n:a[i]for n,a in m['contact'].items()},'fill':m['fill'][i],
   'allReach':{n:a[3*i:3*i+3]for n,a in m['reach'].items()},'verify':{n:a[i]for n,a in v.items()if isinstance(a,list)},'wrist':{s:v['wrist'][s][i]for s in ['R','L']},'rimLipErrorM':math.dist(v['rim'][i],v['lip'][i])}
  row['jointNorms']={n:norm(q)for n,q in row['allJoints'].items()}
  if i>308:row['jointShortestTurnsFromPriorRad']={n:qangle(a[4*(i-1):4*i],a[4*i:4*i+4])for n,a in m['joints'].items()}
  row['offlineReferenceFK']={}
  for normalize in [False,True]:
   world=fk(m,i,normalize);sq=socket['quaternion'];sq=[x/norm(sq)for x in sq]if normalize else sq;can=mm(world['handR'],compose(socket['position'],sq));r=point(can,rim);lip=point(world['head'],kit['lip']['lower']);up=vec(can,[0,1,0]);hand=[world['handR'][r][3]for r in range(3)]
   row['offlineReferenceFK']['normalizedDiagnostic'if normalize else'rawRoundedExportQ']={'handR':hand,'canRim':r,'lip':lip,'canUp':up,'rimLipErrorM':math.dist(r,lip),'rimVsNativeV_M':math.dist(r,v['rim'][i]),'lipVsNativeV_M':math.dist(lip,v['lip'][i]),'upVsNativeV':math.dist(up,v['canUp'][i])}
  rows.append(row)
 # RIG->socket.R->Can is bone parenting. No independent can animation/driver
 # is declared. The source quotes are retained verbatim for auditability.
 source_ranges=[(174,179),(243,257),(334,338),(412,422),(979,984),(995,1007),(1012,1027)]
 excerpts=[{'lines':[a,b],'text':'\n'.join(source.splitlines()[a-1:b])}for a,b in source_ranges]
 native_errors=[{'sample':i,'t':m['times'][i],'errorM':math.dist(v['rim'][i],v['lip'][i])}for i,w in enumerate(v['lipWeight'])if w>.99]
 suspect=[r for r in rows if r['sample']==313][0];neighbors=[r for r in rows if r['sample']in[312,314]]
 report={'scope':'Saved output/source evidence only; no model, scene, pose, curve or runtime sampling. Offline FK uses rounded exported quaternions, so residual is not native-bit identity.',
  'suspect':suspect,'neighbors':neighbors,'contactErrorMax':max(native_errors,key=lambda x:x['errorM']),'nativeDiagnostics':diagnostics,
  'verificationNonArrayMetadata':{n:a for n,a in v.items()if not isinstance(a,list)and n!='wrist'},'sourceExcerpts':excerpts,'observedMechanism':'Sample313 elbowR changes along with chest-relative and head-relative hand reach, while local shoulderR/handR and lip stay near their neighbors. The rim follows that changed deform pose. This is not solely a can-object cached-matrix discrepancy.',
  'sourceSeam':'Baked quaternions are written directly by set_game_local/keyframe_insert. Scalar component FCurves have Bezier interpolation. Export canonicalizes only the resulting game q.w after native evaluation; it does not hemisphere-align stored baked keys before interpolation.',
  'remainingUncertainty':'Stored raw adjacent Action quaternion signs/handles are needed to prove an antipodal-key cause; no such cause is inferred solely from a smooth signed export at integer knots.'}
 curves_file=E/'stored-curves/all-twelve-curves.json';curve_receipt=E/'stored-curves/completion.json'
 if curves_file.exists()and curve_receipt.exists():
  cr=json.loads(load(curve_receipt));check('separate stored Action identity passed',cr['status']=='PASS_ALL_TWELVE_STORED_BAKED_CURVES_EXACT'and cr['error']is None);curves=json.loads(load(curves_file));pairs={};negative=[]
  for role,table in curves.items():
   pairs[role]={}
   for bone in ['shoulderR','elbowR','handR']:
    channels=[table[bone+'#'+str(c)]['keys']for c in range(4)];check('stored channel grids align '+role+'/'+bone,all([k['co'][0]for k in ch]==[k['co'][0]for k in channels[0]]for ch in channels))
    records={ch['co'][0]:[channels[c][j]for c in range(4)]for j,ch in enumerate(channels[0])}
    selected={}
    for frame in [156,157,158,159]:selected[str(frame)]={'rawWXYZ':[k['co'][1]for k in records[frame]],'channelControls':records[frame]}
    q1=selected['157']['rawWXYZ'];q2=selected['158']['rawWXYZ'];signed=sum(x*y for x,y in zip(q1,q2))/(norm(q1)*norm(q2));pairs[role][bone]={'frames':selected,'rawSignedNormalizedEndpointDot157to158':signed,'physicalShortestTurnRad157to158':qangle(q1,q2)}
    for f,g in zip(list(records),list(records)[1:]):
     a=[k['co'][1]for k in records[f]];b=[k['co'][1]for k in records[g]];d=sum(x*y for x,y in zip(a,b))/(norm(a)*norm(b))
     if d<0:negative.append({'role':role,'bone':bone,'fromNativeFrame':f,'toNativeFrame':g,'signedNormalizedDot':d})
  report['storedActionEvidence']={'receiptSha256':sha(curve_receipt),'rawPairs':pairs,'allNegativeAdjacentRawQuaternionPairs':negative,'noFCurveOrBezierEvaluation':True}
  ed=pairs['new']['elbowR']['rawSignedNormalizedEndpointDot157to158'];report['storedAntipodalPairConfirmed']=ed<-.99
  if ed<-.99:report['remainingUncertainty']='The saved raw Action pair proves near-antipodal adjacent elbow keys despite physically close integer endpoints. Native HALF export observed a genuine elbow/reach/rim excursion. Stored controls are retained without new curve evaluation; no repair/trial is proposed here.'
 (O/'neighbor-rows.json').write_text(json.dumps(rows,indent=2)+'\n')
except Exception as exc:error={'name':type(exc).__name__,'message':str(exc),'traceback':traceback.format_exc()}
finally:
 for p,h in inputs.items():
  try:ok=sha(p)==h
  except Exception:ok=False
  checks.append({'name':'input unchanged '+p,'pass':ok})
 if error is None and any(not c['pass']for c in checks):error={'name':'IntegrityError','message':'Saved diagnostic input changed'}
 receipt={'status':'SAVED_NATIVE_HALF_CAUSE_EVIDENCE_NOT_REPAIR_ACCEPTANCE'if error is None else'FAILED_RETAINED','producerSha256':sha(__file__),'inputPins':inputs,'checks':checks,'report':report,'error':error}
 with RECEIPT.open('x')as f:json.dump(receipt,f,indent=2);f.write('\n')
 print(json.dumps({'status':receipt['status'],'receipt':str(RECEIPT),'sha256':sha(RECEIPT),'checks':len(checks),'error':error,'hasStoredActionEvidence':'storedActionEvidence'in report}))
if error is not None:raise SystemExit(1)
