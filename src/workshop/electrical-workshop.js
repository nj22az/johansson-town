import * as THREE from '../../vendor/three.module.js';
import {GLTFLoader} from '../../vendor/GLTFLoader.js';
import {assetURL} from '../assets.js';
import {celFrom} from '../render/cel.js';
import {signPlate} from '../world/sign-plate.js';
import {createLightPools} from '../world/light-pools.js';
import {townAudio} from '../audio/town-audio.js?snappy=1';
import {ELECTRICAL_WORKSHOP_ITEMS} from './electrical-workshop-items.js';

/**
 * Chin & Tetsuo's dock workshop, refitted on the owner's word of 9 December 2026 ("apply the electrical workshop to
 * Johansson World, replace Chins and tetsuos workshop with it"; "it doesnt matter that its a swedish workshop in Japan,
 * it adds more fun, like transformers etc"). The room is the owner's own Electrical Workshop library, drawn and modelled
 * to Swedish rules (SS 436 40 00, 400/230 V 3N~ 50 Hz, TN-S), packed by tools/pack-electrical-workshop.mjs into
 * assets/models/workshop/electrical-workshop.glb: one vertex-coloured mesh per model, so the Kikkou ink still draws a
 * line round every bench, meter and cabinet. Minato's supply is 200 V three-phase at 60 Hz, so the room is fed through
 * its own frequency converter and step-up transformer in the back-right corner (built here, below).
 */
export const ELECTRICAL_WORKSHOP=Object.freeze({path:'models/workshop/electrical-workshop.glb',benchTop:.9075,
 form3d:Object.freeze({x:-3.2,z:3.05,printerZ:2.9}),converter:Object.freeze({x:3.2,z:-3.12})});

// What a look at a model says. Tags are the library's; each note has a reason to be in this room.
export const ELECTRICAL_WORKSHOP_NOTES=Object.freeze({
 'E-MSB-01':['Workshop distribution board','The board Johansson drew to Swedish rules: a 40 A four-pole main switch, an RCD on every group and sixteen-amp breakers marked in Swedish. Tetsuo has added a second set of labels in katakana underneath, in pencil, “until I learn what säkring means”.','Tetsuo'],
 'B-WB-02':['High-voltage test bench','An insulated test bench behind its own guard, with a two-hand start and a lamp that says when the bench is live. Tetsuo tests the ferry’s shore-power leads here before they go back aboard.','Tetsuo'],
 'E-IST-01':['Insulation tester','Five hundred volts DC between each core and earth; a megohm is a pass. Tetsuo writes every reading in the repair book, the date first, the Swedish way: 1997-…','Tetsuo'],
 'E-VAR-01':['Variable transformer','A variac on the bench, for bringing an old radio up slowly so that its capacitors remember what they are for.','Tetsuo'],
 'T-OSC-01':['Oscilloscope','The trace shows the room’s own mains: fifty cycles a second, from a converter, on an island that runs at sixty. Chin calls the trace “the Swedish wave” and will not have it explained to him again.','Chin'],
 'B-WB-03':['Rework and soldering bench','A soldering station, a fume arm and a microscope over a dissipative mat. Chin builds the Form 3D printer’s spare boards here, slowly, with his tongue between his teeth.','Chin'],
 'W-EYE-01':['Plumbed eyewash','Tempered water to both eyes for fifteen minutes. The sign is in Swedish, Japanese and a drawing, which Chin says is the only one anybody reads.',null],
 'H-FEX-01':['Fire extinguisher','Carbon dioxide, for electrical fires, by the door where the rules want it. Checked every month; the tag says so in two scripts.',null],
 'W-SNK-01':['Sink and water heater','A stainless sink with a ten-litre heater under it, set to sixty degrees. Hot water at the tap, a Swedish rule Chin approves of entirely.',null],
 'H-LTO-01':['Lock-out station','Padlocks, tags and hasps. Isolate, lock, tag, prove it dead: the same four words on the wall in three languages.','Tetsuo'],
});
const LOOK_AT=Object.freeze(Object.keys(ELECTRICAL_WORKSHOP_NOTES));
export const CONVERTER_NOTE='Minato’s mains come into the room at 200 V three-phase, 60 Hz. The room was drawn in Sweden for 400/230 V at 50 Hz, so the supply goes through a static frequency converter (60 Hz in, 50 Hz out) and a 25 kVA step-up transformer, Dyn11, which gives the neutral the Swedish board wants. The fan hums a little lower than everything else on the island.\n\n“Every machine in here thinks it is in Sweden,” says Tetsuo. “The kettle does not care. The clock on the oscilloscope cares very much.”';

/** Footprints that stand people off, from each model's packed box (floor-standing or within reach of the floor). */
export function electricalWorkshopColliders(items=ELECTRICAL_WORKSHOP_ITEMS){
 const out=[];
 for(const it of items){
  if(it.group==='ceiling')continue;const [x0,y0,z0]=it.min,[x1,y1,z1]=it.max;
  if(y0>1.0||y1<.25)continue;
  out.push({id:it.id,x:(x0+x1)/2,z:(z0+z1)/2,w:x1-x0+.03,d:z1-z0+.03,height:y1});
 }
 return out;
}
export const ELECTRICAL_WORKSHOP_COLLIDERS=Object.freeze(electricalWorkshopColliders());

let request=null;
function loadRoom(){
 request??=new GLTFLoader().loadAsync(assetURL(ELECTRICAL_WORKSHOP.path)).then(g=>{
  // The LED luminaires (V-LUM-01) are lit: their own toon material with a cool-white glow, the rest of the room cel-banded.
  const base=celFrom(g.scene.getObjectByProperty('isMesh',true).material,{bands:3}),lit=base.clone();lit.emissive=new THREE.Color(0xf4f1e6);lit.emissiveIntensity=.55;
  const overhead=new Set(ELECTRICAL_WORKSHOP_ITEMS.filter(i=>i.group==='ceiling').map(i=>i.id));
  g.scene.traverse(o=>{if(o.isMesh){o.material=o.name.startsWith('V-LUM-01')?lit:base;o.castShadow=!overhead.has(o.name);o.receiveShadow=true;o.userData.workshopModel=o.name;}});return g.scene;
 }).catch(error=>{request=null;throw error;});
 return request;
}

function labelTexture(lines,{w=512,h=192,bg='#e9e4d4',ink='#23302e'}={}){
 const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);ctx.fillStyle=ink;ctx.textAlign='center';
 const step=h/(lines.length+1);lines.forEach(([text,size,bold],i)=>{ctx.font=(bold?'bold ':'')+size+'px sans-serif';ctx.fillText(text,w/2,step*(i+1)+size*.35,w-24);});
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}

/**
 * The supply corner: Minato's 200 V 60 Hz incomer, the frequency converter and the step-up transformer, fed up the wall
 * to a cable tray that runs to the distribution board on the east wall. Box-built like the rest of the town's machinery.
 */
export function buildGridConverter({room,collider,reg,action,sound=()=>townAudio.blip(100,'sine',.05)}){
 const {x,z}=ELECTRICAL_WORKSHOP.converter,g=new THREE.Group();g.name='Frequency converter and step-up transformer';g.position.set(x,0,z);room.add(g);
 const mats=new Map(),mat=c=>{if(!mats.has(c))mats.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.7,metalness:.15}));return mats.get(c);};
 const box=(name,size,pos,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(...size),mat(c));m.name=name;m.position.set(...pos);m.castShadow=m.receiveShadow=true;g.add(m);return m;};
 // Frequency converter cabinet (left), transformer on its plinth (right), Minato's meter board above.
 box('Converter cabinet',[.7,1.75,.5],[-.55,.875,0],0xb9c1bd);
 box('Converter plinth',[.72,.08,.52],[-.55,.04,0],0x3b3f3e);
 for(let i=0;i<6;i++)box('Converter louvre',[.5,.018,.02],[-.55,.25+i*.05,.255],0x7d8683);
 box('Converter display',[.22,.1,.02],[-.55,1.35,.255],0x2c4b44);
 box('Converter fan grille',[.3,.3,.02],[-.55,1.6,.255],0x5f6866);
 box('Transformer plinth',[.78,.1,.56],[.38,.05,.02],0x3b3f3e);
 box('Transformer tank',[.62,.78,.42],[.38,.49,.02],0x6f8a7c);
 for(let i=0;i<7;i++){box('Cooling fin',[.03,.66,.1],[.12+i*.087,.46,.28],0x5f786b);box('Cooling fin',[.03,.66,.1],[.12+i*.087,.46,-.24],0x5f786b);}
 for(let i=0;i<3;i++){box('LV bushing',[.05,.12,.05],[.22+i*.16,.94,.1],0xd9d4c3);box('HV bushing',[.045,.09,.045],[.22+i*.16,.925,-.08],0x9b5a3c);}
 box('Cable up the wall',[.06,1.25,.06],[.38,1.55,-.34],0x2b2d30);
 box('Cable tray',[.18,.05,.3],[.38+.56,2.25,-.2],0x8b9491);
 box('Cable tray to the board',[.2,.05,3.6],[.82,2.25,1.6],0x8b9491);
 box('Minato meter board',[.5,.62,.04],[-.55,2.15,-.22],0xd4cdb8);
 box('Meter',[.16,.22,.08],[-.62,2.2,-.18],0x2f3a38);
 const plate=(texture,w,h,pos)=>{const m=signPlate(new THREE.MeshBasicMaterial({map:texture}),w,h,{name:'Sign: supply corner'});m.position.set(...pos);g.add(m);return m;};
 plate(labelTexture([['FREKVENSOMFORMARE',38,true],['60 Hz → 50 Hz · 3 × 400/230 V',28],['周波数変換器',30,true]]),.62,.24,[-.55,1.07,.27]);
 plate(labelTexture([['TRANSFORMATOR 25 kVA Dyn11',30,true],['200 V 60 Hz → 400/230 V 50 Hz',26],['昇圧変圧器 · JOHANSSON ELEKTRISKA',24]],{bg:'#f0e6c2'}),.58,.2,[.38,.72,.245]);
 plate(labelTexture([['MINATO POWER & LIGHT',30,true],['200 V 3φ 60 Hz · 引込口',26]],{bg:'#e4e0d6'}),.46,.16,[-.55,2.55,-.19]);
 collider(x-.55,z,.75,.55,1.75);collider(x+.38,z+.02,.8,.6,1.0);
 // A look brings the hum: 100 Hz, twice the Swedish mains, the note every 50 Hz transformer sings.
 const look=new THREE.Object3D();look.name='Look at the frequency converter';look.position.set(x,1.1,z+.45);look.userData.workers=['Tetsuo'];room.add(look);
 reg?.(look,look.name,()=>{try{sound();}catch{}action?.('inspect','Frequency converter and transformer',CONVERTER_NOTE);},true);
 return g;
}

/** The room's models, loaded once and shared; colliders and look prompts are placed at once from the packed boxes. */
export function buildElectricalWorkshop({room,collider,reg,action}){
 const holder=new THREE.Group();holder.name='Electrical workshop (the owner’s library)';holder.userData.sharedAsset=true;room.add(holder);
 for(const c of ELECTRICAL_WORKSHOP_COLLIDERS)collider(c.x,c.z,c.w,c.d,c.height);
 // A soft pool of cool-white light on the floor under each luminaire (light-pools.js: no real light, no cost per material).
 const lamps=ELECTRICAL_WORKSHOP_ITEMS.filter(i=>i.tag==='V-LUM-01').map(i=>({x:(i.min[0]+i.max[0])/2,y:0,z:(i.min[2]+i.max[2])/2,radius:1.25}));
 const pools=createLightPools(room,lamps,{color:0xeef2ff,strength:.18,name:'Luminaire light pool'});pools.update(1);
 for(const tag of LOOK_AT){
  const it=ELECTRICAL_WORKSHOP_ITEMS.find(i=>i.tag===tag);if(!it)continue;const [title,text,worker]=ELECTRICAL_WORKSHOP_NOTES[tag];
  const o=new THREE.Object3D();o.name='Look at the '+title.toLowerCase();
  o.position.set((it.min[0]+it.max[0])/2,Math.min(1.25,Math.max(.6,(it.min[1]+it.max[1])/2)),(it.min[2]+it.max[2])/2);o.userData.workshopModel=it.id;if(worker)o.userData.workers=[worker];
  room.add(o);reg(o,o.name,()=>action('inspect',title,text),true);
 }
 const ready=typeof window==='undefined'||!window.document?Promise.resolve(false):loadRoom().then(scene=>{if(!holder.parent)return false;holder.add(scene.clone());holder.userData.ready=true;return true;}).catch(error=>{holder.userData.loadError=true;console.warn('Electrical workshop models unavailable',error);return false;});
 return {holder,ready,pools,dispose(){pools.group.parent?.remove(pools.group);pools.material.dispose();}};
}
