// Can you see where to turn before you get there? Builds the town in Node and lists every approach to a junction with
// a choice of way that has nothing in sight to name it (src/world/wayfinding.js says how it looks).
//   node --max-old-space-size=6144 tools/wayfinding-audit.mjs [--json]
import {wayfinding,townCues} from '../src/world/wayfinding.js';
const {installDOM}=await import('../tests/fixtures.mjs');installDOM();globalThis.self=globalThis;
const THREE=await import('../vendor/three.module.js');
const {createTown}=await import('../src/world/town.js');const {createBusinesses}=await import('../src/world/businesses.js');
const {activeRoutes,groundHeight}=await import('../src/world/layout.js');
const scene=new THREE.Scene(),sites=createBusinesses();
const world=createTown({scene,sites,townMode:'peninsula',mobile:true,shadows:false,register(){},enter(){},onAction(){},getPlayerPosition:()=>new THREE.Vector3()});
scene.updateMatrixWorld(true);
const report=wayfinding({routes:activeRoutes(),cues:townCues({sites,landmarks:world.landmarks||[],scene,THREE}),colliders:world.colliders||[],ground:groundHeight});
if(process.argv.includes('--json'))console.log(JSON.stringify(report,null,1));
else{console.log(`${report.approaches} approaches to a junction with a choice of way; ${report.missing.length} with nothing in sight to name it.`);
 for(const m of report.missing)console.log(`  at ${m.junction.join(', ')} coming along ${m.route} from ${m.from.join(', ')}`);}

