"""Action-only stored twelve-channel identity. No native model/scene/pose evaluation."""
from pathlib import Path
from collections import Counter
import json,sys,traceback
sys.path.insert(0,str(Path(__file__).resolve().parent))
import bpy
from shared import BASE,HERE,sha,digest,preflight,integrity,successful_native,file_info
OUT=HERE/'stored-curves';OUT.mkdir(exist_ok=True);RECEIPT=OUT/'completion.json'
if RECEIPT.exists():raise RuntimeError('Fresh Action-only receipt required')
checks=[];error=None;before=None;after=None;bound={};data={};summaries={}
def check(name,ok,detail=None):
 checks.append({'name':name,'pass':bool(ok),'detail':detail})
 if not ok:raise AssertionError(name)
def bind(path,expected=None):
 info=file_info(path);check('bound input '+str(path),expected is None or info['sha256']==expected,info);bound[str(path)]=info['sha256']
def curves(action):
 if not hasattr(action,'fcurves'):raise RuntimeError('Unsupported Action FCurve API: '+action.name)
 return list(action.fcurves)
def counts():return{'objects':len(bpy.data.objects),'meshes':len(bpy.data.meshes),'scenes':len(bpy.data.scenes),'armatures':len(bpy.data.armatures)}
def key(k):return{'co':[float(v)for v in k.co],'left':[float(v)for v in k.handle_left],'right':[float(v)for v in k.handle_right],'leftType':k.handle_left_type,'rightType':k.handle_right_type,'interpolation':k.interpolation,'easing':k.easing,'keyType':k.type}
def describe(fc):return{'dataPath':fc.data_path,'arrayIndex':fc.array_index,'extrapolation':fc.extrapolation,'autoSmoothing':fc.auto_smoothing,'mute':fc.mute,'modifierTypes':[m.type for m in fc.modifiers],'keys':[key(k)for k in fc.keyframe_points]}
try:
 p=preflight();before=integrity(True);check('immutable inputs before Action read',before['pass']);native=successful_native();bind(BASE/'logs/native-export.status.json')
 for info in native['outputs'].values():bind(info['path'],info['sha256'])
 post=HERE/'postcheck/completion.json';bind(post);post_data=json.loads(post.read_bytes());check('saved projection gate passed',post_data['status']=='PASS_EXACT_NATIVE_PROJECTION_AND_DENSE_DIAGNOSTICS_NOT_MOTION_ACCEPTANCE'and post_data['error']is None)
 check('external autoexec disabled','--disable-autoexec'in sys.argv or'-Y'in sys.argv)
 old=p['closedNativeOutputs']['output/drink-can-native/drink-can.blend'];new=native['outputs']['output/drink-can-native/drink-can.blend']
 for role,info in [('old',old),('new',new)]:
  bind(info['path'],info['sha256']);original=counts();actions_before=[a.name for a in bpy.data.actions]
  with bpy.data.libraries.load(info['path'],link=False)as(src,dst):available=list(src.actions);dst.actions=available[:]
  loaded=list(dst.actions);check(role+': all Actions appended',all(a is not None for a in loaded));check(role+': native model/scene datablocks remain unloaded',counts()==original,{'before':original,'after':counts()})
  paths={'pose.bones["'+n+'"].rotation_quaternion'for n in ['shoulderR','elbowR','handR']}
  candidates=[a for a in loaded if paths.issubset({fc.data_path for fc in curves(a)})];check(role+': one matching Action',len(candidates)==1)
  action=candidates[0];all_curves=curves(action);selected={}
  for bone in ['shoulderR','elbowR','handR']:
   for component in range(4):
    found=[fc for fc in all_curves if fc.data_path=='pose.bones["'+bone+'"].rotation_quaternion'and fc.array_index==component];check(role+': unique '+bone+'/'+str(component),len(found)==1)
    fc=found[0];check(role+':394 stored keys '+bone+'/'+str(component),len(fc.keyframe_points)==394);selected[bone+'#'+str(component)]=describe(fc)
  data[role]=selected
  summaries[role]={'availableActionNames':available,'appendedActionNames':[a.name for a in loaded],'actionsBefore':actions_before,'selectedInMemoryName':action.name,
   'curveCount':len(all_curves),'keyCount':sum(len(fc.keyframe_points)for fc in all_curves),'modelCounts':counts(),
   'allCurveSummaries':[{'path':fc.data_path,'index':fc.array_index,'count':len(fc.keyframe_points),'interpolation':dict(Counter(k.interpolation for k in fc.keyframe_points)),'left':dict(Counter(k.handle_left_type for k in fc.keyframe_points)),'right':dict(Counter(k.handle_right_type for k in fc.keyframe_points))}for fc in all_curves]}
 for name,old_curve in data['old'].items():
  # JSON canonical encoding preserves signs of zero; no pose sampling, curve
  # evaluate(), quaternion conversion or normalization is used.
  a=json.dumps(old_curve,separators=(',',':')).encode();b=json.dumps(data['new'][name],separators=(',',':')).encode()
  check('entire stored curve/key/handle bytes '+name,a==b,{'oldSha256':digest(a),'newSha256':digest(b)})
 check('same104 curves/17406 stored keys',summaries['old']['curveCount']==summaries['new']['curveCount']==104 and summaries['old']['keyCount']==summaries['new']['keyCount']==17406)
 (OUT/'all-twelve-curves.json').write_text(json.dumps(data,indent=2)+'\n')
except Exception as exc:error={'name':type(exc).__name__,'message':str(exc),'traceback':traceback.format_exc()}
finally:
 after=integrity(True)
 for path,h in bound.items():
  try:ok=sha(path)==h
  except Exception:ok=False
  checks.append({'name':'input remains exact '+path,'pass':ok})
 if before and before.get('executionSealSha256')!=after.get('executionSealSha256')and error is None:error={'name':'IntegrityError','message':'Execution seal changed across saved-data command'}
 if error is None and(not after['pass']or any(not c['pass']for c in checks)):error={'name':'IntegrityError','message':'Action inspection input/dependency/baseline changed'}
 receipt={'status':'PASS_ALL_TWELVE_STORED_BAKED_CURVES_EXACT'if error is None else'FAILED_RETAINED','scriptSha256':sha(__file__),'blenderVersion':bpy.app.version_string,'before':before,'after':after,'inputPins':bound,'checks':checks,'summaries':summaries,'error':error,
  'scope':'Action datablocks only; no frame_set/update/FCurve.evaluate/pose/solver/save/bake/export/render. Normal factory startup only. Source bakeFPS30 is provenance, no native Scene fps read.',
  'actionNamePolicy':'Appending duplicate names may suffix in-memory IDs. Only stored curve/key/handle content is compared; raw names retained, not mistaken for file data edits.'}
 with RECEIPT.open('x')as handle:json.dump(receipt,handle,indent=2);handle.write('\n')
 print(json.dumps({'status':receipt['status'],'receipt':str(RECEIPT),'sha256':sha(RECEIPT),'checks':len(checks),'error':error}))
if error is not None:raise SystemExit(1)
