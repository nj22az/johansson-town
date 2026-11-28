import {readFile} from 'node:fs/promises';
const sourceURL='file:///workspace/nj22az.github.io/johansson-town/src/render/pixel-sprite.js';
export async function load(url,context,nextLoad){
 if(url===sourceURL)return {format:'module',source:await readFile(new URL('./baseline-pixel-sprite.js',import.meta.url),'utf8'),shortCircuit:true};
 return nextLoad(url,context);
}
