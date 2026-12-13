// tools/pack-thao-outfits.py deduplicates the exact GLB byte ranges for the 84
// everyday looks and three activity changes. Share one pack across selections.
const packs=new WeakMap();

async function openPack(bytes){
 const header=new DataView(bytes);
 if(header.byteLength<4||header.getUint32(0)!==0x54484f31)throw Error('Invalid Thao wardrobe'); // THO1
 const stream=new Blob([new Uint8Array(bytes,4)]).stream().pipeThrough(new DecompressionStream('gzip'));
 const data=await new Response(stream).arrayBuffer();
 const length=new DataView(data).getUint32(0,true);
 const index=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,length)));
 return {index,parts:new Uint8Array(data,4+length)};
}

export async function unpackOutfit(bytes,code){
 if(typeof code!=='string'||!/^(?:(?:T[1-5]-B[1-5]|D[1-3])-S[1-3]|swim|towel|afterbath)$/.test(code))throw Error('Unknown Thao outfit');
 if(!packs.has(bytes))packs.set(bytes,openPack(bytes));
 const {index,parts}=await packs.get(bytes),spans=index[code];
 if(!Array.isArray(spans)||spans.length%2)throw Error('Missing Thao outfit');
 let size=0;
 for(let i=0;i<spans.length;i+=2){
  const at=spans[i],n=spans[i+1];
  if(!Number.isInteger(at)||at<0||!Number.isInteger(n)||n<=0||at+n>parts.length)throw Error('Invalid Thao outfit range');
  size+=n;
 }
 if(size<28||size>4*1024*1024)throw Error('Invalid Thao outfit size');
 const output=new Uint8Array(size);
 for(let i=0,offset=0;i<spans.length;i+=2){
  const at=spans[i],n=spans[i+1];
  output.set(parts.subarray(at,at+n),offset);
  offset+=n;
 }
 return output.buffer;
}
