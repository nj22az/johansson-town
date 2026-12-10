/**
 * Chin & Tetsuo's dock workshop, revision DW-2: the one measured plan the room is drawn and built from (the owner,
 * 10 December 2026: "The interior walls in the workshop and the sign. All needs improvements now a shelf is connected to
 * a window etc"). Before DW-2 the street window was a framed box glued to the inside of a plain wall, right behind the
 * parts-bin panel over the computer desk, the safety poster hung behind the Star Port cabinet, and both name boards were
 * stretched canvases. Now:
 *  - the walls are 150 mm thick, meet at the corners without overlapping, and the street wall is built round real
 *    openings (the door D1 and the window W1) with reveals, a lintel and a deep sill;
 *  - W1 is over the sink, where nothing stands in front of it; the kettle and tins that had a shelf there sit on the sill;
 *  - the same window and door are in the shed's corrugated front, outside, at the same place;
 *  - every opening and the name board keep a clear zone that no fitting may enter (dockWorkshopClashes, tested and
 *    drawn on the CAD sheets by tools/dock-workshop-cad-dw2.py).
 * Room frame: origin at the finished floor in the middle of the room; x west(-) to east(+); z back wall(-) to street(+).
 */
export const DOCK_WORKSHOP_PLAN=Object.freeze({
 revision:'DW-2',
 room:Object.freeze({w:8.4,d:7,h:2.75,wall:.15,skirting:.14}),
 // The shop door assembly (shop-door.js, width 1.0) is 1.28 m across its recess and 2.64 m to the top of its lintel.
 door:Object.freeze({id:'D1',wall:'street',x:0,w:1.28,head:2.64,leaf:1.0,swing:.95}),
 window:Object.freeze({id:'W1',wall:'street',x:1.2,w:.9,sill:1.25,head:2.2,frame:.05,sillDepth:.2,sillTop:1.28,onSill:.22,clear:.3}),
 // The light switch, on the latch side of the door, clear of the Star Port cabinet and the door's recess.
 switch:Object.freeze({x:-.7,y:1.1}),
 // The name board on the back wall: above the bench shelves and the console pegboard, under the cable tray (2.225 m)
 // and seen whole from the door under the middle luminaire.
 sign:Object.freeze({id:'S1',wall:'back',x:-.05,y:1.99,w:2.3,h:.36,standoff:.05}),
 // Studio-movable: the arcade cabinet stands between the drawer cabinets and the light switch.
 starPort:Object.freeze({x:-1.06,z:3.21,w:.6,d:.47,h:1.48}),
 // The safety poster hangs over the arcade cabinet, not behind it.
 poster:Object.freeze({x:-1.06,y:1.97,w:.36,h:.52}),
 exterior:Object.freeze({wall:.2})
});

/** Boxes that no fitting may enter: in front of the door (its swing), in front of the window glass, and the name board. */
export function dockWorkshopClearZones(plan=DOCK_WORKSHOP_PLAN){
 const {room,door,window:win,sign}=plan,hd=room.d/2;
 return [
  {id:door.id,kind:'door',min:[door.x-door.w/2,0,hd-door.swing],max:[door.x+door.w/2,door.head,hd]},
  // A window's zone runs from 22 cm over its sill board to its head trim and 30 cm into the room: a tap under the sill
  // and a kettle on it are fine; a shelf, a bin panel or a monitor across the glass is not.
  {id:win.id,kind:'window',min:[win.x-win.w/2-win.frame,win.sillTop+win.onSill,hd-win.clear],max:[win.x+win.w/2+win.frame,win.head+win.frame,hd]},
  {id:sign.id,kind:'sign',min:[sign.x-sign.w/2,sign.y-sign.h/2,-hd],max:[sign.x+sign.w/2,sign.y+sign.h/2,-hd+sign.standoff+.06]}
 ];
}

const overlap=(a,b,e=.005)=>[0,1,2].every(i=>a.min[i]<b.max[i]-e&&b.min[i]<a.max[i]-e);
/** items: [{id,min:[x,y,z],max:[x,y,z]}]. Returns every fitting that enters a clear zone, by zone. */
export function dockWorkshopClashes(items,plan=DOCK_WORKSHOP_PLAN,{allow={}}={}){
 const out=[];
 for(const zone of dockWorkshopClearZones(plan))for(const it of items){
  if(allow[zone.id]?.includes(it.id))continue;
  if(overlap(zone,it))out.push({zone:zone.id,kind:zone.kind,item:it.id});
 }
 return out;
}

/**
 * The street wall's solid pieces, west to east, as [x0,x1,y0,y1]: built round the door and the window, so nothing is a
 * box laid over a wall. The corners: the back and street walls run the full outside width, the side walls between them.
 */
export function dockWorkshopStreetWall(plan=DOCK_WORKSHOP_PLAN){
 const {room,door,window:w}=plan,hw=room.w/2+room.wall,dl=door.x-door.w/2,dr=door.x+door.w/2,wl=w.x-w.w/2,wr=w.x+w.w/2;
 return [[-hw,dl,0,room.h],[dl,dr,door.head,room.h],[dr,wl,0,room.h],[wl,wr,0,w.sill],[wl,wr,w.head,room.h],[wr,hw,0,room.h]];
}
