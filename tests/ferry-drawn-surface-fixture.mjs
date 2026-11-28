import * as THREE from '../vendor/three.module.js';

// Test-only geometry reader. No authored floor, tread descriptor or shoe sampler is imported here.
// Cache welded local triangle topology, never a moving world pose or a sampled support height.
const cache=new WeakMap(),key=p=>p.map(n=>Math.round(n*1e6)).join(','),edgeKey=(a,b)=>a<b?a+':'+b:b+':'+a;
const up=new THREE.Vector3(0,1,0);
function topology(plank){
 for(let node=plank;node;node=node.parent)if(!node.visible)return {meshes:[],solids:[]};
 plank.updateWorldMatrix(true,true);const meshes=[];
 plank.traverse(mesh=>{if(mesh.isMesh&&mesh.geometry?.getAttribute('position')){const relative=new THREE.Matrix4();let visible=true;for(let node=mesh;node!==plank;node=node.parent){relative.premultiply(node.matrix);visible&&=node.visible;}
  if(!visible)return;if(Array.isArray(mesh.material)||mesh.material.visible===false)throw new Error('Gangway fixture requires the actual single visible merged material');
  const geometry=mesh.geometry,position=geometry.getAttribute('position'),index=geometry.getIndex();
  if(geometry.drawRange.start!==0||geometry.drawRange.count<(index?index.count:position.count))throw new Error('Gangway fixture requires the actual full merged draw range');
  meshes.push({mesh,relative,geometry,position,positionVersion:position.version,index,indexVersion:index?.version});}});
 const old=cache.get(plank);
 if(old&&old.meshes.length===meshes.length&&meshes.every((entry,i)=>{const before=old.meshes[i];return ['mesh','geometry','position','positionVersion','index','indexVersion'].every(k=>before[k]===entry[k])&&before.relative.equals(entry.relative);}))return old;
 const solids=[];
 for(const {mesh,relative} of meshes){
  const geometry=mesh.geometry,position=geometry.getAttribute('position'),index=geometry.getIndex(),vertices=[],vertexIds=new Map(),triangles=[],edgeTriangles=new Map();
  const count=index?index.count:position.count;
  for(let i=0;i<count;i+=3){
   const ids=[];
   for(let j=0;j<3;j++){
    const p=new THREE.Vector3().fromBufferAttribute(position,index?index.getX(i+j):i+j).applyMatrix4(relative).toArray(),k=key(p);
    if(!vertexIds.has(k)){vertexIds.set(k,vertices.length);vertices.push(p);}ids.push(vertexIds.get(k));
   }
   const id=triangles.length;triangles.push(ids);
   for(let j=0;j<3;j++){const k=edgeKey(ids[j],ids[(j+1)%3]);if(!edgeTriangles.has(k))edgeTriangles.set(k,[]);edgeTriangles.get(k).push(id);}
  }
  const visited=new Set();
  for(let first=0;first<triangles.length;first++){
   if(visited.has(first))continue;const component=[],queue=[first];visited.add(first);
   while(queue.length){const id=queue.pop();component.push(id);const ids=triangles[id];for(let j=0;j<3;j++)for(const next of edgeTriangles.get(edgeKey(ids[j],ids[(j+1)%3]))){if(!visited.has(next)){visited.add(next);queue.push(next);}}}
   const ids=[...new Set(component.flatMap(i=>triangles[i]))],points=ids.map(i=>vertices[i]);
   // Exclude the entire tall handrail/post solid, including its low bottom cap.
   const min=[0,1,2].map(axis=>Math.min(...points.map(p=>p[axis]))),max=[0,1,2].map(axis=>Math.max(...points.map(p=>p[axis])));
   if(max[1]>.1||min[1]<-.1)continue;
   if(component.length!==12||ids.length!==8)throw new Error('Gangway low solid is not the expected closed drawn box: '+mesh.name);
   for(const id of component)for(let j=0;j<3;j++)if(edgeTriangles.get(edgeKey(triangles[id][j],triangles[id][(j+1)%3])).length!==2)throw new Error('Gangway drawn solid has an open or multiply-owned edge');
   const groups=new Map();
   for(const id of component){
    const [i,j,k]=triangles[id],a=new THREE.Vector3(...vertices[i]),n=new THREE.Vector3(...vertices[j]).sub(a).cross(new THREE.Vector3(...vertices[k]).sub(a)).normalize();
    if(n.toArray().filter(v=>Math.abs(v)>1e-6).length!==1)throw new Error('Gangway drawn box face is not axial in its local frame');
    const d=-n.dot(a),groupKey=key(n.toArray())+':'+Math.round(d*1e6);
    if(!groups.has(groupKey))groups.set(groupKey,{normal:n.toArray(),triangles:[]});groups.get(groupKey).triangles.push(id);
   }
   if(groups.size!==6)throw new Error('Gangway drawn box does not have six independent faces');
   const faces=[];
   for(const group of groups.values()){
    if(group.triangles.length!==2)throw new Error('Gangway drawn box face does not have two triangles');
    const edges=new Map();for(const id of group.triangles){const v=triangles[id];for(let j=0;j<3;j++){const e=[v[j],v[(j+1)%3]],k=edgeKey(...e);if(edges.has(k))edges.delete(k);else edges.set(k,e);}}
    if(edges.size!==4)throw new Error('Gangway drawn face is not a finite quad');
    const remaining=[...edges.values()],ordered=[...remaining.shift()];
    while(remaining.length){const i=remaining.findIndex(e=>e[0]===ordered.at(-1));if(i<0)throw new Error('Gangway drawn face edge winding is broken');ordered.push(remaining.splice(i,1)[0][1]);}
    ordered.pop();faces.push({normal:group.normal,corners:ordered.map(i=>vertices[i]),triangles:group.triangles.map(i=>triangles[i].map(j=>vertices[j]))});
   }
   solids.push({mesh,localBounds:{min,max},localTop:max[1],faces});
  }
 }
 const lowestTop=Math.min(...solids.map(solid=>solid.localTop));for(const solid of solids)solid.feature=solid.localTop>lowestTop+1e-6?'tread':'plate';
 const result={meshes,solids};cache.set(plank,result);return result;
}

/** Actual merged low-solid faces. World arrays/planes are rebuilt from current transforms on every call. */
export function readGangwayDrawnSupports(run){
 const plank=run.ferry.userData.gangway,{solids}=topology(plank),matrix=plank.matrixWorld,normalMatrix=new THREE.Matrix3().getNormalMatrix(matrix),supportNormal=up.clone().applyMatrix3(normalMatrix).normalize().toArray(),result=[];
 for(let i=0;i<solids.length;i++){
  const solid=solids[i],surfaceId='drawn-gangway-solid-'+i;
  for(let faceIndex=0;faceIndex<solid.faces.length;faceIndex++){
   const face=solid.faces[faceIndex],normal=new THREE.Vector3(...face.normal).applyMatrix3(normalMatrix).normalize();if(normal.y<=.15)continue;
   const corners=face.corners.map(p=>new THREE.Vector3(...p).applyMatrix4(matrix).toArray()),plane=new THREE.Plane().setFromNormalAndCoplanarPoint(normal,new THREE.Vector3(...corners[0]));
   result.push({surfaceId,faceId:surfaceId+':'+faceIndex,feature:solid.feature,raised:solid.feature==='tread',localTop:solid.localTop,localBounds:solid.localBounds,localNormal:face.normal,localCorners:face.corners,normal:normal.toArray(),supportNormal:[...supportNormal],corners,edges:corners.map((a,j)=>({a,b:corners[(j+1)%4]})),plane,triangles:face.triangles.map(triangle=>triangle.map(p=>new THREE.Vector3(...p).applyMatrix4(matrix)))});
  }
 }
 return result;
}

/** Raycast the actual merged triangles, accepting only genuine upward-facing low-solid faces. */
export function raycastGangwaySupport(run,x,z,{maxY=Infinity,minY=-Infinity}={}){
 const supports=readGangwayDrawnSupports(run);if(!supports.length)return null;
 const high=Number.isFinite(maxY)?maxY:Math.max(...supports.flatMap(face=>face.corners.map(p=>p[1])))+1;
 const ray=new THREE.Ray(new THREE.Vector3(x,high,z),new THREE.Vector3(0,-1,0));let best=null;
 for(const face of supports)for(const triangle of face.triangles){
  const point=ray.intersectTriangle(...triangle,false,new THREE.Vector3());
  if(point&&point.y>=minY-1e-9&&point.y<=maxY+1e-9&&(!best||point.y>best.y))best={y:point.y,point:point.toArray(),normal:[...face.normal],supportNormal:[...face.supportNormal],face};
 }
 return best;
}

// Indexed finite-quad queries over the independently extracted actual triangle faces.
const EPS=1e-7,AXIS_EPS=1e-6,REACH=.6,indexCache=new WeakMap();
const fail=message=>{throw new Error('Drawn gangway query: '+message);};
const upperBound=(list,value,key)=>{
 let lo=0,hi=list.length;
 while(lo<hi){const mid=(lo+hi)>>>1;if(key(list[mid])<=value)lo=mid+1;else hi=mid;}
 return lo;
};
const lowerBound=(list,value,key)=>{
 let lo=0,hi=list.length;
 while(lo<hi){const mid=(lo+hi)>>>1;if(key(list[mid])<value)lo=mid+1;else hi=mid;}
 return lo;
};
const byMinU=rectangle=>rectangle.u0,byPlane=rectangle=>rectangle.c;

function rectangleFromFace(face,faceIndex){
 const n=face.localNormal,corners=face.localCorners;
 if(!Array.isArray(n)||n.length!==3||!n.every(Number.isFinite)||!Array.isArray(corners)||corners.length!==4)fail('expected a finite local face normal and four actual local corners');
 const axis=n.reduce((best,value,i)=>Math.abs(value)>Math.abs(n[best])?i:best,0),sign=Math.sign(n[axis]);
 if(Math.abs(Math.abs(n[axis])-1)>AXIS_EPS||n.some((value,i)=>i!==axis&&Math.abs(value)>AXIS_EPS))fail('drawn face is not axial in the gangway frame');
 const [uAxis,vAxis]=axis===1?[0,2]:axis===0?[2,1]:[0,1];
 if(corners.some(p=>!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite)))fail('drawn face has a non-finite corner');
 const c=corners[0][axis];
 if(corners.some(p=>Math.abs(p[axis]-c)>EPS))fail('drawn face is not coplanar');
 const u0=Math.min(...corners.map(p=>p[uAxis])),u1=Math.max(...corners.map(p=>p[uAxis])),v0=Math.min(...corners.map(p=>p[vAxis])),v1=Math.max(...corners.map(p=>p[vAxis]));
 if(u1-u0<=EPS||v1-v0<=EPS)fail('drawn face is degenerate');
 const cornerKeys=new Set();
 for(const p of corners){
  const u=Math.abs(p[uAxis]-u0)<=EPS?0:Math.abs(p[uAxis]-u1)<=EPS?1:-1,v=Math.abs(p[vAxis]-v0)<=EPS?0:Math.abs(p[vAxis]-v1)<=EPS?1:-1;
  if(u<0||v<0)fail('drawn quad is not an axial rectangle');cornerKeys.add(u+':'+v);
 }
 if(cornerKeys.size!==4)fail('drawn rectangle does not have four distinct corners');
 return {axis,sign,uAxis,vAxis,c,u0,u1,v0,v1,faceIndex};
}

function buildIndex(faces){
 const orientations=new Map();
 for(let i=0;i<faces.length;i++){
  const rectangle=rectangleFromFace(faces[i],i),key=rectangle.axis+':'+rectangle.sign;
  if(!orientations.has(key))orientations.set(key,[]);orientations.get(key).push(rectangle);
 }
 const groups=[];
 for(const rectangles of orientations.values()){
  const planes=new Map(),spans=new Map();
  for(const rectangle of rectangles){
   // Exact measured coordinates are retained: two distinct drawn planes are
   // never rounded together merely to reduce the number of lookup groups.
   if(!planes.has(rectangle.c))planes.set(rectangle.c,[]);planes.get(rectangle.c).push(rectangle);
   const span=[rectangle.u0,rectangle.u1,rectangle.v0,rectangle.v1].join(':');
   if(!spans.has(span))spans.set(span,[]);spans.get(span).push(rectangle);
  }
  if(planes.size<=spans.size){
   // Tops share measured local-Y planes. Their narrow tread rectangles are
   // indexed along local X, so a shoe point visits no unrelated tread faces.
   for(const rects of planes.values()){
    rects.sort((a,b)=>a.u0-b.u0||a.u1-b.u1||a.v0-b.v0);
    let highest=-Infinity;const prefixMax=rects.map(rectangle=>highest=Math.max(highest,rectangle.u1));
    groups.push({kind:'plane',...rects[0],rects,prefixMax});
   }
  }else{
   // Cleat risers share measured local-Y/Z spans but have many local-X
   // planes. Clip the vertical WORLD ray to those spans, then binary-search
   // the sorted plane coordinates inside the resulting finite interval.
   for(const rects of spans.values()){
    rects.sort((a,b)=>a.c-b.c);groups.push({kind:'span',...rects[0],rects});
   }
  }
 }
 return groups;
}

function getIndex(plank,faces){
 const prior=indexCache.get(plank);
 if(prior&&prior.sources.length===faces.length&&faces.every((face,i)=>{
  const source=prior.sources[i];return source.faceId===face.faceId&&source.corners===face.localCorners&&source.normal===face.localNormal;
 }))return prior.groups;
 const groups=buildIndex(faces);
 indexCache.set(plank,{groups,sources:faces.map(face=>({faceId:face.faceId,corners:face.localCorners,normal:face.localNormal}))});
 return groups;
}

function drawnBoundaries(faces){
 const boundaries=[];
 for(const face of faces)for(let i=0;i<face.corners.length;i++){
  const a=face.plane.normal.clone().fromArray(face.corners[i]),b=face.plane.normal.clone().fromArray(face.corners[(i+1)%face.corners.length]),delta=b.clone().sub(a),length=delta.x*delta.x+delta.z*delta.z;
  if(length<=1e-16)fail('an upward face has a vertically projected edge');
  const normal=delta.clone().set(delta.z,0,-delta.x).normalize(),plane=face.plane.clone().setFromNormalAndCoplanarPoint(normal,a);
  boundaries.push({a,b,delta,length,plane,normal:face.normal,supportNormal:face.supportNormal,localTop:face.localTop,floor:'gangway',part:'gangway',faceId:face.faceId,surfaceId:face.surfaceId,feature:face.feature,raised:face.raised,x0:Math.min(a.x,b.x),x1:Math.max(a.x,b.x),z0:Math.min(a.z,b.z),z1:Math.max(a.z,b.z)});
 }
 return boundaries;
}

/**
 * Return a callable current-pose query with `.at` as an alias and `.boundaries`
 * holding actual world rectangle edges/vertical THREE.Planes for shoe-edge
 * intersections. Call at(x,z,y) for the highest hit within y +/- .6 metres, or
 * at(x,z,{minY,maxY}) for explicit world-height bounds (omitted bounds are open).
 *
 * All upward actual solid faces participate, including local vertical risers
 * pitched into world normal.y > .15. Normals in results are those actual faces.
 */
export function makeDrawnGangwayQuery(run,preparedFaces){
 const plank=run?.ferry?.userData?.gangway;
 if(!plank||!Array.isArray(preparedFaces))fail('expected a gangway and prepared drawn faces');
 const faces=preparedFaces.filter(face=>face.normal?.[1]>.15),groups=getIndex(plank,faces);
 // The extractor has already updated matrices; copy its pose without updating
 // the scene again or allowing the cached local index to retain a world pose.
 const inverse=plank.matrixWorld.clone().invert(),e=inverse.elements;
 if(!e.every(Number.isFinite)||Math.abs(e[3])+Math.abs(e[7])+Math.abs(e[11])+Math.abs(e[15]-1)>EPS)fail('expected a finite invertible affine gangway transform');
 const d=[e[4],e[5],e[6]],p=[0,0,0];
 function at(x,z,heightOrLimits={}){
  if(!Number.isFinite(x)||!Number.isFinite(z))return null;
  let minY,maxY,originY;
  if(typeof heightOrLimits==='number'){
   if(!Number.isFinite(heightOrLimits))return null;originY=heightOrLimits;minY=originY-REACH;maxY=originY+REACH;
  }else{
   if(!heightOrLimits||typeof heightOrLimits!=='object')return null;
   minY=heightOrLimits.minY??-Infinity;maxY=heightOrLimits.maxY??Infinity;
   if(typeof minY!=='number'||typeof maxY!=='number'||Number.isNaN(minY)||Number.isNaN(maxY)||minY>maxY)return null;
   originY=Number.isFinite(maxY)?maxY:Number.isFinite(minY)?minY:0;
  }
  const minT=minY-originY,maxT=maxY-originY;
  p[0]=e[0]*x+e[4]*originY+e[8]*z+e[12];p[1]=e[1]*x+e[5]*originY+e[9]*z+e[13];p[2]=e[2]*x+e[6]*originY+e[10]*z+e[14];
  let bestT=-Infinity,best=null;
  for(const group of groups){
   const direction=d[group.axis];if(Math.abs(direction)<=1e-12)continue;
   if(group.kind==='plane'){
    const t=(group.c-p[group.axis])/direction;if(t<minT-EPS||t>maxT+EPS||t<=bestT)continue;
    // Solve the world ray's actual face height BEFORE testing finite local
    // rectangle bounds; using inputY here would shift every pitched tread.
    const u=p[group.uAxis]+d[group.uAxis]*t,v=p[group.vAxis]+d[group.vAxis]*t;
    for(let i=upperBound(group.rects,u+EPS,byMinU)-1;i>=0&&group.prefixMax[i]>=u-EPS;i--){
     const rectangle=group.rects[i];
     if(u<rectangle.u0-EPS||u>rectangle.u1+EPS||v<rectangle.v0-EPS||v>rectangle.v1+EPS)continue;
     bestT=t;best=rectangle;break;
    }
   }else{
    let lo=minT,hi=maxT;
    for(let j=0;j<2;j++){
     const axis=j?group.vAxis:group.uAxis,low=j?group.v0:group.u0,high=j?group.v1:group.u1;
     if(Math.abs(d[axis])<=1e-12){if(p[axis]<low-EPS||p[axis]>high+EPS){lo=1;hi=0;break;}continue;}
     const a=(low-EPS-p[axis])/d[axis],b=(high+EPS-p[axis])/d[axis];lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
    }
    if(lo>hi||hi<bestT)continue;
    const first=p[group.axis]+direction*lo,last=p[group.axis]+direction*hi,low=Math.min(first,last),high=Math.max(first,last);
    const start=direction>0?upperBound(group.rects,high+EPS,byPlane)-1:lowerBound(group.rects,low-EPS,byPlane),step=direction>0?-1:1;
    for(let i=start;i>=0&&i<group.rects.length;i+=step){
     const rectangle=group.rects[i];if(rectangle.c<low-EPS||rectangle.c>high+EPS)break;
     const t=(rectangle.c-p[group.axis])/direction;if(t<=bestT)break;if(t<minT-EPS||t>maxT+EPS)continue;
     const u=p[group.uAxis]+d[group.uAxis]*t,v=p[group.vAxis]+d[group.vAxis]*t;
     if(u<rectangle.u0-EPS||u>rectangle.u1+EPS||v<rectangle.v0-EPS||v>rectangle.v1+EPS)continue;
     bestT=t;best=rectangle;break;
    }
   }
  }
  if(!best)return null;
  const face=faces[best.faceIndex];
  return {y:originY+bestT,normal:face.normal,floor:'gangway',part:'gangway',surfaceId:face.surfaceId,faceId:face.faceId,feature:face.feature,raised:face.raised,localTop:face.localTop,supportNormal:face.supportNormal,face};
 }
 at.at=at;at.boundaries=drawnBoundaries(faces);at.faceCount=faces.length;at.indexedGroupCount=groups.length;
 return at;
}
