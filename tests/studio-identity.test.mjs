import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as THREE from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';
import {buildDockWorkshop} from '../src/world/dock-workshop.js';
import {DOCK_WORKSHOP} from '../src/world/dock-workshop-layout.js';

const read=file=>readFileSync(new URL('../'+file,import.meta.url));

test('loading and title credits use the unchanged approved sailor vector',()=>{
 const path='assets/graphics/brand/johansson-animation-studios.svg',svg=read(path),html=read('index.html').toString();
 // Owner-approved Office vector, copied unchanged on 27 November 2026.
 assert.equal(createHash('sha256').update(svg).digest('hex'),'6d20cf8b5f9e4ab3071459f0fe5eea9aa0ee8078c5e1ded80076c53d29f0cff0');
 assert.doesNotMatch(svg.toString(),/<(?:image|script)\b|href=["']https?:/i,'the mark is vector artwork, not an embedded photograph or external content');
 const uses=[...html.matchAll(/<img\b[^>]*src="\.\/assets\/graphics\/brand\/johansson-animation-studios\.svg"[^>]*>/g)].map(m=>m[0]);
 assert.equal(uses.length,2,'one loading badge and one ready-title production credit');
 assert.ok(uses.some(tag=>tag.includes('id="studioIdentLogo"')));
 assert.ok(uses.some(tag=>tag.includes('class="title-maker"')));
 for(const tag of uses)assert.match(tag,/alt="Johansson Animation Studios"/);
});

test('the studio plaque is outside the electrical workshop, clear of its door, meter and corrugated wall',()=>{
 installDOM();const parent=new THREE.Group(),site={...DOCK_WORKSHOP,id:'form3d'},colliders=[],prompts=[];
 const workshop=buildDockWorkshop({parent,site,colliders,register:(object,label,fn)=>prompts.push({object,label,fn}),enter(){}});
 parent.updateMatrixWorld(true);
 const named=name=>{const object=workshop.group.getObjectByName(name);assert.ok(object,name+' is built');return object;};
 const bounds=object=>new THREE.Box3().setFromObject(object);
 const plaque=named('Johansson Animation Studios sign'),logo=named('Johansson Animation Studios sailor logo');
 const panel=bounds(plaque),door=bounds(named('Staff entrance')),meter=bounds(named('Electrical meter cabinet'));
 const seams=workshop.group.children.filter(o=>o.name==='Corrugated wall seam');assert.ok(seams.length>0);
 const wallFront=Math.max(...seams.map(o=>bounds(o).max.z));
 assert.ok(panel.min.z-wallFront>=.02-1e-6,'at least 20 mm of air behind the plaque clears every corrugation');
 assert.ok(bounds(logo).min.z>panel.max.z,'the painted logo is in front of its enamel backing');
 assert.ok(panel.max.x<door.min.x-.1,'the staff entrance remains clear');
 assert.ok(panel.min.x>meter.max.x+.1,'the meter remains unobstructed');
 assert.ok(panel.max.y<bounds(named('Rain canopy')).min.y,'the badge remains below the canopy');
 assert.equal(logo.userData.logoSource,'graphics/brand/johansson-animation-studios.svg');
 assert.ok(plaque.userData.purpose.for&&plaque.userData.purpose.why,'the placement records its owner and reason');
 assert.equal(site.title,'Dock Electrical & Repair Workshop');
 assert.ok(prompts.some(p=>p.label==='Enter Dock Electrical & Repair Workshop'));
 assert.equal(colliders.length,1,'the plaque adds no obstruction across the public entrance');
});
