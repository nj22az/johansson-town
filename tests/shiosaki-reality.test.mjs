import test from 'node:test';
import assert from 'node:assert/strict';
import {auditReality,realityPowered} from '../src/world/reality-audit.js';
import {SHIOSAKI_STATION_SERVICES as register} from '../src/world/shiosaki-station-services.js';
import {buildMainlandStation} from '../src/world/mainland-station.js';
import {minatoSupply} from '../src/world/mainland-power.js';

test('Shiosaki fixture routes terminate at their own source and have physical mount descriptions',()=>{
 assert.deepEqual(auditReality(register),[]);
 assert.equal(register.loads.length,20);
 for(const l of register.loads)assert.equal(realityPowered(register,l.id),true,l.id);
 assert.equal(realityPowered(register,'vault-1-0',{open:['shiosaki-plant']}),false);
 assert.equal(realityPowered(register,'coach-1-0',{open:['shiosaki-plant']}),true);
 assert.equal(realityPowered(register,'counter-slip'),false);
});
test('reality audit rejects floating, duplicated, misrouted and circular electrical assets',()=>{
 const damaged=structuredClone(register);
 damaged.loads[0].mount='';
 damaged.loads[1].route[0]=[0,0,0];
 damaged.loads[2].id=damaged.loads[1].id;
 damaged.nodes[1].feed='vault-junction';
 damaged.passive[0].feed='station-panel';
 const result=auditReality(damaged).join('\n');
 for(const issue of ['no physical mounting','disconnected','duplicate','supply cycle','passive object cannot be powered'])assert.match(result,new RegExp(issue));
});
test('the rendered station instantiates all registered emitters once and isolates each branch without extra light objects',()=>{
 const s=buildMainlandStation();
 const u=s.group.userData.utilities,mats=new Map(),unwired=[];
 assert.deepEqual(u.fixtures.map(x=>x.id).sort(),register.loads.map(x=>x.id).sort());
 s.group.traverse(o=>{
  if(o.material?.userData?.powerCircuit)mats.set(o.material.userData.powerCircuit,o.material);
  else if(o.material?.emissive?.getHex()&&o.material.emissiveIntensity>0)unwired.push(o.name);
 });
 assert.deepEqual(unwired,[]);
 assert.equal(mats.size,5);
 u.setOpen(['vault-junction']);
 assert.equal(mats.get('vault-junction').emissiveIntensity,0);
 assert.ok(mats.get('waiting-junction').emissiveIntensity>0);
 u.setOpen(['shiosaki-plant']);
 for(const [id,m] of mats)assert.equal(m.emissiveIntensity>0,id==='coach-auxiliary',id);
 u.setOpen([]);assert.ok([...mats.values()].every(m=>m.emissiveIntensity>0));
 s.dispose();
});
test('Minato standby supplements neither a healthy feeder nor the mainland station',()=>{
 assert.equal(minatoSupply(),'mainland-cable');
 assert.equal(minatoSupply({cable:false,standby:true}),'emergency-generator');
 assert.equal(minatoSupply({cable:false,standby:false}),'outage');
 assert.ok(register.nodes.every(n=>!/minato|standby/.test(n.id)));
});
