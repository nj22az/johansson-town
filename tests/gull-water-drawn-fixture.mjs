// Independent reconstruction of the actual ocean shader/triangles for tests.
// It intentionally imports no production gull-water helper.
import * as T from '../vendor/three.module.js';

function fragmentSurvives(x,z,U){
 const cut=(r,s)=>{const d=new T.Vector2(x-r.x,z-r.y),local=new T.Vector2(r.z*d.x-r.w*d.y,r.w*d.x+r.z*d.y);return s.x>0&&Math.abs(local.x)<s.x&&Math.abs(local.y)<s.y;};
 if(cut(U.uHole.value,U.uHoleSize.value))return false;for(let i=0;i<4;i++)if(cut(U.uPits.value[i],U.uPitSizes.value[i]))return false;return true;
}
export function independentOceanOracle(meshes){
 const records=meshes.map(mesh=>{mesh.updateWorldMatrix(true,false);const determinant=mesh.matrixWorld.determinant();if(!Number.isFinite(determinant)||determinant<=0)throw Error('Independent ocean oracle requires a positive finite world determinant: '+mesh.name);const p=mesh.geometry.attributes.position,index=mesh.geometry.index,vertices=Array.from({length:p.count},(_,i)=>mesh.localToWorld(new T.Vector3().fromBufferAttribute(p,i))),faces=[];for(let k=mesh.geometry.drawRange.start;k<Math.min(index.count,mesh.geometry.drawRange.start+mesh.geometry.drawRange.count);k+=3){const ids=[index.getX(k),index.getX(k+1),index.getX(k+2)],p=ids.map(i=>vertices[i]);faces.push({ids,minX:Math.min(...p.map(v=>v.x)),maxX:Math.max(...p.map(v=>v.x)),minZ:Math.min(...p.map(v=>v.z)),maxZ:Math.max(...p.map(v=>v.z))});}return {mesh,vertices,faces};});
 return {sampleBatch(points,time,camera){
  const answer=points.map(()=>({fromAbove:null,visible:null})),box=new T.Box3().setFromPoints(points),triangle=new T.Triangle(),normal=new T.Vector3(),ray=new T.Ray(),hit=new T.Vector3();
  for(const {mesh,vertices,faces}of records){let renderVisible=!!mesh.material.visible&&!!(mesh.layers.mask&1);for(let p=mesh;p;p=p.parent)if(!p.visible)renderVisible=false;const U=mesh.material.uniforms,displaced=new Map(),maxDrift=U.uWaveAmp.value.reduce((sum,a,i)=>sum+Math.abs(a*U.uWaveSteep.value[i]),0),vertex=id=>{if(displaced.has(id))return displaced.get(id);const base=vertices[id],p=base.clone(),distance=Math.hypot(base.x-camera.x,base.z-camera.z),s=Math.max(0,Math.min(1,(distance-14)/28)),weight=1-s*s*(3-2*s);for(let w=0;w<4;w++){const direction=U.uWaveDir.value[w].clone().normalize(),frequency=6.28318530718/Math.max(.001,U.uWaveLen.value[w]),phase=frequency*(direction.x*base.x+direction.y*base.z-U.uWaveSpeed.value[w]*time),amplitude=U.uWaveAmp.value[w]*weight;p.add(new T.Vector3(U.uWaveSteep.value[w]*amplitude*direction.x*Math.cos(phase),amplitude*Math.sin(phase),U.uWaveSteep.value[w]*amplitude*direction.y*Math.cos(phase)));}displaced.set(id,p);return p;};
   for(const face of faces){if(face.maxX+maxDrift<box.min.x||face.minX-maxDrift>box.max.x||face.maxZ+maxDrift<box.min.z||face.minZ-maxDrift>box.max.z)continue;const p=face.ids.map(vertex);triangle.set(...p);triangle.getNormal(normal);if(Math.abs(normal.y)<1e-10)continue;const above=mesh.material.side===T.DoubleSide||mesh.material.side===T.FrontSide&&normal.y>0||mesh.material.side===T.BackSide&&normal.y<0,front=normal.dot(camera.clone().sub(p[0]))>0,drawn=mesh.material.side===T.DoubleSide||mesh.material.side===T.FrontSide&&front||mesh.material.side===T.BackSide&&!front;
    for(let i=0;i<points.length;i++){const q=points[i];if(!fragmentSurvives(q.x,q.z,U))continue;ray.origin.set(q.x,10000,q.z);ray.direction.set(0,-1,0);if(!ray.intersectTriangle(...p,false,hit))continue;const value={y:hit.y,mesh:mesh.name,meshUuid:mesh.uuid,triangle:face.ids,vertices:p.map(p=>p.toArray()),frontFacing:front,normal:normal.toArray()};if(above&&(!answer[i].fromAbove||hit.y>answer[i].fromAbove.y))answer[i].fromAbove=value;if(renderVisible&&drawn&&(!answer[i].visible||hit.y>answer[i].visible.y))answer[i].visible=value;}
   }
  }return answer;
 }};
}
