/** Pure authoring audit. These routes describe the game world, not a wiring specification. */
const point=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
const match=(a,b)=>a.every((v,i)=>Math.abs(v-b[i])<1e-6);
const words=x=>typeof x==='string'&&x.trim().length>0;
const id=x=>typeof x==='string'&&x.length>0;
export function auditReality({nodes=[],loads=[],passive=[]}={}){
 const errors=[],byId=new Map();
 for(const entry of [...nodes,...loads,...passive]){
  if(!id(entry.id)||byId.has(entry.id))errors.push('duplicate or empty id: '+entry.id);
  else byId.set(entry.id,entry);
  if(!words(entry.purpose)||!point(entry.at))errors.push(entry.id+': missing purpose or position');
 }
 const links=[...nodes,...loads],power=new Map(links.map(entry=>[entry.id,entry]));
 for(const n of links){
  if(n.kind==='source'){
   if(n.feed||n.route)errors.push(n.id+': a source must start the circuit');
   continue;
  }
  if(!words(n.mount))errors.push(n.id+': no physical mounting point');
  const upstream=power.get(n.feed);
  if(!upstream||!['source','panel','junction'].includes(upstream.kind)){errors.push(n.id+': missing upstream node');continue;}
  if(n.space!==upstream.space)errors.push(n.id+': coordinate frames disagree');
  if(!Array.isArray(n.route)||n.route.length<2||!n.route.every(point)||!point(upstream.at)||!point(n.at)
    ||!match(n.route[0],upstream.at)||!match(n.route.at(-1),n.at)||n.route.some((p,i)=>i>0&&match(p,n.route[i-1])))
   errors.push(n.id+': disconnected or zero-length route');
  if(!words(n.cover))errors.push(n.id+': route has no containment or concealment');
  const seen=new Set([n.id]);let cursor=n;
  while(cursor&&cursor.kind!=='source'){
   cursor=power.get(cursor.feed);
   if(cursor&&seen.has(cursor.id)){errors.push(n.id+': supply cycle');break;}
   if(cursor)seen.add(cursor.id);
  }
  if(!cursor)errors.push(n.id+': no source');
 }
 for(const p of passive){
  if(!words(p.mount))errors.push(p.id+': passive object has no support');
  if(p.feed||p.route||p.kind!=='passive')errors.push(p.id+': passive object cannot be powered');
 }
 return errors;
}

/** Find whether a circuit is fed. Open an upstream node to isolate its downstream loads. */
export function realityPowered(register,id,{open=[]}={}){
 const byId=new Map([...register.nodes,...register.loads].map(n=>[n.id,n]));
 const seen=new Set(open);
 for(let n=byId.get(id);n;n=byId.get(n.feed)){
  if(seen.has(n.id))return false;
  seen.add(n.id);
  if(n.kind==='source')return true;
 }
 return false;
}
