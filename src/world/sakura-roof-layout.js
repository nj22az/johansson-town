// The existing upper office and its roof, in Sakura's storefront frame. The shop's
// slab at 4.01 m is this storey's floor; the gulls live on the upper roof at 6.99 m.
// This extracts the unchanged thuan-flat.js drawing dimensions into one contract.
export const SAKURA_UPPER_STRUCTURE=Object.freeze({width:12.8,depth:11,floor:4.01});
const O=SAKURA_UPPER_STRUCTURE,half=O.width/2;
export const SAKURA_UPPER_ROOF=Object.freeze({
 slab:Object.freeze({minX:-half-.22,maxX:half+.22,minZ:-O.depth-.2,maxZ:-.78,bottom:O.floor+2.8,top:O.floor+2.98}),
 parapet:Object.freeze({z:Object.freeze([-O.depth-.12,-.88]),x:Object.freeze([-half-.08,half+.08]),
  wallY:O.floor+3.13,wallHeight:.3,capY:O.floor+3.305,capHeight:.055}),
});
