// The town's fish (src/world/okinawa/fish.js): one list the auction, the Yonamine counter (the shop stands, closed) and the
// storyteller all read, so a fish is named the same way everywhere and nothing on the ice is picked at random.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FISH,fishAt,fishById,aFish} from '../src/world/okinawa/fish.js';
import {GENRES} from '../src/feed/stories.js';

const PLACES=['auction','yonamine','pier','izakaya'],LIVES=['reef','inshore','offshore','deep'];

test('every fish is whole: names, kana, how it is caught and eaten, who deals in it, its colour', () => {
 assert.equal(new Set(FISH.map(f=>f.id)).size,FISH.length,'ids are unique');
 assert.equal(new Set(FISH.map(f=>f.name)).size,FISH.length,'names are unique');
 for(const f of FISH){
  assert.match(f.id,/^[a-z]+$/,f.id);
  assert.match(f.kana,/^[゠-ヿ]+$/,f.id+' kana');
  assert.match(f.standard,/[゠-ヿ]/,f.id+' standard name');
  for(const k of ['name','english','caught','eaten'])assert.ok(f[k]?.length>2,f.id+' '+k);
  assert.ok(LIVES.includes(f.lives),f.id+' lives');
  assert.ok(f.by.length&&f.by.every(p=>PLACES.includes(p)),f.id+' by');
  assert.ok(Number.isInteger(f.colour)&&f.colour>0&&f.colour<=0xffffff,f.id+' colour');
 }
 assert.ok(Object.isFrozen(FISH));
});

test('every place has fish, and the pier only gives what an angler on a pier can catch', () => {
 for(const p of PLACES)assert.ok(fishAt(p).length>=2,p);
 for(const f of fishAt('pier'))assert.ok(['inshore','reef'].includes(f.lives),f.id+' from the pier');
 assert.equal(fishAt('pier').some(f=>f.id==='maguro'),false);
 assert.equal(fishById('nope'),null);
});

test('a or an, with the long vowels', () => {
 assert.equal(aFish(fishById('egwa')),'an ēgwā');
 assert.equal(aFish(fishById('abasa')),'an abasā');
 assert.equal(aFish(fishById('irabucha')),'an irabuchā');
 assert.equal(aFish(fishById('taman')),'a taman');
});

test('the catch story brags about pier fish, and the old spellings are gone from the town', () => {
 const fish=GENRES.find(g=>g.id==='catch').bind.fish;
 assert.deepEqual(fish,fishAt('pier').filter(f=>f.id!=='mijun').map(f=>f.name),'the story brags about every pier fish but the mijun');
 const quay=readFileSync(new URL('../src/world/okinawa/quarters.js',import.meta.url),'utf8');
 const people=readFileSync(new URL('../src/people/neighbours.js',import.meta.url),'utf8');
 // The quay's price list is on the fish auction's own noticeboard, built by auction-board.js for the quay
 // (briefs/HANDOFF-AUCTION-BOARD-2026-10-25.md); quarters.js only places it. It used to be written in quarters.js.
 const board=readFileSync(new URL('../src/world/auction-board.js',import.meta.url),'utf8');
 assert.ok(quay.includes('buildAuctionBoard('),'the quay still puts up the auction board');
 for(const old of ['Irabuchar','Irabu-chā','"Seika','cuttlefish'])assert.equal((quay+board+people).includes(old),false,old);
 assert.ok(board.includes('Irabuchā ¥1,200')&&board.includes('Sēika ¥1,500'));
});

test('what lies on the ice is what is really there', () => {
 const houses=readFileSync(new URL('../src/world/okinawa/houses.js',import.meta.url),'utf8');
 const quay=readFileSync(new URL('../src/world/okinawa/quarters.js',import.meta.url),'utf8');
 const market=readFileSync(new URL('../src/world/fish-market.js',import.meta.url),'utf8');
 // Yonamine's counter: no seasonal fry and no squid in the row of fish; the auction's boxes (fish-market.js since
 // 30 October 2026): no tuna and no squid, and the inspect text says those went first.
 assert.match(houses,/fishAt\('yonamine'\)\.filter\(f=>f\.id!=='suku'&&f\.id!=='seika'\)/);
 assert.match(market,/fishAt\('auction'\)\.filter\(f=>f\.id!=='maguro'&&f\.id!=='seika'\)/);
 assert.match(quay,/The maguro went first, and so did the sēika/);
 assert.equal(fishById('kachu').kana,'カチュー','small kana where the word has them');
});

test('the catch story reads right with every pier fish', async () => {
 const {expand,seeded}=await import('../src/feed/storyteller.js');
 for(const f of fishAt('pier'))assert.equal(expand('I caught {a $fish} last night.',{vars:{fish:f.name}},seeded(f.id)),`I caught ${aFish(f)} last night.`);
});

test('the complete self-hosted Figtree family draws plain and long vowels consistently across the interface and comics', async () => {
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const {createHash}=await import('node:crypto');
 const css=read('line-ui.css'),coverage=JSON.parse(read('assets/fonts/figtree-coverage.json'));
 assert.equal(coverage.family,'Figtree');assert.equal(coverage.sourcePackage,'@fontsource-variable/figtree@5.3.0');
 const files=['figtree-latin-wght-normal.woff2','figtree-latin-ext-wght-normal.woff2'];
 assert.deepEqual(coverage.files.map(f=>f.file).sort(),files.toSorted(),'both complete Latin subsets have measured character maps');
 const faces=[...css.matchAll(/@font-face\{[^}]*font-family:"Figtree"[^}]*\}/g)].map(m=>m[0]);
 assert.equal(faces.length,2,'one complete variable family, without the old special-case macron face');
 const declared=new Map();
 for(const face of faces){
  assert.match(face,/font-style:normal;/);assert.match(face,/font-weight:300\s+900;/,'every weight from light to black uses the same family');
  const source=face.match(/src:url\("\.\/assets\/fonts\/([^"/]+)"\) format\("woff2-variations"\)/)?.[1];
  assert.ok(files.includes(source),'a self-hosted full Latin font: '+source);assert.ok(!declared.has(source),'one declaration for '+source);
  const range=face.match(/unicode-range:([^;}]+)/)?.[1];assert.ok(range,source+' declares its glyph range');
  const points=new Set();
  for(const part of range.split(',')){
   assert.match(part.trim(),/^U\+[0-9a-f]+(?:-[0-9a-f]+)?$/i,'an explicit valid Unicode range');
   const [a,b]=part.trim().replace(/^U\+/i,'').split('-').map(h=>parseInt(h,16)),last=b??a;
   assert.ok(a<=last&&last<=0x10ffff,'ordered Unicode bounds');for(let cp=a;cp<=last;cp++)points.add(cp);
  }
  declared.set(source,points);
 }
 const actual=new Map();
 for(const entry of coverage.files){
  const bytes=readFileSync(new URL('../assets/fonts/'+entry.file,import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),entry.sha256,entry.file+' measured cmap belongs to the delivered bytes');
  assert.ok(Array.isArray(entry.codePoints)&&entry.codePoints.length>100,entry.file+' is a full font, not ten patched vowels');
  assert.equal(new Set(entry.codePoints).size,entry.codePoints.length,entry.file+' maps each code point once');
  assert.ok(entry.codePoints.every(cp=>Number.isInteger(cp)&&cp>=0&&cp<=0x10ffff));actual.set(entry.file,new Set(entry.codePoints));
 }
 const has=cp=>files.some(file=>declared.get(file).has(cp)&&actual.get(file).has(cp));
 for(let cp=32;cp<=126;cp++)assert.ok(has(cp),String.fromCodePoint(cp)+' is covered by the declared full font');
 for(const c of 'AEIOUaeiou')assert.ok(actual.get('figtree-latin-wght-normal.woff2').has(c.codePointAt(0)),c+' shares the Latin family with every consonant');
 for(const c of 'āēīōūĀĒĪŌŪ')assert.ok(has(c.codePointAt(0)),c+' has an actual glyph in its declared range');
 for(const f of FISH)for(const c of f.name.normalize('NFC'))assert.ok(has(c.codePointAt(0)),`${f.name}: ${c} is drawn by Figtree`);
 for(const p of ['index.html','creator/index.html'])assert.doesNotMatch(read(p),/fonts\.(?:googleapis|gstatic)\.com|LINE(?:\+| )Seed(?:\+| )JP/,p+' has no external LINE font dependency');
 assert.doesNotMatch(css,/figtree-macrons\.woff2|LINE Seed JP/,'no patched-vowel or LINE fallback');
 assert.match(css,/--world-font:Figtree,/,"the World font token selects the whole Figtree family");
 assert.match(css,/--line-font:var\(--world-font\)/,"existing controls alias the same World family");
 const comic=read('src/feed/comic.js');assert.match(comic,/const FONT='Figtree,/,'the storyteller draws the same full Latin family');assert.doesNotMatch(comic,/LINE Seed JP/);
});
