/**
 * The waiting hall of the Minato Port Terminal, as measured: revision W1 (the owner, 9 December 2026: "draw in CAD the
 * ferry waiting hall, and rebuild it in Blender, dont just resculpt it needs to be rebuilt").
 *
 * One source for all three: the CAD sheets (tools/port-hall-cad-w1.py → art/port-hall/cad/), the Blender build
 * (tools/blender/build-port-hall-w1.py → assets/models/port-hall/) and the game (interiors/port-hall.js, which places
 * its seats, colliders, live signs and the clock's hands from these numbers). Change a dimension here, then run the
 * rebuild in art/port-hall/README.md, never one of the three alone.
 *
 * Room frame, metres: origin on the finished floor at the room's centre; x from the pier wall (-x) to the stair wall
 * (+x); z from the ticket counter (-z) to the street doors (+z); y up. The room contract is the other rooms':
 * the door is on the +z wall and you enter facing -z.
 */
const f=o=>Object.freeze(o);

export const PORT_HALL_PLAN=f({
 revision:'W1',
 room:f({w:9,d:7,h:3.2,wall:.2,slab:.3,floorToFloor:3.5}),
 /** A 1970s in-situ concrete frame: corner columns, two downstand beams spanning the hall's depth onto the counter
  *  bulkhead and the door wall, and pilasters between the three pier windows. */
 frame:f({
  corner:.3,
  beams:f({x:f([-2.1,2.1]),width:.3,depth:.4,fromZ:-2.9,toZ:3.5}),
  beamColumns:f({depth:.18,width:.34}),
  pilasters:f({z:f([-1.17,1.17]),width:.24,proud:.12}),
 }),
 /** The pier wall (-x): a tiled sill, three window bays of three lights with a fanlight band, a rendered head. */
 pier:f({sill:.9,head:2.65,transom:2.25,bays:f([f([-3.2,-1.29]),f([-1.05,1.05]),f([1.29,3.2])]),lights:3,frame:.06,reveal:.2}),
 /** The street doors (+z): an aluminium double door with a fanlight over it. */
 doors:f({x:0,width:1.9,height:2.3,fanlight:.3,frame:.06}),
 /** The ticket counter along the -z side, three windows, and the bulkhead over its screen that carries the board. */
 counter:f({x0:-3.7,x1:2.9,front:-2.35,back:-3.15,height:.78,top:.04,kick:.12,panel:.3,
  screen:f({z:-2.8,bottom:.78,top:2.1,posts:f([-3.7,-1.5,.7,2.9])}),
  windows:f([-2.6,-.4,1.8]),
  signBand:f({bottom:2.12,top:2.45}),
  bulkhead:f({z0:-2.9,z1:-2.8,bottom:2.45}),
  clerkChairZ:-3.23,shelfZ:-3.37,shelfY:1.65,
 }),
 /** The back office closes behind the counter with a partition at each end; the west one has the staff door. */
 partitions:f([f({x:-3.75,z0:-3.5,z1:-2.35,door:f([-3.3,-2.5])}),f({x:2.95,z0:-3.5,z1:-2.35,door:null})]),
 departuresBoard:f({x:0,y:2.8,w:3.6,h:.62}),
 /** Two rows of five moulded seats on a steel beam, facing the pier windows (-x). */
 seating:f({rows:f([f({x:-.6,z:-.6}),f({x:1.3,z:1.2})]),count:5,pitch:.55,seatY:.44,surfaceY:.47,shell:.46,back:.42,
  beamY:.33,legsAt:f([-1,1]),footprint:f({w:.65,d:2.72})}),
 /** A straight flight up the stair wall (+x) to the Harbour Office, rising away from the doors into a stairwell in the
  *  slab: 20 risers of 175 mm over 250 mm goings, 900 mm clear between the wall and the handrail. */
 stair:f({x0:3.55,x1:4.5,footZ:3.15,risers:20,rise:.175,going:.25,stringer:.06,handrailY:.9,
  well:f({x0:3.45,x1:4.5,z0:-1.65,z1:1.55})}),
 /** Working clock over the doors (the hands are the game's, turned by the town's minutes). */
 clock:f({x:0,y:2.78,z:3.44,radius:.25}),
 fans:f([f([0,-1]),f([0,1.5])]),fanDrop:.43,
 battens:f([f([-1,-1.9]),f([1,-1.9]),f([-1,.3]),f([1,.3]),f([-3.25,-.2]),f([-3.25,2.3]),f([1,2.6]),f([-1,2.6])]),
 dado:f({height:1,tile:.15}),
 vending:f({x:3.95,z:-2.9}),
 /** On the door wall, between the frame's columns: the map of the strait west, the leaflet shelf by the doors, the
  *  extinguisher and the notice board east. */
 strait:f({x:-3.22,y:1.75,w:1.7,h:1.1}),
 punchShelf:f({x:-1.45,z:3.1,w:.6,d:.3,h:.9}),
 extinguisher:f({x:1.2}),
 noticeBoard:f({x0:2.38,x1:3.32,y0:1.2,y1:2}),
 telephone:f({x:-4.12,z:-3.5}),
 bin:f({x:-4.22,z:-2}),
 poster:f({z:-1.95,y:1.75,w:.5,h:.72}),
});

/** The hall's collision boxes, [x,z,w,d,height], in the room frame. */
export function portHallColliders(P=PORT_HALL_PLAN){
 const c=P.counter,s=P.seating,st=P.stair,out=[];
 out.push([(c.x0+c.x1)/2,(c.front+c.back)/2+.05,c.x1-c.x0+.2,c.front-c.back+.05,c.height]);
 for(const row of s.rows)out.push([row.x+.015,row.z,s.footprint.w,s.footprint.d,.94]);
 const top=st.footZ-(st.risers-1)*st.going;
 out.push([(st.x0-.08+st.x1)/2,(st.footZ+top)/2,st.x1-st.x0+.08,st.footZ-top+.2,3]);   // the open string and the spandrel under it
 for(const p of P.partitions)out.push([p.x,(p.z0+p.z1)/2,.12,p.z1-p.z0,P.room.h]);
 return out;
}

/** Each seat: centre of its shell, in the room frame. */
export function portHallSeats(P=PORT_HALL_PLAN){
 const s=P.seating,out=[];
 s.rows.forEach((row,r)=>{for(let i=0;i<s.count;i++)out.push({row:r,i,x:row.x,z:row.z+(i-(s.count-1)/2)*s.pitch});});
 return out;
}
