/** Coastal layout colours specific to Shiosaki. Sky and pavement should still
 * feel lit by the same sun. The apricot edge at dusk is not a screen overlay,
 * and rain never gets sunset pigments. Leave rooms and the other islands alone. */
const unit=n=>Math.min(1,Math.max(0,n));
export function shiosakiLight({day=1,dusk=0,morning=0,rain=false,overcast=false}={}){
 const dry=rain?0:overcast?.30:1;
 return {
  // Complementary shadow is restrained so the original character skin swatches
  // and paint remain recognisable from the quay to the shelter.
  skyFill:0x9ebce0,bounceFloor:0x8e9b86,key:0xffae72,
  keyMix:dry*.22*unit(dusk),
  shadowPigment:0xbec5df,shadowMix:dry*(.14+.26*unit(dusk)),
  liftCut:dry*.22*unit(dusk),
  cool:dry*(.09+.13*unit(dusk))*(.44+.56*unit(day)),
  ground:dry*(.08+.10*unit(morning)),
  warmth:dry*(.012+.049*unit(dusk)),
 };
}
