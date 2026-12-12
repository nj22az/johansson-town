import {LAST_LANTERN_TITLE,LAST_LANTERN,lanternIsland} from './last-lantern-plan.js';
import {SEA_LEVEL} from './ocean.js';
import {buildAirportVehicleYard} from './airport-vehicle-yard.js';
import {buildShoppingLane} from './shopping-lane.js';
import {buildAirportDistrict,buildAirportDistrictFar} from './airport-district.js';
import {kitanoLater} from './kitano-on-demand.js';
import * as THREE from '../../vendor/three.module.js';
import {ISLAND_LANDMARKS} from './island-plan.js';
import {AIRPORT_LANDING,AIRPORT_LANDING_HEIGHT,airportWorld} from './airport-ground.js';
/** Geometry and walking heights consume the same authored plan. */
export function buildIslandLandscape({world,register,onAction,mobile=false}){
 const group=new THREE.Group();group.name='Minato urban coast';world.group.add(group);
 const mats=new Map(),mat=c=>{if(!mats.has(c))mats.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.92}));return mats.get(c);};
 // Static by default: batched into a few draws. What a project shows or hides opts out below.
 const box=(name,size,pos,c,solid=false,parent=group)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),mat(c));mesh.name=name;mesh.position.set(...pos);mesh.userData.staticProp=true;parent.add(mesh);if(solid)world.colliders.push({id:name,x:pos[0],z:pos[2],w:size[0],d:size[2],height:pos[1]+size[1]/2});return mesh;};
 const anchor=(pos,label,kind,title,text)=>{const a=new THREE.Object3D();a.position.set(...pos);group.add(a);register(a,label,()=>onAction(kind,title,text));return a;};

 // Urban routes are paved once by lane-surfaces.js, including coastal bends.
 // The urban boundary excludes rural scenery, remote buildings and their interactions.
 anchor([-25,1,-39.65],'Complete the harbour radio service','island-repair');
 world.shoppingLane=buildShoppingLane({world,register,onAction});
 // Kitano-jima's district when he heads there; until then as it is seen from Minato (kitano-on-demand.js).
 kitanoLater(world,'airport district',()=>buildAirportDistrict({world,register,onAction}));
 if(world.kitano?.distant)world.kitano.far(buildAirportDistrictFar(world));
 world.airportVehicleYard=buildAirportVehicleYard(world);
 const airport=world.airportIsland.group;
 const [pubX,pubZ]=airportWorld(...lanternIsland(0,4.55));
 (world.landmarks??=[]).push({id:'coral-bay-bar',title:LAST_LANTERN_TITLE,sub:'CORAL BAY · KITANO-JIMA',x:pubX,z:pubZ,
  exitPosition:[pubX,SEA_LEVEL+LAST_LANTERN.steps.at(-1).top,pubZ],entryFacing:world.airportIsland.group.rotation.y+LAST_LANTERN.yaw,
  line:'The beach pub at the end of the Coral Bay trail, with shade and drinks while you wait for the Minato ferry.'});
 const [lx,lz]=AIRPORT_LANDING;
 anchor([lx,AIRPORT_LANDING_HEIGHT+1.12,lz],'Ferry back to Minato','airport-return');
 const cargo=box('Kitano ferry freight shelter',[6,.2,3],[-23,3.8,18.2],0x517282,false,airport);cargo.visible=false;cargo.userData.staticProp=false;
 const [cx,cz]=airportWorld(2,25);
 // Preserve the saved landmark key; Kitano itself no longer displays or serves flights.
 (world.landmarks??=[]).push(...ISLAND_LANDMARKS,{id:'airport-island',title:'Kitano-jima',sub:'FERRY ISLAND · MARKET & TRAILS',x:cx,z:cz,exitPosition:[cx,SEA_LEVEL+1.16,cz],entryFacing:0,line:'Take the Minato ferry to Kitano. The shore market, north woods, Coral Bay and Hinata trail are all a short walk from the landing.'});
 return {group,cargo,update(state){cargo.visible=!!state.island?.projects.includes('cargo');}};
}
