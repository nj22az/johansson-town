"""Saved JSON/PNG/encoding bytes only. No model import, render, replay or simulation."""
from pathlib import Path
import hashlib,json,math
B=Path(__file__).resolve().parent;D=B/'v11-saved-pose-render-02';R=B/'v11-saved-pose-render-run-02';OUT=B/'v11-render02-saved-audit.json'
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
assert not OUT.exists()
a=json.loads((D/'capture-report.json').read_text());pre=json.loads((D/'projection-preflight.json').read_text());i=json.loads((R/'integrity.json').read_text());p=a['projection'];encoding=json.loads((D/'encoding.json').read_text());pack=json.loads((B/'v11-saved-pose-render-inputs-01/poses.json').read_text())
assert i['nodeExitCode']==0 and i['failure']is None and not i['changed']and i['before']==i['after']
assert a['sourceStable']and a['integrityError']is None and a['thrown']is None and a['errors']==a['unexpected']==[]
assert a['modelTickCount']==0 and a['actorOrAnimatorConstructed']is False and a['interpolation']is False and a['retiming']is False
assert pre['rendered']==0 and p['rendered']==181 and p['recordCount']==181 and p['firstActualTick']==1
assert pre['observations']==p['observations']and pre['constructorFingerprint']==p['constructorFingerprint']
assert len(p['observations'])==181 and [x['frame']for x in p['observations']]==list(range(181))
assert p['originalShoeCounts']=={'L':1800,'R':1800}
assert len(pre['projections'])==543 and len(p['projections'])==1086
assert all(x['pass']=='preflight'for x in p['projections'][:543])and all(x['pass']=='capture'for x in p['projections'][543:])
for row in p['observations']:
 assert row['hipError']<=1e-9
 for side,v in row['sides'].items():
  assert v['materialWitnessCount']==1 and v['matrixError']<=1e-9 and v['kneeError']<=1e-9 and v['thighError']<=1e-9
  assert max(v['localQuaternionErrors'].values())<=1e-9 and v['rigidDecodeError']<=1e-9 and v['materialWitnessError']<=1e-9
for view in p['cameraOutsideSolidAABBs']:
 assert not view['containingAABBs']and len(view['nearCorners'])==4 and view['entireNearPlaneTriangleClearanceLowerBound']>0
 assert all(c['distance']>0 for c in view['nearCorners'])
assert all(x['maxX']<.98 and x['maxY']<.98 and x['externalContextOcclusion']==0 for x in p['projections'])
stream=encoding['stream'];assert stream['nb_read_frames']=='181'and stream['avg_frame_rate']=='60/1'and abs(float(stream['duration'])-181/60)<1e-6
assert encoding['encoder']['code']==encoding['probe']['code']==0
frames=sorted((D/'frames').glob('*.png'));assert [p.name for p in frames]==[f'{n:03d}.png'for n in range(181)]
paths=[D/'capture-report.json',D/'projection-preflight.json',D/'encoding.json',D/'contact-sheet.png',D/'v11-saved-poses-60fps.mp4',R/'integrity.json',R/'inputs-before.json',R/'render.log',B/'root-v11-render02-tool-result.json']
maximum=lambda key:max(v[key]for row in p['observations']for v in row['sides'].values())
result={'scope':'Saved181-pose projection/encoding audit only; not live/runtime motion, C2, anatomy or whole-ferry acceptance','producer':{'path':str(Path(__file__)),'sha256':sha(Path(__file__)),'savedOnly':True},'rootExecution':{'session':54169,'chunks':['a4c9ea','c586d5','d0c0b2'],'elapsedSeconds':i['elapsedSeconds'],'exit':0},'identities':{'beforeEqualsAfter':True,'pinnedPaths':len(i['before']),'changed':i['changed']},'geometry':{'family':p['geometryFamily'],'constructorMeshFingerprints':len(p['constructorFingerprint']),'newFingerprintNotArchivedBinaryComparison':True,'rigidShoeVertices':p['originalShoeCounts'],'maximumHipProjectionError':max(x['hipError']for x in p['observations']),'maximumFootMatrixError':maximum('matrixError'),'maximumKneeError':maximum('kneeError'),'maximumMaterialWitnessError':maximum('materialWitnessError'),'maximumRigidSkinDecodeError':maximum('rigidDecodeError'),'maximumLocalQuaternionComponentError':max(e for row in p['observations']for v in row['sides'].values()for e in v['localQuaternionErrors'].values()),'minimumActualPierShoeGap':min(v['minimumDrawnGap']for row in p['observations']for v in row['sides'].values()),'posedBounds':p['unionPosedBounds']},'cameras':p['cameraOutsideSolidAABBs'],'projection':{'all181PreflightBeforeImages':True,'preflightChecks':len(pre['projections']),'captureChecks':len(p['projections'])-len(pre['projections']),'maximumAbsNDCX':max(x['maxX']for x in p['projections']),'maximumAbsNDCY':max(x['maxY']for x in p['projections']),'externalMarkerOcclusions':0},'encoding':stream,'sheetEvents':pack['sheetEvents'],'fileSHA256':{str(path):sha(path)for path in paths},'PNGFrameSHA256':{path.name:sha(path)for path in frames},'errors':a['errors'],'unexpectedRequests':a['unexpected'],'motionAcceptance':False}
OUT.write_text(json.dumps(result,indent=2)+'\n');print(json.dumps({'audit':str(OUT),'sha256':sha(OUT),'projection':result['geometry'],'pathsStable':len(i['before']),'frames':181,'motionAcceptance':False}))
