"""Read stored native action data only; no frame stepping/evaluation or writes to Blender data."""
from pathlib import Path
from collections import Counter
import hashlib,json,sys,traceback
import bpy
B=Path(__file__).resolve().parent
PREFLIGHT_SHA='ab49058f293f1e4f9ff3006bac3a75d5f27e630a85fd7c6e8762193d4d79d14b'
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
prebytes=(B/'preflight.json').read_bytes();pre=json.loads(prebytes)
OUT=B/'result.json'
if OUT.exists():raise RuntimeError('Fresh result required; preserve the prior inspection')
checks=[];error=None;stored=None
paths={**pre['inputs'],str(Path(__file__).resolve()):sha(__file__),str(B/'PROTOCOL.md'):sha(B/'PROTOCOL.md'),str(B/'preflight.json'):PREFLIGHT_SHA}
def pin(stage,path,expected):
 try:
  actual=sha(path);checks.append({'stage':stage,'path':path,'expected':expected,'actual':actual,'pass':actual==expected})
 except Exception as exc:checks.append({'stage':stage,'path':path,'expected':expected,'pass':False,'error':type(exc).__name__+': '+str(exc)})
def all_pins(stage):
 for p,h in paths.items():pin(stage,p,h)
def key(kp):
 return{'co':[float(x)for x in kp.co],'handleLeft':[float(x)for x in kp.handle_left],'handleRight':[float(x)for x in kp.handle_right],
  'interpolation':kp.interpolation,'handleLeftType':kp.handle_left_type,'handleRightType':kp.handle_right_type,'easing':kp.easing,'keyType':kp.type}
def curves(action):
 if not hasattr(action,'fcurves'):raise RuntimeError('Unsupported action FCurve API: '+action.name)
 return list(action.fcurves)
try:
 if hashlib.sha256(prebytes).hexdigest()!=PREFLIGHT_SHA:raise RuntimeError('Reviewed preflight changed')
 all_pins('before')
 if not all(c['pass']for c in checks):raise RuntimeError('Original input pin mismatch before load')
 # Only Action datablocks are appended. Native scenes/objects/meshes are never
 # requested, so no native model or scene is installed/evaluated by this script.
 counts=lambda:{'objects':len(bpy.data.objects),'meshes':len(bpy.data.meshes),'scenes':len(bpy.data.scenes),'armatures':len(bpy.data.armatures)}
 before_counts=counts();before_actions=[a.name for a in bpy.data.actions]
 with bpy.data.libraries.load(pre['blend'],link=False)as(data_from,data_to):
  available_actions=list(data_from.actions);data_to.actions=available_actions[:]
 loaded_actions=list(data_to.actions)
 if any(a is None for a in loaded_actions):raise RuntimeError('An appended Action datablock is missing')
 after_counts=counts()
 if before_counts!=after_counts:raise RuntimeError('Action-only load changed model/scene datablock counts')
 wanted={'pose.bones["'+n+'"].rotation_quaternion'for n in pre['bones']}
 candidates=[a for a in loaded_actions if wanted.issubset({fc.data_path for fc in curves(a)})]
 if len(candidates)!=1:raise RuntimeError('Expected one Action containing all requested baked quaternion paths')
 action=candidates[0];action_curves=curves(action)
 fps=pre['sourceBakeFPS'] # pinned generator/provenance, NOT a loaded native-scene observation
 summaries=[]
 for fc in sorted(action_curves,key=lambda c:(c.data_path,c.array_index)):
  keys=list(fc.keyframe_points)
  summaries.append({'dataPath':fc.data_path,'arrayIndex':fc.array_index,'keyCount':len(keys),'frameRange':[float(keys[0].co.x),float(keys[-1].co.x)]if keys else None,
   'interpolationCounts':dict(Counter(k.interpolation for k in keys)),'leftHandleCounts':dict(Counter(k.handle_left_type for k in keys)),
   'rightHandleCounts':dict(Counter(k.handle_right_type for k in keys)),'extrapolation':fc.extrapolation,'autoSmoothing':fc.auto_smoothing,
   'modifierTypes':[m.type for m in fc.modifiers],'mute':fc.mute})
 target={};lo=1+pre['rawSeconds'][0]*fps;hi=1+pre['rawSeconds'][1]*fps
 for bone in pre['bones']:
  for component in range(4):
   match=[fc for fc in action_curves if fc.data_path=='pose.bones["'+bone+'"].rotation_quaternion'and fc.array_index==component]
   if len(match)!=1:raise RuntimeError('Required baked quaternion channel missing/duplicated: '+bone+'/'+str(component))
   fc=match[0];keys=list(fc.keyframe_points);inside=[i for i,kp in enumerate(keys)if lo<=float(kp.co.x)<=hi]
   if not inside:raise RuntimeError('No stored keys in requested window: '+bone)
   chosen=range(max(0,inside[0]-1),min(len(keys),inside[-1]+2))
   target[bone+'#'+str(component)]={'dataPath':fc.data_path,'arrayIndex':component,'componentOrder':'Blender local RNA WXYZ; no game-axis conversion or quaternion normalization',
    'allKeyCount':len(keys),'extrapolation':fc.extrapolation,'autoSmoothing':fc.auto_smoothing,'modifierTypes':[m.type for m in fc.modifiers],
    'keys':[{'nativeSecondsFromStoredFrame':(float(keys[i].co.x)-1)/fps,'bracketingOnly':not(lo<=float(keys[i].co.x)<=hi),**key(keys[i])}for i in chosen]}
 stored={'blenderVersion':bpy.app.version_string,'nativeBlend':pre['blend'],'action':action.name,
  'modelDatablockCountsBefore':before_counts,'modelDatablockCountsAfter':after_counts,'countsUnchanged':before_counts==after_counts,
  'actionsBefore':before_actions,'availableNativeActions':available_actions,'appendedActions':[a.name for a in loaded_actions],
  'sourceBakeFPS':fps,'fpsScope':'Pinned generator/provenance only; no native Scene loaded or scene fps read',
  'allActions':[{'name':a.name,'curveCount':len(curves(a))}for a in bpy.data.actions],'selectedActionCurveCount':len(action_curves),'selectedActionStoredKeyCount':sum(len(fc.keyframe_points)for fc in action_curves),
  'allActiveCurveSummaries':summaries,'requestedRawSeconds':pre['rawSeconds'],'storedFrameWindow':[lo,hi],'oneStoredBracketingKeyEachSide':True,'targetQuaternionCurves':target,
  'loadingScope':'Normal factory startup occurred; only native Action datablocks appended. Native objects/meshes/scenes/armatures were not loaded. No frame/update/evaluate/solver/sample requested.',
  'loadOptions':{'api':'bpy.data.libraries.load','link':False,'requestedDatablocks':['actions'],'externalDisableAutoexecRequired':True}}
except Exception as exc:error={'name':type(exc).__name__,'message':str(exc),'traceback':traceback.format_exc()}
finally:
 all_pins('after')
 if any(not c['pass']for c in checks)and error is None:error={'name':'IntegrityError','message':'Original input changed during read-only inspection'}
 receipt={'status':'PASS_STORED_BAKED_CURVE_INSPECTION'if error is None else'FAILED_RETAINED','preflightSha256':PREFLIGHT_SHA,'scriptSha256':sha(__file__),'checks':checks,'stored':stored,'error':error,'argv':sys.argv,
  'limits':['Stored FCurves only; no subframe/pose/contact/velocity sample, native bake or motion variant.', 'Normal Blender factory startup is distinct from loading a native model; native scene/model datablocks remain unloaded. Original files are never saved or overwritten.']}
 with OUT.open('x')as handle:json.dump(receipt,handle,indent=2);handle.write('\n')
 print(json.dumps({'status':receipt['status'],'out':str(OUT),'checks':len(checks),'error':error}))
if error is not None:raise SystemExit(1)
