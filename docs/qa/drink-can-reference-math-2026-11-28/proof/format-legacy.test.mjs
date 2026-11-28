// PREPARED ONLY — not imported, parsed or run during source preparation.
// Future command (only after root reviews fixture/source):
// node --test --test-concurrency=1 /tmp/can-reference-validation-source-r1/format-legacy.test.mjs
//
// fixture.mjs contract, owned separately:
// - assert: node:assert/strict namespace;
// - actualFormat: signed-zero-only candidate65695918eae6f7a6874e1e419319cd748e47f217a86a01f6dd79ad80eeedc525;
//   frozen898 is preserved; the strict actual-metadata roundtrip assertion remains.
// - legacyFormat: ORIGINAL module85cc98ed0867278df329f84c8d8c9b32f27e4044287d17193ece46715a2c7d1e;
// - legacyMotion()/metadataMotion(): synchronous fresh structuredClone(raw), preserving -0.
// The fixture must pin actual modules/import isolation, olded4 payload, newM26609cea51ce8265a98c89493ac2d1cc73e28c9dbba145cf30b260dc9e0a15f0,
// and successful metadata postcheck completionff582c1137802585d0fdeec7862e97936e119b77f7f1976cbb60c0f5160f644b.
// No candidate runtime, rig, player, sampler or pose is exercised by this file.
import test from 'node:test';
import {assert,actualFormat,legacyFormat,legacyMotion,metadataMotion} from './fixture.mjs';

const clone=value=>structuredClone(value);
const reference=motion=>motion.props.can.made.referenceFK;

test('absent metadata preserves the entire actual legacy v2 normalization contract',()=>{
 const input=legacyMotion(),before=clone(input);
 assert.equal(Object.hasOwn(input.props.can.made,'referenceFK'),false,'fixture is the real absent-metadata ed4 input');
 const expected=legacyFormat.normalizeMotion(clone(input));
 const actual=actualFormat.normalizeMotion(input);
 assert.deepStrictEqual(actual,expected,'all normalized old fields/arrays/props match the independent original module');
 assert.deepStrictEqual(input,before,'normalization does not mutate the raw legacy motion');
 actual.joints.handR[0]+=1;
 assert.deepStrictEqual(input,before,'returned normalized samples are detached from raw input');
 assert.deepStrictEqual(actualFormat.normalizeMotion(input),expected,'output mutation does not contaminate a subsequent normalization');
});

test('version1 contract remains exact on the real legacy payload with version changed',()=>{
 // A derived contract probe, not an independently authored version1 clip.
 const input=legacyMotion();input.version=1;
 const before=clone(input);
 assert.deepStrictEqual(actualFormat.normalizeMotion(input),legacyFormat.normalizeMotion(clone(input)));
 assert.deepStrictEqual(input,before);
});

test('actual exported reference metadata roundtrips without changing any normalized old field',()=>{
 const input=metadataMotion(),before=clone(input),expectedReference=clone(reference(input));
 const withoutReference=clone(input);delete withoutReference.props.can.made.referenceFK;
 const expectedOld=legacyFormat.normalizeMotion(withoutReference);
 const actual=actualFormat.normalizeMotion(input);
 assert.deepStrictEqual(reference(actual),expectedReference,'the real exported metadata roundtrips through the public normalizer');
 const actualOld=clone(actual);delete actualOld.props.can.made.referenceFK;
 assert.deepStrictEqual(actualOld,expectedOld,'the new member does not alter the old normalized payload');
 assert.deepStrictEqual(input,before,'valid metadata normalization leaves raw input intact');
 assert.notStrictEqual(reference(actual),reference(input));
 assert.notStrictEqual(reference(actual).bones,reference(input).bones);
 assert.notStrictEqual(reference(actual).bones.handR.position,reference(input).bones.handR.position);
 assert.notStrictEqual(reference(actual).lowerLip,reference(input).lowerLip);
 assert.notStrictEqual(reference(actual).provenance,reference(input).provenance);
 reference(actual).bones.handR.position[0]+=.001;
 reference(actual).lowerLip[1]+=.001;
 reference(actual).provenance.bodyName='changed returned value';
 assert.deepStrictEqual(input,before,'nested output edits cannot change the exporter input');
 const second=actualFormat.normalizeMotion(input);
 reference(input).bones.handR.position[0]-=.002;
 reference(input).lowerLip[1]-=.002;
 reference(input).provenance.bodyName='changed input value';
 assert.deepStrictEqual(reference(second),expectedReference,'later input edits cannot change an existing normalized reference');
});

// Mutate a fresh REAL exporter payload in one contract dimension per case. The
// oracle is the actual public normalizer rejecting it, not a copied validator.
const invalidCases=[
 ['present null metadata',(m)=>{m.props.can.made.referenceFK=null;}],
 ['present false metadata',(m)=>{m.props.can.made.referenceFK=false;}],
 ['unsupported metadata version',(_m,r)=>{r.version=2;}],
 ['metadata on version1 motion',(m)=>{m.version=1;}],
 ['wrong coordinate frame',(_m,r)=>{r.frame='blender-z-up';}],
 ['wrong physical units',(_m,r)=>{r.units='centimetres';}],
 ['missing required source bone',(_m,r)=>{delete r.bones.handR;}],
 ['cyclic declared parents',(_m,r)=>{r.bones.chest.parent='head';}],
 ['wrong noncyclic parent',(_m,r)=>{r.bones.shoulderR.parent='neck';}],
 ['zero source k',(_m,r)=>{r.k=0;}],
 ['negative source k',(_m,r)=>{r.k=-1;}],
 ['nonfinite source k',(_m,r)=>{r.k=Infinity;}],
 ['nonfinite source offset',(_m,r)=>{r.bones.handR.position[0]=Infinity;}],
 ['nonfinite physical lip',(_m,r)=>{r.lowerLip[1]=NaN;}],
 ['unsupported source scale',(_m,r)=>{r.bones.handR.scale=[1,2,1];}],
 ['nonidentity source rest rotation',(_m,r)=>{r.bones.head.quaternion=[0,0,1,0];}],
 ['invalid provenance digest',(_m,r)=>{r.provenance.kitSha256='not-a-digest';}],
 ['missing declared legacy fallback',(m)=>{delete m.reach.mouth;}],
];
for(const [label,mutate]of invalidCases)test('public format rejects '+label,()=>{
 const input=metadataMotion();mutate(input,reference(input));
 const before=clone(input);
 assert.throws(()=>actualFormat.normalizeMotion(input),Error,label);
 assert.deepStrictEqual(input,before,'rejection does not repair or mutate the supplied input');
});

test('finite format values are not misreported as runtime arithmetic acceptance',()=>{
 // Module898 permits finite positive k and finite coordinates without a physical
 // magnitude cap. Reciprocal/vector-square representability belongs to the
 // separate actual runtime gate; accepting these JSON values proves no motion.
 for(const [label,mutate]of [
  ['tiny finite k',r=>{r.k=Number.MIN_VALUE;}],
  ['extreme finite offset',r=>{r.bones.handR.position[0]=Number.MAX_VALUE;}],
 ]){
  const input=metadataMotion();mutate(reference(input));
  let normalized;
  assert.doesNotThrow(()=>{normalized=actualFormat.normalizeMotion(input);},label+' is a schema-only value');
  assert.deepStrictEqual(reference(normalized),reference(input),label+' is retained, not silently clamped');
 }
});

// Limits: exact normalized JSON equality is not legacy runtime/pose equality;
// no FK arithmetic, contact, anatomy, animation, official audit or visual result
// is inferred. Those gates use separately owned source/tests and remain pending.
