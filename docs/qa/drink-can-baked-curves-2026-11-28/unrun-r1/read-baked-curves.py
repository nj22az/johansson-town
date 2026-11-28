"""Read stored native action data only; no frame stepping/evaluation or writes to Blender data."""
from pathlib import Path
from collections import Counter
import hashlib,json,sys,traceback
import bpy
B=Path(__file__).resolve().parent
PREFLIGHT_SHA='7c6c8a1801be0257fe49d7aa9b90327612973f923e5c5de834f474c580bb2057'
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
 # --disable-autoexec is also required in the exact external command. Opening
 # may initialize Blender's dependency graph; the inspector requests no update,
 # evaluate(), frame_set(), pose sample, solver, save, export or renderer.
 bpy.ops.wm.open_mainfile(filepath=pre['blend'],load_ui=False,use_scripts=False)
 rigs=[ob for ob in bpy.data.objects if ob.type=='ARMATURE']
 if len(rigs)!=1:raise RuntimeError('Expected one saved armature')
 rig=rigs[0];action=rig.animation_data.action if rig.animation_data else None
 if action is None:raise RuntimeError('Saved rig action missing')
 action_curves=curves(action);scene=bpy.context.scene;fps=scene.render.fps/scene.render.fps_base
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
 stored={'blenderVersion':bpy.app.version_string,'filepath':bpy.data.filepath,'rig':rig.name,'action':action.name,
  'scene':{'name':scene.name,'renderFPS':scene.render.fps,'fpsBase':scene.render.fps_base,'effectiveFPS':fps,'frameStart':scene.frame_start,'frameEnd':scene.frame_end,'storedCurrentFrame':scene.frame_current,'storedSubframe':scene.frame_subframe},
  'allActions':[{'name':a.name,'curveCount':len(curves(a))}for a in bpy.data.actions],'activeActionCurveCount':len(action_curves),'activeActionStoredKeyCount':sum(len(fc.keyframe_points)for fc in action_curves),
  'allActiveCurveSummaries':summaries,'requestedRawSeconds':pre['rawSeconds'],'storedFrameWindow':[lo,hi],'oneStoredBracketingKeyEachSide':True,'targetQuaternionCurves':target,
  'loadingScope':'Open-mainfile may perform startup/dependency initialization. No inspector-requested pose/frame update, FCurve.evaluate, solver or sampling occurred.',
  'loadOptions':{'load_ui':False,'use_scripts':False,'externalDisableAutoexecRequired':True}}
except Exception as exc:error={'name':type(exc).__name__,'message':str(exc),'traceback':traceback.format_exc()}
finally:
 all_pins('after')
 if any(not c['pass']for c in checks)and error is None:error={'name':'IntegrityError','message':'Original input changed during read-only inspection'}
 receipt={'status':'PASS_STORED_BAKED_CURVE_INSPECTION'if error is None else'FAILED_RETAINED','preflightSha256':PREFLIGHT_SHA,'scriptSha256':sha(__file__),'checks':checks,'stored':stored,'error':error,'argv':sys.argv,
  'limits':['Stored FCurves only; no subframe/pose/contact/velocity sample, native bake or motion variant.', 'Opening a blend is not a claim that Blender performed no startup evaluation. Original files are never saved or overwritten.']}
 with OUT.open('x')as handle:json.dump(receipt,handle,indent=2);handle.write('\n')
 print(json.dumps({'status':receipt['status'],'out':str(OUT),'checks':len(checks),'error':error}))
if error is not None:raise SystemExit(1)
