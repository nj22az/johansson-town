import * as THREE from '../../../vendor/three.module.js';

// A sealed pillow pack. The print and margins meet at shared edges so
// the picture bends with the foil without an overlapping label plane.
export function packet(id,[w,h,d],brand,part,label){
 const phase=id.charCodeAt(1)*.43;
 function point(x,y,side){
  const u=Math.abs(x),v=Math.abs(y);
  const seal=Math.min(1,Math.max(0,(v-.7)/.2));
  const puff=Math.sqrt(Math.max(0,1-u**4))*(1-.28*v*v)*(1-seal);
  const crease=Math.sin(15*x+phase+3*y)*v**3;
  const z=.0016+(d/2-.002)*puff*(.974+.022*crease);
  return [x*w*.5*(.92+.075*seal),h*(y+1)/2,z*side+.001*crease];
 }
 function patch(start,end,rows,n,m,fn){
  const g=new THREE.PlaneGeometry(1,1,n,m),{position:p,uv}=g.attributes;
  for(let i=0;i<p.count;i++){
   const x=start+(end-start)*uv.getX(i),y=rows[m-Math.round(uv.getY(i)*m)];
   p.setXYZ(i,...fn(x,y));
  }
  g.computeVertexNormals();return g;
 }
 // Match the centre and side subdivisions along the sealed edges.
 const edge=x=>Math.abs(x)<=.75?x*.86/.75:Math.sign(x)*(.86+(Math.abs(x)-.75)*.56);
 const middle=[.7,.37,0,-.37,-.7];
 const body=(g,c)=>part(g,c,[0,0,0],'foil seam');
 for(const side of [1,-1]){
  const face=(x,y)=>point(x*side,y,side);
  label(patch(-.86,.86,middle,6,4,face),[0,0,0],side===1?'packet front':'packet back');
  for(const a of [-1,1]){
   body(patch(a<0?-1:.86,a<0?-.86:1,middle,1,4,face),brand.paper);
   const band=(hi,lo,color)=>body(patch(-1,1,a>0?[hi,lo]:[-lo,-hi],8,1,(x,y)=>face(edge(x),y)),color);
   band(.82,.7,brand.paper);band(.9,.82,brand.accent);
   band(.95,.9,brand.paper);band(1,.95,brand.accent);
  }
  // Narrow continuous heat seals on each edge.
  body(patch(-1,1,[1,-1],8,1,(x,s)=>point(edge(x),side,-s*side)),brand.accent);
  body(patch(-1,1,[1,.95,.9,.82,...middle,-.82,-.9,-.95,-1],1,12,(s,y)=>point(side,y,-s*side)),brand.paper);
 }
}
