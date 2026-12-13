/** Fictional mainland coastal airfield. Local coordinates share Shiosaki's
 * original town datum; the airfield is separated by the eastern headland.
 * This is a game layout, not a real-world runway or flight specification. */
const freeze=o=>Object.freeze(o);
export const SHIOSAKI_AIRPORT=freeze({
 title:'Shiosaki Airport', short:'Mainland airport',
 accessZ:16.5, terminal:freeze([96,23.5]),
 counter:freeze([96,0,24.45]), checkIn:freeze([96,1.08,25.9]),
 runway:freeze({from:138,to:590,z:46,width:20}),
 publicApron:freeze({minX:70,maxX:126,minZ:12,maxZ:29.55}),
});
export const SHIOSAKI_AIRPORT_COAST=freeze([[47,13],[71,12],[99,6],[150,5],[555,6],[602,15],[617,29],[619,58],[597,69],[560,77],[163,77],[103,73],[75,55],[62,29],[47,20]].map(freeze));
export const SHIOSAKI_AIRPORT_DEPARTURES=freeze([555,760,975,1140]);
const A=SHIOSAKI_AIRPORT;
export function isAirportConnector(x,z,r=0){return x>=42+r&&x<=76-r&&z>=13.3+r&&z<=19.7-r;}
export function airportWalkSurface(x,z,r=0){
 const p=A.publicApron;
 if(x>=51+r&&x<=69-r&&z>=1+r&&z<=34-r)return {id:"shiosaki-civic",surface:"stone",y:0};
 if(isAirportConnector(x,z,r)||x>=p.minX+r&&x<=p.maxX-r&&z>=p.minZ+r&&z<=p.maxZ-r)
  return {id:x<70?'shiosaki-airport-road':'shiosaki-airport-terminal',surface:'stone',y:0};
 return null;
}
// The skiff must see the whole peninsula, not just the public footpaths.
export function airportLandAt(x,z,r=0){
 if(x<47-r||x>619+r||z<5-r||z>77+r)return false;
 const a=SHIOSAKI_AIRPORT_COAST;let inside=false;
 for(let i=0,j=a.length-1;i<a.length;j=i++){
  const [x0,z0]=a[j],[x1,z1]=a[i],dx=x1-x0,dz=z1-z0;
  if((z0>z)!==(z1>z)&&x<x0+(z-z0)*dx/dz)inside=!inside;
  if(r>0){
   const t=Math.max(0,Math.min(1,((x-x0)*dx+(z-z0)*dz)/(dx*dx+dz*dz)));
   if((x-x0-t*dx)**2+(z-z0-t*dz)**2<=r*r)return true;
  }
 }
 return inside;
}
export function mainlandAirportPose(t,inbound=false){
 t=Math.max(0,Math.min(1,t));
 const x=inbound?A.runway.to-10-310*t:A.runway.from+9+365*t;
 const y=inbound?1.13+43*Math.pow(1-Math.min(1,t/.68),2):1.13+38*Math.pow(Math.max(0,(t-.48)/.52),2);
 return {x,y,z:A.runway.z,yaw:inbound?Math.PI:0};
}
