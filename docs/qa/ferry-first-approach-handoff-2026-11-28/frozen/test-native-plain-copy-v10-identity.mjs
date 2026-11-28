// SOURCE-PREPARED pure data gate. No actor, Three.js, FK, forecast or physical fixture is imported.
import assert from 'node:assert/strict';
import {copyNativePlain,nativeZeroBits} from './surface-native-plain-copy-v10-runtime.mjs';

const cases=[];
function check(name,fn){fn();cases.push(name);}

check('all declared primitive Number identities',()=>{
 for(const value of[0,-0,NaN,Infinity,-Infinity,undefined,null,true,false,'native'])
  assert.ok(Object.is(copyNativePlain(value),value),'primitive must be returned without numeric normalization');
});
check('nested native-shaped state and independent copies',()=>{
 const source={version:1,current:{hips:[0,NaN,-0]},baseNow:{thighR:[.32898014783859253,-0,0]},
  fadeFrom:{thighR:[0,0,0]},mode:'walk',tic:null,optional:undefined};
 const copied=copyNativePlain(source);
 assert.deepEqual(copied,source);assert.notEqual(copied,source);assert.notEqual(copied.baseNow,source.baseNow);
 assert.notEqual(copied.baseNow.thighR,source.baseNow.thighR);assert.equal(Object.hasOwn(copied,'optional'),true);
 copied.baseNow.thighR[0]=1;assert.equal(source.baseNow.thighR[0],.32898014783859253);
 assert.ok(Object.is(copied.baseNow.thighR[1],-0));
});
check('sparse zero slot stays absent, explicit undefined stays own',()=>{
 const source=new Array(3);source[1]=undefined;source[2]=[-0,0];
 const copied=copyNativePlain(source);
 assert.equal(copied.length,3);assert.equal(Object.hasOwn(copied,0),false);
 assert.equal(Object.hasOwn(copied,1),true);assert.equal(copied[1],undefined);
 assert.notEqual(copied[2],source[2]);assert.ok(Object.is(copied[2][0],-0));
 assert.deepEqual(copied,source);
});
check('shared plain DAG aliases clone independently without cycle rejection',()=>{
 const shared={native:{thighR:[0,-0,0]}},source={attempt:shared,confirmation:shared};
 const copied=copyNativePlain(source);
 assert.deepEqual(copied,source);assert.notEqual(copied.attempt,shared);
 assert.notEqual(copied.attempt,copied.confirmation);
 copied.attempt.native.thighR[0]=1;assert.equal(copied.confirmation.native.thighR[0],0);
 assert.equal(shared.native.thighR[0],0);assert.ok(Object.is(copied.confirmation.native.thighR[1],-0));
});
let getterCalls=0;
check('object and array accessors reject without invocation',()=>{
 const object={};Object.defineProperty(object,'native',{enumerable:true,get(){getterCalls++;return -0;}});
 const array=new Array(1);Object.defineProperty(array,0,{enumerable:true,get(){getterCalls++;return -0;}});
 assert.throws(()=>copyNativePlain(object),TypeError);assert.throws(()=>copyNativePlain(array),TypeError);
 assert.equal(getterCalls,0);
});
check('custom prototypes and other nonplain values reject',()=>{
 const decorated=[];decorated.extra=0;
 const symbolObject={[Symbol('native')]:0};
 for(const value of[Object.create({}),Object.setPrototypeOf([],{}),Symbol('value'),symbolObject,decorated,()=>0,1n])
  assert.throws(()=>copyNativePlain(value),TypeError);
});
check('escaped zero paths and exact float64 sign bits',()=>{
 const source={'a/b':{'~key':[-0,0]},minus:-0,notZero:NaN};
 const expected=[
  {path:'/a~1b/~0key/0',float64:'8000000000000000'},
  {path:'/a~1b/~0key/1',float64:'0000000000000000'},
  {path:'/minus',float64:'8000000000000000'},
 ];
 assert.deepEqual(nativeZeroBits(source),expected);
 assert.deepEqual(nativeZeroBits(copyNativePlain(source)),expected);
 const sparse=new Array(3);sparse[1]=undefined;sparse[2]=-0;
 assert.deepEqual(nativeZeroBits(sparse),[{path:'/2',float64:'8000000000000000'}]);
 assert.equal(getterCalls,0);
});
const legacy=JSON.parse(JSON.stringify(-0));
check('old JSON roundtrip is a failing signed-zero identity control',()=>{
 assert.equal(Object.is(legacy,-0),false);
 assert.throws(()=>assert.ok(Object.is(legacy,-0),'legacy JSON must preserve -0'),{name:'AssertionError'});
 assert.ok(Object.is(copyNativePlain(-0),-0));
});
console.log(JSON.stringify({kind:'pure native plain-copy/witness v10 identity only',accepted:true,
 cases,caseCount:cases.length,getterCalls,legacyJSONMinusZeroIdentity:Object.is(legacy,-0),
 noActorModelForecastOrPhysicalImports:true,motionAcceptance:false}));
