// Writes the waiting hall's measured plan (src/world/interiors/port-hall-plan.js) for the CAD and Blender builds.
import fs from 'node:fs';
const {PORT_HALL_PLAN,portHallColliders,portHallSeats}=await import('../src/world/interiors/port-hall-plan.js');
fs.mkdirSync('art/port-hall/cad',{recursive:true});
const data={units:'metres',frame:'room: origin finished floor centre; x pier(-) to stair wall(+); z counter(-) to doors(+); y up',
 plan:PORT_HALL_PLAN,seats:portHallSeats(),colliders:portHallColliders()};
fs.writeFileSync('art/port-hall/cad/design-w1.json',JSON.stringify(data,null,1)+'\n');
console.log(JSON.stringify({revision:PORT_HALL_PLAN.revision,seats:data.seats.length,colliders:data.colliders.length}));
