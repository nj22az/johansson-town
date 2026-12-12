import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';
import {normalizeRecipe,PARTS} from '../src/avatars/recipe.js';
import {CAST_RECIPES,recipeFor} from '../src/avatars/cast.js';
import {residentRecipe,saveResidentRecipe,adoptResidentAppearance,WARDROBE_KEY,APPEARANCE_REVISION_KEY,APPEARANCE_REVISIONS} from '../src/avatars/wardrobe.js';
import {buildAvatar,buildHatProp} from '../src/avatars/build.js';
import {createLocalCharacters} from '../src/people/models.js';

test('straw hats have an open underside and a crown above every head shape',()=>{
 for(const form of PARTS.head){const r=normalizeRecipe({...recipeFor('Mr Ōshiro'),head:{...recipeFor('Mr Ōshiro').head,form}}),hat=buildHatProp(r,{mode:'stand'});hat.updateMatrixWorld(true);const ray=new THREE.Raycaster(new THREE.Vector3(0,-.1,0),new THREE.Vector3(0,1,0),0,.15);assert.equal(ray.intersectObject(hat).length,0,'head enters through an opening: '+form);hat.geometry.dispose();hat.material.dispose();}
});

test('each resident keeps independent saved hair, hats and clothes and refreshes without duplication',()=>{
 installDOM();const entries=new Map(),store={getItem:k=>entries.get(k),setItem:(k,v)=>entries.set(k,v)},old=globalThis.localStorage;globalThis.localStorage=store;
 try{saveResidentRecipe('Mr Ōshiro',{...recipeFor('Mr Ōshiro'),hair:{style:'bun'},outfit:{hat:'bucket',top:'jacket'}});assert.equal(residentRecipe('Mr Ōshiro',store).hair.style,'bun');assert.equal(recipeFor('Mr Ōshiro').outfit.hat,'bucket');assert.equal(residentRecipe('Thuan',store),null);
 const entity=new THREE.Group();entity.userData.name='Mr Ōshiro';const models=createLocalCharacters(),actor=models.attach(entity,'Mr Ōshiro');saveResidentRecipe('Mr Ōshiro',{...actor.avatar.recipe,outfit:{...actor.avatar.recipe.outfit,hat:'beret'}});assert.equal(models.refresh(entity),true);assert.equal(models.actors.length,1);assert.equal(actor.avatar.recipe.outfit.hat,'beret');assert.equal(entity.children.length,1);models.update(.1);actor.avatar.dispose();
 }finally{globalThis.localStorage=old;}
});

test('all hairstyles combine with every hat without invalid skinned geometry',()=>{
 installDOM();for(const style of PARTS.hair)for(const hat of PARTS.hat){const a=buildAvatar({...CAST_RECIPES.Thuan,hair:{...CAST_RECIPES.Thuan.hair,style},outfit:{...CAST_RECIPES.Thuan.outfit,hat}});for(const value of a.body.geometry.attributes.position.array)assert.ok(Number.isFinite(value));a.dispose();}
});


test('taking off a hat restores the original hairstyle and putting it on tucks it back',()=>{
 installDOM();const a=buildAvatar({...CAST_RECIPES.Thuan,hair:{...CAST_RECIPES.Thuan.hair,style:'bun'},outfit:{...CAST_RECIPES.Thuan.outfit,hat:'cap'}});
 const tucked=a.body.geometry.attributes.position.array.slice();a.setHat(false);assert.notDeepEqual(a.body.geometry.attributes.position.array,tucked,'original bun emerges when the hat is hung up');a.setHat(true);assert.deepEqual(a.body.geometry.attributes.position.array,tucked,'hat fits exactly as before');a.dispose();
});

test('shared wardrobe preserves every character’s chosen outfit across save and reload',async()=>{
 const {outfitAllowedFor}=await import('../src/avatars/outfits.js');
 const {playerRecipe,savePlayerRecipe,PLAYER_RECIPE_KEY}=await import('../src/avatars/actors.js');
 const {encodeRecipe,normalizeRecipe}=await import('../src/avatars/recipe.js');
 const values=new Map(),storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
 const outfit={...CAST_RECIPES.Johansson.outfit,top:'sundress',bottom:'pleatedskirt'};
 assert.equal(outfitAllowedFor('Johansson',outfit),true);assert.equal(outfitAllowedFor('Thuan',outfit),true);
 savePlayerRecipe({...CAST_RECIPES.Johansson,outfit},storage);assert.ok(storage.getItem(PLAYER_RECIPE_KEY));
 assert.equal(playerRecipe(storage).outfit.bottom,'pleatedskirt');assert.equal(playerRecipe(storage).outfit.top,'sundress');assert.equal(normalizeRecipe(playerRecipe(storage)).outfit.bottom,'pleatedskirt','Chosen wardrobe must survive the renderer’s recipe normalization');
 savePlayerRecipe({...CAST_RECIPES.Johansson,outfit},storage);assert.equal(outfitAllowedFor('Johansson',playerRecipe(storage).outfit),true);
});


test('Vy adopts the approved appearance once, keeps her profile and respects later edits',async()=>{
 const {encodeRecipe}=await import('../src/avatars/recipe.js');
 const entries=new Map(),storage={getItem:k=>entries.get(k),setItem:(k,v)=>entries.set(k,v)};
 const canonical=recipeFor('Vy'),old=normalizeRecipe({...canonical,head:{...canonical.head,form:'round'},body:{...canonical.body,proportion:'classic'},outfit:{...canonical.outfit,skirtCut:'classic'},profile:{...canonical.profile,pitch:.91,catchphrase:'Guava first'}});
 const other=normalizeRecipe({...recipeFor('Thuan'),outfit:{...recipeFor('Thuan').outfit,hat:'beret'}});
 storage.setItem(WARDROBE_KEY,JSON.stringify({Vy:encodeRecipe(old),Thuan:encodeRecipe(other)}));
 const adopted=adoptResidentAppearance('Vy',canonical,storage);
 assert.deepEqual(adopted.head,canonical.head);assert.deepEqual(adopted.body,canonical.body);assert.deepEqual(adopted.outfit,canonical.outfit);assert.deepEqual(adopted.profile,old.profile);
 assert.deepEqual(residentRecipe('Vy',storage),adopted);assert.deepEqual(residentRecipe('Thuan',storage),other);
 assert.equal(JSON.parse(storage.getItem(APPEARANCE_REVISION_KEY)).Vy,APPEARANCE_REVISIONS.Vy);
 const edited=saveResidentRecipe('Vy',{...adopted,outfit:{...adopted.outfit,bottomColour:'#ffcc00'}},storage);
 assert.deepEqual(adoptResidentAppearance('Vy',canonical,storage),edited,'later deliberate edits survive repeated startup');
 assert.deepEqual(adoptResidentAppearance('Vy',canonical,null),canonical,'works when browser storage is unavailable');
});


test('a saved player using old Vy upgrades once and keeps later wardrobe edits',async()=>{
 const {playerRecipe,savePlayerRecipe,PLAYER_RECIPE_KEY}=await import('../src/avatars/actors.js');
 const {encodeRecipe}=await import('../src/avatars/recipe.js');
 const entries=new Map(),storage={getItem:k=>entries.get(k),setItem:(k,v)=>entries.set(k,v)};
 const canonical=recipeFor('Vy');
 storage.setItem(PLAYER_RECIPE_KEY,encodeRecipe({...canonical,body:{...canonical.body,proportion:'classic'},outfit:{...canonical.outfit,skirtCut:'classic'}}));
 const adopted=playerRecipe(storage);assert.equal(adopted.body.proportion,'studio');assert.equal(adopted.outfit.skirtCut,'panel');
 savePlayerRecipe({...adopted,outfit:{...adopted.outfit,bottomColour:'#ffcc00'}},storage);
 assert.equal(playerRecipe(storage).outfit.bottomColour,'#ffcc00');
});

test('a drawing redone since a device saved its copy replaces that copy once: the player\'s Johansson and the residents',async()=>{
 // The owner, 26 November 2026, with his phone showing the Johansson it had saved before he was redrawn: "Johansson's face??".
 const {playerRecipe,savePlayerRecipe,PLAYER_RECIPE_KEY}=await import('../src/avatars/actors.js');
 const {encodeRecipe}=await import('../src/avatars/recipe.js');
 for(const name of ['Johansson','Thuan','Tetsuo','Vy','Thao'])assert.ok(APPEARANCE_REVISIONS[name]>=1,name+' was redrawn');
 const values=new Map(),storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
 const canonical=recipeFor('Johansson'),stale=normalizeRecipe({...canonical,body:{...canonical.body,skin:'#c98f63',frame:'standard'},head:{...canonical.head,form:'round',scale:1},brows:{...canonical.brows,style:'thin',colour:'#8b8782'}});
 storage.setItem(PLAYER_RECIPE_KEY,encodeRecipe(stale));
 const now=playerRecipe(storage);
 assert.deepEqual(now.head,canonical.head);assert.equal(now.body.skin,canonical.body.skin);assert.equal(now.brows.style,canonical.brows.style);
 // What the player then chooses is kept.
 savePlayerRecipe({...now,outfit:{...now.outfit,topColour:'#aa3322'}},storage);assert.equal(playerRecipe(storage).outfit.topColour,'#aa3322');
 // A resident's saved copy, the same.
 const thao=recipeFor('Thao'),old=normalizeRecipe({...thao,hair:{...thao.hair,style:'ponytail'},head:{...thao.head,form:'oval'}});
 storage.setItem(WARDROBE_KEY,JSON.stringify({Thao:encodeRecipe(old)}));
 assert.equal(adoptResidentAppearance('Thao',thao,storage).hair.style,thao.hair.style);
 assert.equal(adoptResidentAppearance('Thao',thao,storage).head.form,thao.head.form);
});

test('Fujita adopts the lighter default while keeping custom colours and clothes',async()=>{
 const {encodeRecipe}=await import('../src/avatars/recipe.js');
 const f=recipeFor('Mr Fujita');
 assert.equal(f.body.skin,'#e6bd98');
 for(const skin of ['#b08461','#d19170']){
  const saved=normalizeRecipe({...f,body:{...f.body,skin},outfit:{...f.outfit,topColour:'#259ca1'}});
  const entries=new Map([[WARDROBE_KEY,JSON.stringify({[f.name]:encodeRecipe(saved)})]]);
  const storage={getItem:k=>entries.get(k),setItem:(k,v)=>entries.set(k,v)};
  const adopted=adoptResidentAppearance(f.name,f,storage);
  assert.equal(adopted.body.skin,skin==='#b08461'?f.body.skin:skin);
  assert.deepEqual(adopted.outfit,saved.outfit);
  assert.deepEqual(residentRecipe(f.name,storage),adopted);
 }
});

test('retired wraps never reappear in Studio, saves, work outfits or residents',async()=>{
 const {RESIDENT_NAMES}=await import('../src/avatars/cast.js');
 const {ISLAND_OUTFITS}=await import('../src/avatars/outfits.js');
 for(const [old,replacement] of [['kerchief','workcap'],['headband','none']]){
  assert.ok(!PARTS.hat.includes(old));
  assert.equal(normalizeRecipe({outfit:{hat:old}}).outfit.hat,replacement);
  for(const name of RESIDENT_NAMES)assert.notEqual(recipeFor(name).outfit.hat,old,name);
  for(const set of ISLAND_OUTFITS)assert.notEqual(set.outfit.hat,old,set.id);
 }
});

test('every resident has visible ears, hair cut round them',async()=>{
 const {RESIDENT_NAMES,recipeFor}=await import('../src/avatars/cast.js');
 const {hairEdge,earOpeningField}=await import('../src/avatars/build.js');
 // The ear's own direction in unit head space (buildAvatar's ears()).
 for(const s of [-1,1]){
  const v={x:s*.997,y:-.06,z:.03},l=Math.hypot(v.x,v.y,v.z);v.x/=l;v.y/=l;v.z/=l;
  assert.ok(earOpeningField(v)<0,'the ear opening is open at the ear');
  for(const name of RESIDENT_NAMES){
   const r=recipeFor(name),f=hairEdge(r.hair.style,r.hair.flip,v);
   assert.ok(f===null||f<0,`${name} (${r.hair.style}) hair covers the ear: field ${f}`);
  }
 }
});

test('generic heads are heads, not footballs: cheeks, tapered jaw, chin',async()=>{
 const {headProfile,shapeHeadPoint}=await import('../src/avatars/head-profile.js');
 for(const form of ['oval','round','soft-round','heart','narrow','diamond']){
  const p=headProfile({form,shape:.5,jaw:.5,cheeks:.5});
  const at=y=>{const v={x:Math.sqrt(1-y*y),y,z:0};return shapeHeadPoint(v,p).x;};
  const cheek=at(-.16),jaw=at(-.55),chin=at(-.85),crown=at(.7);
  assert.ok(jaw<cheek*.88,`${form} jaw ${jaw.toFixed(2)} tapers from cheek ${cheek.toFixed(2)}`);
  assert.ok(chin<jaw*.85&&chin>jaw*.55,`${form} chin ${chin.toFixed(2)} is a rounded chin under jaw ${jaw.toFixed(2)}, not a point`);
  assert.ok(crown<cheek&&crown>cheek*.6,`${form} crown ${crown.toFixed(2)} rounds over, not pointed`);
 }
});
