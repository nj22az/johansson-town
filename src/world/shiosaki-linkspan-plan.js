/** Game survey: the ro-ro berth is west of the existing passenger pier.
 * Local x east, z inland, y relative to Shiosaki town grade. */
export const LINKSPAN=Object.freeze({
 x:-21, width:8.6, roadWidth:5.7, lip:-18.40, crown:-14.8, level:1.15, toe:-3.10,
 roadEnd:6.35, deckEnd:5.12, shipZ:-38.20, shoulder:.72,
 waiting:Object.freeze([-17.48,-14.8]), approach:Object.freeze([-21,6.35]),
});
export function linkspanLevel(z){
 const p=LINKSPAN;
 return p.level*Math.max(0,Math.min(1,(p.toe-z)/(p.toe-p.crown)));
}
export function linkspanSurface(x,z,r=0){
 const p=LINKSPAN,half=(z<=p.crown?p.width:p.roadWidth)/2;
 if(z<p.lip+r||z>p.roadEnd+r||Math.abs(x-p.x)>half-r)return null;
 return {id:'shiosaki-ro-ro',surface:'stone',y:linkspanLevel(z)};
}
