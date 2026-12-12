import {test} from 'node:test';
import assert from 'node:assert/strict';
import {signRaster,signLine} from '../src/render/sign-layout.js';

test('physical sign panel dimensions get square texels including the narrow harbour guide',()=>{
 for(const [w,h] of [[3.58,.58],[2.86,.53],[3.70,.58],[.88,.83],[2.45,.49],[2.12,.52]]){
  const r=signRaster(w,h);
  assert.ok(Math.abs(r.width-r.height*w/h)<=.5);
 }
 assert.throws(()=>signRaster(1,0),RangeError);
});

test('long text fits by reducing the font uniformly, never by stretching its width',()=>{
 const ctx={measureText:()=>({width:200}),fillText(...a){this.paint=a;}};
 signLine(ctx,'Passenger landing',20,30,100,60,'sans-serif','#fff');
 assert.equal(ctx.font,'600 30px sans-serif');
 assert.deepEqual(ctx.paint,['Passenger landing',20,30]);
});
