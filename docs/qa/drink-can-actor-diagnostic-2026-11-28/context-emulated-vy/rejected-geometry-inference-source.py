"""Geometry-only two-anchor can pocket transport using stable archived stage inputs. No runtime replay."""
import bisect
import gc
import hashlib
import json
import math
import struct
from pathlib import Path

ROOT=Path('/workspace/nj22az.github.io/johansson-town')
ARCHIVE=ROOT/'output/drink-audit-caller-comparison/review-3/pole-stage-trace-lip-owner-2/baseline'
SOURCE=ROOT/'output/drink-audit-caller-comparison/review-3/candidate-actual/sources/raw'
REPORT=ARCHIVE/'report.json'
OUT=Path('/tmp/pocket-similarity-prototype.json')
vadd=lambda a,b:[x+y for x,y in zip(a,b)]
vsub=lambda a,b:[x-y for x,y in zip(a,b)]
scale=lambda a,s:[x*s for x in a]
dot=lambda a,b:sum(x*y for x,y in zip(a,b))
norm=lambda a:math.hypot(*a)
unit=lambda a:scale(a,1/norm(a))
cross=lambda a,b:[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
qmul=lambda a,b:[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]]
qinv=lambda q:[-q[0],-q[1],-q[2],q[3]]
def rotate(v,q): return qmul(qmul(q,[*v,0]),qinv(q))[:3]
def digest(data): return hashlib.sha256(data).hexdigest()
def jsround4(x): return math.floor(x*10000+.5)/10000
def f32(x): return struct.unpack('f',struct.pack('f',x))[0]

report_bytes=REPORT.read_bytes();report=json.loads(report_bytes)
assert report['sourceStable'] and report['reproducesArchivedRecordings']
entries=[x for x in report['trace'] if x['move']=='DrinkCan' and x['body']=='Vy']
frames={f:{(x['tag'],x['event']):x for x in entries if x['frame']==f} for f in range(114,144)}
report_hash=digest(report_bytes);del report_bytes,report,entries;gc.collect()
record_path=ARCHIVE/'records/DrinkCan--Vy.json';record_bytes=record_path.read_bytes();record=json.loads(record_bytes)
motion_path=SOURCE/'src/avatars/motions/drink-can.js';motion_bytes=motion_path.read_bytes()
M=json.loads(motion_bytes.decode().split('export default ',1)[1].strip().removesuffix(';'))
T=M['times'];k=record['measure']['k'];del record
def at(data,t,stride=1):
    if t<=T[0]: return data[:stride] if stride>1 else data[0]
    if t>=T[-1]: return data[-stride:] if stride>1 else data[-1]
    j=bisect.bisect_right(T,t)-1;u=(t-T[j])/(T[j+1]-T[j])
    if stride==1:return data[j]*(1-u)+data[j+1]*u
    return [data[stride*j+c]*(1-u)+data[stride*(j+1)+c]*u for c in range(stride)]
def C(t):return scale(at(M['reach']['L'],t,3),k)
def smooth(x):x=max(0,min(1,x));return x*x*(3-2*x)
pocket_near=[f32(max((M['contact']['pocket'][j]*smooth(1-abs(T[i]-T[j])/.35) for j in range(len(T)) if abs(T[i]-T[j])<.35),default=0)) for i in range(len(T))]
def pocket_weight(t):
    # sizeContacts samples its widened arrays by native frame index t*M.fps, rather than rounded M.times.
    # Keep that existing contract exactly, so the inferred pure pocket delta excludes its rounding difference.
    x=max(0,min(len(T)-1,t*M['fps']));i=math.floor(x);j=min(len(T)-1,i+1);u=x-i
    return pocket_near[i]*(1-u)+pocket_near[j]*u
start=next(e['t'] for e in M['events'] if e['name']=='tabOff')
full_index=next(i for i,value in enumerate(M['contact']['pocket']) if value==1)
end=full_index/M['fps']
A=C(start);B=C(end)

# Derive each observer's exact local chest orientation from its measured world hand rotation and recorded local chain.
# Any float32/non-unit-Q decomposition residual is measured below; no live body is rebuilt.
def chest_rotation(entry):
    local=unit(qmul(qmul(entry['local']['shoulderL'],entry['local']['elbowL']),entry['local']['handL']))
    return unit(qmul(entry['world']['handL']['quaternion'],qinv(local)))
# Archived build.js: handShape uses the sculpt hookAt, HAND_WEAR.length/2=.9 and wrist=.08, rounded with JS Math.round.
hook=[jsround4(-.1875*.9),jsround4(.08+(-.2137-1)*.9),jsround4(.6522*.9)]
# Vy is studio (.9 hand factor). The canonical Johansson hand is classic. madeHand*(Vy.k/made.k)=.056*Vy.k.
hook_delta=scale(hook,.056*k*.9-.056*k)
inferred=[];data={}
for frame,D in frames.items():
    raw=D[('L-stage','raw-reach-goal')];adjusted=D[('L-stage','size-adjusted-goal')];t=raw['data']['t'];q=chest_rotation(raw)
    origin=vsub(raw['data']['goal'],rotate(C(t),q));delta_world=vsub(adjusted['data']['goal'],raw['data']['goal']);delta_local=rotate(delta_world,qinv(q))
    qhand=unit(qmul(qmul(raw['local']['shoulderL'],raw['local']['elbowL']),raw['local']['handL']))
    pocket=pocket_weight(t);ring=raw['data']['ringNear']
    if ring==0 and pocket>0:
        inferred.append(vadd(scale(delta_local,1/pocket),rotate(hook_delta,qhand)))
    pre=D[('final-keyed','after-all-keyed')];post=D[('final-keyed','actual-post-adapter')]
    final_root_translation=vsub(post['world']['handL']['position'],pre['world']['handL']['position'])
    data[frame]={'t':t,'q':q,'origin':origin,'rootTranslation':final_root_translation,'deltaLocal':delta_local,'pocketNear':pocket,'pocketNearSampleTrack':raw['data']['pocketNear'],'ringNear':ring,'rawGoalWorld':raw['data']['goal'],'adjustedGoalWorld':adjusted['data']['goal']}
delta_pocket=[sum(v[j] for v in inferred)/len(inferred) for j in range(3)]
delta_residual=max(norm(vsub(v,delta_pocket)) for v in inferred)
old_chord=vsub(B,A);new_chord=vadd(old_chord,delta_pocket)
assert norm(old_chord)>0 and norm(new_chord)>0,'Degenerate two-anchor geometry'
u=unit(old_chord);v=unit(new_chord);axis=cross(u,v);cosine=dot(u,v)
assert cosine>-1+1e-12,'Antiparallel anchors need an authored plane, not an arbitrary turn'
turn=unit([*axis,1+cosine]);ratio=norm(new_chord)/norm(old_chord)
def similarity(point):return vadd(A,scale(rotate(vsub(point,A),turn),ratio))
def linear_part(vector):return scale(rotate(vector,turn),ratio)
def old_guide(t):return vadd(C(t),scale(delta_pocket,pocket_weight(t)))
def new_guide(t):return similarity(C(t)) if start<=t<=end else old_guide(t)
def arcs(points,times):
    a=points[0];b=points[-1];chord=vsub(b,a);length=norm(chord);u=scale(chord,1/length);ds=[];path=0
    for i,p in enumerate(points):
        d=vsub(p,a);ds.append(norm(vsub(d,scale(u,dot(d,u)))))
        if i:path+=norm(vsub(p,points[i-1]))
    peak=max(range(len(points)),key=lambda i:ds[i]);return {'chord':length,'deviation':ds[peak],'share':ds[peak]/length,'path':path,'peakTime':times[peak],'A':a,'B':b,'peakPoint':points[peak]}
def finite_derivative(fn,t,side,step=1e-7):
    return scale(vsub(fn(t+step),fn(t)),1/step) if side=='right' else scale(vsub(fn(t),fn(t-step)),1/step)

# Uniformly sample the authored free-flight interval, retaining exact semantic endpoints.
times=[start]+[i/60 for i in range(math.floor(start*60)+1,math.ceil(end*60)) if start<i/60<end]+[end]
path_results={'fullFreeFlightRaw':arcs([C(t) for t in times],times),'fullFreeFlightLateTranslation':arcs([old_guide(t) for t in times],times),'fullFreeFlightSimilarity':arcs([similarity(C(t)) for t in times],times)}
subset=range(115,143);local_times=[data[f]['t'] for f in subset]
paths={name:[] for name in ['rawLocal','lateTranslationLocal','similarityLocal','oldAllCompensationLocal','newAllCompensationLocal','rawWorld','oldAllCompensationWorld','similarityWorld','newAllCompensationWorld']}
coordinate_rows=[]
for frame in subset:
    d=data[frame];t=d['t'];c=C(t);mapped=similarity(c);remaining=vsub(d['deltaLocal'],scale(delta_pocket,d['pocketNear']))
    old_all=vadd(c,d['deltaLocal']);new_all=vadd(mapped,remaining)
    to_world=lambda p:vadd(vadd(d['origin'],rotate(p,d['q'])),d['rootTranslation'])
    values={'rawLocal':c,'lateTranslationLocal':old_guide(t),'similarityLocal':mapped,'oldAllCompensationLocal':old_all,'newAllCompensationLocal':new_all,'rawWorld':to_world(c),'oldAllCompensationWorld':to_world(old_all),'similarityWorld':to_world(mapped),'newAllCompensationWorld':to_world(new_all)}
    for name,p in values.items():paths[name].append(p)
    coordinate_rows.append({'frame':frame,'clipTime':t,'remainingExistingHookRingCompensation':remaining,'mappedDisplacementFromRaw':vsub(mapped,c),**values})
path_results.update({name:arcs(points,local_times) for name,points in paths.items()})
boundaries=[]
for label,t in [('tabOff',start),('firstFullPocket',end)]:
    old_left=finite_derivative(old_guide,t,'left');old_right=finite_derivative(old_guide,t,'right')
    new_left=old_left if label=='tabOff' else linear_part(finite_derivative(C,t,'left'))
    new_right=linear_part(finite_derivative(C,t,'right')) if label=='tabOff' else old_right
    boundaries.append({'label':label,'time':t,'raw':C(t),'old':old_guide(t),'mapped':similarity(C(t)),'C0EndpointError':norm(vsub(similarity(C(t)),old_guide(t))),'rawVelocityLeft':finite_derivative(C,t,'left'),'rawVelocityRight':finite_derivative(C,t,'right'),'oldVelocityLeft':old_left,'oldVelocityRight':old_right,'oldVelocityJump':norm(vsub(old_right,old_left)),'newVelocityLeft':new_left,'newVelocityRight':new_right,'newVelocityJump':norm(vsub(new_right,new_left)),'addedVelocityJumpVector':vsub(vsub(new_right,new_left),vsub(old_right,old_left))})
discrete=[]
for t in [start,end]:
    index=math.floor(t*60)
    for i in range(index-1,index+3):
        a=i/60;b=(i+1)/60;discrete.append({'boundary':t,'from':a,'to':b,'oldStep':norm(vsub(old_guide(b),old_guide(a))),'newStep':norm(vsub(new_guide(b),new_guide(a)))})
result={'scope':'Geometry-only, external prototype from archived pre-integration review-3 inputs. No source/runtime/generated/test edits and no Node/Blender/browser replay. This constant rotation+uniform scale transports raw L wrist geometry only. Existing measured hook/ring compensation is retained separately in the captured window; no IK, steady, anatomy, contact or full physical-motion acceptance is inferred.',
 'provenance':{'report':str(REPORT),'reportSha256':report_hash,'record':str(record_path),'recordSha256':digest(record_bytes),'measureK':k,'motion':str(motion_path),'motionSha256':digest(motion_bytes),'scriptSha256':digest(Path(__file__).read_bytes()),'archivedBaselineReproducesAll15':True},
 'anchors':{'tabOffEvent':start,'firstFullPocketIndex':full_index,'firstFullPocketTrackTime':T[full_index],'firstFullPocketNativeFrameTime':end,'anchorTimeExplanation':'The first full M.contact.pocket sample is index73. Existing sizeContacts samples near weights by t*M.fps, so use73/30, the authored native frame and first60Hz full-contact sample; M.times rounds it to2.43333. No clock or event is altered.','A':A,'B':B,'actualPocketDeltaChest':delta_pocket,'BPrime':vadd(B,delta_pocket),'inferredPocketSamples':len(inferred),'inferredPocketDeltaMaximumResidual':delta_residual,'existingHookDeltaChestBeforeHandRotation':hook_delta,'hookLocal':hook},
 'similarity':{'uniformScale':ratio,'quaternion':turn,'rotationRadians':2*math.acos(min(1,max(-1,turn[3]))),'sourceChordLength':norm(old_chord),'targetChordLength':norm(new_chord),'startAnchorError':norm(vsub(similarity(A),A)),'endAnchorError':norm(vsub(similarity(B),vadd(B,delta_pocket)))},
 'arcMeasurements':path_results,'boundaryContinuity':boundaries,'discrete60HzBoundarySteps':discrete,'capturedWindowCoordinates':coordinate_rows,
 'limits':['Pocket delta inferred from archived sizeContacts samples using the unchanged actual hook-size correction and recorded local/world Q; reported residual captures float32/decomposition limits.','Similarity preserves shape and relative arc in common chest coordinates, but moving world torso changes world arc.','Position continuity is necessary but does not guarantee velocity continuity. A constant similarity joined to the old path generally changes endpoint tangents; see measured boundary jumps.','A later runtime candidate must preserve exact hook/ring/pocket contacts, anatomical limits, real ownership blends, all event times and duration; this prototype grants no acceptance.']}
OUT.write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps({'output':str(OUT),'anchors':result['anchors'],'similarity':result['similarity'],'arcs':{n:{k:v for k,v in x.items() if k in ['chord','deviation','share','peakTime']} for n,x in path_results.items()},'boundaryContinuity':boundaries,'discrete60HzBoundarySteps':discrete},indent=2))
