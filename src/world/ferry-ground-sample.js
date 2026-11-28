import * as THREE from '../../vendor/three.module.js';
import {createFerryWalk,FERRY_STEP} from './ferry-walk.js';
import {GANGWAY_LENGTH,GANGWAY_Z,FERRY_DECKS,halfBreadth,GANGWAY_SURFACES} from './ferry-model.js';
import {groundHeight,routeAt} from './layout.js';

// Shared walk endpoints include the complete trailing shoe before contact ownership ends.
export const FERRY_CONTACT_DECK_CLEARANCE=.95,FERRY_CONTACT_SHORE_CLEARANCE=.70;
const samples=new WeakMap(),contactRegions=new WeakMap();
/** The manual player's leading shoe reaches a join before the centre does. Keep the same actual-floor sampler over
 * the finite head/foot clearance corridor; upper decks, stairs and the rest of the quay retain ordinary grounding. */
export function ferryContactSample(run,worldPosition){
 if(!run?.ferry?.userData.gangway||!worldPosition||![worldPosition.x,worldPosition.y,worldPosition.z].every(Number.isFinite))return null;
 const sample=createFerryGroundSample(run);return contactRegions.get(run)(worldPosition)?sample:null;
}
/** Actual moving floors for the optional shoe contact solver. World coordinates in and out; never an infinite plank. */
export function createFerryGroundSample(run){
 if(samples.has(run))return samples.get(run);
 const walk=createFerryWalk(run),parts=[run.ferry,run.ferry.userData.gangway,run.ferry.userData.ramp,run.ferry.userData.flap];
 const previous=parts.map(()=>new THREE.Matrix4()),normals=new Map(),gangwayInverse=new THREE.Matrix4(),normalMatrix=new THREE.Matrix3();let stamp=null,boundaries=[],gangwayFaces=[];
 const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
 const head=new THREE.Vector3(),foot=new THREE.Vector3(),deck=new THREE.Vector3(),out=new THREE.Vector3(),at=new THREE.Vector3();
 function prepare(){
  const next=[run.phase,run.operation?.stage,run.operation?.heldFrom,run.gangwayOut,run.rampDown,run.ferry.visible].join('|');let changed=next!==stamp;
  parts.forEach((part,i)=>{part.updateWorldMatrix(true,false);if(!part.matrixWorld.equals(previous[i])){changed=true;previous[i].copy(part.matrixWorld);}});
  if(!changed)return;stamp=next;walk.update();normals.clear();boundaries=[];gangwayFaces=[];
  for(const floor of walk.outline()){
   a.fromArray(floor.corners[0]);b.fromArray(floor.corners[1]).sub(a);c.fromArray(floor.corners[3]).sub(a);b.cross(c).normalize();
   if(b.y<0)b.negate();const normal=Object.freeze(b.toArray());normals.set(floor.id,normal);
   // The gangway's plate/treads below come from the same exact solids as its draw, including the full plate width.
   if(floor.part!=='gangway')for(let i=0;i<4;i++)boundaries.push({floor:floor.id,part:floor.part,a:floor.corners[i],b:floor.corners[(i+1)%4],normal});
  }
  if(walk.partOpen('gangway')){
   const plank=run.ferry.userData.gangway;plank.updateWorldMatrix(true,false);gangwayInverse.copy(plank.matrixWorld).invert();normalMatrix.getNormalMatrix(plank.matrixWorld);
   const supportNormal=Object.freeze(new THREE.Vector3(0,1,0).applyMatrix3(normalMatrix).normalize().toArray());
   for(const surface of GANGWAY_SURFACES){
    const bounds=[surface.x,[surface.bottom,surface.top],surface.z];
    for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
     const localNormal=[0,0,0];localNormal[axis]=sign;
     const normal=Object.freeze(new THREE.Vector3(...localNormal).applyMatrix3(normalMatrix).normalize().toArray());if(normal[1]<=.15)continue;
     const fixed=bounds[axis][sign<0?0:1],u=(axis+1)%3,v=(axis+2)%3;
     const corners=[[0,0],[1,0],[1,1],[0,1]].map(([i,j])=>{const p=[];p[axis]=fixed;p[u]=bounds[u][i];p[v]=bounds[v][j];return new THREE.Vector3(...p).applyMatrix4(plank.matrixWorld).toArray();});
     const metadata={floor:'gangway',part:'gangway',surfaceId:surface.id,faceId:surface.id+':'+axis+':'+sign,feature:surface.feature,raised:surface.raised,localTop:surface.top,supportNormal};
     gangwayFaces.push({bounds,axis,fixed,corners,normal,metadata});
     for(let i=0;i<4;i++)boundaries.push({...metadata,a:corners[i],b:corners[(i+1)%4],normal});
    }
   }
  }
 }
 function sample(x,z,y){
  const floor=walk.floorBelow(x,z,y,.6,0);let best=floor&&floor.floor.part!=='gangway'&&y-floor.y<=.6?{y:floor.y,normal:[...normals.get(floor.floor.id)],floor:floor.floor.id,part:floor.floor.part}:null;
  // Exact finite solid envelope: pitched .06 tops and their uphill-facing risers have different world-XZ
  // projections from the .03 plate. A riser supplies its real steep normal; supportNormal retains the broad tread plane.
  for(const top of gangwayFaces){
   const n=top.normal,p=top.corners[0];
   const height=p[1]-(n[0]*(x-p[0])+n[2]*(z-p[2]))/n[1];if(height>y+.6||y-height>.6||best&&height<=best.y)continue;
   at.set(x,height,z).applyMatrix4(gangwayInverse);
   if([at.x,at.y,at.z].some((coordinate,i)=>coordinate<top.bounds[i][0]-1e-6||coordinate>top.bounds[i][1]+1e-6))continue;
   best={y:height,normal:[...n],...top.metadata};
  }
  // The landing is another finite real support, including beneath a low rolling plate corner.
  // Compare it with the ship envelope rather than accepting a lower ship face before checking concrete.
  if(routeAt(x,z,0)){
   const height=groundHeight(x,z);if(Math.abs(y-height)<=.6&&(!best||height>best.y))best={y:height,normal:[0,1,0],floor:'shore'};
  }
  return best;
 }
 function contactAt(position){
  prepare();if(!walk.partOpen('gangway')||run.moored===false)return false;
  const plank=run.ferry.userData.gangway;
  head.set(0,.03,0).applyMatrix4(plank.matrixWorld);foot.set(GANGWAY_LENGTH,.03,0).applyMatrix4(plank.matrixWorld);
  out.copy(foot).sub(head);out.y=0;const span=out.length();if(span<1e-6)return false;out.divideScalar(span);
  deck.set(halfBreadth(GANGWAY_Z)-FERRY_CONTACT_DECK_CLEARANCE,FERRY_DECKS.car.y,GANGWAY_Z).applyMatrix4(run.ferry.matrixWorld);
  const along=(position.x-head.x)*out.x+(position.z-head.z)*out.z;
  const inboard=(deck.x-head.x)*out.x+(deck.z-head.z)*out.z;
  if(along<inboard-1e-6||along>span+FERRY_CONTACT_SHORE_CLEARANCE+1e-6)return false;
  // The true inner rail line, without a second capsule shrink: ordinary manual physics already admits its own radius.
  at.copy(position);plank.worldToLocal(at);if(Math.abs(at.z)>.66+1e-6)return false;
  const support=walk.floorAt(position.x,position.z,position.y,FERRY_STEP,0);
  if(support)return support.floor.id==='car-deck'||support.floor.id==='gangway';
  return routeAt(position.x,position.z,0)&&Math.abs(position.y-groundHeight(position.x,position.z))<=FERRY_STEP;
 }
 // Read-only world edges of the current finite support faces, refreshed by prepare(). A rigid shoe can cross a raised lip
 // between mesh vertices; contact overlays may intersect their real triangle edges with these boundaries.
 sample.boundaries=()=>boundaries;
 // The movement reference is the existing finite walk floor, not the shoe's
 // raised anti-slip envelope. A torso follows the broad plate while each sole
 // clears its actual cleats. Shore is considered only beyond those walk floors.
 sample.movementFloor=(x,z,y)=>{
  const floor=walk.floorAt(x,z,y,FERRY_STEP,0);
  if(floor)return {y:floor.y,normal:[...normals.get(floor.floor.id)],floor:floor.floor.id,part:floor.floor.part};
  if(routeAt(x,z,0)){const height=groundHeight(x,z);if(Math.abs(y-height)<=FERRY_STEP)return {y:height,normal:[0,1,0],floor:'shore',part:'shore'};}
  return null;
 };
 // Prepared material frames for optional planted-contact ownership. Treat these
 // cached matrices as read-only; fixed shore has no moving support frame.
 sample.supportFrame=part=>{const index=['ship','gangway','ramp','flap'].indexOf(part);return index<0?null:previous[index];};
 sample.prepare=prepare;prepare();samples.set(run,sample);contactRegions.set(run,contactAt);return sample;
}
