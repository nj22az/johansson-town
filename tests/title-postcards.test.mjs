import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const script=html.split('<script>').find(s=>s.includes('function openingPhoto(')).split('</script>')[0];

function preview(hour,day){
 const ui={},requests=[];
 const el=id=>ui[id]??={dataset:{},addEventListener(_,fn){this.onclick=fn;},
  querySelector:el,replaceChildren(img){this.image=img;}};
 runInNewContext(script,{document:{getElementById:el},Date:class{getHours(){return hour;}getDay(){return day;}},
  Image:class{constructor(){requests.push(this);}}});
 return {ui,requests};
}
test('the first title picture follows the local clock and shop days without preloading the album',()=>{
 for(const [h,day,name] of [[7,1,'thuan'],[12,6,'thao'],[14,6,'thao'],[14,5,'sakura'],[16,4,'shore'],[18,6,'mart'],[19,0,'shore'],[23,5,'books']]){
  const {requests}=preview(h,day);
  assert.equal(requests.length,1);assert.ok(requests[0].src.endsWith('/'+name+'.webp'));
 }
});
test('all seven local postcards resolve, with a live view for weather, missing images and late responses',()=>{
 const {ui,requests}=preview(9,2);
 for(let i=0;i<7;i++){
  const image=requests[i];
  assert.equal(readFileSync(new URL('../'+image.src,import.meta.url)).toString('ascii',8,12),'WEBP');
  image.onload();assert.equal(ui.title.dataset.view,'photo');ui.nextView.onclick();
 }
 assert.equal(ui.title.dataset.view,'live');
 ui.nextView.onclick();ui.nextView.onclick();requests[8].onload();requests[7].onload();
 assert.equal(ui.viewCaption.textContent,'Dango with Thao');
 ui.previousView.onclick();requests[9].onerror();assert.equal(ui.title.dataset.view,'live');
 ui.previousView.onclick();requests[10].onload();ui.titleWeather.onclick();assert.equal(ui.title.dataset.view,'live');
});

test('Harbour Island heads the title with the local name and World signature below',()=>{
 const heading=html.match(/<header id="titleLogo"[\s\S]*?<\/header>/)[0];
 assert.match(heading,/<h1>Harbour Island <span>\(Minato Island\)<\/span><\/h1>/);
 assert.match(heading,/class="world-subtitle".*JOHANSSON.*WORLD/);
 assert.doesNotMatch(html.slice(html.indexOf('<section id="title"'),html.indexOf('<footer class="title-foot">')),/Okinawa/i);
});
