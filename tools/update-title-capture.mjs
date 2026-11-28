#!/usr/bin/env node
// Convert an actual running-game PNG to the title/guide fallback. No image reconstruction or retouching.
//   node tools/update-title-capture.mjs capture.png [--evidence report.json] [--source "Local compiled game / Chromium SwiftShader"]
// Capture the approved Sakura lens as tools/cloud-boot-smoke.mjs --world-hero does: noon, 1600×1000,
// camera pos [4,3.5,-36], at [-12,2.8,-27.3]. Evidence supplied by the capture runner records what was actually rendered.
// Requires python3 and Pillow. Old hashed WebPs stay available for pages holding an older cached stylesheet.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {resolve,relative,basename} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('..',import.meta.url)),args=process.argv.slice(2),inputArg=args.shift();
if(!inputArg||inputArg.startsWith('--'))throw Error('Usage: node tools/update-title-capture.mjs capture.png [--evidence report.json] [--source "capture origin"]');
let evidenceArg=null,source='Supplied PNG captured in the running game';
while(args.length){const flag=args.shift(),value=args.shift();if(!value)throw Error('Missing value for '+flag);
 if(flag==='--evidence')evidenceArg=value;else if(flag==='--source')source=value;else throw Error('Unknown option '+flag);}
const input=resolve(inputArg),png=await readFile(input),hash=b=>createHash('sha256').update(b).digest('hex');
if(!png.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))throw Error('The source must be a real PNG screenshot');
const width=png.readUInt32BE(16),height=png.readUInt32BE(20);
if(!width||!height)throw Error('Invalid screenshot dimensions');
const evidence=evidenceArg?await readFile(resolve(evidenceArg)):null;
// Pillow only changes the encoding: preserve the screenshot's composition and dimensions, with no crop or resize.
const webp=execFileSync('python3',['-c',`import io,sys
from PIL import Image
with Image.open(sys.argv[1]) as image:
 assert image.format == 'PNG', 'PNG screenshot required'
 image.load()
 output=io.BytesIO()
 image.save(output,format='WEBP',quality=92,method=6)
 sys.stdout.buffer.write(output.getvalue())
`,input],{maxBuffer:32*1024*1024});
const sha256=hash(webp),file='sakura-current-'+sha256.slice(0,12)+'.webp',url='assets/images/title/'+file;
const pages=['index.html','title-screen.css'],updates=[];
for(const page of pages){const before=await readFile(resolve(root,page),'utf8'),references=before.match(/assets\/images\/title\/sakura-current-[a-f0-9]{12}\.webp/g)||[];
 if(references.length<(page==='index.html'?1:2))throw Error(page+': expected current Sakura capture references');
 let after=before.replace(/assets\/images\/title\/sakura-current-[a-f0-9]{12}\.webp/g,url);
 if(page==='index.html')after=after.replace(/(src="\.\/assets\/images\/title\/sakura-current-[a-f0-9]{12}\.webp"\s+)width="\d+" height="\d+"/g,`$1width="${width}" height="${height}"`)
  .replace('captured from the published game','captured from the running game');
 if(page==='title-screen.css')after=after.replace(/\/\* The canonical current-game Sakura capture[\s\S]*?\*\//,
  "/* A real-game Sakura capture, kept local for the title and offline package. Its provenance is recorded beside it\n   in assets/images/title/current-capture.json. The content hash changes its URL when the capture changes. Day/night\n   shading and cover cropping share this one view; the current live world replaces it when ready. */");
 updates.push([page,after]);}
const head=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
const dirty=!!execFileSync('git',['status','--porcelain','--untracked-files=no'],{cwd:root,encoding:'utf8'}).trim();
let runtimeSourceSha256=null;try{runtimeSourceSha256=JSON.parse(await readFile(resolve(root,'runtime/source.json'),'utf8')).sha256;}catch{}
const metadata={file,sha256,width,height,source,sourceFile:basename(input),sourceSha256:hash(png),
 ...(evidenceArg?{sourceEvidence:relative(root,resolve(evidenceArg)),sourceEvidenceSha256:hash(evidence)}:{}),
 description:'Converted from an actual running-game PNG with Pillow, preserving its dimensions. No image generation, retouching, crop or reconstructed shop. Night tint is CSS presentation, not a separate night capture.',
 repository:{head,workingTreeDirty:dirty,runtimeSourceSha256},generator:'tools/update-title-capture.mjs',updated:new Date().toISOString()};
const directory=resolve(root,'assets/images/title');await mkdir(directory,{recursive:true});
await writeFile(resolve(directory,file),webp);
await writeFile(resolve(directory,'current-capture.json'),JSON.stringify(metadata,null,2)+'\n');
for(const [page,after] of updates)await writeFile(resolve(root,page),after);
console.log(JSON.stringify({file,sha256,width,height,bytes:webp.length,previousCapturesRetained:true}));
