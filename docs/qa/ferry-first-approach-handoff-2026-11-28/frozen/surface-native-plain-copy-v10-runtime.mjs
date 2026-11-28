// Bounded native/audit plain-data copying. No getters, model operations or numeric normalization.
function ownPlainData(value){
 const array=Array.isArray(value),prototype=Object.getPrototypeOf(value);
 if(prototype!==(array?Array.prototype:Object.prototype))throw new TypeError('Native copy requires ordinary Object/Array prototypes');
 const descriptors=Object.getOwnPropertyDescriptors(value),keys=Reflect.ownKeys(descriptors);
 for(const key of keys){
  const descriptor=descriptors[key];
  if(typeof key!=='string'||!Object.hasOwn(descriptor,'value'))throw new TypeError('Native copy refuses symbols/accessors');
  if(array&&key!=='length'&&(!/^(0|[1-9]\d*)$/.test(key)||String(Number(key))!==key||Number(key)>=descriptors.length.value))
   throw new TypeError('Native copy refuses decorated arrays');
 }
 return{array,descriptors,keys:keys.filter(key=>!array||key!=='length')};
}

export function copyNativePlain(value){
 if(value===null)return null;
 const type=typeof value;
 if(type!=='object'){
  if(type==='number'||type==='string'||type==='boolean'||type==='undefined')return value;
  throw new TypeError('Native copy refuses non-plain primitive values');
 }
 const {array,descriptors,keys}=ownPlainData(value),result=array?new Array(descriptors.length.value):{};
 for(const key of keys){const descriptor=descriptors[key];Object.defineProperty(result,key,{
  value:copyNativePlain(descriptor.value),enumerable:descriptor.enumerable,writable:true,configurable:true});}
 return result;
}

// Passive wire evidence from data ALREADY computed by the actor/admission. Sparse holes are not read.
export function nativeZeroBits(value){
 const result=[],buffer=new ArrayBuffer(8),view=new DataView(buffer),escape=key=>key.replaceAll('~','~0').replaceAll('/','~1');
 function visit(item,path){
  if(typeof item==='number'){
   if(item===0){view.setFloat64(0,item,false);result.push({path,float64:view.getBigUint64(0,false).toString(16).padStart(16,'0')});}
   return;
  }
  if(item===null||typeof item!=='object')return;
  const {descriptors,keys}=ownPlainData(item);
  for(const key of keys)visit(descriptors[key].value,path+'/'+escape(key));
 }
 visit(value,'');return result;
}
