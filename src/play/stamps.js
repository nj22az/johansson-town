/**
 * The Shima stamp card: a calm stamp rally round the island town.
 *
 * Japanese towns keep ink stamp stations at stations, shrines and shops; you carry a card and press each one as you pass.
 * Johansson World's take is the island's own card. Twenty stations stand at public places in the five quarters (never at
 * a private home), each beside the way on walkable ground, and each with its own red-ink face drawn on a canvas: a bold
 * ring, the place's short Japanese name, a simple motif and the English name. Collecting one is a soft "thunk"; there is
 * no timer, no score and nothing to lose.
 *
 * Pure logic (the data, the card's state, distances) runs in node with no DOM or WebGL. The 3D markers are built by
 * `buildStampMarkers(THREE, …)`, which takes three.js as an argument, so this file imports nothing.
 *
 * Placement (checked by tests/play-stamps.test.mjs against the town built in node): every spot is on the island's land,
 * on ground at street level, clear of every collider by 0.5 m, outside the clear width of every circuit
 * (wayfinding-posts.js `reservedWays`), off every route's walking line yet within 4.5 m of one, at least 1.8 m from any
 * door, 6 m from any home's door and 1.2 m from any signpost.
 */

/** The quarters, as the signposts head them (src/world/wayfinding-posts.js WAYFINDING_AREAS), in the card's order. */
export const STAMP_QUARTERS=Object.freeze(['Harbour','Harbour Park','Main Street','Kitahama','Nishi-machi']);

/** The card itself: its English title (the player reads this) and the Japanese printed on its cover (scenery). */
export const STAMP_CARD=Object.freeze({title:'Shima stamp card',jp:'しまスタンプ',reach:2.2,glowRange:8});

const stamp=(id,name,jp,quarter,x,z,motif,flavour)=>Object.freeze({id,name,jp,quarter,x,z,motif,flavour});

/** Every station: id, English name, short Japanese label, quarter, x and z (y comes from the ground), motif, one line. */
export const STAMPS=Object.freeze([
 // Harbour
 stamp('ferry-landing','Ferry Landing','フェリー乗り場','Harbour',4.6,-41.3,'ferry','Everyone on the island has waved someone off from this spot at least once.'),
 stamp('fish-counter','Fish Counter','鮮魚','Harbour',22.4,-37.4,'fish','Come early: by nine the ice is bare and Kōji is sweeping up.'),
 stamp('old-quay','Old Quay','岸壁','Harbour',-7.6,-40.4,'gull','The gulls here know the fishing boats by the sound of their engines.'),
 stamp('sakura-shoten','Sakura Shōten','さくら商店','Harbour',-6.1,-29.1,'cat','A corner shop with a little of everything, and a cat who naps on the warm step.'),
 // Harbour Park
 stamp('park-gate','Harbour Park Gate','港公園','Harbour Park',7.7,-23.5,'hibiscus','The hibiscus by the gate opens a new flower every morning.'),
 stamp('park-shrine','Little Shrine','お宮','Harbour Park',12.4,-31.1,'shisa','Two shisa keep watch here: one mouth open, one closed.'),
 stamp('turtle-pond','Turtle Pond','池','Harbour Park',24.7,-29.1,'turtle','Someone swears a turtle lives in this pond. Sit a while and see.'),
 stamp('umi-no-yu','Umi-no-yu','海の湯','Harbour Park',17.5,-23.8,'steam','The bath house where the whole town warms up after a rainy day.'),
 stamp('beach-corner','Beach Corner','東浜','Harbour Park',39.6,16,'dugong','On a still evening the old fishermen say a dugong once swam past here.'),
 // Main Street
 stamp('front-row-books','Front-Row Books','本屋','Main Street',-5.9,3.1,'book','Secondhand paperbacks, sea charts and a chair by the window.'),
 stamp('sato-ramen','Sato Ramen','佐藤ラーメン','Main Street',-6.1,-15.7,'bowl','The broth has been simmering since before the ferry came in.'),
 stamp('bus-terminus','Bus Terminus','バス停','Main Street',-7.8,19.6,'bus','The bus waits here, engine ticking, for whoever is running late.'),
 stamp('zenzai-corner','Zenzai Corner','ぜんざい','Main Street',2.5,-10.5,'shaved-ice','The shutters are down for now, but everyone still calls this the zenzai corner.'),
 // Kitahama
 stamp('community-hall','Community Hall','公民館','Kitahama',29.1,35,'drum','Eisa drums are kept here, and on practice nights you hear them from the shore.'),
 stamp('school-gate','School Gate','小学校','Kitahama',19.6,33.5,'kite','Children fly paper kites from the playground when the north wind blows.'),
 stamp('north-shore','North Shore','北浜の海','Kitahama',9.4,88.6,'wave','The coast walk turns here, and the sea is the colour of ramune glass.'),
 stamp('star-sand-point','Star Sand Point','星砂','Kitahama',48.6,72.2,'star','Look closely at the sand: some of the grains are tiny stars.'),
 // Nishi-machi
 stamp('crab-rocks','Crab Rocks','西の浜','Nishi-machi',-38.5,-14,'crab','Little crabs sidle between the rocks and vanish when your shadow comes.'),
 stamp('sunset-walk','Sunset Walk','夕日','Nishi-machi',-35,14.1,'sunset','The best seat on the island for watching the sun go into the sea.'),
 stamp('pine-walk','Pine Walk','松','Nishi-machi',-32.2,48.6,'pine','The Ryukyu pines lean away from the wind, like old friends talking.'),
]);

const BY_ID=new Map(STAMPS.map(s=>[s.id,s]));
/** The stamp with this id, or null. */
export const stampById=id=>BY_ID.get(id)??null;

const isoOf=v=>{
 if(typeof v!=='string'&&!(typeof v==='number'&&Number.isFinite(v)))return null;
 if(typeof v==='string'&&!/^\d{4}-\d{2}-\d{2}/.test(v))return null;
 const d=new Date(v);return Number.isFinite(d.getTime())?d.toISOString():null;
};

/**
 * A clean card from anything a save might hold: an object, a JSON string, or junk. Known ids with a real date (an ISO
 * string or a time in ms) are kept; unknown ids, bad dates and anything else are dropped. Never throws.
 * @returns {{version:1,collected:Object<string,string>}}
 */
export function normalizeStampState(raw){
 let src=raw;
 if(typeof src==='string'){try{src=JSON.parse(src);}catch{src=null;}}
 const collected={};
 const from=src&&typeof src==='object'&&!Array.isArray(src)&&src.collected&&typeof src.collected==='object'&&!Array.isArray(src.collected)?src.collected:null;
 if(from)for(const s of STAMPS){
  if(!Object.prototype.hasOwnProperty.call(from,s.id))continue;
  const iso=isoOf(from[s.id]);if(iso)collected[s.id]=iso;
 }
 return {version:1,collected};
}
/** A new card, or a card restored from a save (see normalizeStampState). */
export const createStampState=(raw)=>normalizeStampState(raw);

const has=(state,id)=>!!state?.collected&&Object.prototype.hasOwnProperty.call(state.collected,id);
const quarterStamps=q=>STAMPS.filter(s=>s.quarter===q);

/** The nearest stamp not yet on the card within `radius` metres of (x, z), or null. */
export function nearbyStamp(state,x,z,radius=STAMP_CARD.reach){
 let best=null,bestD=Infinity;
 for(const s of STAMPS){if(has(state,s.id))continue;const d=Math.hypot(s.x-x,s.z-z);if(d<=radius&&d<bestD){best=s;bestD=d;}}
 return best;
}

/**
 * Presses a stamp onto the card (mutating `state.collected`). `fresh` is false if it was already there or the id is
 * unknown. `completedQuarter` and `completedAll` are only set by the press that completes them.
 */
export function collectStamp(state,id,now=new Date()){
 const s=stampById(id),total=STAMPS.length;
 if(state&&(!state.collected||typeof state.collected!=='object'))state.collected={};
 const count=()=>STAMPS.filter(t=>has(state,t.id)).length;
 if(!s||!state||has(state,id))return {fresh:false,count:count(),total,completedQuarter:null,completedAll:false};
 state.collected[id]=isoOf(now instanceof Date?now.getTime():now)??new Date().toISOString();
 const n=count(),q=quarterStamps(s.quarter);
 return {fresh:true,count:n,total,completedQuarter:q.every(t=>has(state,t.id))?s.quarter:null,completedAll:n===total};
}

/** The nearest stamp not yet collected, for a compass: {stamp, distance}, or null when the card is full. */
export function nearestUncollected(state,x,z){
 let best=null;
 for(const s of STAMPS){if(has(state,s.id))continue;const d=Math.hypot(s.x-x,s.z-z);if(!best||d<best.distance)best={stamp:s,distance:d};}
 return best;
}

/** How full the card is, quarter by quarter, in the card's order. */
export const quarterProgress=state=>STAMP_QUARTERS.map(quarter=>{const q=quarterStamps(quarter);return {quarter,have:q.filter(s=>has(state,s.id)).length,total:q.length};});

/* ---------------------------------------------------------------------------------------------------------------- */
/* The stamp's face, drawn on any CanvasRenderingContext2D (the HUD card and the 3D marker's texture).              */
/* ---------------------------------------------------------------------------------------------------------------- */

export const STAMP_INK=Object.freeze({ink:'#c0262d',paper:'#f6efdf',ghost:'#cdb9a3'});

const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;};
const seeded=seed=>()=>((seed=Math.imul(seed^seed>>>15,seed|1)+0x6d2b79f5>>>0)/4294967296);

/** Each motif is drawn round (0, 0) in units of `u` (about a sixth of the face), with `ink` and `paper` colours. */
const MOTIFS={
 ferry(c,u,ink,paper){
  c.beginPath();c.moveTo(-1.5*u,.1*u);c.lineTo(1.6*u,.1*u);c.lineTo(1.1*u,.75*u);c.lineTo(-1.1*u,.75*u);c.closePath();c.fill();
  c.fillRect(-.9*u,-.45*u,1.5*u,.55*u);c.fillRect(.15*u,-.95*u,.35*u,.55*u);
  c.fillStyle=paper;for(const x of [-.7,-.3,.1])c.fillRect(x*u,-.33*u,.25*u,.22*u);c.fillStyle=ink;
  c.beginPath();for(let i=0;i<4;i++){const x=(-1.6+i*.8)*u;c.moveTo(x,1.05*u);c.quadraticCurveTo(x+.2*u,.85*u,x+.4*u,1.05*u);c.quadraticCurveTo(x+.6*u,1.25*u,x+.8*u,1.05*u);}c.stroke();
 },
 fish(c,u,ink,paper){
  c.beginPath();c.ellipse(-.15*u,0,1.15*u,.6*u,0,0,Math.PI*2);c.fill();
  c.beginPath();c.moveTo(.85*u,0);c.lineTo(1.6*u,-.6*u);c.lineTo(1.6*u,.6*u);c.closePath();c.fill();
  c.fillStyle=paper;c.beginPath();c.arc(-.8*u,-.12*u,.14*u,0,Math.PI*2);c.fill();
  c.strokeStyle=paper;c.beginPath();c.moveTo(-.45*u,-.45*u);c.quadraticCurveTo(-.25*u,0,-.45*u,.45*u);c.stroke();c.strokeStyle=ink;c.fillStyle=ink;
 },
 gull(c,u){
  c.beginPath();c.moveTo(-1.6*u,-.1*u);c.quadraticCurveTo(-.8*u,-.9*u,0,.15*u);c.quadraticCurveTo(.8*u,-.9*u,1.6*u,-.1*u);c.stroke();
  c.beginPath();c.moveTo(-1.2*u,.9*u);c.quadraticCurveTo(-.6*u,.6*u,0,.9*u);c.quadraticCurveTo(.6*u,1.2*u,1.2*u,.9*u);c.stroke();
 },
 cat(c,u,ink,paper){
  c.beginPath();c.ellipse(.1*u,.45*u,.95*u,.7*u,0,0,Math.PI*2);c.fill();
  c.beginPath();c.arc(-.55*u,-.4*u,.6*u,0,Math.PI*2);c.fill();
  c.beginPath();c.moveTo(-1.1*u,-.6*u);c.lineTo(-1.05*u,-1.25*u);c.lineTo(-.65*u,-.9*u);c.closePath();c.fill();
  c.beginPath();c.moveTo(-.45*u,-.9*u);c.lineTo(-.05*u,-1.25*u);c.lineTo(0,-.6*u);c.closePath();c.fill();
  c.beginPath();c.moveTo(1*u,.8*u);c.quadraticCurveTo(1.7*u,.6*u,1.4*u,-.2*u);c.stroke();
  c.strokeStyle=paper;c.beginPath();c.moveTo(-.85*u,-.4*u);c.quadraticCurveTo(-.75*u,-.5*u,-.65*u,-.4*u);c.moveTo(-.45*u,-.4*u);c.quadraticCurveTo(-.35*u,-.5*u,-.25*u,-.4*u);c.stroke();c.strokeStyle=ink;
 },
 hibiscus(c,u,ink,paper){
  for(let i=0;i<5;i++){const a=i/5*Math.PI*2-Math.PI/2;c.beginPath();c.ellipse(Math.cos(a)*.75*u,Math.sin(a)*.75*u,.62*u,.5*u,a,0,Math.PI*2);c.fill();}
  c.fillStyle=paper;c.beginPath();c.arc(0,0,.28*u,0,Math.PI*2);c.fill();c.fillStyle=ink;
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.5*u,-.6*u,1.1*u,-1.25*u);c.stroke();c.beginPath();c.arc(1.1*u,-1.25*u,.13*u,0,Math.PI*2);c.fill();
 },
 shisa(c,u,ink,paper){
  for(let i=0;i<10;i++){const a=i/10*Math.PI*2;c.beginPath();c.arc(Math.cos(a)*1.05*u,Math.sin(a)*1.05*u,.38*u,0,Math.PI*2);c.fill();}
  c.beginPath();c.arc(0,0,1.05*u,0,Math.PI*2);c.fill();
  c.fillStyle=paper;for(const x of [-.42,.42]){c.beginPath();c.arc(x*u,-.3*u,.2*u,0,Math.PI*2);c.fill();}
  c.fillRect(-.6*u,.25*u,1.2*u,.4*u);c.fillStyle=ink;for(const x of [-.3,0,.3])c.fillRect((x-.04)*u,.25*u,.08*u,.4*u);
 },
 turtle(c,u,ink,paper){
  for(const [x,y] of [[-.8,-.65],[.8,-.65],[-.8,.65],[.8,.65]]){c.beginPath();c.ellipse(x*u,y*u,.32*u,.22*u,Math.atan2(y,x),0,Math.PI*2);c.fill();}
  c.beginPath();c.arc(0,-1.15*u,.32*u,0,Math.PI*2);c.fill();
  c.beginPath();c.ellipse(0,0,.95*u,1.05*u,0,0,Math.PI*2);c.fill();
  c.strokeStyle=paper;c.beginPath();for(let i=0;i<6;i++){const a=i/6*Math.PI*2;const px=Math.cos(a)*.42*u,py=Math.sin(a)*.42*u;i?c.lineTo(px,py):c.moveTo(px,py);}c.closePath();c.stroke();c.strokeStyle=ink;
 },
 steam(c,u){
  c.beginPath();c.ellipse(0,.75*u,1.35*u,.5*u,0,0,Math.PI);c.stroke();
  c.beginPath();c.moveTo(-1.35*u,.75*u);c.lineTo(1.35*u,.75*u);c.stroke();
  for(const x of [-.7,0,.7]){c.beginPath();c.moveTo(x*u,.3*u);c.bezierCurveTo((x+.35)*u,-.1*u,(x-.35)*u,-.5*u,x*u,-1.2*u);c.stroke();}
 },
 dugong(c,u,ink,paper){
  c.beginPath();c.ellipse(-.2*u,0,1.25*u,.55*u,-.1,0,Math.PI*2);c.fill();
  c.beginPath();c.moveTo(.9*u,-.05*u);c.lineTo(1.7*u,-.55*u);c.lineTo(1.45*u,0);c.lineTo(1.7*u,.5*u);c.closePath();c.fill();
  c.beginPath();c.ellipse(-.4*u,.55*u,.35*u,.15*u,.6,0,Math.PI*2);c.fill();
  c.fillStyle=paper;c.beginPath();c.arc(-1.05*u,-.15*u,.09*u,0,Math.PI*2);c.fill();c.fillStyle=ink;
  c.beginPath();c.moveTo(-1.6*u,-1*u);c.quadraticCurveTo(0,-1.3*u,1.6*u,-1*u);c.stroke();
 },
 book(c,u,ink,paper){
  c.beginPath();c.moveTo(0,-.6*u);c.quadraticCurveTo(-.7*u,-1*u,-1.5*u,-.75*u);c.lineTo(-1.5*u,.85*u);c.quadraticCurveTo(-.7*u,.6*u,0,1*u);
  c.quadraticCurveTo(.7*u,.6*u,1.5*u,.85*u);c.lineTo(1.5*u,-.75*u);c.quadraticCurveTo(.7*u,-1*u,0,-.6*u);c.closePath();c.fill();
  c.strokeStyle=paper;c.beginPath();c.moveTo(0,-.55*u);c.lineTo(0,.95*u);for(const y of [-.3,.05,.4]){c.moveTo(-1.2*u,y*u);c.lineTo(-.3*u,(y+.1)*u);c.moveTo(.3*u,(y+.1)*u);c.lineTo(1.2*u,y*u);}c.stroke();c.strokeStyle=ink;
 },
 bowl(c,u){
  c.beginPath();c.moveTo(-1.4*u,0);c.lineTo(1.4*u,0);c.quadraticCurveTo(1.3*u,1.2*u,0,1.2*u);c.quadraticCurveTo(-1.3*u,1.2*u,-1.4*u,0);c.fill();
  c.beginPath();c.moveTo(-.2*u,-.2*u);c.lineTo(1.5*u,-1.3*u);c.moveTo(.1*u,-.1*u);c.lineTo(1.65*u,-1.05*u);c.stroke();
  for(const x of [-.8,-.35]){c.beginPath();c.moveTo(x*u,-.2*u);c.quadraticCurveTo((x+.25)*u,-.6*u,x*u,-1.1*u);c.stroke();}
 },
 bus(c,u,ink,paper){
  c.beginPath();c.moveTo(-1.5*u,.6*u);c.lineTo(-1.5*u,-.6*u);c.quadraticCurveTo(-1.5*u,-.95*u,-1.15*u,-.95*u);c.lineTo(1.2*u,-.95*u);c.quadraticCurveTo(1.55*u,-.95*u,1.55*u,-.5*u);c.lineTo(1.55*u,.6*u);c.closePath();c.fill();
  c.fillStyle=paper;for(const x of [-1.25,-.6,.05,.7])c.fillRect(x*u,-.7*u,.5*u,.45*u);c.fillRect(1.25*u,-.7*u,.15*u,.9*u);c.fillStyle=ink;
  for(const x of [-.85,.9]){c.beginPath();c.arc(x*u,.7*u,.32*u,0,Math.PI*2);c.fill();c.fillStyle=paper;c.beginPath();c.arc(x*u,.7*u,.12*u,0,Math.PI*2);c.fill();c.fillStyle=ink;}
 },
 'shaved-ice'(c,u,ink,paper){
  c.beginPath();c.moveTo(-1*u,0);c.lineTo(1*u,0);c.lineTo(.6*u,1.2*u);c.lineTo(-.6*u,1.2*u);c.closePath();c.fill();
  c.beginPath();c.arc(0,0,1.05*u,Math.PI,0);c.fill();
  c.fillStyle=paper;for(const [x,y] of [[-.5,-.4],[.1,-.7],[.5,-.3],[-.1,-.2]]){c.beginPath();c.arc(x*u,y*u,.1*u,0,Math.PI*2);c.fill();}c.fillStyle=ink;
  c.beginPath();c.moveTo(.3*u,-.9*u);c.lineTo(.9*u,-1.5*u);c.stroke();
 },
 drum(c,u,ink,paper){
  c.fillRect(-1*u,-.5*u,2*u,1.1*u);c.beginPath();c.ellipse(0,.6*u,1*u,.3*u,0,0,Math.PI*2);c.fill();
  c.fillStyle=paper;c.beginPath();c.ellipse(0,-.5*u,.88*u,.22*u,0,0,Math.PI*2);c.fill();c.fillStyle=ink;
  c.beginPath();c.ellipse(0,-.5*u,1*u,.3*u,0,0,Math.PI*2);c.stroke();
  c.strokeStyle=paper;c.beginPath();for(const x of [-.6,-.2,.2,.6]){c.moveTo(x*u,-.15*u);c.lineTo((x+.2)*u,.45*u);}c.stroke();c.strokeStyle=ink;
  c.beginPath();c.moveTo(-1.5*u,-1.4*u);c.lineTo(-.3*u,-.75*u);c.moveTo(1.5*u,-1.4*u);c.lineTo(.3*u,-.75*u);c.stroke();
 },
 kite(c,u,ink,paper){
  c.beginPath();c.moveTo(0,-1.4*u);c.lineTo(.95*u,-.2*u);c.lineTo(0,.8*u);c.lineTo(-.95*u,-.2*u);c.closePath();c.fill();
  c.strokeStyle=paper;c.beginPath();c.moveTo(0,-1.3*u);c.lineTo(0,.7*u);c.moveTo(-.85*u,-.2*u);c.lineTo(.85*u,-.2*u);c.stroke();c.strokeStyle=ink;
  c.beginPath();c.moveTo(0,.8*u);c.bezierCurveTo(.5*u,1.1*u,-.4*u,1.3*u,.4*u,1.6*u);c.stroke();
  for(const [x,y] of [[.18,1.02],[-.02,1.32]]){c.beginPath();c.moveTo((x-.18)*u,(y-.1)*u);c.lineTo((x+.18)*u,(y+.1)*u);c.lineTo((x+.18)*u,(y-.1)*u);c.lineTo((x-.18)*u,(y+.1)*u);c.closePath();c.fill();}
 },
 wave(c,u,ink,paper){
  c.beginPath();c.moveTo(-1.6*u,.9*u);c.quadraticCurveTo(-1.2*u,-1.3*u,.6*u,-1*u);c.quadraticCurveTo(1.3*u,-.8*u,.9*u,-.2*u);c.quadraticCurveTo(.5*u,-.7*u,0,-.3*u);
  c.quadraticCurveTo(-.4*u,.3*u,.4*u,.9*u);c.closePath();c.fill();
  c.fillStyle=paper;c.beginPath();c.arc(.5*u,-.55*u,.18*u,0,Math.PI*2);c.fill();c.fillStyle=ink;
  c.beginPath();c.moveTo(-1.6*u,1.2*u);c.lineTo(1.6*u,1.2*u);c.stroke();
 },
 star(c,u,ink,paper){
  c.beginPath();for(let i=0;i<10;i++){const a=i/10*Math.PI*2-Math.PI/2,r=(i%2?.55:1.35)*u;i?c.lineTo(Math.cos(a)*r,Math.sin(a)*r):c.moveTo(Math.cos(a)*r,Math.sin(a)*r);}c.closePath();c.fill();
  for(const [x,y] of [[-1.3,.9],[1.25,1],[1.2,-1.05]]){c.beginPath();c.arc(x*u,y*u,.13*u,0,Math.PI*2);c.fill();}
  c.fillStyle=paper;c.beginPath();c.arc(0,0,.18*u,0,Math.PI*2);c.fill();c.fillStyle=ink;
 },
 crab(c,u,ink,paper){
  c.beginPath();for(const s of [-1,1])for(const k of [0,1,2]){c.moveTo(s*.7*u,(.1+k*.25)*u);c.lineTo(s*1.4*u,(.35+k*.3)*u);}c.stroke();
  c.beginPath();c.ellipse(0,.2*u,.95*u,.65*u,0,0,Math.PI*2);c.fill();
  for(const s of [-1,1]){c.beginPath();c.moveTo(s*.5*u,-.3*u);c.lineTo(s*.9*u,-.85*u);c.stroke();c.beginPath();c.arc(s*1*u,-1.05*u,.32*u,0,Math.PI*2);c.fill();
   c.fillStyle=paper;c.beginPath();c.moveTo(s*1*u,-1.05*u);c.lineTo(s*1.35*u,-1.3*u);c.lineTo(s*1.3*u,-.95*u);c.closePath();c.fill();c.fillStyle=ink;}
  c.fillStyle=paper;for(const s of [-1,1]){c.beginPath();c.arc(s*.28*u,0,.1*u,0,Math.PI*2);c.fill();}c.fillStyle=ink;
 },
 sunset(c,u){
  c.beginPath();c.arc(0,.2*u,1*u,Math.PI,0);c.fill();
  for(let i=0;i<7;i++){const a=Math.PI+i/6*Math.PI;c.beginPath();c.moveTo(Math.cos(a)*1.25*u,.2*u+Math.sin(a)*1.25*u);c.lineTo(Math.cos(a)*1.6*u,.2*u+Math.sin(a)*1.6*u);c.stroke();}
  for(const [w,y] of [[1.6,.5],[1.1,.85],[.6,1.2]]){c.beginPath();c.moveTo(-w*u,y*u);c.lineTo(w*u,y*u);c.stroke();}
 },
 pine(c,u){
  c.beginPath();c.moveTo(-.1*u,1.4*u);c.quadraticCurveTo(.2*u,.4*u,-.15*u,-.6*u);c.lineTo(.15*u,-.6*u);c.quadraticCurveTo(.45*u,.4*u,.2*u,1.4*u);c.closePath();c.fill();
  for(const [x,y,w] of [[-.5,-.9,.9],[.45,-.3,.85],[-.45,.25,.75]]){c.beginPath();c.ellipse(x*u,y*u,w*u,.28*u,0,0,Math.PI*2);c.fill();}
  c.beginPath();c.moveTo(-1.6*u,1.4*u);c.lineTo(1.6*u,1.4*u);c.stroke();
 },
};
/** Motifs the faces can draw. */
export const STAMP_MOTIFS=Object.freeze(Object.keys(MOTIFS));

/**
 * Draws a stamp's face into a square of `size` pixels at the context's origin. Inked: a bold red stamp on paper, with
 * the small gaps a real rubber stamp leaves. Not inked: the same face as a pale ghost, a hint of what to look for.
 */
export function drawStampFace(ctx,stamp,size,{inked=false}={}){
 const s=size,c=s/2,ink=inked?STAMP_INK.ink:STAMP_INK.ghost,paper=STAMP_INK.paper;
 ctx.save?.();
 ctx.fillStyle=paper;ctx.fillRect(0,0,s,s);
 ctx.strokeStyle=ink;ctx.fillStyle=ink;ctx.lineCap='round';ctx.lineJoin='round';
 if(!inked&&ctx.setLineDash)ctx.setLineDash([s*.035,s*.025]);
 ctx.lineWidth=s*.045;ctx.beginPath();ctx.arc(c,c,s*.455,0,Math.PI*2);ctx.stroke();
 if(ctx.setLineDash)ctx.setLineDash([]);
 ctx.lineWidth=s*.014;ctx.beginPath();ctx.arc(c,c,s*.395,0,Math.PI*2);ctx.stroke();
 ctx.textAlign='center';ctx.textBaseline='middle';
 if(stamp?.jp){ctx.font=`bold ${Math.round(s*.085)}px sans-serif`;ctx.fillText(stamp.jp,c,s*.215,s*.5);}
 const draw=MOTIFS[stamp?.motif]||MOTIFS.star;
 ctx.save?.();ctx.translate?.(c,s*.5);ctx.lineWidth=s*.028;draw(ctx,s*.085,ink,paper);ctx.restore?.();
 ctx.strokeStyle=ink;ctx.fillStyle=ink;
 ctx.font=`bold ${Math.round(s*.062)}px sans-serif`;ctx.fillText(String(stamp?.name??'').toUpperCase(),c,s*.765,s*.56);
 ctx.font=`${Math.round(s*.042)}px sans-serif`;ctx.fillText('SHIMA STAMP',c,s*.84,s*.4);
 if(inked){
  // Ink that did not take: a few paper-coloured flecks, the same on every redraw of the same stamp.
  const rnd=seeded(hash(stamp?.id));ctx.fillStyle=paper;
  for(let i=0;i<16;i++){const a=rnd()*Math.PI*2,r=Math.sqrt(rnd())*s*.45;ctx.beginPath();ctx.arc(c+Math.cos(a)*r,c+Math.sin(a)*r,s*(.004+rnd()*.008),0,Math.PI*2);ctx.fill();}
 }
 ctx.restore?.();
}

/* ---------------------------------------------------------------------------------------------------------------- */
/* The stations in the town: a little wooden stand with a floating stamp disc.                                      */
/* ---------------------------------------------------------------------------------------------------------------- */

/**
 * The marker's motion (docs/ANIMATION-STANDARD.md; the props row of section 1: physics-intuition and arc-mastery, with
 * calm-relaxation for the idle and playfulness-fun for the press, which is a small celebration).
 *
 * - Idle float: calm register, "Floating elements 3000-5000ms ease-in-out" (calm-relaxation), so a 4.6 s sine bob of
 *   3.5 cm, phased per stamp from its id so no two stations move as twins (rule 11). Collected: 1.5 cm, quieter.
 * - Turning to face you: a critically damped spring, eased in and out, never snapped (rule 6, slow in and slow out).
 * - Brightening within 8 m: an ease-out glow (the screens' rule: "ease out for what arrives") over about 0.35 s.
 * - The press ("thunk"), pose to pose (rule 4):
 *   1. anticipation, 0.12 s (rule 2: 30-50% of the 0.28 s action; "small actions get 2-4 frames at 24 fps"): the disc
 *      lifts 6 cm, tips back and gathers (squashes 3%) on an arc away from you;
 *   2. the press, 0.20 s: it falls onto the stand's roof accelerating like a dropped weight (physics-intuition: "Mass is
 *      conserved", gravity eases in), stretching 6% with its speed and coming forward on the arc (arc-mastery, 10-20%);
 *   3. impact, 4.8 game frames: squash 12%, volume kept (x and z widen by 1/sqrt(y)), the comedy register's 10-20%
 *      because this is a celebration (section 2); the face turns to red ink here;
 *   4. follow-through: it rebounds past rest into a stretch of 30% of the squash and settles over 0.6 s ("Long settling
 *      times (500ms+)", calm-relaxation); the lift back up starts 5 game frames after the impact (rule 5: overlap);
 *   5. secondary action: the stand's box gives 1.5% ("rigid props get 1-2%"), 3 game frames after the disc, offset so it
 *      never competes (rule 8).
 * - Reduced motion (accessible-motion): no float, no press; the face changes and the glow eases.
 */
export const STAMP_MOTION=Object.freeze({
 bob:Object.freeze({period:4.6,amplitude:.035,collected:.015}),
 face:Object.freeze({omega:3.2}),
 glow:Object.freeze({far:.16,near:.5,collected:.08,flash:.9,tau:.35,range:STAMP_CARD.glowRange}),
 press:Object.freeze({anticipation:.12,drop:.2,impact:.08,rebound:.26,settle:.34,lift:.72,liftDelay:.08,
  rise:.06,back:.025,tip:.14,gather:.97,stretch:1.06,squash:.88,overshoot:1.036,box:.985,boxDelay:.05}),
 cull:120,
});

const clamp01=t=>t<0?0:t>1?1:t;
const easeInOut=t=>{t=clamp01(t);return t<.5?4*t*t*t:1-(-2*t+2)**3/2;};
const easeOut=t=>1-(1-clamp01(t))**3;
const easeIn=t=>clamp01(t)**2;
const mix=(a,b,t)=>a+(b-a)*t;

/** The press's pose at time t (seconds since the press began): disc height offset, depth offset, tip, vertical scale,
 * the box's vertical scale, the glow, and whether the face is inked yet. Pure, so the test can sample it. */
export function pressPose(t){
 const P=STAMP_MOTION.press,a=P.anticipation,d=a+P.drop,i=d+P.impact,r=i+P.rebound,s=r+P.settle,l0=i+P.liftDelay,bottom=-.12;
 let y,depth,tip,sy;
 if(t<a){const k=easeInOut(t/a);y=mix(0,P.rise,k);depth=mix(0,-P.back,k);tip=mix(0,-P.tip,k);sy=mix(1,P.gather,k);}
 else if(t<d){const k=(t-a)/P.drop;y=mix(P.rise,bottom,easeIn(k));depth=mix(-P.back,0,easeInOut(k));tip=mix(-P.tip,.05,easeInOut(k));sy=mix(P.gather,P.stretch,easeOut(k));}
 else{
  y=t<l0?bottom:mix(bottom,0,easeInOut((t-l0)/P.lift));depth=0;tip=mix(.05,0,easeInOut((t-d)/.3));
  sy=t<i?mix(P.stretch,P.squash,easeOut((t-d)/P.impact)):t<r?mix(P.squash,P.overshoot,easeInOut((t-i)/P.rebound)):mix(P.overshoot,1,easeInOut((t-r)/P.settle));
 }
 const b0=d+P.boxDelay,box=t<b0?1:t<b0+.12?mix(1,P.box,easeOut((t-b0)/.12)):mix(P.box,1,easeInOut((t-b0-.12)/.4));
 const end=Math.max(s,l0+P.lift);
 return {y,depth,tip,sy,box,inked:t>=d,done:t>=end,end};
}

/**
 * Builds the stations. `stamps` is usually STAMPS. `groundHeight(x, z)` gives the ground's y (pass the town's own, e.g.
 * layout.js groundHeight); `makeCanvas()` returns a fresh canvas (document.createElement('canvas') in the browser).
 * `reducedMotion` may be a boolean or a function read each frame.
 *
 * update(dt, playerX, playerZ, state, camera?) floats the discs, turns them to the camera (or the player), brightens
 * those within 8 m and quietly shows as collected any stamp the card already has. markCollected(id) plays the press.
 * dispose() frees the per-stamp textures and materials and the shared ones.
 */
export function buildStampMarkers(THREE,stamps=STAMPS,{groundHeight=()=>0,makeCanvas,reducedMotion=false,textureSize=256,quiet=false}={}){
 const group=new THREE.Group();group.name='Shima stamp stations';
 // Shared by every station: five geometries and four materials.
 const geo={
  post:new THREE.BoxGeometry(.09,.78,.09).translate(0,.39,0),
  box:new THREE.BoxGeometry(.34,.24,.26).translate(0,.12,0),
  roof:new THREE.ConeGeometry(.29,.14,4,1).rotateY(Math.PI/4).translate(0,.07,0),
  foot:new THREE.CylinderGeometry(.16,.19,.05,12).translate(0,.025,0),
  disc:new THREE.CylinderGeometry(.2,.2,.035,32,1).rotateX(Math.PI/2),
 };
 const mat={
  wood:new THREE.MeshStandardMaterial({color:0x8a6a4c,roughness:.85}),
  box:new THREE.MeshStandardMaterial({color:0xb99a74,roughness:.8}),
  // Red clay roof tiles, as on the island's old houses, toned down to sit quietly in the street.
  roof:new THREE.MeshStandardMaterial({color:0xa9604a,roughness:.75}),
  rim:new THREE.MeshStandardMaterial({color:0xd8c9ad,roughness:.6}),
 };
 const reduced=()=>typeof reducedMotion==='function'?!!reducedMotion():!!reducedMotion;
 const markers=[],byId=new Map(),M=STAMP_MOTION;
 const STAND_TOP=.78+.24+.14,HOVER=STAND_TOP+.3;
 for(const s of stamps){
  const canvas=makeCanvas?.()??null;let texture=null;
  if(canvas){canvas.width=canvas.height=textureSize;texture=new THREE.CanvasTexture(canvas);if(THREE.SRGBColorSpace)texture.colorSpace=THREE.SRGBColorSpace;}
  const paint=inked=>{const ctx=canvas?.getContext?.('2d');if(!ctx)return;drawStampFace(ctx,s,textureSize,{inked});if(texture)texture.needsUpdate=true;};
  paint(false);
  const face=new THREE.MeshStandardMaterial({color:0xffffff,map:texture,emissive:0xffffff,emissiveMap:texture,emissiveIntensity:M.glow.far,roughness:.7});
  const root=new THREE.Group();root.name='Stamp station: '+s.name;root.position.set(s.x,groundHeight(s.x,s.z)??0,s.z);
  root.userData.stampId=s.id;
  const foot=new THREE.Mesh(geo.foot,mat.wood),post=new THREE.Mesh(geo.post,mat.wood);
  const boxPivot=new THREE.Group();boxPivot.position.y=.78;
  const box=new THREE.Mesh(geo.box,mat.box),roof=new THREE.Mesh(geo.roof,mat.roof);roof.position.y=.24;boxPivot.add(box,roof);
  const turn=new THREE.Group();turn.position.y=HOVER;turn.rotation.y=(hash(s.id)%628)/100;
  if(quiet){turn.position.set(0,.9,.145);turn.rotation.y=0;turn.scale.setScalar(.52);face.emissiveIntensity=.03;}
  const disc=new THREE.Mesh(geo.disc,[mat.rim,face,face]);disc.name='Stamp disc';turn.add(disc);
  root.add(foot,post,boxPivot,turn);group.add(root);
  const m={id:s.id,stamp:s,root,turn,disc,boxPivot,face,texture,canvas,paint,phase:(hash(s.id)%1000)/1000*M.bob.period,
   collected:false,press:null,glow:M.glow.far,yawV:0,time:0};
  markers.push(m);byId.set(s.id,m);
 }
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const settleCollected=m=>{m.collected=true;m.press=null;m.paint(true);m.disc.position.set(0,0,0);m.disc.rotation.x=0;m.disc.scale.set(1,1,1);m.boxPivot.scale.set(1,1,1);};
 function markCollected(id){
  const m=byId.get(id);if(!m||m.collected)return false;
  m.collected=true;
  if(quiet||reduced()){settleCollected(m);if(!quiet)m.glow=M.glow.flash;return true;}
  m.press={t:0,inked:false};return true;
 }
 function update(dt,px=0,pz=0,state=null,camera=null){
  dt=Math.min(Math.max(+dt||0,0),.1);const still=reduced();
  const cx=camera?.position?.x??px,cz=camera?.position?.z??pz;
  for(const m of markers){
   if(!m.collected&&has(state,m.id))settleCollected(m);
   const dx=m.stamp.x-px,dz=m.stamp.z-pz,d=Math.hypot(dx,dz);
   m.root.visible=d<M.cull;if(!m.root.visible||quiet)continue;
   m.time+=dt;
   // Face the camera, eased by a critically damped spring.
   const want=Math.atan2(cx-m.stamp.x,cz-m.stamp.z),err=wrap(want-m.turn.rotation.y),w=M.face.omega;
   m.yawV+=(w*w*err-2*w*m.yawV)*dt;m.turn.rotation.y=wrap(m.turn.rotation.y+m.yawV*dt);
   // The float.
   const amp=still?0:m.collected?M.bob.collected:M.bob.amplitude;
   m.turn.position.y=HOVER+(m.collected?-.04:0)+amp*Math.sin((m.time+m.phase)/M.bob.period*Math.PI*2);
   // The glow eases toward its target.
   let target=m.collected?M.glow.collected:d<=M.glow.range?M.glow.near:M.glow.far;
   if(m.press){
    m.press.t+=dt;const p=pressPose(m.press.t);
    if(p.inked&&!m.press.inked){m.press.inked=true;m.paint(true);m.glow=M.glow.flash;}
    const sxz=1/Math.sqrt(p.sy);m.disc.scale.set(sxz,p.sy,sxz);
    m.disc.position.set(0,p.y,p.depth);m.disc.rotation.x=p.tip;
    const bxz=1/Math.sqrt(p.box);m.boxPivot.scale.set(bxz,p.box,bxz);
    if(!m.press.inked)target=M.glow.near;
    if(p.done)settleCollected(m);
   }
   m.glow+=(target-m.glow)*(1-Math.exp(-dt/M.glow.tau));
   m.face.emissiveIntensity=m.glow;
  }
 }
 function dispose(){
  group.removeFromParent?.();
  for(const m of markers){m.texture?.dispose?.();m.face.dispose();}
  for(const g of Object.values(geo))g.dispose();for(const x of Object.values(mat))x.dispose();
 }
 return {group,markers,update,markCollected,dispose};
}
