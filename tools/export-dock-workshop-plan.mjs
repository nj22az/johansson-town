// Writes the dock workshop's DW-2 plan, its clear zones and every fitting's box (tools/dock-workshop-items.mjs) for the
// CAD sheets (tools/dock-workshop-cad-dw2.py). Run: node tools/export-dock-workshop-plan.mjs
import fs from 'node:fs';
import {DOCK_WORKSHOP_PLAN,dockWorkshopClearZones,dockWorkshopStreetWall,dockWorkshopClashes} from '../src/workshop/dock-workshop-plan.js';
import {dockWorkshopItems} from './dock-workshop-items.mjs';
const items=dockWorkshopItems().map(i=>({...i,min:i.min.map(v=>+v.toFixed(4)),max:i.max.map(v=>+v.toFixed(4))}));
const data={units:'metres',frame:'room: origin finished floor centre; x west(-) to east(+); z back wall(-) to street(+); y up',
 plan:DOCK_WORKSHOP_PLAN,streetWall:dockWorkshopStreetWall(),zones:dockWorkshopClearZones(),clashes:dockWorkshopClashes(items),items};
fs.mkdirSync('art/dock-workshop/cad',{recursive:true});
fs.writeFileSync('art/dock-workshop/cad/design-dw2.json',JSON.stringify(data,null,1)+'\n');
console.log(JSON.stringify({revision:DOCK_WORKSHOP_PLAN.revision,items:items.length,clashes:data.clashes.length}));
