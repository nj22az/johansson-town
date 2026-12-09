const wn=i=>new URL("assets/"+i,document.baseURI||location.href).href,YM=Object.freeze(Object.defineProperty({__proto__:null,assetURL:wn},Symbol.toStringTag,{value:"Module"})),Lt=Object.freeze({id:"east-beach",surface:"sand",minZ:-44.9,maxZ:29.3,open:Object.freeze({minZ:-27.4,maxZ:24.6}),profile:Object.freeze([[33.2,-.02],[33.9,-.06],[38.5,-.18],[42.5,-.29],[45,-.37],[47.8,-1.05]].map(Object.freeze)),accesses:Object.freeze([-10,22.5].map(i=>Object.freeze({z:i,half:1.6,fromX:32.7,toX:35.4}))),waterY:-.56}),Gh=Object.freeze({quayEdge:42.3,quayEnd:44.3,jettyNorth:-44.4,quayNorth:-38,court:Object.freeze({minX:33.19,maxX:42.3,minZ:-38,maxZ:-27.4}),school:Object.freeze({maxX:41,minZ:24.6}),walk:Object.freeze({minX:42.4,maxX:44.8,z:29.3})}),ma=Object.freeze({coastX:45,fadeFrom:45.07});function Wh(i,e){const t=Gh;return!(e<Lt.minZ||e>Lt.maxZ||i<Lt.profile[0][0]||i>Lt.profile.at(-1)[0]||e<t.jettyNorth&&i<t.quayEnd-.15||e<t.quayNorth&&i<t.quayEdge||e>=t.court.minZ&&e<t.court.maxZ&&i<t.court.maxX||e>t.school.minZ&&i<t.school.maxX)}function Cf(i,e){return Wh(i,e)?Xh(i):null}function Xh(i){if(i<Lt.profile[0][0]||i>Lt.profile.at(-1)[0])return null;for(let e=1;e<Lt.profile.length;e++){const[t,n]=Lt.profile[e],[s,r]=Lt.profile[e-1];if(i<=t)return r+(n-r)*(i-s)/(t-s)}return null}function KM(i,e){const t=Lt.accesses.find(n=>i>=n.fromX&&i<=n.toX&&Math.abs(e-n.z)<=n.half);return t?Cf(t.toX,e)*(i-t.fromX)/(t.toX-t.fromX):null}const nt=Gh,Pf=.15,Ar=3,On=(i,e,t,n)=>Object.freeze({id:i,y:t,slope:Pf,drawn:"sand",why:n,core:Object.freeze(e),apply:Object.freeze({minX:e.minX-Ar,maxX:e.maxX+Ar,minZ:e.minZ-Ar,maxZ:e.maxZ+Ar})}),If=Object.freeze([On("quay-corner-east",{minX:nt.quayEdge,maxX:nt.quayEdge,minZ:nt.jettyNorth,maxZ:nt.quayNorth},.06,"the east quay north of the oil jetty ends at x 42.3 (ground-plan-harbour.js): the sand drifts up to its edge"),On("quay-corner-north",{minX:nt.quayEdge,maxX:nt.quayEnd,minZ:nt.jettyNorth,maxZ:nt.jettyNorth},.06,"the quay’s stretch to the oil jetty’s root: the sand meets its north edge"),On("fuel-court-east",{minX:nt.court.maxX,maxX:nt.court.maxX,minZ:nt.court.minZ,maxZ:nt.court.maxZ},.04,"the fuel depot’s service court, flush concrete (ground-plan-harbour.js)"),On("fuel-court-north",{minX:nt.court.minX,maxX:nt.court.maxX,minZ:nt.court.maxZ,maxZ:nt.court.maxZ},.04,"the court’s north edge"),On("lawn-north",{minX:33.2,maxX:33.2,minZ:Lt.accesses[1].z+Lt.accesses[1].half,maxZ:nt.school.minZ},.02,"past the parapet’s north end the neighbourhood’s lawn comes to the sand"),On("town-hall-yard",{minX:33.2,maxX:nt.school.maxX,minZ:nt.school.minZ,maxZ:nt.school.minZ},.04,"the town hall’s yard (ground-plan-quarters.js) at its south edge"),On("town-hall-verge",{minX:nt.school.maxX,maxX:nt.school.maxX,minZ:nt.school.minZ,maxZ:nt.walk.z},.02,"the town hall’s verge outside its seawall (ground-plan-quarters.js), turf"),On("kitahama-lawn",{minX:nt.school.maxX,maxX:ma.coastX,minZ:nt.walk.z,maxZ:nt.walk.z},.02,"north of the beach the neighbourhood’s lawn, out to the shore"),On("coast-walk",{minX:nt.walk.minX-.1,maxX:nt.walk.maxX+.1,minZ:nt.walk.z,maxZ:nt.walk.z},.04,"Kitahama’s coastal walk comes down onto the sand (ground-plan-coast.js), flush")]);function Lf(i,e){if(!Wh(i,e))return null;let t=null;for(const s of If){const r=s.apply,a=s.core;if(i<r.minX||i>r.maxX||e<r.minZ||e>r.maxZ)continue;const o=Math.hypot(Math.max(a.minX-i,0,i-a.maxX),Math.max(a.minZ-e,0,e-a.maxZ)),l=s.y-s.slope*o;(t===null||l>t)&&(t=l)}const n=Xh(i);if(t!==null&&n!==null&&t>n&&i>ma.fadeFrom){const s=Math.min(1,(i-ma.fadeFrom)/(Nf-ma.fadeFrom)),r=1-s;t=n+(t-n)*r}return t}function ZM(i,e,t){const n=Lf(i,e);return t!==null&&n!==null&&n>t?n:t}const Nf=(()=>{const i=Lt.waterY+.025;for(let e=1;e<Lt.profile.length;e++){const[t,n]=Lt.profile[e-1],[s,r]=Lt.profile[e];if(r<i)return t+(i-n)*(s-t)/(r-n)}return Lt.profile.at(-1)[0]})(),Ja=Object.freeze({x:38.4,z:16,radius:32});function rc(i=new Date){return(i.getTime()-i.getTimezoneOffset()*6e4)/6e4}function JM(i,e=new Date,t=1440){const n=rc(e);if(!Number.isFinite(i))return{start:n,fastForward:0};const s=n-i;return s<=5||s>t?{start:n,fastForward:0}:{start:i,fastForward:s}}function jh(i){const e=Math.floor(i/1440),t=new Date(e*864e5),n=(i%1440+1440)%1440,s=new Date(0);return s.setFullYear(t.getUTCFullYear(),t.getUTCMonth(),t.getUTCDate()),s.setHours(Math.floor(n/60),Math.floor(n%60),0,0),{date:s,weekday:s.getDay()}}function $M(i){const{date:e}=jh(i);return String(e.getHours()).padStart(2,"0")+":"+String(e.getMinutes()).padStart(2,"0")+" · "+e.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}const qh="johansson-town-clock",ac=Object.freeze([1,2,4]),Yh=i=>i==="real"||i==="saved"||/^([01]\d|2[0-3]):[0-5]\d$/.test(i??"");function QM(i){let e=null;try{e=JSON.parse(i?.getItem?.(qh))}catch{}const t=Yh(e?.start)?e.start:"real",n=t!=="real"&&ac.includes(e?.speed)?e.speed:1;return{start:t,speed:n}}function e1(i,e){const t=Yh(e?.start)?e.start:"real",n=t!=="real"&&ac.includes(e?.speed)?e.speed:1;try{i.setItem(qh,JSON.stringify({start:t,speed:n}))}catch{}return{start:t,speed:n}}function t1(i,e,t=new Date){const n=rc(t),s=Math.floor(n/1440)*1440;if(i.start==="real")return n;if(i.start==="saved")return Number.isFinite(e)?e>1e6?e:s+(e%1440+1440)%1440:n;const[r,a]=i.start.split(":").map(Number);return s+r*60+a}function n1(i,e,t=()=>Date.now()){let n=i.start==="real"?"real":"set",s=n==="real"?1:i.speed,r=e,a=t(),o=0;return{get mode(){return n},get speed(){return s},get ahead(){return o},set ahead(l){o=Number.isFinite(l)?Math.max(0,Math.min(7*1440,l)):0},target(){return n==="real"?rc(new Date(t()))+o:r+(t()-a)/6e4*s},set(l,c=s){n="set",s=ac.includes(c)?c:1,r=l,a=t()},pass(l){l>0&&(n==="real"?this.ahead=o+l:r+=l)},real(){n="real",s=1}}}const i1=i=>Math.floor(i/1440);function Df(i){const{date:e,weekday:t}=jh(i),n=e.getMonth()+1,s=e.getDate();return{month:n,day:s,weekday:t,key:String(n).padStart(2,"0")+"-"+String(s).padStart(2,"0")}}function Uf(i){const{key:e}=Df(i);return e>="12-01"||e<"03-01"?"winter":e<"05-10"?"spring":e<"06-23"?"rainy":e<"10-01"?"summer":"autumn"}const Jc=Object.freeze(["kumazemi","aburazemi","higurashi","crickets","frogs","birds","gulls","rain"]),kf=Object.freeze({winter:{kumazemi:0,aburazemi:0,higurashi:0,crickets:.1,frogs:0,birds:.6,gulls:1},spring:{kumazemi:0,aburazemi:0,higurashi:0,crickets:.25,frogs:.35,birds:1,gulls:1},rainy:{kumazemi:.2,aburazemi:.1,higurashi:0,crickets:.4,frogs:1,birds:.8,gulls:.8},summer:{kumazemi:1,aburazemi:1,higurashi:.8,crickets:.9,frogs:.45,birds:.7,gulls:1},autumn:{kumazemi:.05,aburazemi:.35,higurashi:.4,crickets:1,frogs:.15,birds:.75,gulls:1}});function Fn(i,e,t,n=1){const s=o=>(o=Math.max(0,Math.min(1,o)),o*o*(3-2*o)),r=s((i-e+n)/n),a=s((t+n-i)/n);return Math.min(r,a)}function Of(i){const e=Math.max(Fn(i,19.5,24.5,1),Fn(i,-.5,4.5,1));return{kumazemi:Fn(i,6,10.5,1),aburazemi:Fn(i,10,17,1.5),higurashi:Math.max(Fn(i,18,19.2,.6),Fn(i,4.6,5.4,.4)*.6),crickets:e,frogs:e,birds:Fn(i,5.2,8.5,.8)*1+Fn(i,16.5,18,.6)*.4,gulls:Fn(i,6,18.5,1)}}function Ff({minutes:i,rain:e=!1,inside:t=!1,harbour:n=0}){const s=(i%1440+1440)%1440/60,r=kf[Uf(i)],a=Of(s),o={};for(const l of Jc){if(l==="rain"){o.rain=e?1:0;continue}let c=a[l]*r[l];e&&(c*=l==="frogs"?2.2:l==="gulls"?.4:.15),l==="gulls"&&(c*=n),o[l]=Math.min(1,c)}if(t)for(const l of Jc)o[l]*=l==="rain"?.45:.2;return o}const $c=new WeakMap;function Qc(i,e,t,n="insects"){let s=$c.get(i);if(!s){s=i.createBuffer(1,i.sampleRate,i.sampleRate);const u=s.getChannelData(0);for(let h=0;h<u.length;h++)u[h]=Math.random()*2-1;$c.set(i,s)}const r=n==="frogs",a=i.createBufferSource(),o=i.createBiquadFilter(),l=i.createGain();a.buffer=s,a.playbackRate.value=.8+Math.random()*.4,o.type=r?"lowpass":"bandpass",o.frequency.value=r?260+Math.random()*120:2100+Math.random()*900,o.Q.value=.45;const c=r?.22+Math.random()*.18:.3+Math.random()*.4;return l.gain.setValueAtTime(0,t),l.gain.linearRampToValueAtTime(r?.35:.18,t+c*.3),l.gain.linearRampToValueAtTime(0,t+c),a.connect(o).connect(l).connect(e),a.start(t,Math.random()*.15),a.stop(t+c+.02),a.onended=()=>{a.disconnect(),o.disconnect(),l.disconnect()},r?2+Math.random()*5:8+Math.random()*16}let de=null,jt=null,vn=!0,Ks=1,Zn=new Map,Bi=new Map,$a=-1,zi=null,Qa=0;const il=.38;function Bf(){const i=window.AudioContext||window.webkitAudioContext;i&&(de||(de=new i,jt=de.createGain(),jt.gain.value=il*Ks,jt.connect(de.destination)),document.hidden||de.resume().catch(()=>{}))}const eo=new Map;function oc(i){if(Zn.has(i))return Promise.resolve(!0);if(eo.has(i))return eo.get(i);const e=(async()=>{try{const t=await fetch(wn("audio/"+i+".wav"));if(!t.ok)throw Error(i);return Zn.set(i,await de.decodeAudioData(await t.arrayBuffer())),!0}catch{return!1}})();return eo.set(i,e),e}function to(i,e=!1){if(!de)return null;if(!Zn.has(i))return oc(i),null;const t=de.createBufferSource(),n=de.createGain(),s=de.createStereoPanner();return t.buffer=Zn.get(i),t.loop=e,n.gain.value=0,t.connect(n).connect(s).connect(jt),t.start(),{source:t,gain:n,pan:s}}let yn=null;function zf(){const i=de.sampleRate*4,e=de.createBuffer(1,i,de.sampleRate),t=e.getChannelData(0);let n=0;for(let l=0;l<i;l++)n=(n+.02*(Math.random()*2-1))/1.02,t[l]=n*3.2;const s=de.createBufferSource();s.buffer=e,s.loop=!0;const r=de.createBiquadFilter();r.type="lowpass",r.frequency.value=500;const a=de.createGain();a.gain.value=0;const o=de.createGain();return o.gain.value=0,s.connect(r).connect(a).connect(o).connect(jt),s.start(),{sea:s,filter:r,swell:a,out:o,level:0,nextBird:de.currentTime+2,nextSplash:de.currentTime+9}}function sl(i,e,t,n,s,r="sine"){const a=de.createOscillator(),o=de.createGain();a.type=r,a.frequency.setValueAtTime(e,i),a.frequency.exponentialRampToValueAtTime(t,i+n),o.gain.setValueAtTime(1e-4,i),o.gain.exponentialRampToValueAtTime(s,i+.012),o.gain.exponentialRampToValueAtTime(1e-4,i+n),a.connect(o).connect(yn.out),a.start(i),a.stop(i+n+.02)}function Hf(i){const e=Math.floor(de.sampleRate*.25),t=de.createBuffer(1,e,de.sampleRate),n=t.getChannelData(0);for(let o=0;o<e;o++)n[o]=(Math.random()*2-1)*Math.exp(-o/(e*.18));const s=de.createBufferSource(),r=de.createBiquadFilter(),a=de.createGain();s.buffer=t,r.type="bandpass",r.frequency.value=1400,r.Q.value=.8,a.gain.value=.35,s.connect(r).connect(a).connect(yn.out),s.start(i);for(let o=0;o<3;o++)sl(i+.12+o*.07+Math.random()*.05,1800+Math.random()*900,1100,.06,.05)}function Vf(i,{inside:e,paused:t,relax:n}){const s=Math.hypot(i.x-Ja.x,i.z-Ja.z),r=Math.max(0,1-s/Ja.radius),a=t||e?0:n?.85:r*r*.6;if(!yn){if(a<=0)return;yn=zf()}const o=de.currentTime;if(yn.out.gain.setTargetAtTime(a,o,.4),a<=0)return;const l=o%9/9,c=l<.66?l/.66:1-(l-.66)/.34;if(yn.swell.gain.setTargetAtTime(.25+c*c*.75,o,.25),yn.filter.frequency.setTargetAtTime(380+(l>.6&&l<.75?1400:c*500),o,.2),o>yn.nextBird){if(Math.random()<.6)for(let u=0;u<2+Math.floor(Math.random()*3);u++)sl(o+u*.13,3600+Math.random()*500,3e3,.08,.07);else sl(o,1500,900,.42,.05,"sawtooth");yn.nextBird=o+3+Math.random()*7}o>yn.nextSplash&&(Hf(o),yn.nextSplash=o+12+Math.random()*16)}let Pt=null;const eu=Object.freeze({kumazemi:["cicadas",.82,.3],aburazemi:["cicadas",1.14,.24]}),rl=Object.freeze({frogs:.1,crickets:.08,birds:.1,higurashi:.09,gulls:.1,rain:.3});function Gf(){const i={};for(const c of Object.keys(rl))i[c]=de.createGain(),i[c].gain.value=0,i[c].connect(jt);const e=de.sampleRate*3,t=de.createBuffer(1,e,de.sampleRate),n=t.getChannelData(0);for(let c=0;c<e;c++)n[c]=Math.random()*2-1;const s=de.createBufferSource();s.buffer=t,s.loop=!0;const r=de.createBiquadFilter();r.type="highpass",r.frequency.value=900;const a=de.createBiquadFilter();a.type="lowpass",a.frequency.value=380;const o=de.createGain();o.gain.value=1.6,s.connect(r).connect(i.rain),s.connect(a).connect(o).connect(i.rain),s.start();const l=de.currentTime;return{bus:i,loops:{},next:{frogs:l+5,crickets:l+4,birds:l,higurashi:l+2,gulls:l+4},level:{},whistleFree:0}}function Rr(i,e,t,n,s,r,a="sine"){const o=de.createOscillator(),l=de.createGain();o.type=a,o.frequency.setValueAtTime(t,e),o.frequency.exponentialRampToValueAtTime(Math.max(20,n),e+s),l.gain.setValueAtTime(1e-4,e),l.gain.exponentialRampToValueAtTime(r,e+Math.min(.015,s/3)),l.gain.exponentialRampToValueAtTime(1e-4,e+s),o.connect(l).connect(i),o.start(e),o.stop(e+s+.02)}const tu={frogs(i,e){return Qc(de,i,e,"frogs")},crickets(i,e){return Qc(de,i,e)},birds(i,e){if(Math.random()<.6)for(let t=0;t<3;t++){const n=1700+Math.random()*1500;Rr(i,e+t*.17,n,n*(.8+Math.random()*.5),.14,.45)}else for(let t=0;t<6;t++)Rr(i,e+t*.05,4200+Math.random()*500,3900,.04,.3);return .7+Math.random()*2.6},higurashi(i,e){const t=10+Math.floor(Math.random()*5);for(let n=0;n<t;n++){const s=4300-n*45,r=.07+n*.006;Rr(i,e+n*r,s,s*.9,.05,.5*(1-n/(t+2)))}return 4+Math.random()*6},gulls(i,e){for(let t=0;t<1+Math.floor(Math.random()*3);t++)Rr(i,e+t*.42,1250+Math.random()*200,640,.34,.35,"sawtooth");return 5+Math.random()*10}},yi=Object.freeze({hz:350,prolonged:5,short:1,gap:1});function Wf(i,e,t,n){const s=.3*Math.max(.12,1-e/320),r=Math.max(de.currentTime+.05,n||0),a=de.createGain();a.gain.value=s;const o=de.createBiquadFilter();o.type="lowpass",o.frequency.value=2600;const l=de.createStereoPanner();l.pan.value=t,a.connect(o).connect(l).connect(jt);const c=i==="astern"?[0,1,2].map(h=>[h*(yi.short+yi.gap),yi.short]):[[0,yi.prolonged]];for(const[h,d]of c){const f=r+h;for(const[p,_]of[[yi.hz,.5],[yi.hz*1.008,.32],[yi.hz*2,.12]]){const g=de.createOscillator(),m=de.createGain();g.type="sawtooth",g.frequency.value=p,m.gain.setValueAtTime(0,f),m.gain.linearRampToValueAtTime(_,f+.12),m.gain.setValueAtTime(_,f+d-.18),m.gain.linearRampToValueAtTime(0,f+d),g.connect(m).connect(a),g.start(f),g.stop(f+d+.05)}}const u=c.at(-1);return r+u[0]+u[1]}const nu=Object.freeze({off:[0,.85],generators:[.06,.78],idle:[.12,.82],manoeuvring:[.2,.95],sea:[.27,1.12],emergency:[.08,.8]});function Xf(i,{minutes:e,rain:t,inside:n,paused:s,ferry:r}){const a=Math.max(0,Math.min(1,(-i.z-25)/25)),o=s?Object.fromEntries(Object.keys(rl).concat(Object.keys(eu)).map(c=>[c,0])):Ff({minutes:e,rain:t,inside:n,harbour:a});if(!Pt){if(!Object.values(o).some(c=>c>.01))return;Pt=Gf()}const l=de.currentTime;for(const[c,[u,h,d]]of Object.entries(eu)){const f=(o[c]||0)*d;if(!Pt.loops[c]&&f>.005){if(!Zn.has(u)){oc(u);continue}const p=de.createBufferSource(),_=de.createGain();p.buffer=Zn.get(u),p.loop=!0,p.playbackRate.value=h,_.gain.value=0,p.connect(_).connect(jt),p.start(0,Math.random()*p.buffer.duration),Pt.loops[c]={source:p,gain:_}}Pt.loops[c]?.gain.gain.setTargetAtTime(f,l,4)}for(const[c,u]of Object.entries(rl)){const h=(o[c]||0)*u;Pt.level[c]=h,Pt.bus[c].gain.setTargetAtTime(h,l,c==="rain"?2:4),tu[c]&&h>.004&&l>=Pt.next[c]&&(Pt.next[c]=l+tu[c](Pt.bus[c],l+.02))}if(r?.whistle&&!s){const c=r.whistle;for((Pt.whistleCount===void 0||c.count<Pt.whistleCount)&&(Pt.whistleCount=c.count);Pt.whistleCount<c.count;){Pt.whistleCount++;const u=c.log?.find(p=>p.n===Pt.whistleCount)||c,h=u.x-i.x,d=u.z-i.z,f=Math.hypot(h,d);Pt.whistleFree=Wf(u.kind,f,Math.max(-.8,Math.min(.8,h/Math.max(f,1)*.6)),Pt.whistleFree)+.8}}}const Kh={get context(){return de},stopSpeech(){if(Qa++,zi){try{zi.source.stop()}catch{}zi=null}},async speak(i){if(this.stopSpeech(),!vn||!de||!i||!/^[a-z0-9-]+$/.test(i))return;const e=Qa,t="voice/"+i;try{if(!Zn.has(t)){const n=await fetch(wn("audio/voices/"+i+".wav"));if(!n.ok)return;Zn.set(t,await de.decodeAudioData(await n.arrayBuffer()))}if(e!==Qa||!vn||document.hidden)return;zi=to(t),zi&&(zi.gain.gain.value=.9)}catch{}},setEnabled(i){vn=i,i||this.stopSpeech(),Bf(),jt&&jt.gain.setTargetAtTime(i?il*Ks:0,de.currentTime,.1)},duck(i=1){i=Math.max(0,Math.min(1,Number(i)||0)),i!==Ks&&(Ks=i,jt&&de&&jt.gain.setTargetAtTime(vn?il*Ks:0,de.currentTime,.25))},play(i,e=.5){if(!vn||!de)return;if(!Zn.has(i)){oc(i).then(n=>{n&&this.play(i,e)});return}const t=to(i);t&&(t.gain.gain.value=e)},step(i){this.play("steps-"+(i==="asphalt"?"asphalt":i==="wood"||i==="timber"?"wood":"stone"),i==="grass"?.13:.27)},update({player:i,yaw:e=0,minutes:t=1002,rain:n=!1,inside:s=!1,station:r=0,paused:a=!1,relax:o=!1,ferry:l=null}){if(!de)return;vn&&Vf(i,{inside:s,paused:a,relax:o});const[c,u]=nu[l?.engines]||nu.off,h=[["water",0,-54,.5,95],["engine",l?.x??6,l?.z??-42,c,40],["radio-"+r,-4,-15,.36,22]];Bi.get("engine")?.source.playbackRate.setTargetAtTime(u,de.currentTime,1.5),vn&&Xf(i,{minutes:t,rain:n,inside:s,paused:a,ferry:l});for(const f of["radio-0","radio-1","radio-2"])f!=="radio-"+r&&Bi.has(f)&&Bi.get(f).gain.gain.setTargetAtTime(0,de.currentTime,.12);for(const[f,p,_,g,m]of h){if(!Bi.has(f)&&!a&&g>0&&Math.hypot(p-i.x,_-i.z)<m){const w=to(f,!0);w&&Bi.set(f,w)}const b=Bi.get(f);if(!b)continue;const y=p-i.x,x=_-i.z,P=Math.hypot(y,x),M=a?0:g*Math.max(0,1-P/m)*(s?.24:1);b.gain.gain.setTargetAtTime(M,de.currentTime,.2),b.pan.pan.setTargetAtTime(Math.max(-.85,Math.min(.85,(y*Math.cos(e)-x*Math.sin(e))/Math.max(P,1))),de.currentTime,.2)}const d=Math.floor(t/8);d!==$a&&($a>=0&&!a&&this.play("train",.16),$a=d)},bells(i,e=.5){if(!vn||!de||de.state!=="running")return;const t=de.createGain();t.gain.value=e*.55;const n=de.createBiquadFilter();n.type="bandpass",n.frequency.value=1100,n.Q.value=.55,t.connect(n).connect(jt);const s=de.currentTime+.05;for(const[r,a]of i)for(const[o,l,c]of[[1,1,2.6],[2.76,.32,1.1],[5.4,.12,.5],[.5,.18,3.2]]){const u=de.createOscillator(),h=de.createGain();u.type="sine",u.frequency.value=r*o,h.gain.setValueAtTime(0,s+a),h.gain.linearRampToValueAtTime(l,s+a+.008),h.gain.exponentialRampToValueAtTime(5e-4,s+a+c),u.connect(h).connect(t),u.start(s+a),u.stop(s+a+c+.05)}},blip(i,e="sine",t=.06,{vibrato:n=0}={}){if(!vn||!de||de.state!=="running")return;const s=de.currentTime,r=de.createOscillator(),a=de.createGain();if(r.type=e,r.frequency.setValueAtTime(i,s),n>0){const o=de.createOscillator(),l=de.createGain();o.frequency.value=5,l.gain.value=i*.015*Math.min(1,n),o.connect(l).connect(r.frequency),o.start(s),o.stop(s+.07),o.onended=()=>{o.disconnect(),l.disconnect()}}a.gain.setValueAtTime(1e-4,s),a.gain.exponentialRampToValueAtTime(t,s+.006),a.gain.exponentialRampToValueAtTime(1e-4,s+.06),r.connect(a).connect(jt),r.start(s),r.stop(s+.07),r.onended=()=>{r.disconnect(),a.disconnect()}},get enabled(){return vn}};typeof document<"u"&&document.addEventListener("visibilitychange",()=>{de&&(document.hidden?(Kh.stopSpeech(),de.suspend().catch(()=>{})):vn&&de.resume().catch(()=>{}))});const lc="170",jf=0,iu=1,qf=2,Zh=1,Yf=2,Xn=3,$n=0,Zt=1,tn=2,pi=0,ds=1,Ea=2,su=3,ru=4,Kf=5,Pi=100,Zf=101,Jf=102,$f=103,Qf=104,ep=200,tp=201,np=202,ip=203,al=204,ol=205,sp=206,rp=207,ap=208,op=209,lp=210,cp=211,up=212,hp=213,dp=214,ll=0,cl=1,ul=2,xs=3,hl=4,dl=5,fl=6,pl=7,Jh=0,fp=1,pp=2,mi=0,mp=1,gp=2,_p=3,xp=4,vp=5,yp=6,bp=7,au="attached",Mp="detached",$h=300,vs=301,ys=302,ml=303,gl=304,Oa=306,fn=1e3,Pn=1001,Aa=1002,Ft=1003,Qh=1004,Zs=1005,xt=1006,ga=1007,nn=1008,Qn=1009,ed=1010,td=1011,rr=1012,cc=1013,Li=1014,Mn=1015,_r=1016,uc=1017,hc=1018,bs=1020,nd=35902,id=1021,sd=1022,Kt=1023,rd=1024,ad=1025,fs=1026,Ms=1027,dc=1028,fc=1029,od=1030,pc=1031,mc=1033,_a=33776,xa=33777,va=33778,ya=33779,_l=35840,xl=35841,vl=35842,yl=35843,bl=36196,Ml=37492,Sl=37496,wl=37808,Tl=37809,El=37810,Al=37811,Rl=37812,Cl=37813,Pl=37814,Il=37815,Ll=37816,Nl=37817,Dl=37818,Ul=37819,kl=37820,Ol=37821,ba=36492,Fl=36494,Bl=36495,ld=36283,zl=36284,Hl=36285,Vl=36286,Sp=2200,wp=2201,Tp=2202,ar=2300,or=2301,no=2302,os=2400,ls=2401,Ra=2402,gc=2500,Ep=2501,Ap=0,cd=1,Gl=2,Rp=3200,Cp=3201,Fa=0,Pp=1,Cn="",Qe="srgb",Wt="srgb-linear",Ba="linear",ct="srgb",Hi=7680,ou=519,Ip=512,Lp=513,Np=514,ud=515,Dp=516,Up=517,kp=518,Op=519,Wl=35044,s1=35048,lu="300 es",Kn=2e3,Ca=2001;class Ui{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;const n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;const s=this._listeners[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){if(this._listeners===void 0)return;const n=this._listeners[e.type];if(n!==void 0){e.target=this;const s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}}const Dt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let cu=1234567;const Qs=Math.PI/180,Ss=180/Math.PI;function hn(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Dt[i&255]+Dt[i>>8&255]+Dt[i>>16&255]+Dt[i>>24&255]+"-"+Dt[e&255]+Dt[e>>8&255]+"-"+Dt[e>>16&15|64]+Dt[e>>24&255]+"-"+Dt[t&63|128]+Dt[t>>8&255]+"-"+Dt[t>>16&255]+Dt[t>>24&255]+Dt[n&255]+Dt[n>>8&255]+Dt[n>>16&255]+Dt[n>>24&255]).toLowerCase()}function yt(i,e,t){return Math.max(e,Math.min(t,i))}function _c(i,e){return(i%e+e)%e}function Fp(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function Bp(i,e,t){return i!==e?(t-i)/(e-i):0}function er(i,e,t){return(1-t)*i+t*e}function zp(i,e,t,n){return er(i,e,1-Math.exp(-t*n))}function Hp(i,e=1){return e-Math.abs(_c(i,e*2)-e)}function Vp(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function Gp(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function Wp(i,e){return i+Math.floor(Math.random()*(e-i+1))}function Xp(i,e){return i+Math.random()*(e-i)}function jp(i){return i*(.5-Math.random())}function qp(i){i!==void 0&&(cu=i);let e=cu+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Yp(i){return i*Qs}function Kp(i){return i*Ss}function Zp(i){return(i&i-1)===0&&i!==0}function Jp(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function $p(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Qp(i,e,t,n,s){const r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+n)/2),u=a((e+n)/2),h=r((e-n)/2),d=a((e-n)/2),f=r((n-e)/2),p=a((n-e)/2);switch(s){case"XYX":i.set(o*u,l*h,l*d,o*c);break;case"YZY":i.set(l*d,o*u,l*h,o*c);break;case"ZXZ":i.set(l*h,l*d,o*u,o*c);break;case"XZX":i.set(o*u,l*p,l*f,o*c);break;case"YXY":i.set(l*f,o*u,l*p,o*c);break;case"ZYZ":i.set(l*p,l*f,o*u,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function bn(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function lt(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}const At={DEG2RAD:Qs,RAD2DEG:Ss,generateUUID:hn,clamp:yt,euclideanModulo:_c,mapLinear:Fp,inverseLerp:Bp,lerp:er,damp:zp,pingpong:Hp,smoothstep:Vp,smootherstep:Gp,randInt:Wp,randFloat:Xp,randFloatSpread:jp,seededRandom:qp,degToRad:Yp,radToDeg:Kp,isPowerOfTwo:Zp,ceilPowerOfTwo:Jp,floorPowerOfTwo:$p,setQuaternionFromProperEuler:Qp,normalize:lt,denormalize:bn};class ie{constructor(e=0,t=0){ie.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(yt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class je{constructor(e,t,n,s,r,a,o,l,c){je.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c)}set(e,t,n,s,r,a,o,l,c){const u=this.elements;return u[0]=e,u[1]=s,u[2]=o,u[3]=t,u[4]=r,u[5]=l,u[6]=n,u[7]=a,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],u=n[4],h=n[7],d=n[2],f=n[5],p=n[8],_=s[0],g=s[3],m=s[6],b=s[1],y=s[4],x=s[7],P=s[2],M=s[5],w=s[8];return r[0]=a*_+o*b+l*P,r[3]=a*g+o*y+l*M,r[6]=a*m+o*x+l*w,r[1]=c*_+u*b+h*P,r[4]=c*g+u*y+h*M,r[7]=c*m+u*x+h*w,r[2]=d*_+f*b+p*P,r[5]=d*g+f*y+p*M,r[8]=d*m+f*x+p*w,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8];return t*a*u-t*o*c-n*r*u+n*o*l+s*r*c-s*a*l}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8],h=u*a-o*c,d=o*l-u*r,f=c*r-a*l,p=t*h+n*d+s*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/p;return e[0]=h*_,e[1]=(s*c-u*n)*_,e[2]=(o*n-s*a)*_,e[3]=d*_,e[4]=(u*t-s*l)*_,e[5]=(s*r-o*t)*_,e[6]=f*_,e[7]=(n*l-c*t)*_,e[8]=(a*t-n*r)*_,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(io.makeScale(e,t)),this}rotate(e){return this.premultiply(io.makeRotation(-e)),this}translate(e,t){return this.premultiply(io.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const io=new je;function hd(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function lr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function em(){const i=lr("canvas");return i.style.display="block",i}const uu={};function Js(i){i in uu||(uu[i]=!0,console.warn(i))}function tm(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}function nm(i){const e=i.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function im(i){const e=i.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}const Ze={enabled:!0,workingColorSpace:Wt,spaces:{},convert:function(i,e,t){return this.enabled===!1||e===t||!e||!t||(this.spaces[e].transfer===ct&&(i.r=Jn(i.r),i.g=Jn(i.g),i.b=Jn(i.b)),this.spaces[e].primaries!==this.spaces[t].primaries&&(i.applyMatrix3(this.spaces[e].toXYZ),i.applyMatrix3(this.spaces[t].fromXYZ)),this.spaces[t].transfer===ct&&(i.r=ps(i.r),i.g=ps(i.g),i.b=ps(i.b))),i},fromWorkingColorSpace:function(i,e){return this.convert(i,this.workingColorSpace,e)},toWorkingColorSpace:function(i,e){return this.convert(i,e,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Cn?Ba:this.spaces[i].transfer},getLuminanceCoefficients:function(i,e=this.workingColorSpace){return i.fromArray(this.spaces[e].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,e,t){return i.copy(this.spaces[e].toXYZ).multiply(this.spaces[t].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}};function Jn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function ps(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}const hu=[.64,.33,.3,.6,.15,.06],du=[.2126,.7152,.0722],fu=[.3127,.329],pu=new je().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),mu=new je().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);Ze.define({[Wt]:{primaries:hu,whitePoint:fu,transfer:Ba,toXYZ:pu,fromXYZ:mu,luminanceCoefficients:du,workingColorSpaceConfig:{unpackColorSpace:Qe},outputColorSpaceConfig:{drawingBufferColorSpace:Qe}},[Qe]:{primaries:hu,whitePoint:fu,transfer:ct,toXYZ:pu,fromXYZ:mu,luminanceCoefficients:du,outputColorSpaceConfig:{drawingBufferColorSpace:Qe}}});let Vi;class sm{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Vi===void 0&&(Vi=lr("canvas")),Vi.width=e.width,Vi.height=e.height;const n=Vi.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=Vi}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=lr("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Jn(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Jn(t[n]/255)*255):t[n]=Jn(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let rm=0;class dd{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:rm++}),this.uuid=hn(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(so(s[a].image)):r.push(so(s[a]))}else r=so(s);n.url=r}return t||(e.images[this.uuid]=n),n}}function so(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?sm.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let am=0;class Tt extends Ui{constructor(e=Tt.DEFAULT_IMAGE,t=Tt.DEFAULT_MAPPING,n=Pn,s=Pn,r=xt,a=nn,o=Kt,l=Qn,c=Tt.DEFAULT_ANISOTROPY,u=Cn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:am++}),this.uuid=hn(),this.name="",this.source=new dd(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new ie(0,0),this.repeat=new ie(1,1),this.center=new ie(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new je,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==$h)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case fn:e.x=e.x-Math.floor(e.x);break;case Pn:e.x=e.x<0?0:1;break;case Aa:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case fn:e.y=e.y-Math.floor(e.y);break;case Pn:e.y=e.y<0?0:1;break;case Aa:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Tt.DEFAULT_IMAGE=null;Tt.DEFAULT_MAPPING=$h;Tt.DEFAULT_ANISOTROPY=1;class et{constructor(e=0,t=0,n=0,s=1){et.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r;const l=e.elements,c=l[0],u=l[4],h=l[8],d=l[1],f=l[5],p=l[9],_=l[2],g=l[6],m=l[10];if(Math.abs(u-d)<.01&&Math.abs(h-_)<.01&&Math.abs(p-g)<.01){if(Math.abs(u+d)<.1&&Math.abs(h+_)<.1&&Math.abs(p+g)<.1&&Math.abs(c+f+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const y=(c+1)/2,x=(f+1)/2,P=(m+1)/2,M=(u+d)/4,w=(h+_)/4,A=(p+g)/4;return y>x&&y>P?y<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(y),s=M/n,r=w/n):x>P?x<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(x),n=M/s,r=A/s):P<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(P),n=w/r,s=A/r),this.set(n,s,r,t),this}let b=Math.sqrt((g-p)*(g-p)+(h-_)*(h-_)+(d-u)*(d-u));return Math.abs(b)<.001&&(b=1),this.x=(g-p)/b,this.y=(h-_)/b,this.z=(d-u)/b,this.w=Math.acos((c+f+m-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class om extends Ui{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new et(0,0,e,t),this.scissorTest=!1,this.viewport=new et(0,0,e,t);const s={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:xt,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const r=new Tt(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];const a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let n=0,s=e.textures.length;n<s;n++)this.textures[n]=e.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;const t=Object.assign({},e.texture.image);return this.texture.source=new dd(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Ni extends om{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class fd extends Tt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Ft,this.minFilter=Ft,this.wrapR=Pn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class lm extends Tt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Ft,this.minFilter=Ft,this.wrapR=Pn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Sn{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let l=n[s+0],c=n[s+1],u=n[s+2],h=n[s+3];const d=r[a+0],f=r[a+1],p=r[a+2],_=r[a+3];if(o===0){e[t+0]=l,e[t+1]=c,e[t+2]=u,e[t+3]=h;return}if(o===1){e[t+0]=d,e[t+1]=f,e[t+2]=p,e[t+3]=_;return}if(h!==_||l!==d||c!==f||u!==p){let g=1-o;const m=l*d+c*f+u*p+h*_,b=m>=0?1:-1,y=1-m*m;if(y>Number.EPSILON){const P=Math.sqrt(y),M=Math.atan2(P,m*b);g=Math.sin(g*M)/P,o=Math.sin(o*M)/P}const x=o*b;if(l=l*g+d*x,c=c*g+f*x,u=u*g+p*x,h=h*g+_*x,g===1-o){const P=1/Math.sqrt(l*l+c*c+u*u+h*h);l*=P,c*=P,u*=P,h*=P}}e[t]=l,e[t+1]=c,e[t+2]=u,e[t+3]=h}static multiplyQuaternionsFlat(e,t,n,s,r,a){const o=n[s],l=n[s+1],c=n[s+2],u=n[s+3],h=r[a],d=r[a+1],f=r[a+2],p=r[a+3];return e[t]=o*p+u*h+l*f-c*d,e[t+1]=l*p+u*d+c*h-o*f,e[t+2]=c*p+u*f+o*d-l*h,e[t+3]=u*p-o*h-l*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),u=o(s/2),h=o(r/2),d=l(n/2),f=l(s/2),p=l(r/2);switch(a){case"XYZ":this._x=d*u*h+c*f*p,this._y=c*f*h-d*u*p,this._z=c*u*p+d*f*h,this._w=c*u*h-d*f*p;break;case"YXZ":this._x=d*u*h+c*f*p,this._y=c*f*h-d*u*p,this._z=c*u*p-d*f*h,this._w=c*u*h+d*f*p;break;case"ZXY":this._x=d*u*h-c*f*p,this._y=c*f*h+d*u*p,this._z=c*u*p+d*f*h,this._w=c*u*h-d*f*p;break;case"ZYX":this._x=d*u*h-c*f*p,this._y=c*f*h+d*u*p,this._z=c*u*p-d*f*h,this._w=c*u*h+d*f*p;break;case"YZX":this._x=d*u*h+c*f*p,this._y=c*f*h+d*u*p,this._z=c*u*p-d*f*h,this._w=c*u*h-d*f*p;break;case"XZY":this._x=d*u*h-c*f*p,this._y=c*f*h-d*u*p,this._z=c*u*p+d*f*h,this._w=c*u*h+d*f*p;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],u=t[6],h=t[10],d=n+o+h;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(u-l)*f,this._y=(r-c)*f,this._z=(a-s)*f}else if(n>o&&n>h){const f=2*Math.sqrt(1+n-o-h);this._w=(u-l)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+c)/f}else if(o>h){const f=2*Math.sqrt(1+o-n-h);this._w=(r-c)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(l+u)/f}else{const f=2*Math.sqrt(1+h-n-o);this._w=(a-s)/f,this._x=(r+c)/f,this._y=(l+u)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(yt(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,u=t._w;return this._x=n*u+a*o+s*c-r*l,this._y=s*u+a*l+r*o-n*c,this._z=r*u+a*c+n*l-s*o,this._w=a*u-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const n=this._x,s=this._y,r=this._z,a=this._w;let o=a*e._w+n*e._x+s*e._y+r*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;const l=1-o*o;if(l<=Number.EPSILON){const f=1-t;return this._w=f*a+t*this._w,this._x=f*n+t*this._x,this._y=f*s+t*this._y,this._z=f*r+t*this._z,this.normalize(),this}const c=Math.sqrt(l),u=Math.atan2(c,o),h=Math.sin((1-t)*u)/c,d=Math.sin(t*u)/c;return this._w=a*h+this._w*d,this._x=n*h+this._x*d,this._y=s*h+this._y*d,this._z=r*h+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class L{constructor(e=0,t=0,n=0){L.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(gu.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(gu.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){const t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*n),u=2*(o*t-r*s),h=2*(r*n-a*t);return this.x=t+l*c+a*h-o*u,this.y=n+l*u+o*c-r*h,this.z=s+l*h+r*u-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return ro.copy(this).projectOnVector(e),this.sub(ro)}reflect(e){return this.sub(ro.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(yt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const ro=new L,gu=new Sn;class Jt{constructor(e=new L(1/0,1/0,1/0),t=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(gn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(gn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=gn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,gn):gn.fromBufferAttribute(r,a),gn.applyMatrix4(e.matrixWorld),this.expandByPoint(gn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Cr.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Cr.copy(n.boundingBox)),Cr.applyMatrix4(e.matrixWorld),this.union(Cr)}const s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,gn),gn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Os),Pr.subVectors(this.max,Os),Gi.subVectors(e.a,Os),Wi.subVectors(e.b,Os),Xi.subVectors(e.c,Os),si.subVectors(Wi,Gi),ri.subVectors(Xi,Wi),bi.subVectors(Gi,Xi);let t=[0,-si.z,si.y,0,-ri.z,ri.y,0,-bi.z,bi.y,si.z,0,-si.x,ri.z,0,-ri.x,bi.z,0,-bi.x,-si.y,si.x,0,-ri.y,ri.x,0,-bi.y,bi.x,0];return!ao(t,Gi,Wi,Xi,Pr)||(t=[1,0,0,0,1,0,0,0,1],!ao(t,Gi,Wi,Xi,Pr))?!1:(Ir.crossVectors(si,ri),t=[Ir.x,Ir.y,Ir.z],ao(t,Gi,Wi,Xi,Pr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,gn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(gn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Bn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Bn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Bn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Bn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Bn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Bn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Bn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Bn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Bn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const Bn=[new L,new L,new L,new L,new L,new L,new L,new L],gn=new L,Cr=new Jt,Gi=new L,Wi=new L,Xi=new L,si=new L,ri=new L,bi=new L,Os=new L,Pr=new L,Ir=new L,Mi=new L;function ao(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Mi.fromArray(i,r);const o=s.x*Math.abs(Mi.x)+s.y*Math.abs(Mi.y)+s.z*Math.abs(Mi.z),l=e.dot(Mi),c=t.dot(Mi),u=n.dot(Mi);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>o)return!1}return!0}const cm=new Jt,Fs=new L,oo=new L;class Ln{constructor(e=new L,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):cm.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Fs.subVectors(e,this.center);const t=Fs.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Fs,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(oo.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Fs.copy(e.center).add(oo)),this.expandByPoint(Fs.copy(e.center).sub(oo))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}}const zn=new L,lo=new L,Lr=new L,ai=new L,co=new L,Nr=new L,uo=new L;class xr{constructor(e=new L,t=new L(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,zn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=zn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(zn.copy(this.origin).addScaledVector(this.direction,t),zn.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){lo.copy(e).add(t).multiplyScalar(.5),Lr.copy(t).sub(e).normalize(),ai.copy(this.origin).sub(lo);const r=e.distanceTo(t)*.5,a=-this.direction.dot(Lr),o=ai.dot(this.direction),l=-ai.dot(Lr),c=ai.lengthSq(),u=Math.abs(1-a*a);let h,d,f,p;if(u>0)if(h=a*l-o,d=a*o-l,p=r*u,h>=0)if(d>=-p)if(d<=p){const _=1/u;h*=_,d*=_,f=h*(h+a*d+2*o)+d*(a*h+d+2*l)+c}else d=r,h=Math.max(0,-(a*d+o)),f=-h*h+d*(d+2*l)+c;else d=-r,h=Math.max(0,-(a*d+o)),f=-h*h+d*(d+2*l)+c;else d<=-p?(h=Math.max(0,-(-a*r+o)),d=h>0?-r:Math.min(Math.max(-r,-l),r),f=-h*h+d*(d+2*l)+c):d<=p?(h=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(h=Math.max(0,-(a*r+o)),d=h>0?r:Math.min(Math.max(-r,-l),r),f=-h*h+d*(d+2*l)+c);else d=a>0?-r:r,h=Math.max(0,-(a*d+o)),f=-h*h+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(lo).addScaledVector(Lr,d),f}intersectSphere(e,t){zn.subVectors(e.center,this.origin);const n=zn.dot(this.direction),s=zn.dot(zn)-n*n,r=e.radius*e.radius;if(s>r)return null;const a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,l;const c=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,s=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,s=(e.min.x-d.x)*c),u>=0?(r=(e.min.y-d.y)*u,a=(e.max.y-d.y)*u):(r=(e.max.y-d.y)*u,a=(e.min.y-d.y)*u),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),h>=0?(o=(e.min.z-d.z)*h,l=(e.max.z-d.z)*h):(o=(e.max.z-d.z)*h,l=(e.min.z-d.z)*h),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,zn)!==null}intersectTriangle(e,t,n,s,r){co.subVectors(t,e),Nr.subVectors(n,e),uo.crossVectors(co,Nr);let a=this.direction.dot(uo),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;ai.subVectors(this.origin,e);const l=o*this.direction.dot(Nr.crossVectors(ai,Nr));if(l<0)return null;const c=o*this.direction.dot(co.cross(ai));if(c<0||l+c>a)return null;const u=-o*ai.dot(uo);return u<0?null:this.at(u/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Fe{constructor(e,t,n,s,r,a,o,l,c,u,h,d,f,p,_,g){Fe.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c,u,h,d,f,p,_,g)}set(e,t,n,s,r,a,o,l,c,u,h,d,f,p,_,g){const m=this.elements;return m[0]=e,m[4]=t,m[8]=n,m[12]=s,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=u,m[10]=h,m[14]=d,m[3]=f,m[7]=p,m[11]=_,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Fe().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,n=e.elements,s=1/ji.setFromMatrixColumn(e,0).length(),r=1/ji.setFromMatrixColumn(e,1).length(),a=1/ji.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),u=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){const d=a*u,f=a*h,p=o*u,_=o*h;t[0]=l*u,t[4]=-l*h,t[8]=c,t[1]=f+p*c,t[5]=d-_*c,t[9]=-o*l,t[2]=_-d*c,t[6]=p+f*c,t[10]=a*l}else if(e.order==="YXZ"){const d=l*u,f=l*h,p=c*u,_=c*h;t[0]=d+_*o,t[4]=p*o-f,t[8]=a*c,t[1]=a*h,t[5]=a*u,t[9]=-o,t[2]=f*o-p,t[6]=_+d*o,t[10]=a*l}else if(e.order==="ZXY"){const d=l*u,f=l*h,p=c*u,_=c*h;t[0]=d-_*o,t[4]=-a*h,t[8]=p+f*o,t[1]=f+p*o,t[5]=a*u,t[9]=_-d*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){const d=a*u,f=a*h,p=o*u,_=o*h;t[0]=l*u,t[4]=p*c-f,t[8]=d*c+_,t[1]=l*h,t[5]=_*c+d,t[9]=f*c-p,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){const d=a*l,f=a*c,p=o*l,_=o*c;t[0]=l*u,t[4]=_-d*h,t[8]=p*h+f,t[1]=h,t[5]=a*u,t[9]=-o*u,t[2]=-c*u,t[6]=f*h+p,t[10]=d-_*h}else if(e.order==="XZY"){const d=a*l,f=a*c,p=o*l,_=o*c;t[0]=l*u,t[4]=-h,t[8]=c*u,t[1]=d*h+_,t[5]=a*u,t[9]=f*h-p,t[2]=p*h-f,t[6]=o*u,t[10]=_*h+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(um,e,hm)}lookAt(e,t,n){const s=this.elements;return Qt.subVectors(e,t),Qt.lengthSq()===0&&(Qt.z=1),Qt.normalize(),oi.crossVectors(n,Qt),oi.lengthSq()===0&&(Math.abs(n.z)===1?Qt.x+=1e-4:Qt.z+=1e-4,Qt.normalize(),oi.crossVectors(n,Qt)),oi.normalize(),Dr.crossVectors(Qt,oi),s[0]=oi.x,s[4]=Dr.x,s[8]=Qt.x,s[1]=oi.y,s[5]=Dr.y,s[9]=Qt.y,s[2]=oi.z,s[6]=Dr.z,s[10]=Qt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],u=n[1],h=n[5],d=n[9],f=n[13],p=n[2],_=n[6],g=n[10],m=n[14],b=n[3],y=n[7],x=n[11],P=n[15],M=s[0],w=s[4],A=s[8],S=s[12],v=s[1],C=s[5],U=s[9],N=s[13],F=s[2],V=s[6],B=s[10],te=s[14],G=s[3],se=s[7],he=s[11],pe=s[15];return r[0]=a*M+o*v+l*F+c*G,r[4]=a*w+o*C+l*V+c*se,r[8]=a*A+o*U+l*B+c*he,r[12]=a*S+o*N+l*te+c*pe,r[1]=u*M+h*v+d*F+f*G,r[5]=u*w+h*C+d*V+f*se,r[9]=u*A+h*U+d*B+f*he,r[13]=u*S+h*N+d*te+f*pe,r[2]=p*M+_*v+g*F+m*G,r[6]=p*w+_*C+g*V+m*se,r[10]=p*A+_*U+g*B+m*he,r[14]=p*S+_*N+g*te+m*pe,r[3]=b*M+y*v+x*F+P*G,r[7]=b*w+y*C+x*V+P*se,r[11]=b*A+y*U+x*B+P*he,r[15]=b*S+y*N+x*te+P*pe,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],u=e[2],h=e[6],d=e[10],f=e[14],p=e[3],_=e[7],g=e[11],m=e[15];return p*(+r*l*h-s*c*h-r*o*d+n*c*d+s*o*f-n*l*f)+_*(+t*l*f-t*c*d+r*a*d-s*a*f+s*c*u-r*l*u)+g*(+t*c*h-t*o*f-r*a*h+n*a*f+r*o*u-n*c*u)+m*(-s*o*u-t*l*h+t*o*d+s*a*h-n*a*d+n*l*u)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8],h=e[9],d=e[10],f=e[11],p=e[12],_=e[13],g=e[14],m=e[15],b=h*g*c-_*d*c+_*l*f-o*g*f-h*l*m+o*d*m,y=p*d*c-u*g*c-p*l*f+a*g*f+u*l*m-a*d*m,x=u*_*c-p*h*c+p*o*f-a*_*f-u*o*m+a*h*m,P=p*h*l-u*_*l-p*o*d+a*_*d+u*o*g-a*h*g,M=t*b+n*y+s*x+r*P;if(M===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const w=1/M;return e[0]=b*w,e[1]=(_*d*r-h*g*r-_*s*f+n*g*f+h*s*m-n*d*m)*w,e[2]=(o*g*r-_*l*r+_*s*c-n*g*c-o*s*m+n*l*m)*w,e[3]=(h*l*r-o*d*r-h*s*c+n*d*c+o*s*f-n*l*f)*w,e[4]=y*w,e[5]=(u*g*r-p*d*r+p*s*f-t*g*f-u*s*m+t*d*m)*w,e[6]=(p*l*r-a*g*r-p*s*c+t*g*c+a*s*m-t*l*m)*w,e[7]=(a*d*r-u*l*r+u*s*c-t*d*c-a*s*f+t*l*f)*w,e[8]=x*w,e[9]=(p*h*r-u*_*r-p*n*f+t*_*f+u*n*m-t*h*m)*w,e[10]=(a*_*r-p*o*r+p*n*c-t*_*c-a*n*m+t*o*m)*w,e[11]=(u*o*r-a*h*r-u*n*c+t*h*c+a*n*f-t*o*f)*w,e[12]=P*w,e[13]=(u*_*s-p*h*s+p*n*d-t*_*d-u*n*g+t*h*g)*w,e[14]=(p*o*s-a*_*s-p*n*l+t*_*l+a*n*g-t*o*g)*w,e[15]=(a*h*s-u*o*s+u*n*l-t*h*l-a*n*d+t*o*d)*w,this}scale(e){const t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,l=e.z,c=r*a,u=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,u*o+n,u*l-s*a,0,c*l-s*o,u*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){const s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,u=a+a,h=o+o,d=r*c,f=r*u,p=r*h,_=a*u,g=a*h,m=o*h,b=l*c,y=l*u,x=l*h,P=n.x,M=n.y,w=n.z;return s[0]=(1-(_+m))*P,s[1]=(f+x)*P,s[2]=(p-y)*P,s[3]=0,s[4]=(f-x)*M,s[5]=(1-(d+m))*M,s[6]=(g+b)*M,s[7]=0,s[8]=(p+y)*w,s[9]=(g-b)*w,s[10]=(1-(d+_))*w,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){const s=this.elements;let r=ji.set(s[0],s[1],s[2]).length();const a=ji.set(s[4],s[5],s[6]).length(),o=ji.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],_n.copy(this);const c=1/r,u=1/a,h=1/o;return _n.elements[0]*=c,_n.elements[1]*=c,_n.elements[2]*=c,_n.elements[4]*=u,_n.elements[5]*=u,_n.elements[6]*=u,_n.elements[8]*=h,_n.elements[9]*=h,_n.elements[10]*=h,t.setFromRotationMatrix(_n),n.x=r,n.y=a,n.z=o,this}makePerspective(e,t,n,s,r,a,o=Kn){const l=this.elements,c=2*r/(t-e),u=2*r/(n-s),h=(t+e)/(t-e),d=(n+s)/(n-s);let f,p;if(o===Kn)f=-(a+r)/(a-r),p=-2*a*r/(a-r);else if(o===Ca)f=-a/(a-r),p=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=h,l[12]=0,l[1]=0,l[5]=u,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=p,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=Kn){const l=this.elements,c=1/(t-e),u=1/(n-s),h=1/(a-r),d=(t+e)*c,f=(n+s)*u;let p,_;if(o===Kn)p=(a+r)*h,_=-2*h;else if(o===Ca)p=r*h,_=-1*h;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-d,l[1]=0,l[5]=2*u,l[9]=0,l[13]=-f,l[2]=0,l[6]=0,l[10]=_,l[14]=-p,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}const ji=new L,_n=new Fe,um=new L(0,0,0),hm=new L(1,1,1),oi=new L,Dr=new L,Qt=new L,_u=new Fe,xu=new Sn;class In{constructor(e=0,t=0,n=0,s=In.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],u=s[9],h=s[2],d=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(yt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-yt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(yt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-yt(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(yt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-yt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-u,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return _u.makeRotationFromQuaternion(e),this.setFromRotationMatrix(_u,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return xu.setFromEuler(this),this.setFromQuaternion(xu,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}In.DEFAULT_ORDER="XYZ";class xc{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let dm=0;const vu=new L,qi=new Sn,Hn=new Fe,Ur=new L,Bs=new L,fm=new L,pm=new Sn,yu=new L(1,0,0),bu=new L(0,1,0),Mu=new L(0,0,1),Su={type:"added"},mm={type:"removed"},Yi={type:"childadded",child:null},ho={type:"childremoved",child:null};class at extends Ui{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:dm++}),this.uuid=hn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=at.DEFAULT_UP.clone();const e=new L,t=new In,n=new Sn,s=new L(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Fe},normalMatrix:{value:new je}}),this.matrix=new Fe,this.matrixWorld=new Fe,this.matrixAutoUpdate=at.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=at.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new xc,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return qi.setFromAxisAngle(e,t),this.quaternion.multiply(qi),this}rotateOnWorldAxis(e,t){return qi.setFromAxisAngle(e,t),this.quaternion.premultiply(qi),this}rotateX(e){return this.rotateOnAxis(yu,e)}rotateY(e){return this.rotateOnAxis(bu,e)}rotateZ(e){return this.rotateOnAxis(Mu,e)}translateOnAxis(e,t){return vu.copy(e).applyQuaternion(this.quaternion),this.position.add(vu.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(yu,e)}translateY(e){return this.translateOnAxis(bu,e)}translateZ(e){return this.translateOnAxis(Mu,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Hn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Ur.copy(e):Ur.set(e,t,n);const s=this.parent;this.updateWorldMatrix(!0,!1),Bs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Hn.lookAt(Bs,Ur,this.up):Hn.lookAt(Ur,Bs,this.up),this.quaternion.setFromRotationMatrix(Hn),s&&(Hn.extractRotation(s.matrixWorld),qi.setFromRotationMatrix(Hn),this.quaternion.premultiply(qi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Su),Yi.child=e,this.dispatchEvent(Yi),Yi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(mm),ho.child=e,this.dispatchEvent(ho),ho.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Hn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Hn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Hn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Su),Yi.child=e,this.dispatchEvent(Yi),Yi.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){const a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Bs,e,fm),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Bs,pm,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){const n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){const h=l[c];r(e.shapes,h)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){const o=a(e.geometries),l=a(e.materials),c=a(e.textures),u=a(e.images),h=a(e.shapes),d=a(e.skeletons),f=a(e.animations),p=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=s,n;function a(o){const l=[];for(const c in o){const u=o[c];delete u.metadata,l.push(u)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const s=e.children[n];this.add(s.clone())}return this}}at.DEFAULT_UP=new L(0,1,0);at.DEFAULT_MATRIX_AUTO_UPDATE=!0;at.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const xn=new L,Vn=new L,fo=new L,Gn=new L,Ki=new L,Zi=new L,wu=new L,po=new L,mo=new L,go=new L,_o=new et,xo=new et,vo=new et;class un{constructor(e=new L,t=new L,n=new L){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),xn.subVectors(e,t),s.cross(xn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){xn.subVectors(s,t),Vn.subVectors(n,t),fo.subVectors(e,t);const a=xn.dot(xn),o=xn.dot(Vn),l=xn.dot(fo),c=Vn.dot(Vn),u=Vn.dot(fo),h=a*c-o*o;if(h===0)return r.set(0,0,0),null;const d=1/h,f=(c*l-o*u)*d,p=(a*u-o*l)*d;return r.set(1-f-p,p,f)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Gn)===null?!1:Gn.x>=0&&Gn.y>=0&&Gn.x+Gn.y<=1}static getInterpolation(e,t,n,s,r,a,o,l){return this.getBarycoord(e,t,n,s,Gn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Gn.x),l.addScaledVector(a,Gn.y),l.addScaledVector(o,Gn.z),l)}static getInterpolatedAttribute(e,t,n,s,r,a){return _o.setScalar(0),xo.setScalar(0),vo.setScalar(0),_o.fromBufferAttribute(e,t),xo.fromBufferAttribute(e,n),vo.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(_o,r.x),a.addScaledVector(xo,r.y),a.addScaledVector(vo,r.z),a}static isFrontFacing(e,t,n,s){return xn.subVectors(n,t),Vn.subVectors(e,t),xn.cross(Vn).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return xn.subVectors(this.c,this.b),Vn.subVectors(this.a,this.b),xn.cross(Vn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return un.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return un.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return un.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return un.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return un.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,s=this.b,r=this.c;let a,o;Ki.subVectors(s,n),Zi.subVectors(r,n),po.subVectors(e,n);const l=Ki.dot(po),c=Zi.dot(po);if(l<=0&&c<=0)return t.copy(n);mo.subVectors(e,s);const u=Ki.dot(mo),h=Zi.dot(mo);if(u>=0&&h<=u)return t.copy(s);const d=l*h-u*c;if(d<=0&&l>=0&&u<=0)return a=l/(l-u),t.copy(n).addScaledVector(Ki,a);go.subVectors(e,r);const f=Ki.dot(go),p=Zi.dot(go);if(p>=0&&f<=p)return t.copy(r);const _=f*c-l*p;if(_<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Zi,o);const g=u*p-f*h;if(g<=0&&h-u>=0&&f-p>=0)return wu.subVectors(r,s),o=(h-u)/(h-u+(f-p)),t.copy(s).addScaledVector(wu,o);const m=1/(g+_+d);return a=_*m,o=d*m,t.copy(n).addScaledVector(Ki,a).addScaledVector(Zi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const pd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},li={h:0,s:0,l:0},kr={h:0,s:0,l:0};function yo(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}class Le{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Qe){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ze.toWorkingColorSpace(this,t),this}setRGB(e,t,n,s=Ze.workingColorSpace){return this.r=e,this.g=t,this.b=n,Ze.toWorkingColorSpace(this,s),this}setHSL(e,t,n,s=Ze.workingColorSpace){if(e=_c(e,1),t=yt(t,0,1),n=yt(n,0,1),t===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=yo(a,r,e+1/3),this.g=yo(a,r,e),this.b=yo(a,r,e-1/3)}return Ze.toWorkingColorSpace(this,s),this}setStyle(e,t=Qe){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Qe){const n=pd[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Jn(e.r),this.g=Jn(e.g),this.b=Jn(e.b),this}copyLinearToSRGB(e){return this.r=ps(e.r),this.g=ps(e.g),this.b=ps(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Qe){return Ze.fromWorkingColorSpace(Ut.copy(this),e),Math.round(yt(Ut.r*255,0,255))*65536+Math.round(yt(Ut.g*255,0,255))*256+Math.round(yt(Ut.b*255,0,255))}getHexString(e=Qe){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ze.workingColorSpace){Ze.fromWorkingColorSpace(Ut.copy(this),t);const n=Ut.r,s=Ut.g,r=Ut.b,a=Math.max(n,s,r),o=Math.min(n,s,r);let l,c;const u=(o+a)/2;if(o===a)l=0,c=0;else{const h=a-o;switch(c=u<=.5?h/(a+o):h/(2-a-o),a){case n:l=(s-r)/h+(s<r?6:0);break;case s:l=(r-n)/h+2;break;case r:l=(n-s)/h+4;break}l/=6}return e.h=l,e.s=c,e.l=u,e}getRGB(e,t=Ze.workingColorSpace){return Ze.fromWorkingColorSpace(Ut.copy(this),t),e.r=Ut.r,e.g=Ut.g,e.b=Ut.b,e}getStyle(e=Qe){Ze.fromWorkingColorSpace(Ut.copy(this),e);const t=Ut.r,n=Ut.g,s=Ut.b;return e!==Qe?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(li),this.setHSL(li.h+e,li.s+t,li.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(li),e.getHSL(kr);const n=er(li.h,kr.h,t),s=er(li.s,kr.s,t),r=er(li.l,kr.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Ut=new Le;Le.NAMES=pd;let gm=0;class sn extends Ui{static get type(){return"Material"}get type(){return this.constructor.type}set type(e){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:gm++}),this.uuid=hn(),this.name="",this.blending=ds,this.side=$n,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=al,this.blendDst=ol,this.blendEquation=Pi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Le(0,0,0),this.blendAlpha=0,this.depthFunc=xs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ou,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Hi,this.stencilZFail=Hi,this.stencilZPass=Hi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==ds&&(n.blending=this.blending),this.side!==$n&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==al&&(n.blendSrc=this.blendSrc),this.blendDst!==ol&&(n.blendDst=this.blendDst),this.blendEquation!==Pi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==xs&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==ou&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Hi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Hi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Hi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(t){const r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class Ot extends sn{static get type(){return"MeshBasicMaterial"}constructor(e){super(),this.isMeshBasicMaterial=!0,this.color=new Le(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new In,this.combine=Jh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const Yn=_m();function _m(){const i=new ArrayBuffer(4),e=new Float32Array(i),t=new Uint32Array(i),n=new Uint32Array(512),s=new Uint32Array(512);for(let l=0;l<256;++l){const c=l-127;c<-27?(n[l]=0,n[l|256]=32768,s[l]=24,s[l|256]=24):c<-14?(n[l]=1024>>-c-14,n[l|256]=1024>>-c-14|32768,s[l]=-c-1,s[l|256]=-c-1):c<=15?(n[l]=c+15<<10,n[l|256]=c+15<<10|32768,s[l]=13,s[l|256]=13):c<128?(n[l]=31744,n[l|256]=64512,s[l]=24,s[l|256]=24):(n[l]=31744,n[l|256]=64512,s[l]=13,s[l|256]=13)}const r=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,u=0;for(;(c&8388608)===0;)c<<=1,u-=8388608;c&=-8388609,u+=947912704,r[l]=c|u}for(let l=1024;l<2048;++l)r[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)a[l]=l<<23;a[31]=1199570944,a[32]=2147483648;for(let l=33;l<63;++l)a[l]=2147483648+(l-32<<23);a[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(o[l]=1024);return{floatView:e,uint32View:t,baseTable:n,shiftTable:s,mantissaTable:r,exponentTable:a,offsetTable:o}}function xm(i){Math.abs(i)>65504&&console.warn("THREE.DataUtils.toHalfFloat(): Value out of range."),i=yt(i,-65504,65504),Yn.floatView[0]=i;const e=Yn.uint32View[0],t=e>>23&511;return Yn.baseTable[t]+((e&8388607)>>Yn.shiftTable[t])}function vm(i){const e=i>>10;return Yn.uint32View[0]=Yn.mantissaTable[Yn.offsetTable[e]+(i&1023)]+Yn.exponentTable[e],Yn.floatView[0]}const r1={toHalfFloat:xm,fromHalfFloat:vm},bt=new L,Or=new ie;class vt{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Wl,this.updateRanges=[],this.gpuType=Mn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Or.fromBufferAttribute(this,t),Or.applyMatrix3(e),this.setXY(t,Or.x,Or.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)bt.fromBufferAttribute(this,t),bt.applyMatrix3(e),this.setXYZ(t,bt.x,bt.y,bt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)bt.fromBufferAttribute(this,t),bt.applyMatrix4(e),this.setXYZ(t,bt.x,bt.y,bt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)bt.fromBufferAttribute(this,t),bt.applyNormalMatrix(e),this.setXYZ(t,bt.x,bt.y,bt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)bt.fromBufferAttribute(this,t),bt.transformDirection(e),this.setXYZ(t,bt.x,bt.y,bt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=bn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=lt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=bn(t,this.array)),t}setX(e,t){return this.normalized&&(t=lt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=bn(t,this.array)),t}setY(e,t){return this.normalized&&(t=lt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=bn(t,this.array)),t}setZ(e,t){return this.normalized&&(t=lt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=bn(t,this.array)),t}setW(e,t){return this.normalized&&(t=lt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=lt(t,this.array),n=lt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=lt(t,this.array),n=lt(n,this.array),s=lt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=lt(t,this.array),n=lt(n,this.array),s=lt(s,this.array),r=lt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Wl&&(e.usage=this.usage),e}}class md extends vt{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class gd extends vt{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class Ve extends vt{constructor(e,t,n){super(new Float32Array(e),t,n)}}let ym=0;const an=new Fe,bo=new at,Ji=new L,en=new Jt,zs=new Jt,It=new L;class ft extends Ui{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ym++}),this.uuid=hn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(hd(e)?gd:md)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new je().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return an.makeRotationFromQuaternion(e),this.applyMatrix4(an),this}rotateX(e){return an.makeRotationX(e),this.applyMatrix4(an),this}rotateY(e){return an.makeRotationY(e),this.applyMatrix4(an),this}rotateZ(e){return an.makeRotationZ(e),this.applyMatrix4(an),this}translate(e,t,n){return an.makeTranslation(e,t,n),this.applyMatrix4(an),this}scale(e,t,n){return an.makeScale(e,t,n),this.applyMatrix4(an),this}lookAt(e){return bo.lookAt(e),bo.updateMatrix(),this.applyMatrix4(bo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ji).negate(),this.translate(Ji.x,Ji.y,Ji.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let s=0,r=e.length;s<r;s++){const a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Ve(n,3))}else{for(let n=0,s=t.count;n<s;n++){const r=e[n];t.setXYZ(n,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Jt);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){const r=t[n];en.setFromBufferAttribute(r),this.morphTargetsRelative?(It.addVectors(this.boundingBox.min,en.min),this.boundingBox.expandByPoint(It),It.addVectors(this.boundingBox.max,en.max),this.boundingBox.expandByPoint(It)):(this.boundingBox.expandByPoint(en.min),this.boundingBox.expandByPoint(en.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ln);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(e){const n=this.boundingSphere.center;if(en.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){const o=t[r];zs.setFromBufferAttribute(o),this.morphTargetsRelative?(It.addVectors(en.min,zs.min),en.expandByPoint(It),It.addVectors(en.max,zs.max),en.expandByPoint(It)):(en.expandByPoint(zs.min),en.expandByPoint(zs.max))}en.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)It.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(It));if(t)for(let r=0,a=t.length;r<a;r++){const o=t[r],l=this.morphTargetsRelative;for(let c=0,u=o.count;c<u;c++)It.fromBufferAttribute(o,c),l&&(Ji.fromBufferAttribute(e,c),It.add(Ji)),s=Math.max(s,n.distanceToSquared(It))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new vt(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),o=[],l=[];for(let A=0;A<n.count;A++)o[A]=new L,l[A]=new L;const c=new L,u=new L,h=new L,d=new ie,f=new ie,p=new ie,_=new L,g=new L;function m(A,S,v){c.fromBufferAttribute(n,A),u.fromBufferAttribute(n,S),h.fromBufferAttribute(n,v),d.fromBufferAttribute(r,A),f.fromBufferAttribute(r,S),p.fromBufferAttribute(r,v),u.sub(c),h.sub(c),f.sub(d),p.sub(d);const C=1/(f.x*p.y-p.x*f.y);isFinite(C)&&(_.copy(u).multiplyScalar(p.y).addScaledVector(h,-f.y).multiplyScalar(C),g.copy(h).multiplyScalar(f.x).addScaledVector(u,-p.x).multiplyScalar(C),o[A].add(_),o[S].add(_),o[v].add(_),l[A].add(g),l[S].add(g),l[v].add(g))}let b=this.groups;b.length===0&&(b=[{start:0,count:e.count}]);for(let A=0,S=b.length;A<S;++A){const v=b[A],C=v.start,U=v.count;for(let N=C,F=C+U;N<F;N+=3)m(e.getX(N+0),e.getX(N+1),e.getX(N+2))}const y=new L,x=new L,P=new L,M=new L;function w(A){P.fromBufferAttribute(s,A),M.copy(P);const S=o[A];y.copy(S),y.sub(P.multiplyScalar(P.dot(S))).normalize(),x.crossVectors(M,S);const C=x.dot(l[A])<0?-1:1;a.setXYZW(A,y.x,y.y,y.z,C)}for(let A=0,S=b.length;A<S;++A){const v=b[A],C=v.start,U=v.count;for(let N=C,F=C+U;N<F;N+=3)w(e.getX(N+0)),w(e.getX(N+1)),w(e.getX(N+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new vt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);const s=new L,r=new L,a=new L,o=new L,l=new L,c=new L,u=new L,h=new L;if(e)for(let d=0,f=e.count;d<f;d+=3){const p=e.getX(d+0),_=e.getX(d+1),g=e.getX(d+2);s.fromBufferAttribute(t,p),r.fromBufferAttribute(t,_),a.fromBufferAttribute(t,g),u.subVectors(a,r),h.subVectors(s,r),u.cross(h),o.fromBufferAttribute(n,p),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,g),o.add(u),l.add(u),c.add(u),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let d=0,f=t.count;d<f;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),u.subVectors(a,r),h.subVectors(s,r),u.cross(h),n.setXYZ(d+0,u.x,u.y,u.z),n.setXYZ(d+1,u.x,u.y,u.z),n.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)It.fromBufferAttribute(e,t),It.normalize(),e.setXYZ(t,It.x,It.y,It.z)}toNonIndexed(){function e(o,l){const c=o.array,u=o.itemSize,h=o.normalized,d=new c.constructor(l.length*u);let f=0,p=0;for(let _=0,g=l.length;_<g;_++){o.isInterleavedBufferAttribute?f=l[_]*o.data.stride+o.offset:f=l[_]*u;for(let m=0;m<u;m++)d[p++]=c[f++]}return new vt(d,u,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new ft,n=this.index.array,s=this.attributes;for(const o in s){const l=s[o],c=e(l,n);t.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let u=0,h=c.length;u<h;u++){const d=c[u],f=e(d,n);l.push(f)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const l in n){const c=n[l];e.data.attributes[l]=c.toJSON(e.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],u=[];for(let h=0,d=c.length;h<d;h++){const f=c[h];u.push(f.toJSON(e.data))}u.length>0&&(s[l]=u,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone(t));const s=e.attributes;for(const c in s){const u=s[c];this.setAttribute(c,u.clone(t))}const r=e.morphAttributes;for(const c in r){const u=[],h=r[c];for(let d=0,f=h.length;d<f;d++)u.push(h[d].clone(t));this.morphAttributes[c]=u}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let c=0,u=a.length;c<u;c++){const h=a[c];this.addGroup(h.start,h.count,h.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Tu=new Fe,Si=new xr,Fr=new Ln,Eu=new L,Br=new L,zr=new L,Hr=new L,Mo=new L,Vr=new L,Au=new L,Gr=new L;class He extends at{constructor(e=new ft,t=new Ot){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);const o=this.morphTargetInfluences;if(r&&o){Vr.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const u=o[l],h=r[l];u!==0&&(Mo.fromBufferAttribute(h,e),a?Vr.addScaledVector(Mo,u):Vr.addScaledVector(Mo.sub(t),u))}t.add(Vr)}return t}raycast(e,t){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Fr.copy(n.boundingSphere),Fr.applyMatrix4(r),Si.copy(e.ray).recast(e.near),!(Fr.containsPoint(Si.origin)===!1&&(Si.intersectSphere(Fr,Eu)===null||Si.origin.distanceToSquared(Eu)>(e.far-e.near)**2))&&(Tu.copy(r).invert(),Si.copy(e.ray).applyMatrix4(Tu),!(n.boundingBox!==null&&Si.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Si)))}_computeIntersections(e,t,n){let s;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,_=d.length;p<_;p++){const g=d[p],m=a[g.materialIndex],b=Math.max(g.start,f.start),y=Math.min(o.count,Math.min(g.start+g.count,f.start+f.count));for(let x=b,P=y;x<P;x+=3){const M=o.getX(x),w=o.getX(x+1),A=o.getX(x+2);s=Wr(this,m,e,n,c,u,h,M,w,A),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{const p=Math.max(0,f.start),_=Math.min(o.count,f.start+f.count);for(let g=p,m=_;g<m;g+=3){const b=o.getX(g),y=o.getX(g+1),x=o.getX(g+2);s=Wr(this,a,e,n,c,u,h,b,y,x),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,_=d.length;p<_;p++){const g=d[p],m=a[g.materialIndex],b=Math.max(g.start,f.start),y=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let x=b,P=y;x<P;x+=3){const M=x,w=x+1,A=x+2;s=Wr(this,m,e,n,c,u,h,M,w,A),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{const p=Math.max(0,f.start),_=Math.min(l.count,f.start+f.count);for(let g=p,m=_;g<m;g+=3){const b=g,y=g+1,x=g+2;s=Wr(this,a,e,n,c,u,h,b,y,x),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}}function bm(i,e,t,n,s,r,a,o){let l;if(e.side===Zt?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,e.side===$n,o),l===null)return null;Gr.copy(o),Gr.applyMatrix4(i.matrixWorld);const c=t.ray.origin.distanceTo(Gr);return c<t.near||c>t.far?null:{distance:c,point:Gr.clone(),object:i}}function Wr(i,e,t,n,s,r,a,o,l,c){i.getVertexPosition(o,Br),i.getVertexPosition(l,zr),i.getVertexPosition(c,Hr);const u=bm(i,e,t,n,Br,zr,Hr,Au);if(u){const h=new L;un.getBarycoord(Au,Br,zr,Hr,h),s&&(u.uv=un.getInterpolatedAttribute(s,o,l,c,h,new ie)),r&&(u.uv1=un.getInterpolatedAttribute(r,o,l,c,h,new ie)),a&&(u.normal=un.getInterpolatedAttribute(a,o,l,c,h,new L),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));const d={a:o,b:l,c,normal:new L,materialIndex:0};un.getNormal(Br,zr,Hr,d.normal),u.face=d,u.barycoord=h}return u}class wt extends ft{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};const o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],u=[],h=[];let d=0,f=0;p("z","y","x",-1,-1,n,t,e,a,r,0),p("z","y","x",1,-1,n,t,-e,a,r,1),p("x","z","y",1,1,e,n,t,s,a,2),p("x","z","y",1,-1,e,n,-t,s,a,3),p("x","y","z",1,-1,e,t,n,s,r,4),p("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Ve(c,3)),this.setAttribute("normal",new Ve(u,3)),this.setAttribute("uv",new Ve(h,2));function p(_,g,m,b,y,x,P,M,w,A,S){const v=x/w,C=P/A,U=x/2,N=P/2,F=M/2,V=w+1,B=A+1;let te=0,G=0;const se=new L;for(let he=0;he<B;he++){const pe=he*C-N;for(let Ue=0;Ue<V;Ue++){const Ge=Ue*v-U;se[_]=Ge*b,se[g]=pe*y,se[m]=F,c.push(se.x,se.y,se.z),se[_]=0,se[g]=0,se[m]=M>0?1:-1,u.push(se.x,se.y,se.z),h.push(Ue/w),h.push(1-he/A),te+=1}}for(let he=0;he<A;he++)for(let pe=0;pe<w;pe++){const Ue=d+pe+V*he,Ge=d+pe+V*(he+1),Y=d+(pe+1)+V*(he+1),z=d+(pe+1)+V*he;l.push(Ue,Ge,z),l.push(Ge,Y,z),G+=6}o.addGroup(f,G,S),f+=G,d+=te}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new wt(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function ws(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function Ht(i){const e={};for(let t=0;t<i.length;t++){const n=ws(i[t]);for(const s in n)e[s]=n[s]}return e}function Mm(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function _d(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ze.workingColorSpace}const Sm={clone:ws,merge:Ht};var wm=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Tm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class _i extends sn{static get type(){return"ShaderMaterial"}constructor(e){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=wm,this.fragmentShader=Tm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ws(e.uniforms),this.uniformsGroups=Mm(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}}class xd extends at{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Fe,this.projectionMatrix=new Fe,this.projectionMatrixInverse=new Fe,this.coordinateSystem=Kn}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const ci=new L,Ru=new ie,Cu=new ie;class qt extends xd{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=Ss*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Qs*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Ss*2*Math.atan(Math.tan(Qs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){ci.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(ci.x,ci.y).multiplyScalar(-e/ci.z),ci.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ci.x,ci.y).multiplyScalar(-e/ci.z)}getViewSize(e,t){return this.getViewBounds(e,Ru,Cu),t.subVectors(Cu,Ru)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(Qs*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const $i=-90,Qi=1;class Em extends at{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new qt($i,Qi,e,t);s.layers=this.layers,this.add(s);const r=new qt($i,Qi,e,t);r.layers=this.layers,this.add(r);const a=new qt($i,Qi,e,t);a.layers=this.layers,this.add(a);const o=new qt($i,Qi,e,t);o.layers=this.layers,this.add(o);const l=new qt($i,Qi,e,t);l.layers=this.layers,this.add(l);const c=new qt($i,Qi,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,l]=t;for(const c of t)this.remove(c);if(e===Kn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Ca)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,u]=this.children,h=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;const _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,a),e.setRenderTarget(n,2,s),e.render(t,o),e.setRenderTarget(n,3,s),e.render(t,l),e.setRenderTarget(n,4,s),e.render(t,c),n.texture.generateMipmaps=_,e.setRenderTarget(n,5,s),e.render(t,u),e.setRenderTarget(h,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}}class vd extends Tt{constructor(e,t,n,s,r,a,o,l,c,u){e=e!==void 0?e:[],t=t!==void 0?t:vs,super(e,t,n,s,r,a,o,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Am extends Ni{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new vd(s,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:xt}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new wt(5,5,5),r=new _i({name:"CubemapFromEquirect",uniforms:ws(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Zt,blending:pi});r.uniforms.tEquirect.value=t;const a=new He(s,r),o=t.minFilter;return t.minFilter===nn&&(t.minFilter=xt),new Em(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,n,s){const r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}}const So=new L,Rm=new L,Cm=new je;class Ri{constructor(e=new L(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const s=So.subVectors(n,t).cross(Rm.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const n=e.delta(So),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||Cm.getNormalMatrix(e),s=this.coplanarPoint(So).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const wi=new Ln,Xr=new L;class vc{constructor(e=new Ri,t=new Ri,n=new Ri,s=new Ri,r=new Ri,a=new Ri){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Kn){const n=this.planes,s=e.elements,r=s[0],a=s[1],o=s[2],l=s[3],c=s[4],u=s[5],h=s[6],d=s[7],f=s[8],p=s[9],_=s[10],g=s[11],m=s[12],b=s[13],y=s[14],x=s[15];if(n[0].setComponents(l-r,d-c,g-f,x-m).normalize(),n[1].setComponents(l+r,d+c,g+f,x+m).normalize(),n[2].setComponents(l+a,d+u,g+p,x+b).normalize(),n[3].setComponents(l-a,d-u,g-p,x-b).normalize(),n[4].setComponents(l-o,d-h,g-_,x-y).normalize(),t===Kn)n[5].setComponents(l+o,d+h,g+_,x+y).normalize();else if(t===Ca)n[5].setComponents(o,h,_,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),wi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),wi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(wi)}intersectsSprite(e){return wi.center.set(0,0,0),wi.radius=.7071067811865476,wi.applyMatrix4(e.matrixWorld),this.intersectsSphere(wi)}intersectsSphere(e){const t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const s=t[n];if(Xr.x=s.normal.x>0?e.max.x:e.min.x,Xr.y=s.normal.y>0?e.max.y:e.min.y,Xr.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Xr)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function yd(){let i=null,e=!1,t=null,n=null;function s(r,a){t(r,a),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Pm(i){const e=new WeakMap;function t(o,l){const c=o.array,u=o.usage,h=c.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,c,u),o.onUploadCallback();let f;if(c instanceof Float32Array)f=i.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=i.SHORT;else if(c instanceof Uint32Array)f=i.UNSIGNED_INT;else if(c instanceof Int32Array)f=i.INT;else if(c instanceof Int8Array)f=i.BYTE;else if(c instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:h}}function n(o,l,c){const u=l.array,h=l.updateRanges;if(i.bindBuffer(c,o),h.length===0)i.bufferSubData(c,0,u);else{h.sort((f,p)=>f.start-p.start);let d=0;for(let f=1;f<h.length;f++){const p=h[d],_=h[f];_.start<=p.start+p.count+1?p.count=Math.max(p.count,_.start+_.count-p.start):(++d,h[d]=_)}h.length=d+1;for(let f=0,p=h.length;f<p;f++){const _=h[f];i.bufferSubData(c,_.start*u.BYTES_PER_ELEMENT,u,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=e.get(o);l&&(i.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const u=e.get(o);(!u||u.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}class Gt extends ft{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};const r=e/2,a=t/2,o=Math.floor(n),l=Math.floor(s),c=o+1,u=l+1,h=e/o,d=t/l,f=[],p=[],_=[],g=[];for(let m=0;m<u;m++){const b=m*d-a;for(let y=0;y<c;y++){const x=y*h-r;p.push(x,-b,0),_.push(0,0,1),g.push(y/o),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let b=0;b<o;b++){const y=b+c*m,x=b+c*(m+1),P=b+1+c*(m+1),M=b+1+c*m;f.push(y,x,M),f.push(x,P,M)}this.setIndex(f),this.setAttribute("position",new Ve(p,3)),this.setAttribute("normal",new Ve(_,3)),this.setAttribute("uv",new Ve(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Gt(e.width,e.height,e.widthSegments,e.heightSegments)}}var Im=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Lm=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Nm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Dm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Um=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,km=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Om=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Fm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Bm=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,zm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Hm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Vm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Gm=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Wm=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Xm=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,jm=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,qm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Ym=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Km=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Zm=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Jm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,$m=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Qm=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,eg=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,tg=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,ng=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,ig=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,sg=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,rg=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,ag=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,og="gl_FragColor = linearToOutputTexel( gl_FragColor );",lg=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,cg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,ug=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,hg=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,dg=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,fg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,pg=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,mg=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,gg=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,_g=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,xg=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,vg=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,yg=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,bg=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Mg=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Sg=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,wg=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Tg=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Eg=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Ag=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Rg=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Cg=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Pg=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Ig=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Lg=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Ng=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Dg=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ug=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,kg=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Og=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Fg=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Bg=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,zg=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Hg=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Vg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Gg=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Wg=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Xg=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,jg=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,qg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Yg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Kg=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Zg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Jg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,$g=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Qg=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,e0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,t0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,n0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,i0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,s0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,r0=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,a0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,o0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,l0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,c0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,u0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,h0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,d0=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,f0=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,p0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,m0=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,g0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,_0=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,x0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,v0=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,y0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,b0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,M0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,S0=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,w0=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,T0=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,E0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,A0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,R0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,C0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const P0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,I0=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,L0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,N0=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,D0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,U0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,k0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,O0=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,F0=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,B0=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,z0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,H0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,V0=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,G0=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,W0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,X0=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,j0=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,q0=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Y0=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,K0=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Z0=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,J0=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,$0=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Q0=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,e_=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,t_=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,n_=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,i_=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,s_=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,r_=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,a_=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,o_=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,l_=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,c_=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ze={alphahash_fragment:Im,alphahash_pars_fragment:Lm,alphamap_fragment:Nm,alphamap_pars_fragment:Dm,alphatest_fragment:Um,alphatest_pars_fragment:km,aomap_fragment:Om,aomap_pars_fragment:Fm,batching_pars_vertex:Bm,batching_vertex:zm,begin_vertex:Hm,beginnormal_vertex:Vm,bsdfs:Gm,iridescence_fragment:Wm,bumpmap_pars_fragment:Xm,clipping_planes_fragment:jm,clipping_planes_pars_fragment:qm,clipping_planes_pars_vertex:Ym,clipping_planes_vertex:Km,color_fragment:Zm,color_pars_fragment:Jm,color_pars_vertex:$m,color_vertex:Qm,common:eg,cube_uv_reflection_fragment:tg,defaultnormal_vertex:ng,displacementmap_pars_vertex:ig,displacementmap_vertex:sg,emissivemap_fragment:rg,emissivemap_pars_fragment:ag,colorspace_fragment:og,colorspace_pars_fragment:lg,envmap_fragment:cg,envmap_common_pars_fragment:ug,envmap_pars_fragment:hg,envmap_pars_vertex:dg,envmap_physical_pars_fragment:Sg,envmap_vertex:fg,fog_vertex:pg,fog_pars_vertex:mg,fog_fragment:gg,fog_pars_fragment:_g,gradientmap_pars_fragment:xg,lightmap_pars_fragment:vg,lights_lambert_fragment:yg,lights_lambert_pars_fragment:bg,lights_pars_begin:Mg,lights_toon_fragment:wg,lights_toon_pars_fragment:Tg,lights_phong_fragment:Eg,lights_phong_pars_fragment:Ag,lights_physical_fragment:Rg,lights_physical_pars_fragment:Cg,lights_fragment_begin:Pg,lights_fragment_maps:Ig,lights_fragment_end:Lg,logdepthbuf_fragment:Ng,logdepthbuf_pars_fragment:Dg,logdepthbuf_pars_vertex:Ug,logdepthbuf_vertex:kg,map_fragment:Og,map_pars_fragment:Fg,map_particle_fragment:Bg,map_particle_pars_fragment:zg,metalnessmap_fragment:Hg,metalnessmap_pars_fragment:Vg,morphinstance_vertex:Gg,morphcolor_vertex:Wg,morphnormal_vertex:Xg,morphtarget_pars_vertex:jg,morphtarget_vertex:qg,normal_fragment_begin:Yg,normal_fragment_maps:Kg,normal_pars_fragment:Zg,normal_pars_vertex:Jg,normal_vertex:$g,normalmap_pars_fragment:Qg,clearcoat_normal_fragment_begin:e0,clearcoat_normal_fragment_maps:t0,clearcoat_pars_fragment:n0,iridescence_pars_fragment:i0,opaque_fragment:s0,packing:r0,premultiplied_alpha_fragment:a0,project_vertex:o0,dithering_fragment:l0,dithering_pars_fragment:c0,roughnessmap_fragment:u0,roughnessmap_pars_fragment:h0,shadowmap_pars_fragment:d0,shadowmap_pars_vertex:f0,shadowmap_vertex:p0,shadowmask_pars_fragment:m0,skinbase_vertex:g0,skinning_pars_vertex:_0,skinning_vertex:x0,skinnormal_vertex:v0,specularmap_fragment:y0,specularmap_pars_fragment:b0,tonemapping_fragment:M0,tonemapping_pars_fragment:S0,transmission_fragment:w0,transmission_pars_fragment:T0,uv_pars_fragment:E0,uv_pars_vertex:A0,uv_vertex:R0,worldpos_vertex:C0,background_vert:P0,background_frag:I0,backgroundCube_vert:L0,backgroundCube_frag:N0,cube_vert:D0,cube_frag:U0,depth_vert:k0,depth_frag:O0,distanceRGBA_vert:F0,distanceRGBA_frag:B0,equirect_vert:z0,equirect_frag:H0,linedashed_vert:V0,linedashed_frag:G0,meshbasic_vert:W0,meshbasic_frag:X0,meshlambert_vert:j0,meshlambert_frag:q0,meshmatcap_vert:Y0,meshmatcap_frag:K0,meshnormal_vert:Z0,meshnormal_frag:J0,meshphong_vert:$0,meshphong_frag:Q0,meshphysical_vert:e_,meshphysical_frag:t_,meshtoon_vert:n_,meshtoon_frag:i_,points_vert:s_,points_frag:r_,shadow_vert:a_,shadow_frag:o_,sprite_vert:l_,sprite_frag:c_},me={common:{diffuse:{value:new Le(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new je},alphaMap:{value:null},alphaMapTransform:{value:new je},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new je}},envmap:{envMap:{value:null},envMapRotation:{value:new je},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new je}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new je}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new je},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new je},normalScale:{value:new ie(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new je},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new je}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new je}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new je}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Le(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Le(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new je},alphaTest:{value:0},uvTransform:{value:new je}},sprite:{diffuse:{value:new Le(16777215)},opacity:{value:1},center:{value:new ie(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new je},alphaMap:{value:null},alphaMapTransform:{value:new je},alphaTest:{value:0}}},Rn={basic:{uniforms:Ht([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.fog]),vertexShader:ze.meshbasic_vert,fragmentShader:ze.meshbasic_frag},lambert:{uniforms:Ht([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new Le(0)}}]),vertexShader:ze.meshlambert_vert,fragmentShader:ze.meshlambert_frag},phong:{uniforms:Ht([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new Le(0)},specular:{value:new Le(1118481)},shininess:{value:30}}]),vertexShader:ze.meshphong_vert,fragmentShader:ze.meshphong_frag},standard:{uniforms:Ht([me.common,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.roughnessmap,me.metalnessmap,me.fog,me.lights,{emissive:{value:new Le(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ze.meshphysical_vert,fragmentShader:ze.meshphysical_frag},toon:{uniforms:Ht([me.common,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.gradientmap,me.fog,me.lights,{emissive:{value:new Le(0)}}]),vertexShader:ze.meshtoon_vert,fragmentShader:ze.meshtoon_frag},matcap:{uniforms:Ht([me.common,me.bumpmap,me.normalmap,me.displacementmap,me.fog,{matcap:{value:null}}]),vertexShader:ze.meshmatcap_vert,fragmentShader:ze.meshmatcap_frag},points:{uniforms:Ht([me.points,me.fog]),vertexShader:ze.points_vert,fragmentShader:ze.points_frag},dashed:{uniforms:Ht([me.common,me.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ze.linedashed_vert,fragmentShader:ze.linedashed_frag},depth:{uniforms:Ht([me.common,me.displacementmap]),vertexShader:ze.depth_vert,fragmentShader:ze.depth_frag},normal:{uniforms:Ht([me.common,me.bumpmap,me.normalmap,me.displacementmap,{opacity:{value:1}}]),vertexShader:ze.meshnormal_vert,fragmentShader:ze.meshnormal_frag},sprite:{uniforms:Ht([me.sprite,me.fog]),vertexShader:ze.sprite_vert,fragmentShader:ze.sprite_frag},background:{uniforms:{uvTransform:{value:new je},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ze.background_vert,fragmentShader:ze.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new je}},vertexShader:ze.backgroundCube_vert,fragmentShader:ze.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ze.cube_vert,fragmentShader:ze.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ze.equirect_vert,fragmentShader:ze.equirect_frag},distanceRGBA:{uniforms:Ht([me.common,me.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ze.distanceRGBA_vert,fragmentShader:ze.distanceRGBA_frag},shadow:{uniforms:Ht([me.lights,me.fog,{color:{value:new Le(0)},opacity:{value:1}}]),vertexShader:ze.shadow_vert,fragmentShader:ze.shadow_frag}};Rn.physical={uniforms:Ht([Rn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new je},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new je},clearcoatNormalScale:{value:new ie(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new je},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new je},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new je},sheen:{value:0},sheenColor:{value:new Le(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new je},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new je},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new je},transmissionSamplerSize:{value:new ie},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new je},attenuationDistance:{value:0},attenuationColor:{value:new Le(0)},specularColor:{value:new Le(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new je},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new je},anisotropyVector:{value:new ie},anisotropyMap:{value:null},anisotropyMapTransform:{value:new je}}]),vertexShader:ze.meshphysical_vert,fragmentShader:ze.meshphysical_frag};const jr={r:0,b:0,g:0},Ti=new In,u_=new Fe;function h_(i,e,t,n,s,r,a){const o=new Le(0);let l=r===!0?0:1,c,u,h=null,d=0,f=null;function p(b){let y=b.isScene===!0?b.background:null;return y&&y.isTexture&&(y=(b.backgroundBlurriness>0?t:e).get(y)),y}function _(b){let y=!1;const x=p(b);x===null?m(o,l):x&&x.isColor&&(m(x,1),y=!0);const P=i.xr.getEnvironmentBlendMode();P==="additive"?n.buffers.color.setClear(0,0,0,1,a):P==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||y)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function g(b,y){const x=p(y);x&&(x.isCubeTexture||x.mapping===Oa)?(u===void 0&&(u=new He(new wt(1,1,1),new _i({name:"BackgroundCubeMaterial",uniforms:ws(Rn.backgroundCube.uniforms),vertexShader:Rn.backgroundCube.vertexShader,fragmentShader:Rn.backgroundCube.fragmentShader,side:Zt,depthTest:!1,depthWrite:!1,fog:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(P,M,w){this.matrixWorld.copyPosition(w.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(u)),Ti.copy(y.backgroundRotation),Ti.x*=-1,Ti.y*=-1,Ti.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(Ti.y*=-1,Ti.z*=-1),u.material.uniforms.envMap.value=x,u.material.uniforms.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(u_.makeRotationFromEuler(Ti)),u.material.toneMapped=Ze.getTransfer(x.colorSpace)!==ct,(h!==x||d!==x.version||f!==i.toneMapping)&&(u.material.needsUpdate=!0,h=x,d=x.version,f=i.toneMapping),u.layers.enableAll(),b.unshift(u,u.geometry,u.material,0,0,null)):x&&x.isTexture&&(c===void 0&&(c=new He(new Gt(2,2),new _i({name:"BackgroundMaterial",uniforms:ws(Rn.background.uniforms),vertexShader:Rn.background.vertexShader,fragmentShader:Rn.background.fragmentShader,side:$n,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=x,c.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,c.material.toneMapped=Ze.getTransfer(x.colorSpace)!==ct,x.matrixAutoUpdate===!0&&x.updateMatrix(),c.material.uniforms.uvTransform.value.copy(x.matrix),(h!==x||d!==x.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,h=x,d=x.version,f=i.toneMapping),c.layers.enableAll(),b.unshift(c,c.geometry,c.material,0,0,null))}function m(b,y){b.getRGB(jr,_d(i)),n.buffers.color.setClear(jr.r,jr.g,jr.b,y,a)}return{getClearColor:function(){return o},setClearColor:function(b,y=1){o.set(b),l=y,m(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(b){l=b,m(o,l)},render:_,addToRenderList:g}}function d_(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null);let r=s,a=!1;function o(v,C,U,N,F){let V=!1;const B=h(N,U,C);r!==B&&(r=B,c(r.object)),V=f(v,N,U,F),V&&p(v,N,U,F),F!==null&&e.update(F,i.ELEMENT_ARRAY_BUFFER),(V||a)&&(a=!1,x(v,C,U,N),F!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(F).buffer))}function l(){return i.createVertexArray()}function c(v){return i.bindVertexArray(v)}function u(v){return i.deleteVertexArray(v)}function h(v,C,U){const N=U.wireframe===!0;let F=n[v.id];F===void 0&&(F={},n[v.id]=F);let V=F[C.id];V===void 0&&(V={},F[C.id]=V);let B=V[N];return B===void 0&&(B=d(l()),V[N]=B),B}function d(v){const C=[],U=[],N=[];for(let F=0;F<t;F++)C[F]=0,U[F]=0,N[F]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:C,enabledAttributes:U,attributeDivisors:N,object:v,attributes:{},index:null}}function f(v,C,U,N){const F=r.attributes,V=C.attributes;let B=0;const te=U.getAttributes();for(const G in te)if(te[G].location>=0){const he=F[G];let pe=V[G];if(pe===void 0&&(G==="instanceMatrix"&&v.instanceMatrix&&(pe=v.instanceMatrix),G==="instanceColor"&&v.instanceColor&&(pe=v.instanceColor)),he===void 0||he.attribute!==pe||pe&&he.data!==pe.data)return!0;B++}return r.attributesNum!==B||r.index!==N}function p(v,C,U,N){const F={},V=C.attributes;let B=0;const te=U.getAttributes();for(const G in te)if(te[G].location>=0){let he=V[G];he===void 0&&(G==="instanceMatrix"&&v.instanceMatrix&&(he=v.instanceMatrix),G==="instanceColor"&&v.instanceColor&&(he=v.instanceColor));const pe={};pe.attribute=he,he&&he.data&&(pe.data=he.data),F[G]=pe,B++}r.attributes=F,r.attributesNum=B,r.index=N}function _(){const v=r.newAttributes;for(let C=0,U=v.length;C<U;C++)v[C]=0}function g(v){m(v,0)}function m(v,C){const U=r.newAttributes,N=r.enabledAttributes,F=r.attributeDivisors;U[v]=1,N[v]===0&&(i.enableVertexAttribArray(v),N[v]=1),F[v]!==C&&(i.vertexAttribDivisor(v,C),F[v]=C)}function b(){const v=r.newAttributes,C=r.enabledAttributes;for(let U=0,N=C.length;U<N;U++)C[U]!==v[U]&&(i.disableVertexAttribArray(U),C[U]=0)}function y(v,C,U,N,F,V,B){B===!0?i.vertexAttribIPointer(v,C,U,F,V):i.vertexAttribPointer(v,C,U,N,F,V)}function x(v,C,U,N){_();const F=N.attributes,V=U.getAttributes(),B=C.defaultAttributeValues;for(const te in V){const G=V[te];if(G.location>=0){let se=F[te];if(se===void 0&&(te==="instanceMatrix"&&v.instanceMatrix&&(se=v.instanceMatrix),te==="instanceColor"&&v.instanceColor&&(se=v.instanceColor)),se!==void 0){const he=se.normalized,pe=se.itemSize,Ue=e.get(se);if(Ue===void 0)continue;const Ge=Ue.buffer,Y=Ue.type,z=Ue.bytesPerElement,$=Y===i.INT||Y===i.UNSIGNED_INT||se.gpuType===cc;if(se.isInterleavedBufferAttribute){const K=se.data,Q=K.stride,Me=se.offset;if(K.isInstancedInterleavedBuffer){for(let oe=0;oe<G.locationSize;oe++)m(G.location+oe,K.meshPerAttribute);v.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=K.meshPerAttribute*K.count)}else for(let oe=0;oe<G.locationSize;oe++)g(G.location+oe);i.bindBuffer(i.ARRAY_BUFFER,Ge);for(let oe=0;oe<G.locationSize;oe++)y(G.location+oe,pe/G.locationSize,Y,he,Q*z,(Me+pe/G.locationSize*oe)*z,$)}else{if(se.isInstancedBufferAttribute){for(let K=0;K<G.locationSize;K++)m(G.location+K,se.meshPerAttribute);v.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=se.meshPerAttribute*se.count)}else for(let K=0;K<G.locationSize;K++)g(G.location+K);i.bindBuffer(i.ARRAY_BUFFER,Ge);for(let K=0;K<G.locationSize;K++)y(G.location+K,pe/G.locationSize,Y,he,pe*z,pe/G.locationSize*K*z,$)}}else if(B!==void 0){const he=B[te];if(he!==void 0)switch(he.length){case 2:i.vertexAttrib2fv(G.location,he);break;case 3:i.vertexAttrib3fv(G.location,he);break;case 4:i.vertexAttrib4fv(G.location,he);break;default:i.vertexAttrib1fv(G.location,he)}}}}b()}function P(){A();for(const v in n){const C=n[v];for(const U in C){const N=C[U];for(const F in N)u(N[F].object),delete N[F];delete C[U]}delete n[v]}}function M(v){if(n[v.id]===void 0)return;const C=n[v.id];for(const U in C){const N=C[U];for(const F in N)u(N[F].object),delete N[F];delete C[U]}delete n[v.id]}function w(v){for(const C in n){const U=n[C];if(U[v.id]===void 0)continue;const N=U[v.id];for(const F in N)u(N[F].object),delete N[F];delete U[v.id]}}function A(){S(),a=!0,r!==s&&(r=s,c(r.object))}function S(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:A,resetDefaultState:S,dispose:P,releaseStatesOfGeometry:M,releaseStatesOfProgram:w,initAttributes:_,enableAttribute:g,disableUnusedAttributes:b}}function f_(i,e,t){let n;function s(c){n=c}function r(c,u){i.drawArrays(n,c,u),t.update(u,n,1)}function a(c,u,h){h!==0&&(i.drawArraysInstanced(n,c,u,h),t.update(u,n,h))}function o(c,u,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,u,0,h);let f=0;for(let p=0;p<h;p++)f+=u[p];t.update(f,n,1)}function l(c,u,h,d){if(h===0)return;const f=e.get("WEBGL_multi_draw");if(f===null)for(let p=0;p<c.length;p++)a(c[p],u[p],d[p]);else{f.multiDrawArraysInstancedWEBGL(n,c,0,u,0,d,0,h);let p=0;for(let _=0;_<h;_++)p+=u[_]*d[_];t.update(p,n,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function p_(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const w=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(w.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(w){return!(w!==Kt&&n.convert(w)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(w){const A=w===_r&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(w!==Qn&&n.convert(w)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&w!==Mn&&!A)}function l(w){if(w==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";w="mediump"}return w==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const u=l(c);u!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);const h=t.logarithmicDepthBuffer===!0,d=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),b=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),y=i.getParameter(i.MAX_VARYING_VECTORS),x=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),P=p>0,M=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:h,reverseDepthBuffer:d,maxTextures:f,maxVertexTextures:p,maxTextureSize:_,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:b,maxVaryings:y,maxFragmentUniforms:x,vertexTextures:P,maxSamples:M}}function m_(i){const e=this;let t=null,n=0,s=!1,r=!1;const a=new Ri,o=new je,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,d){const f=h.length!==0||d||n!==0||s;return s=d,n=h.length,f},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,d){t=u(h,d,0)},this.setState=function(h,d,f){const p=h.clippingPlanes,_=h.clipIntersection,g=h.clipShadows,m=i.get(h);if(!s||p===null||p.length===0||r&&!g)r?u(null):c();else{const b=r?0:n,y=b*4;let x=m.clippingState||null;l.value=x,x=u(p,d,y,f);for(let P=0;P!==y;++P)x[P]=t[P];m.clippingState=x,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=b}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function u(h,d,f,p){const _=h!==null?h.length:0;let g=null;if(_!==0){if(g=l.value,p!==!0||g===null){const m=f+_*4,b=d.matrixWorldInverse;o.getNormalMatrix(b),(g===null||g.length<m)&&(g=new Float32Array(m));for(let y=0,x=f;y!==_;++y,x+=4)a.copy(h[y]).applyMatrix4(b,o),a.normal.toArray(g,x),g[x+3]=a.constant}l.value=g,l.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,g}}function g_(i){let e=new WeakMap;function t(a,o){return o===ml?a.mapping=vs:o===gl&&(a.mapping=ys),a}function n(a){if(a&&a.isTexture){const o=a.mapping;if(o===ml||o===gl)if(e.has(a)){const l=e.get(a).texture;return t(l,a.mapping)}else{const l=a.image;if(l&&l.height>0){const c=new Am(l.height);return c.fromEquirectangularTexture(i,a),e.set(a,c),a.addEventListener("dispose",s),t(c.texture,a.mapping)}else return null}}return a}function s(a){const o=a.target;o.removeEventListener("dispose",s);const l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}class yc extends xd{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-e,a=n+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=u*this.view.offsetY,l=o-u*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}const cs=4,Pu=[.125,.215,.35,.446,.526,.582],Ii=20,wo=new yc,Iu=new Le;let To=null,Eo=0,Ao=0,Ro=!1;const Ci=(1+Math.sqrt(5))/2,es=1/Ci,Lu=[new L(-Ci,es,0),new L(Ci,es,0),new L(-es,0,Ci),new L(es,0,Ci),new L(0,Ci,-es),new L(0,Ci,es),new L(-1,1,-1),new L(1,1,-1),new L(-1,1,1),new L(1,1,1)];class Nu{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100){To=this._renderer.getRenderTarget(),Eo=this._renderer.getActiveCubeFace(),Ao=this._renderer.getActiveMipmapLevel(),Ro=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(e,n,s,r),t>0&&this._blur(r,0,0,t),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=ku(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Uu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(To,Eo,Ao),this._renderer.xr.enabled=Ro,e.scissorTest=!1,qr(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===vs||e.mapping===ys?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),To=this._renderer.getRenderTarget(),Eo=this._renderer.getActiveCubeFace(),Ao=this._renderer.getActiveMipmapLevel(),Ro=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:xt,minFilter:xt,generateMipmaps:!1,type:_r,format:Kt,colorSpace:Wt,depthBuffer:!1},s=Du(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Du(e,t,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=__(r)),this._blurMaterial=x_(r,e,t)}return s}_compileMaterial(e){const t=new He(this._lodPlanes[0],e);this._renderer.compile(t,wo)}_sceneToCubeUV(e,t,n,s){const o=new qt(90,1,t,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],u=this._renderer,h=u.autoClear,d=u.toneMapping;u.getClearColor(Iu),u.toneMapping=mi,u.autoClear=!1;const f=new Ot({name:"PMREM.Background",side:Zt,depthWrite:!1,depthTest:!1}),p=new He(new wt,f);let _=!1;const g=e.background;g?g.isColor&&(f.color.copy(g),e.background=null,_=!0):(f.color.copy(Iu),_=!0);for(let m=0;m<6;m++){const b=m%3;b===0?(o.up.set(0,l[m],0),o.lookAt(c[m],0,0)):b===1?(o.up.set(0,0,l[m]),o.lookAt(0,c[m],0)):(o.up.set(0,l[m],0),o.lookAt(0,0,c[m]));const y=this._cubeSize;qr(s,b*y,m>2?y:0,y,y),u.setRenderTarget(s),_&&u.render(p,o),u.render(e,o)}p.geometry.dispose(),p.material.dispose(),u.toneMapping=d,u.autoClear=h,e.background=g}_textureToCubeUV(e,t){const n=this._renderer,s=e.mapping===vs||e.mapping===ys;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=ku()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Uu());const r=s?this._cubemapMaterial:this._equirectMaterial,a=new He(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=e;const l=this._cubeSize;qr(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(a,wo)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;const s=this._lodPlanes.length;for(let r=1;r<s;r++){const a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=Lu[(s-r-1)%Lu.length];this._blur(e,r-1,r,a,o)}t.autoClear=n}_blur(e,t,n,s,r){const a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,s,"latitudinal",r),this._halfBlur(a,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const u=3,h=new He(this._lodPlanes[s],c),d=c.uniforms,f=this._sizeLods[n]-1,p=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*Ii-1),_=r/p,g=isFinite(r)?1+Math.floor(u*_):Ii;g>Ii&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${Ii}`);const m=[];let b=0;for(let w=0;w<Ii;++w){const A=w/_,S=Math.exp(-A*A/2);m.push(S),w===0?b+=S:w<g&&(b+=2*S)}for(let w=0;w<m.length;w++)m[w]=m[w]/b;d.envMap.value=e.texture,d.samples.value=g,d.weights.value=m,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);const{_lodMax:y}=this;d.dTheta.value=p,d.mipInt.value=y-n;const x=this._sizeLods[s],P=3*x*(s>y-cs?s-y+cs:0),M=4*(this._cubeSize-x);qr(t,P,M,3*x,2*x),l.setRenderTarget(t),l.render(h,wo)}}function __(i){const e=[],t=[],n=[];let s=i;const r=i-cs+1+Pu.length;for(let a=0;a<r;a++){const o=Math.pow(2,s);t.push(o);let l=1/o;a>i-cs?l=Pu[a-i+cs-1]:a===0&&(l=0),n.push(l);const c=1/(o-2),u=-c,h=1+c,d=[u,u,h,u,h,h,u,u,h,h,u,h],f=6,p=6,_=3,g=2,m=1,b=new Float32Array(_*p*f),y=new Float32Array(g*p*f),x=new Float32Array(m*p*f);for(let M=0;M<f;M++){const w=M%3*2/3-1,A=M>2?0:-1,S=[w,A,0,w+2/3,A,0,w+2/3,A+1,0,w,A,0,w+2/3,A+1,0,w,A+1,0];b.set(S,_*p*M),y.set(d,g*p*M);const v=[M,M,M,M,M,M];x.set(v,m*p*M)}const P=new ft;P.setAttribute("position",new vt(b,_)),P.setAttribute("uv",new vt(y,g)),P.setAttribute("faceIndex",new vt(x,m)),e.push(P),s>cs&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function Du(i,e,t){const n=new Ni(i,e,t);return n.texture.mapping=Oa,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function qr(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function x_(i,e,t){const n=new Float32Array(Ii),s=new L(0,1,0);return new _i({name:"SphericalGaussianBlur",defines:{n:Ii,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:bc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:pi,depthTest:!1,depthWrite:!1})}function Uu(){return new _i({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:bc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:pi,depthTest:!1,depthWrite:!1})}function ku(){return new _i({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:bc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:pi,depthTest:!1,depthWrite:!1})}function bc(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function v_(i){let e=new WeakMap,t=null;function n(o){if(o&&o.isTexture){const l=o.mapping,c=l===ml||l===gl,u=l===vs||l===ys;if(c||u){let h=e.get(o);const d=h!==void 0?h.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==d)return t===null&&(t=new Nu(i)),h=c?t.fromEquirectangular(o,h):t.fromCubemap(o,h),h.texture.pmremVersion=o.pmremVersion,e.set(o,h),h.texture;if(h!==void 0)return h.texture;{const f=o.image;return c&&f&&f.height>0||u&&f&&s(f)?(t===null&&(t=new Nu(i)),h=c?t.fromEquirectangular(o):t.fromCubemap(o),h.texture.pmremVersion=o.pmremVersion,e.set(o,h),o.addEventListener("dispose",r),h.texture):null}}}return o}function s(o){let l=0;const c=6;for(let u=0;u<c;u++)o[u]!==void 0&&l++;return l===c}function r(o){const l=o.target;l.removeEventListener("dispose",r);const c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:a}}function y_(i){const e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const s=t(n);return s===null&&Js("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function b_(i,e,t,n){const s={},r=new WeakMap;function a(h){const d=h.target;d.index!==null&&e.remove(d.index);for(const p in d.attributes)e.remove(d.attributes[p]);for(const p in d.morphAttributes){const _=d.morphAttributes[p];for(let g=0,m=_.length;g<m;g++)e.remove(_[g])}d.removeEventListener("dispose",a),delete s[d.id];const f=r.get(d);f&&(e.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function o(h,d){return s[d.id]===!0||(d.addEventListener("dispose",a),s[d.id]=!0,t.memory.geometries++),d}function l(h){const d=h.attributes;for(const p in d)e.update(d[p],i.ARRAY_BUFFER);const f=h.morphAttributes;for(const p in f){const _=f[p];for(let g=0,m=_.length;g<m;g++)e.update(_[g],i.ARRAY_BUFFER)}}function c(h){const d=[],f=h.index,p=h.attributes.position;let _=0;if(f!==null){const b=f.array;_=f.version;for(let y=0,x=b.length;y<x;y+=3){const P=b[y+0],M=b[y+1],w=b[y+2];d.push(P,M,M,w,w,P)}}else if(p!==void 0){const b=p.array;_=p.version;for(let y=0,x=b.length/3-1;y<x;y+=3){const P=y+0,M=y+1,w=y+2;d.push(P,M,M,w,w,P)}}else return;const g=new(hd(d)?gd:md)(d,1);g.version=_;const m=r.get(h);m&&e.remove(m),r.set(h,g)}function u(h){const d=r.get(h);if(d){const f=h.index;f!==null&&d.version<f.version&&c(h)}else c(h);return r.get(h)}return{get:o,update:l,getWireframeAttribute:u}}function M_(i,e,t){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,f){i.drawElements(n,f,r,d*a),t.update(f,n,1)}function c(d,f,p){p!==0&&(i.drawElementsInstanced(n,f,r,d*a,p),t.update(f,n,p))}function u(d,f,p){if(p===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,d,0,p);let g=0;for(let m=0;m<p;m++)g+=f[m];t.update(g,n,1)}function h(d,f,p,_){if(p===0)return;const g=e.get("WEBGL_multi_draw");if(g===null)for(let m=0;m<d.length;m++)c(d[m]/a,f[m],_[m]);else{g.multiDrawElementsInstancedWEBGL(n,f,0,r,d,0,_,0,p);let m=0;for(let b=0;b<p;b++)m+=f[b]*_[b];t.update(m,n,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=u,this.renderMultiDrawInstances=h}function S_(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function w_(i,e,t){const n=new WeakMap,s=new et;function r(a,o,l){const c=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,h=u!==void 0?u.length:0;let d=n.get(o);if(d===void 0||d.count!==h){let S=function(){w.dispose(),n.delete(o),o.removeEventListener("dispose",S)};d!==void 0&&d.texture.dispose();const f=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,_=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],b=o.morphAttributes.color||[];let y=0;f===!0&&(y=1),p===!0&&(y=2),_===!0&&(y=3);let x=o.attributes.position.count*y,P=1;x>e.maxTextureSize&&(P=Math.ceil(x/e.maxTextureSize),x=e.maxTextureSize);const M=new Float32Array(x*P*4*h),w=new fd(M,x,P,h);w.type=Mn,w.needsUpdate=!0;const A=y*4;for(let v=0;v<h;v++){const C=g[v],U=m[v],N=b[v],F=x*P*4*v;for(let V=0;V<C.count;V++){const B=V*A;f===!0&&(s.fromBufferAttribute(C,V),M[F+B+0]=s.x,M[F+B+1]=s.y,M[F+B+2]=s.z,M[F+B+3]=0),p===!0&&(s.fromBufferAttribute(U,V),M[F+B+4]=s.x,M[F+B+5]=s.y,M[F+B+6]=s.z,M[F+B+7]=0),_===!0&&(s.fromBufferAttribute(N,V),M[F+B+8]=s.x,M[F+B+9]=s.y,M[F+B+10]=s.z,M[F+B+11]=N.itemSize===4?s.w:1)}}d={count:h,texture:w,size:new ie(x,P)},n.set(o,d),o.addEventListener("dispose",S)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let f=0;for(let _=0;_<c.length;_++)f+=c[_];const p=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(i,"morphTargetBaseInfluence",p),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function T_(i,e,t,n){let s=new WeakMap;function r(l){const c=n.render.frame,u=l.geometry,h=e.get(l,u);if(s.get(h)!==c&&(e.update(h),s.set(h,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){const d=l.skeleton;s.get(d)!==c&&(d.update(),s.set(d,c))}return h}function a(){s=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:a}}class bd extends Tt{constructor(e,t,n,s,r,a,o,l,c,u=fs){if(u!==fs&&u!==Ms)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&u===fs&&(n=Li),n===void 0&&u===Ms&&(n=bs),super(null,s,r,a,o,l,u,n,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o!==void 0?o:Ft,this.minFilter=l!==void 0?l:Ft,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}const Md=new Tt,Ou=new bd(1,1),Sd=new fd,wd=new lm,Td=new vd,Fu=[],Bu=[],zu=new Float32Array(16),Hu=new Float32Array(9),Vu=new Float32Array(4);function Ps(i,e,t){const n=i[0];if(n<=0||n>0)return i;const s=e*t;let r=Fu[s];if(r===void 0&&(r=new Float32Array(s),Fu[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function Rt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Ct(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function za(i,e){let t=Bu[e];t===void 0&&(t=new Int32Array(e),Bu[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function E_(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function A_(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Rt(t,e))return;i.uniform2fv(this.addr,e),Ct(t,e)}}function R_(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Rt(t,e))return;i.uniform3fv(this.addr,e),Ct(t,e)}}function C_(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Rt(t,e))return;i.uniform4fv(this.addr,e),Ct(t,e)}}function P_(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Rt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Ct(t,e)}else{if(Rt(t,n))return;Vu.set(n),i.uniformMatrix2fv(this.addr,!1,Vu),Ct(t,n)}}function I_(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Rt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Ct(t,e)}else{if(Rt(t,n))return;Hu.set(n),i.uniformMatrix3fv(this.addr,!1,Hu),Ct(t,n)}}function L_(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Rt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Ct(t,e)}else{if(Rt(t,n))return;zu.set(n),i.uniformMatrix4fv(this.addr,!1,zu),Ct(t,n)}}function N_(i,e){const t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function D_(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Rt(t,e))return;i.uniform2iv(this.addr,e),Ct(t,e)}}function U_(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Rt(t,e))return;i.uniform3iv(this.addr,e),Ct(t,e)}}function k_(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Rt(t,e))return;i.uniform4iv(this.addr,e),Ct(t,e)}}function O_(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function F_(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Rt(t,e))return;i.uniform2uiv(this.addr,e),Ct(t,e)}}function B_(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Rt(t,e))return;i.uniform3uiv(this.addr,e),Ct(t,e)}}function z_(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Rt(t,e))return;i.uniform4uiv(this.addr,e),Ct(t,e)}}function H_(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Ou.compareFunction=ud,r=Ou):r=Md,t.setTexture2D(e||r,s)}function V_(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||wd,s)}function G_(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||Td,s)}function W_(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Sd,s)}function X_(i){switch(i){case 5126:return E_;case 35664:return A_;case 35665:return R_;case 35666:return C_;case 35674:return P_;case 35675:return I_;case 35676:return L_;case 5124:case 35670:return N_;case 35667:case 35671:return D_;case 35668:case 35672:return U_;case 35669:case 35673:return k_;case 5125:return O_;case 36294:return F_;case 36295:return B_;case 36296:return z_;case 35678:case 36198:case 36298:case 36306:case 35682:return H_;case 35679:case 36299:case 36307:return V_;case 35680:case 36300:case 36308:case 36293:return G_;case 36289:case 36303:case 36311:case 36292:return W_}}function j_(i,e){i.uniform1fv(this.addr,e)}function q_(i,e){const t=Ps(e,this.size,2);i.uniform2fv(this.addr,t)}function Y_(i,e){const t=Ps(e,this.size,3);i.uniform3fv(this.addr,t)}function K_(i,e){const t=Ps(e,this.size,4);i.uniform4fv(this.addr,t)}function Z_(i,e){const t=Ps(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function J_(i,e){const t=Ps(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function $_(i,e){const t=Ps(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Q_(i,e){i.uniform1iv(this.addr,e)}function ex(i,e){i.uniform2iv(this.addr,e)}function tx(i,e){i.uniform3iv(this.addr,e)}function nx(i,e){i.uniform4iv(this.addr,e)}function ix(i,e){i.uniform1uiv(this.addr,e)}function sx(i,e){i.uniform2uiv(this.addr,e)}function rx(i,e){i.uniform3uiv(this.addr,e)}function ax(i,e){i.uniform4uiv(this.addr,e)}function ox(i,e,t){const n=this.cache,s=e.length,r=za(t,s);Rt(n,r)||(i.uniform1iv(this.addr,r),Ct(n,r));for(let a=0;a!==s;++a)t.setTexture2D(e[a]||Md,r[a])}function lx(i,e,t){const n=this.cache,s=e.length,r=za(t,s);Rt(n,r)||(i.uniform1iv(this.addr,r),Ct(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||wd,r[a])}function cx(i,e,t){const n=this.cache,s=e.length,r=za(t,s);Rt(n,r)||(i.uniform1iv(this.addr,r),Ct(n,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||Td,r[a])}function ux(i,e,t){const n=this.cache,s=e.length,r=za(t,s);Rt(n,r)||(i.uniform1iv(this.addr,r),Ct(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||Sd,r[a])}function hx(i){switch(i){case 5126:return j_;case 35664:return q_;case 35665:return Y_;case 35666:return K_;case 35674:return Z_;case 35675:return J_;case 35676:return $_;case 5124:case 35670:return Q_;case 35667:case 35671:return ex;case 35668:case 35672:return tx;case 35669:case 35673:return nx;case 5125:return ix;case 36294:return sx;case 36295:return rx;case 36296:return ax;case 35678:case 36198:case 36298:case 36306:case 35682:return ox;case 35679:case 36299:case 36307:return lx;case 35680:case 36300:case 36308:case 36293:return cx;case 36289:case 36303:case 36311:case 36292:return ux}}class dx{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=X_(t.type)}}class fx{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=hx(t.type)}}class px{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const o=s[r];o.setValue(e,t[o.id],n)}}}const Co=/(\w+)(\])?(\[|\.)?/g;function Gu(i,e){i.seq.push(e),i.map[e.id]=e}function mx(i,e,t){const n=i.name,s=n.length;for(Co.lastIndex=0;;){const r=Co.exec(n),a=Co.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Gu(t,c===void 0?new dx(o,i,e):new fx(o,i,e));break}else{let h=t.map[o];h===void 0&&(h=new px(o),Gu(t,h)),t=h}}}class Ma{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const r=e.getActiveUniform(t,s),a=e.getUniformLocation(t,r.name);mx(r,a,this)}}setValue(e,t,n,s){const r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){const s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){const o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){const n=[];for(let s=0,r=e.length;s!==r;++s){const a=e[s];a.id in t&&n.push(a)}return n}}function Wu(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const gx=37297;let _x=0;function xx(i,e){const t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){const o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}const Xu=new je;function vx(i){Ze._getMatrix(Xu,Ze.workingColorSpace,i);const e=`mat3( ${Xu.elements.map(t=>t.toFixed(4))} )`;switch(Ze.getTransfer(i)){case Ba:return[e,"LinearTransferOETF"];case ct:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function ju(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),s=i.getShaderInfoLog(e).trim();if(n&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const a=parseInt(r[1]);return t.toUpperCase()+`

`+s+`

`+xx(i.getShaderSource(e),a)}else return s}function yx(i,e){const t=vx(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function bx(i,e){let t;switch(e){case mp:t="Linear";break;case gp:t="Reinhard";break;case _p:t="Cineon";break;case xp:t="ACESFilmic";break;case yp:t="AgX";break;case bp:t="Neutral";break;case vp:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const Yr=new L;function Mx(){Ze.getLuminanceCoefficients(Yr);const i=Yr.x.toFixed(4),e=Yr.y.toFixed(4),t=Yr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Sx(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter($s).join(`
`)}function wx(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Tx(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(e,s),a=r.name;let o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function $s(i){return i!==""}function qu(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Yu(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const Ex=/^[ \t]*#include +<([\w\d./]+)>/gm;function Xl(i){return i.replace(Ex,Rx)}const Ax=new Map;function Rx(i,e){let t=ze[e];if(t===void 0){const n=Ax.get(e);if(n!==void 0)t=ze[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return Xl(t)}const Cx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Ku(i){return i.replace(Cx,Px)}function Px(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Zu(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Ix(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Zh?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===Yf?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Xn&&(e="SHADOWMAP_TYPE_VSM"),e}function Lx(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case vs:case ys:e="ENVMAP_TYPE_CUBE";break;case Oa:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Nx(i){let e="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===ys&&(e="ENVMAP_MODE_REFRACTION"),e}function Dx(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Jh:e="ENVMAP_BLENDING_MULTIPLY";break;case fp:e="ENVMAP_BLENDING_MIX";break;case pp:e="ENVMAP_BLENDING_ADD";break}return e}function Ux(i){const e=i.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function kx(i,e,t,n){const s=i.getContext(),r=t.defines;let a=t.vertexShader,o=t.fragmentShader;const l=Ix(t),c=Lx(t),u=Nx(t),h=Dx(t),d=Ux(t),f=Sx(t),p=wx(r),_=s.createProgram();let g,m,b=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter($s).join(`
`),g.length>0&&(g+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter($s).join(`
`),m.length>0&&(m+=`
`)):(g=[Zu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter($s).join(`
`),m=[Zu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+u:"",t.envMap?"#define "+h:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==mi?"#define TONE_MAPPING":"",t.toneMapping!==mi?ze.tonemapping_pars_fragment:"",t.toneMapping!==mi?bx("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",ze.colorspace_pars_fragment,yx("linearToOutputTexel",t.outputColorSpace),Mx(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter($s).join(`
`)),a=Xl(a),a=qu(a,t),a=Yu(a,t),o=Xl(o),o=qu(o,t),o=Yu(o,t),a=Ku(a),o=Ku(o),t.isRawShaderMaterial!==!0&&(b=`#version 300 es
`,g=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,m=["#define varying in",t.glslVersion===lu?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===lu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const y=b+g+a,x=b+m+o,P=Wu(s,s.VERTEX_SHADER,y),M=Wu(s,s.FRAGMENT_SHADER,x);s.attachShader(_,P),s.attachShader(_,M),t.index0AttributeName!==void 0?s.bindAttribLocation(_,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function w(C){if(i.debug.checkShaderErrors){const U=s.getProgramInfoLog(_).trim(),N=s.getShaderInfoLog(P).trim(),F=s.getShaderInfoLog(M).trim();let V=!0,B=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(V=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,P,M);else{const te=ju(s,P,"vertex"),G=ju(s,M,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+U+`
`+te+`
`+G)}else U!==""?console.warn("THREE.WebGLProgram: Program Info Log:",U):(N===""||F==="")&&(B=!1);B&&(C.diagnostics={runnable:V,programLog:U,vertexShader:{log:N,prefix:g},fragmentShader:{log:F,prefix:m}})}s.deleteShader(P),s.deleteShader(M),A=new Ma(s,_),S=Tx(s,_)}let A;this.getUniforms=function(){return A===void 0&&w(this),A};let S;this.getAttributes=function(){return S===void 0&&w(this),S};let v=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return v===!1&&(v=s.getProgramParameter(_,gx)),v},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=_x++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=P,this.fragmentShader=M,this}let Ox=0;class Fx{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new Bx(e),t.set(e,n)),n}}class Bx{constructor(e){this.id=Ox++,this.code=e,this.usedTimes=0}}function zx(i,e,t,n,s,r,a){const o=new xc,l=new Fx,c=new Set,u=[],h=s.logarithmicDepthBuffer,d=s.vertexTextures;let f=s.precision;const p={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(S){return c.add(S),S===0?"uv":`uv${S}`}function g(S,v,C,U,N){const F=U.fog,V=N.geometry,B=S.isMeshStandardMaterial?U.environment:null,te=(S.isMeshStandardMaterial?t:e).get(S.envMap||B),G=te&&te.mapping===Oa?te.image.height:null,se=p[S.type];S.precision!==null&&(f=s.getMaxPrecision(S.precision),f!==S.precision&&console.warn("THREE.WebGLProgram.getParameters:",S.precision,"not supported, using",f,"instead."));const he=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,pe=he!==void 0?he.length:0;let Ue=0;V.morphAttributes.position!==void 0&&(Ue=1),V.morphAttributes.normal!==void 0&&(Ue=2),V.morphAttributes.color!==void 0&&(Ue=3);let Ge,Y,z,$;if(se){const ot=Rn[se];Ge=ot.vertexShader,Y=ot.fragmentShader}else Ge=S.vertexShader,Y=S.fragmentShader,l.update(S),z=l.getVertexShaderID(S),$=l.getFragmentShaderID(S);const K=i.getRenderTarget(),Q=i.state.buffers.depth.getReversed(),Me=N.isInstancedMesh===!0,oe=N.isBatchedMesh===!0,Ae=!!S.map,j=!!S.matcap,ne=!!te,I=!!S.aoMap,Se=!!S.lightMap,ae=!!S.bumpMap,xe=!!S.normalMap,ue=!!S.displacementMap,De=!!S.emissiveMap,fe=!!S.metalnessMap,R=!!S.roughnessMap,T=S.anisotropy>0,H=S.clearcoat>0,Z=S.dispersion>0,re=S.iridescence>0,J=S.sheen>0,Re=S.transmission>0,ge=T&&!!S.anisotropyMap,we=H&&!!S.clearcoatMap,Ke=H&&!!S.clearcoatNormalMap,le=H&&!!S.clearcoatRoughnessMap,Te=re&&!!S.iridescenceMap,ke=re&&!!S.iridescenceThicknessMap,Oe=J&&!!S.sheenColorMap,Ee=J&&!!S.sheenRoughnessMap,Je=!!S.specularMap,qe=!!S.specularColorMap,ut=!!S.specularIntensityMap,D=Re&&!!S.transmissionMap,_e=Re&&!!S.thicknessMap,q=!!S.gradientMap,ee=!!S.alphaMap,be=S.alphaTest>0,ve=!!S.alphaHash,We=!!S.extensions;let _t=mi;S.toneMapped&&(K===null||K.isXRRenderTarget===!0)&&(_t=i.toneMapping);const Nt={shaderID:se,shaderType:S.type,shaderName:S.name,vertexShader:Ge,fragmentShader:Y,defines:S.defines,customVertexShaderID:z,customFragmentShaderID:$,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:f,batching:oe,batchingColor:oe&&N._colorsTexture!==null,instancing:Me,instancingColor:Me&&N.instanceColor!==null,instancingMorph:Me&&N.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:K===null?i.outputColorSpace:K.isXRRenderTarget===!0?K.texture.colorSpace:Wt,alphaToCoverage:!!S.alphaToCoverage,map:Ae,matcap:j,envMap:ne,envMapMode:ne&&te.mapping,envMapCubeUVHeight:G,aoMap:I,lightMap:Se,bumpMap:ae,normalMap:xe,displacementMap:d&&ue,emissiveMap:De,normalMapObjectSpace:xe&&S.normalMapType===Pp,normalMapTangentSpace:xe&&S.normalMapType===Fa,metalnessMap:fe,roughnessMap:R,anisotropy:T,anisotropyMap:ge,clearcoat:H,clearcoatMap:we,clearcoatNormalMap:Ke,clearcoatRoughnessMap:le,dispersion:Z,iridescence:re,iridescenceMap:Te,iridescenceThicknessMap:ke,sheen:J,sheenColorMap:Oe,sheenRoughnessMap:Ee,specularMap:Je,specularColorMap:qe,specularIntensityMap:ut,transmission:Re,transmissionMap:D,thicknessMap:_e,gradientMap:q,opaque:S.transparent===!1&&S.blending===ds&&S.alphaToCoverage===!1,alphaMap:ee,alphaTest:be,alphaHash:ve,combine:S.combine,mapUv:Ae&&_(S.map.channel),aoMapUv:I&&_(S.aoMap.channel),lightMapUv:Se&&_(S.lightMap.channel),bumpMapUv:ae&&_(S.bumpMap.channel),normalMapUv:xe&&_(S.normalMap.channel),displacementMapUv:ue&&_(S.displacementMap.channel),emissiveMapUv:De&&_(S.emissiveMap.channel),metalnessMapUv:fe&&_(S.metalnessMap.channel),roughnessMapUv:R&&_(S.roughnessMap.channel),anisotropyMapUv:ge&&_(S.anisotropyMap.channel),clearcoatMapUv:we&&_(S.clearcoatMap.channel),clearcoatNormalMapUv:Ke&&_(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:le&&_(S.clearcoatRoughnessMap.channel),iridescenceMapUv:Te&&_(S.iridescenceMap.channel),iridescenceThicknessMapUv:ke&&_(S.iridescenceThicknessMap.channel),sheenColorMapUv:Oe&&_(S.sheenColorMap.channel),sheenRoughnessMapUv:Ee&&_(S.sheenRoughnessMap.channel),specularMapUv:Je&&_(S.specularMap.channel),specularColorMapUv:qe&&_(S.specularColorMap.channel),specularIntensityMapUv:ut&&_(S.specularIntensityMap.channel),transmissionMapUv:D&&_(S.transmissionMap.channel),thicknessMapUv:_e&&_(S.thicknessMap.channel),alphaMapUv:ee&&_(S.alphaMap.channel),vertexTangents:!!V.attributes.tangent&&(xe||T),vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!V.attributes.uv&&(Ae||ee),fog:!!F,useFog:S.fog===!0,fogExp2:!!F&&F.isFogExp2,flatShading:S.flatShading===!0,sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:h,reverseDepthBuffer:Q,skinning:N.isSkinnedMesh===!0,morphTargets:V.morphAttributes.position!==void 0,morphNormals:V.morphAttributes.normal!==void 0,morphColors:V.morphAttributes.color!==void 0,morphTargetsCount:pe,morphTextureStride:Ue,numDirLights:v.directional.length,numPointLights:v.point.length,numSpotLights:v.spot.length,numSpotLightMaps:v.spotLightMap.length,numRectAreaLights:v.rectArea.length,numHemiLights:v.hemi.length,numDirLightShadows:v.directionalShadowMap.length,numPointLightShadows:v.pointShadowMap.length,numSpotLightShadows:v.spotShadowMap.length,numSpotLightShadowsWithMaps:v.numSpotLightShadowsWithMaps,numLightProbes:v.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:S.dithering,shadowMapEnabled:i.shadowMap.enabled&&C.length>0,shadowMapType:i.shadowMap.type,toneMapping:_t,decodeVideoTexture:Ae&&S.map.isVideoTexture===!0&&Ze.getTransfer(S.map.colorSpace)===ct,decodeVideoTextureEmissive:De&&S.emissiveMap.isVideoTexture===!0&&Ze.getTransfer(S.emissiveMap.colorSpace)===ct,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===tn,flipSided:S.side===Zt,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionClipCullDistance:We&&S.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(We&&S.extensions.multiDraw===!0||oe)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()};return Nt.vertexUv1s=c.has(1),Nt.vertexUv2s=c.has(2),Nt.vertexUv3s=c.has(3),c.clear(),Nt}function m(S){const v=[];if(S.shaderID?v.push(S.shaderID):(v.push(S.customVertexShaderID),v.push(S.customFragmentShaderID)),S.defines!==void 0)for(const C in S.defines)v.push(C),v.push(S.defines[C]);return S.isRawShaderMaterial===!1&&(b(v,S),y(v,S),v.push(i.outputColorSpace)),v.push(S.customProgramCacheKey),v.join()}function b(S,v){S.push(v.precision),S.push(v.outputColorSpace),S.push(v.envMapMode),S.push(v.envMapCubeUVHeight),S.push(v.mapUv),S.push(v.alphaMapUv),S.push(v.lightMapUv),S.push(v.aoMapUv),S.push(v.bumpMapUv),S.push(v.normalMapUv),S.push(v.displacementMapUv),S.push(v.emissiveMapUv),S.push(v.metalnessMapUv),S.push(v.roughnessMapUv),S.push(v.anisotropyMapUv),S.push(v.clearcoatMapUv),S.push(v.clearcoatNormalMapUv),S.push(v.clearcoatRoughnessMapUv),S.push(v.iridescenceMapUv),S.push(v.iridescenceThicknessMapUv),S.push(v.sheenColorMapUv),S.push(v.sheenRoughnessMapUv),S.push(v.specularMapUv),S.push(v.specularColorMapUv),S.push(v.specularIntensityMapUv),S.push(v.transmissionMapUv),S.push(v.thicknessMapUv),S.push(v.combine),S.push(v.fogExp2),S.push(v.sizeAttenuation),S.push(v.morphTargetsCount),S.push(v.morphAttributeCount),S.push(v.numDirLights),S.push(v.numPointLights),S.push(v.numSpotLights),S.push(v.numSpotLightMaps),S.push(v.numHemiLights),S.push(v.numRectAreaLights),S.push(v.numDirLightShadows),S.push(v.numPointLightShadows),S.push(v.numSpotLightShadows),S.push(v.numSpotLightShadowsWithMaps),S.push(v.numLightProbes),S.push(v.shadowMapType),S.push(v.toneMapping),S.push(v.numClippingPlanes),S.push(v.numClipIntersection),S.push(v.depthPacking)}function y(S,v){o.disableAll(),v.supportsVertexTextures&&o.enable(0),v.instancing&&o.enable(1),v.instancingColor&&o.enable(2),v.instancingMorph&&o.enable(3),v.matcap&&o.enable(4),v.envMap&&o.enable(5),v.normalMapObjectSpace&&o.enable(6),v.normalMapTangentSpace&&o.enable(7),v.clearcoat&&o.enable(8),v.iridescence&&o.enable(9),v.alphaTest&&o.enable(10),v.vertexColors&&o.enable(11),v.vertexAlphas&&o.enable(12),v.vertexUv1s&&o.enable(13),v.vertexUv2s&&o.enable(14),v.vertexUv3s&&o.enable(15),v.vertexTangents&&o.enable(16),v.anisotropy&&o.enable(17),v.alphaHash&&o.enable(18),v.batching&&o.enable(19),v.dispersion&&o.enable(20),v.batchingColor&&o.enable(21),S.push(o.mask),o.disableAll(),v.fog&&o.enable(0),v.useFog&&o.enable(1),v.flatShading&&o.enable(2),v.logarithmicDepthBuffer&&o.enable(3),v.reverseDepthBuffer&&o.enable(4),v.skinning&&o.enable(5),v.morphTargets&&o.enable(6),v.morphNormals&&o.enable(7),v.morphColors&&o.enable(8),v.premultipliedAlpha&&o.enable(9),v.shadowMapEnabled&&o.enable(10),v.doubleSided&&o.enable(11),v.flipSided&&o.enable(12),v.useDepthPacking&&o.enable(13),v.dithering&&o.enable(14),v.transmission&&o.enable(15),v.sheen&&o.enable(16),v.opaque&&o.enable(17),v.pointsUvs&&o.enable(18),v.decodeVideoTexture&&o.enable(19),v.decodeVideoTextureEmissive&&o.enable(20),v.alphaToCoverage&&o.enable(21),S.push(o.mask)}function x(S){const v=p[S.type];let C;if(v){const U=Rn[v];C=Sm.clone(U.uniforms)}else C=S.uniforms;return C}function P(S,v){let C;for(let U=0,N=u.length;U<N;U++){const F=u[U];if(F.cacheKey===v){C=F,++C.usedTimes;break}}return C===void 0&&(C=new kx(i,v,S,r),u.push(C)),C}function M(S){if(--S.usedTimes===0){const v=u.indexOf(S);u[v]=u[u.length-1],u.pop(),S.destroy()}}function w(S){l.remove(S)}function A(){l.dispose()}return{getParameters:g,getProgramCacheKey:m,getUniforms:x,acquireProgram:P,releaseProgram:M,releaseShaderCache:w,programs:u,dispose:A}}function Hx(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Vx(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function Ju(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function $u(){const i=[];let e=0;const t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(h,d,f,p,_,g){let m=i[e];return m===void 0?(m={id:h.id,object:h,geometry:d,material:f,groupOrder:p,renderOrder:h.renderOrder,z:_,group:g},i[e]=m):(m.id=h.id,m.object=h,m.geometry=d,m.material=f,m.groupOrder=p,m.renderOrder=h.renderOrder,m.z=_,m.group=g),e++,m}function o(h,d,f,p,_,g){const m=a(h,d,f,p,_,g);f.transmission>0?n.push(m):f.transparent===!0?s.push(m):t.push(m)}function l(h,d,f,p,_,g){const m=a(h,d,f,p,_,g);f.transmission>0?n.unshift(m):f.transparent===!0?s.unshift(m):t.unshift(m)}function c(h,d){t.length>1&&t.sort(h||Vx),n.length>1&&n.sort(d||Ju),s.length>1&&s.sort(d||Ju)}function u(){for(let h=e,d=i.length;h<d;h++){const f=i[h];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:o,unshift:l,finish:u,sort:c}}function Gx(){let i=new WeakMap;function e(n,s){const r=i.get(n);let a;return r===void 0?(a=new $u,i.set(n,[a])):s>=r.length?(a=new $u,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function Wx(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new L,color:new Le};break;case"SpotLight":t={position:new L,direction:new L,color:new Le,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new L,color:new Le,distance:0,decay:0};break;case"HemisphereLight":t={direction:new L,skyColor:new Le,groundColor:new Le};break;case"RectAreaLight":t={color:new Le,position:new L,halfWidth:new L,halfHeight:new L};break}return i[e.id]=t,t}}}function Xx(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ie};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ie};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ie,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let jx=0;function qx(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Yx(i){const e=new Wx,t=Xx(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new L);const s=new L,r=new Fe,a=new Fe;function o(c){let u=0,h=0,d=0;for(let S=0;S<9;S++)n.probe[S].set(0,0,0);let f=0,p=0,_=0,g=0,m=0,b=0,y=0,x=0,P=0,M=0,w=0;c.sort(qx);for(let S=0,v=c.length;S<v;S++){const C=c[S],U=C.color,N=C.intensity,F=C.distance,V=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)u+=U.r*N,h+=U.g*N,d+=U.b*N;else if(C.isLightProbe){for(let B=0;B<9;B++)n.probe[B].addScaledVector(C.sh.coefficients[B],N);w++}else if(C.isDirectionalLight){const B=e.get(C);if(B.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){const te=C.shadow,G=t.get(C);G.shadowIntensity=te.intensity,G.shadowBias=te.bias,G.shadowNormalBias=te.normalBias,G.shadowRadius=te.radius,G.shadowMapSize=te.mapSize,n.directionalShadow[f]=G,n.directionalShadowMap[f]=V,n.directionalShadowMatrix[f]=C.shadow.matrix,b++}n.directional[f]=B,f++}else if(C.isSpotLight){const B=e.get(C);B.position.setFromMatrixPosition(C.matrixWorld),B.color.copy(U).multiplyScalar(N),B.distance=F,B.coneCos=Math.cos(C.angle),B.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),B.decay=C.decay,n.spot[_]=B;const te=C.shadow;if(C.map&&(n.spotLightMap[P]=C.map,P++,te.updateMatrices(C),C.castShadow&&M++),n.spotLightMatrix[_]=te.matrix,C.castShadow){const G=t.get(C);G.shadowIntensity=te.intensity,G.shadowBias=te.bias,G.shadowNormalBias=te.normalBias,G.shadowRadius=te.radius,G.shadowMapSize=te.mapSize,n.spotShadow[_]=G,n.spotShadowMap[_]=V,x++}_++}else if(C.isRectAreaLight){const B=e.get(C);B.color.copy(U).multiplyScalar(N),B.halfWidth.set(C.width*.5,0,0),B.halfHeight.set(0,C.height*.5,0),n.rectArea[g]=B,g++}else if(C.isPointLight){const B=e.get(C);if(B.color.copy(C.color).multiplyScalar(C.intensity),B.distance=C.distance,B.decay=C.decay,C.castShadow){const te=C.shadow,G=t.get(C);G.shadowIntensity=te.intensity,G.shadowBias=te.bias,G.shadowNormalBias=te.normalBias,G.shadowRadius=te.radius,G.shadowMapSize=te.mapSize,G.shadowCameraNear=te.camera.near,G.shadowCameraFar=te.camera.far,n.pointShadow[p]=G,n.pointShadowMap[p]=V,n.pointShadowMatrix[p]=C.shadow.matrix,y++}n.point[p]=B,p++}else if(C.isHemisphereLight){const B=e.get(C);B.skyColor.copy(C.color).multiplyScalar(N),B.groundColor.copy(C.groundColor).multiplyScalar(N),n.hemi[m]=B,m++}}g>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=me.LTC_FLOAT_1,n.rectAreaLTC2=me.LTC_FLOAT_2):(n.rectAreaLTC1=me.LTC_HALF_1,n.rectAreaLTC2=me.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=h,n.ambient[2]=d;const A=n.hash;(A.directionalLength!==f||A.pointLength!==p||A.spotLength!==_||A.rectAreaLength!==g||A.hemiLength!==m||A.numDirectionalShadows!==b||A.numPointShadows!==y||A.numSpotShadows!==x||A.numSpotMaps!==P||A.numLightProbes!==w)&&(n.directional.length=f,n.spot.length=_,n.rectArea.length=g,n.point.length=p,n.hemi.length=m,n.directionalShadow.length=b,n.directionalShadowMap.length=b,n.pointShadow.length=y,n.pointShadowMap.length=y,n.spotShadow.length=x,n.spotShadowMap.length=x,n.directionalShadowMatrix.length=b,n.pointShadowMatrix.length=y,n.spotLightMatrix.length=x+P-M,n.spotLightMap.length=P,n.numSpotLightShadowsWithMaps=M,n.numLightProbes=w,A.directionalLength=f,A.pointLength=p,A.spotLength=_,A.rectAreaLength=g,A.hemiLength=m,A.numDirectionalShadows=b,A.numPointShadows=y,A.numSpotShadows=x,A.numSpotMaps=P,A.numLightProbes=w,n.version=jx++)}function l(c,u){let h=0,d=0,f=0,p=0,_=0;const g=u.matrixWorldInverse;for(let m=0,b=c.length;m<b;m++){const y=c[m];if(y.isDirectionalLight){const x=n.directional[h];x.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(g),h++}else if(y.isSpotLight){const x=n.spot[f];x.position.setFromMatrixPosition(y.matrixWorld),x.position.applyMatrix4(g),x.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(g),f++}else if(y.isRectAreaLight){const x=n.rectArea[p];x.position.setFromMatrixPosition(y.matrixWorld),x.position.applyMatrix4(g),a.identity(),r.copy(y.matrixWorld),r.premultiply(g),a.extractRotation(r),x.halfWidth.set(y.width*.5,0,0),x.halfHeight.set(0,y.height*.5,0),x.halfWidth.applyMatrix4(a),x.halfHeight.applyMatrix4(a),p++}else if(y.isPointLight){const x=n.point[d];x.position.setFromMatrixPosition(y.matrixWorld),x.position.applyMatrix4(g),d++}else if(y.isHemisphereLight){const x=n.hemi[_];x.direction.setFromMatrixPosition(y.matrixWorld),x.direction.transformDirection(g),_++}}}return{setup:o,setupView:l,state:n}}function Qu(i){const e=new Yx(i),t=[],n=[];function s(u){c.camera=u,t.length=0,n.length=0}function r(u){t.push(u)}function a(u){n.push(u)}function o(){e.setup(t)}function l(u){e.setupView(t,u)}const c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function Kx(i){let e=new WeakMap;function t(s,r=0){const a=e.get(s);let o;return a===void 0?(o=new Qu(i),e.set(s,[o])):r>=a.length?(o=new Qu(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}class Zx extends sn{static get type(){return"MeshDepthMaterial"}constructor(e){super(),this.isMeshDepthMaterial=!0,this.depthPacking=Rp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Jx extends sn{static get type(){return"MeshDistanceMaterial"}constructor(e){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const $x=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Qx=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function ev(i,e,t){let n=new vc;const s=new ie,r=new ie,a=new et,o=new Zx({depthPacking:Cp}),l=new Jx,c={},u=t.maxTextureSize,h={[$n]:Zt,[Zt]:$n,[tn]:tn},d=new _i({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ie},radius:{value:4}},vertexShader:$x,fragmentShader:Qx}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const p=new ft;p.setAttribute("position",new vt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new He(p,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Zh;let m=this.type;this.render=function(M,w,A){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||M.length===0)return;const S=i.getRenderTarget(),v=i.getActiveCubeFace(),C=i.getActiveMipmapLevel(),U=i.state;U.setBlending(pi),U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);const N=m!==Xn&&this.type===Xn,F=m===Xn&&this.type!==Xn;for(let V=0,B=M.length;V<B;V++){const te=M[V],G=te.shadow;if(G===void 0){console.warn("THREE.WebGLShadowMap:",te,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;s.copy(G.mapSize);const se=G.getFrameExtents();if(s.multiply(se),r.copy(G.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/se.x),s.x=r.x*se.x,G.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/se.y),s.y=r.y*se.y,G.mapSize.y=r.y)),G.map===null||N===!0||F===!0){const pe=this.type!==Xn?{minFilter:Ft,magFilter:Ft}:{};G.map!==null&&G.map.dispose(),G.map=new Ni(s.x,s.y,pe),G.map.texture.name=te.name+".shadowMap",G.camera.updateProjectionMatrix()}i.setRenderTarget(G.map),i.clear();const he=G.getViewportCount();for(let pe=0;pe<he;pe++){const Ue=G.getViewport(pe);a.set(r.x*Ue.x,r.y*Ue.y,r.x*Ue.z,r.y*Ue.w),U.viewport(a),G.updateMatrices(te,pe),n=G.getFrustum(),x(w,A,G.camera,te,this.type)}G.isPointLightShadow!==!0&&this.type===Xn&&b(G,A),G.needsUpdate=!1}m=this.type,g.needsUpdate=!1,i.setRenderTarget(S,v,C)};function b(M,w){const A=e.update(_);d.defines.VSM_SAMPLES!==M.blurSamples&&(d.defines.VSM_SAMPLES=M.blurSamples,f.defines.VSM_SAMPLES=M.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),M.mapPass===null&&(M.mapPass=new Ni(s.x,s.y)),d.uniforms.shadow_pass.value=M.map.texture,d.uniforms.resolution.value=M.mapSize,d.uniforms.radius.value=M.radius,i.setRenderTarget(M.mapPass),i.clear(),i.renderBufferDirect(w,null,A,d,_,null),f.uniforms.shadow_pass.value=M.mapPass.texture,f.uniforms.resolution.value=M.mapSize,f.uniforms.radius.value=M.radius,i.setRenderTarget(M.map),i.clear(),i.renderBufferDirect(w,null,A,f,_,null)}function y(M,w,A,S){let v=null;const C=A.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(C!==void 0)v=C;else if(v=A.isPointLight===!0?l:o,i.localClippingEnabled&&w.clipShadows===!0&&Array.isArray(w.clippingPlanes)&&w.clippingPlanes.length!==0||w.displacementMap&&w.displacementScale!==0||w.alphaMap&&w.alphaTest>0||w.map&&w.alphaTest>0){const U=v.uuid,N=w.uuid;let F=c[U];F===void 0&&(F={},c[U]=F);let V=F[N];V===void 0&&(V=v.clone(),F[N]=V,w.addEventListener("dispose",P)),v=V}if(v.visible=w.visible,v.wireframe=w.wireframe,S===Xn?v.side=w.shadowSide!==null?w.shadowSide:w.side:v.side=w.shadowSide!==null?w.shadowSide:h[w.side],v.alphaMap=w.alphaMap,v.alphaTest=w.alphaTest,v.map=w.map,v.clipShadows=w.clipShadows,v.clippingPlanes=w.clippingPlanes,v.clipIntersection=w.clipIntersection,v.displacementMap=w.displacementMap,v.displacementScale=w.displacementScale,v.displacementBias=w.displacementBias,v.wireframeLinewidth=w.wireframeLinewidth,v.linewidth=w.linewidth,A.isPointLight===!0&&v.isMeshDistanceMaterial===!0){const U=i.properties.get(v);U.light=A}return v}function x(M,w,A,S,v){if(M.visible===!1)return;if(M.layers.test(w.layers)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&v===Xn)&&(!M.frustumCulled||n.intersectsObject(M))){M.modelViewMatrix.multiplyMatrices(A.matrixWorldInverse,M.matrixWorld);const N=e.update(M),F=M.material;if(Array.isArray(F)){const V=N.groups;for(let B=0,te=V.length;B<te;B++){const G=V[B],se=F[G.materialIndex];if(se&&se.visible){const he=y(M,se,S,v);M.onBeforeShadow(i,M,w,A,N,he,G),i.renderBufferDirect(A,null,N,he,M,G),M.onAfterShadow(i,M,w,A,N,he,G)}}}else if(F.visible){const V=y(M,F,S,v);M.onBeforeShadow(i,M,w,A,N,V,null),i.renderBufferDirect(A,null,N,V,M,null),M.onAfterShadow(i,M,w,A,N,V,null)}}const U=M.children;for(let N=0,F=U.length;N<F;N++)x(U[N],w,A,S,v)}function P(M){M.target.removeEventListener("dispose",P);for(const A in c){const S=c[A],v=M.target.uuid;v in S&&(S[v].dispose(),delete S[v])}}}const tv={[ll]:cl,[ul]:fl,[hl]:pl,[xs]:dl,[cl]:ll,[fl]:ul,[pl]:hl,[dl]:xs};function nv(i,e){function t(){let D=!1;const _e=new et;let q=null;const ee=new et(0,0,0,0);return{setMask:function(be){q!==be&&!D&&(i.colorMask(be,be,be,be),q=be)},setLocked:function(be){D=be},setClear:function(be,ve,We,_t,Nt){Nt===!0&&(be*=_t,ve*=_t,We*=_t),_e.set(be,ve,We,_t),ee.equals(_e)===!1&&(i.clearColor(be,ve,We,_t),ee.copy(_e))},reset:function(){D=!1,q=null,ee.set(-1,0,0,0)}}}function n(){let D=!1,_e=!1,q=null,ee=null,be=null;return{setReversed:function(ve){if(_e!==ve){const We=e.get("EXT_clip_control");_e?We.clipControlEXT(We.LOWER_LEFT_EXT,We.ZERO_TO_ONE_EXT):We.clipControlEXT(We.LOWER_LEFT_EXT,We.NEGATIVE_ONE_TO_ONE_EXT);const _t=be;be=null,this.setClear(_t)}_e=ve},getReversed:function(){return _e},setTest:function(ve){ve?K(i.DEPTH_TEST):Q(i.DEPTH_TEST)},setMask:function(ve){q!==ve&&!D&&(i.depthMask(ve),q=ve)},setFunc:function(ve){if(_e&&(ve=tv[ve]),ee!==ve){switch(ve){case ll:i.depthFunc(i.NEVER);break;case cl:i.depthFunc(i.ALWAYS);break;case ul:i.depthFunc(i.LESS);break;case xs:i.depthFunc(i.LEQUAL);break;case hl:i.depthFunc(i.EQUAL);break;case dl:i.depthFunc(i.GEQUAL);break;case fl:i.depthFunc(i.GREATER);break;case pl:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ee=ve}},setLocked:function(ve){D=ve},setClear:function(ve){be!==ve&&(_e&&(ve=1-ve),i.clearDepth(ve),be=ve)},reset:function(){D=!1,q=null,ee=null,be=null,_e=!1}}}function s(){let D=!1,_e=null,q=null,ee=null,be=null,ve=null,We=null,_t=null,Nt=null;return{setTest:function(ot){D||(ot?K(i.STENCIL_TEST):Q(i.STENCIL_TEST))},setMask:function(ot){_e!==ot&&!D&&(i.stencilMask(ot),_e=ot)},setFunc:function(ot,pn,Un){(q!==ot||ee!==pn||be!==Un)&&(i.stencilFunc(ot,pn,Un),q=ot,ee=pn,be=Un)},setOp:function(ot,pn,Un){(ve!==ot||We!==pn||_t!==Un)&&(i.stencilOp(ot,pn,Un),ve=ot,We=pn,_t=Un)},setLocked:function(ot){D=ot},setClear:function(ot){Nt!==ot&&(i.clearStencil(ot),Nt=ot)},reset:function(){D=!1,_e=null,q=null,ee=null,be=null,ve=null,We=null,_t=null,Nt=null}}}const r=new t,a=new n,o=new s,l=new WeakMap,c=new WeakMap;let u={},h={},d=new WeakMap,f=[],p=null,_=!1,g=null,m=null,b=null,y=null,x=null,P=null,M=null,w=new Le(0,0,0),A=0,S=!1,v=null,C=null,U=null,N=null,F=null;const V=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let B=!1,te=0;const G=i.getParameter(i.VERSION);G.indexOf("WebGL")!==-1?(te=parseFloat(/^WebGL (\d)/.exec(G)[1]),B=te>=1):G.indexOf("OpenGL ES")!==-1&&(te=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),B=te>=2);let se=null,he={};const pe=i.getParameter(i.SCISSOR_BOX),Ue=i.getParameter(i.VIEWPORT),Ge=new et().fromArray(pe),Y=new et().fromArray(Ue);function z(D,_e,q,ee){const be=new Uint8Array(4),ve=i.createTexture();i.bindTexture(D,ve),i.texParameteri(D,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(D,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let We=0;We<q;We++)D===i.TEXTURE_3D||D===i.TEXTURE_2D_ARRAY?i.texImage3D(_e,0,i.RGBA,1,1,ee,0,i.RGBA,i.UNSIGNED_BYTE,be):i.texImage2D(_e+We,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,be);return ve}const $={};$[i.TEXTURE_2D]=z(i.TEXTURE_2D,i.TEXTURE_2D,1),$[i.TEXTURE_CUBE_MAP]=z(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),$[i.TEXTURE_2D_ARRAY]=z(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),$[i.TEXTURE_3D]=z(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),K(i.DEPTH_TEST),a.setFunc(xs),ae(!1),xe(iu),K(i.CULL_FACE),I(pi);function K(D){u[D]!==!0&&(i.enable(D),u[D]=!0)}function Q(D){u[D]!==!1&&(i.disable(D),u[D]=!1)}function Me(D,_e){return h[D]!==_e?(i.bindFramebuffer(D,_e),h[D]=_e,D===i.DRAW_FRAMEBUFFER&&(h[i.FRAMEBUFFER]=_e),D===i.FRAMEBUFFER&&(h[i.DRAW_FRAMEBUFFER]=_e),!0):!1}function oe(D,_e){let q=f,ee=!1;if(D){q=d.get(_e),q===void 0&&(q=[],d.set(_e,q));const be=D.textures;if(q.length!==be.length||q[0]!==i.COLOR_ATTACHMENT0){for(let ve=0,We=be.length;ve<We;ve++)q[ve]=i.COLOR_ATTACHMENT0+ve;q.length=be.length,ee=!0}}else q[0]!==i.BACK&&(q[0]=i.BACK,ee=!0);ee&&i.drawBuffers(q)}function Ae(D){return p!==D?(i.useProgram(D),p=D,!0):!1}const j={[Pi]:i.FUNC_ADD,[Zf]:i.FUNC_SUBTRACT,[Jf]:i.FUNC_REVERSE_SUBTRACT};j[$f]=i.MIN,j[Qf]=i.MAX;const ne={[ep]:i.ZERO,[tp]:i.ONE,[np]:i.SRC_COLOR,[al]:i.SRC_ALPHA,[lp]:i.SRC_ALPHA_SATURATE,[ap]:i.DST_COLOR,[sp]:i.DST_ALPHA,[ip]:i.ONE_MINUS_SRC_COLOR,[ol]:i.ONE_MINUS_SRC_ALPHA,[op]:i.ONE_MINUS_DST_COLOR,[rp]:i.ONE_MINUS_DST_ALPHA,[cp]:i.CONSTANT_COLOR,[up]:i.ONE_MINUS_CONSTANT_COLOR,[hp]:i.CONSTANT_ALPHA,[dp]:i.ONE_MINUS_CONSTANT_ALPHA};function I(D,_e,q,ee,be,ve,We,_t,Nt,ot){if(D===pi){_===!0&&(Q(i.BLEND),_=!1);return}if(_===!1&&(K(i.BLEND),_=!0),D!==Kf){if(D!==g||ot!==S){if((m!==Pi||x!==Pi)&&(i.blendEquation(i.FUNC_ADD),m=Pi,x=Pi),ot)switch(D){case ds:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ea:i.blendFunc(i.ONE,i.ONE);break;case su:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case ru:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}else switch(D){case ds:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ea:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case su:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case ru:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}b=null,y=null,P=null,M=null,w.set(0,0,0),A=0,g=D,S=ot}return}be=be||_e,ve=ve||q,We=We||ee,(_e!==m||be!==x)&&(i.blendEquationSeparate(j[_e],j[be]),m=_e,x=be),(q!==b||ee!==y||ve!==P||We!==M)&&(i.blendFuncSeparate(ne[q],ne[ee],ne[ve],ne[We]),b=q,y=ee,P=ve,M=We),(_t.equals(w)===!1||Nt!==A)&&(i.blendColor(_t.r,_t.g,_t.b,Nt),w.copy(_t),A=Nt),g=D,S=!1}function Se(D,_e){D.side===tn?Q(i.CULL_FACE):K(i.CULL_FACE);let q=D.side===Zt;_e&&(q=!q),ae(q),D.blending===ds&&D.transparent===!1?I(pi):I(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),a.setFunc(D.depthFunc),a.setTest(D.depthTest),a.setMask(D.depthWrite),r.setMask(D.colorWrite);const ee=D.stencilWrite;o.setTest(ee),ee&&(o.setMask(D.stencilWriteMask),o.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),o.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),De(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?K(i.SAMPLE_ALPHA_TO_COVERAGE):Q(i.SAMPLE_ALPHA_TO_COVERAGE)}function ae(D){v!==D&&(D?i.frontFace(i.CW):i.frontFace(i.CCW),v=D)}function xe(D){D!==jf?(K(i.CULL_FACE),D!==C&&(D===iu?i.cullFace(i.BACK):D===qf?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Q(i.CULL_FACE),C=D}function ue(D){D!==U&&(B&&i.lineWidth(D),U=D)}function De(D,_e,q){D?(K(i.POLYGON_OFFSET_FILL),(N!==_e||F!==q)&&(i.polygonOffset(_e,q),N=_e,F=q)):Q(i.POLYGON_OFFSET_FILL)}function fe(D){D?K(i.SCISSOR_TEST):Q(i.SCISSOR_TEST)}function R(D){D===void 0&&(D=i.TEXTURE0+V-1),se!==D&&(i.activeTexture(D),se=D)}function T(D,_e,q){q===void 0&&(se===null?q=i.TEXTURE0+V-1:q=se);let ee=he[q];ee===void 0&&(ee={type:void 0,texture:void 0},he[q]=ee),(ee.type!==D||ee.texture!==_e)&&(se!==q&&(i.activeTexture(q),se=q),i.bindTexture(D,_e||$[D]),ee.type=D,ee.texture=_e)}function H(){const D=he[se];D!==void 0&&D.type!==void 0&&(i.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function Z(){try{i.compressedTexImage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function re(){try{i.compressedTexImage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function J(){try{i.texSubImage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Re(){try{i.texSubImage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function ge(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function we(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Ke(){try{i.texStorage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function le(){try{i.texStorage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Te(){try{i.texImage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function ke(){try{i.texImage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Oe(D){Ge.equals(D)===!1&&(i.scissor(D.x,D.y,D.z,D.w),Ge.copy(D))}function Ee(D){Y.equals(D)===!1&&(i.viewport(D.x,D.y,D.z,D.w),Y.copy(D))}function Je(D,_e){let q=c.get(_e);q===void 0&&(q=new WeakMap,c.set(_e,q));let ee=q.get(D);ee===void 0&&(ee=i.getUniformBlockIndex(_e,D.name),q.set(D,ee))}function qe(D,_e){const ee=c.get(_e).get(D);l.get(_e)!==ee&&(i.uniformBlockBinding(_e,ee,D.__bindingPointIndex),l.set(_e,ee))}function ut(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),u={},se=null,he={},h={},d=new WeakMap,f=[],p=null,_=!1,g=null,m=null,b=null,y=null,x=null,P=null,M=null,w=new Le(0,0,0),A=0,S=!1,v=null,C=null,U=null,N=null,F=null,Ge.set(0,0,i.canvas.width,i.canvas.height),Y.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:K,disable:Q,bindFramebuffer:Me,drawBuffers:oe,useProgram:Ae,setBlending:I,setMaterial:Se,setFlipSided:ae,setCullFace:xe,setLineWidth:ue,setPolygonOffset:De,setScissorTest:fe,activeTexture:R,bindTexture:T,unbindTexture:H,compressedTexImage2D:Z,compressedTexImage3D:re,texImage2D:Te,texImage3D:ke,updateUBOMapping:Je,uniformBlockBinding:qe,texStorage2D:Ke,texStorage3D:le,texSubImage2D:J,texSubImage3D:Re,compressedTexSubImage2D:ge,compressedTexSubImage3D:we,scissor:Oe,viewport:Ee,reset:ut}}function eh(i,e,t,n){const s=iv(n);switch(t){case id:return i*e;case rd:return i*e;case ad:return i*e*2;case dc:return i*e/s.components*s.byteLength;case fc:return i*e/s.components*s.byteLength;case od:return i*e*2/s.components*s.byteLength;case pc:return i*e*2/s.components*s.byteLength;case sd:return i*e*3/s.components*s.byteLength;case Kt:return i*e*4/s.components*s.byteLength;case mc:return i*e*4/s.components*s.byteLength;case _a:case xa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case va:case ya:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case xl:case yl:return Math.max(i,16)*Math.max(e,8)/4;case _l:case vl:return Math.max(i,8)*Math.max(e,8)/2;case bl:case Ml:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Sl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case wl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Tl:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case El:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Al:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Rl:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Cl:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Pl:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Il:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Ll:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Nl:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Dl:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Ul:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case kl:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Ol:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case ba:case Fl:case Bl:return Math.ceil(i/4)*Math.ceil(e/4)*16;case ld:case zl:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Hl:case Vl:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function iv(i){switch(i){case Qn:case ed:return{byteLength:1,components:1};case rr:case td:case _r:return{byteLength:2,components:1};case uc:case hc:return{byteLength:2,components:4};case Li:case cc:case Mn:return{byteLength:4,components:1};case nd:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function sv(i,e,t,n,s,r,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ie,u=new WeakMap;let h;const d=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(R,T){return f?new OffscreenCanvas(R,T):lr("canvas")}function _(R,T,H){let Z=1;const re=fe(R);if((re.width>H||re.height>H)&&(Z=H/Math.max(re.width,re.height)),Z<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){const J=Math.floor(Z*re.width),Re=Math.floor(Z*re.height);h===void 0&&(h=p(J,Re));const ge=T?p(J,Re):h;return ge.width=J,ge.height=Re,ge.getContext("2d").drawImage(R,0,0,J,Re),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+re.width+"x"+re.height+") to ("+J+"x"+Re+")."),ge}else return"data"in R&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+re.width+"x"+re.height+")."),R;return R}function g(R){return R.generateMipmaps}function m(R){i.generateMipmap(R)}function b(R){return R.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?i.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function y(R,T,H,Z,re=!1){if(R!==null){if(i[R]!==void 0)return i[R];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let J=T;if(T===i.RED&&(H===i.FLOAT&&(J=i.R32F),H===i.HALF_FLOAT&&(J=i.R16F),H===i.UNSIGNED_BYTE&&(J=i.R8)),T===i.RED_INTEGER&&(H===i.UNSIGNED_BYTE&&(J=i.R8UI),H===i.UNSIGNED_SHORT&&(J=i.R16UI),H===i.UNSIGNED_INT&&(J=i.R32UI),H===i.BYTE&&(J=i.R8I),H===i.SHORT&&(J=i.R16I),H===i.INT&&(J=i.R32I)),T===i.RG&&(H===i.FLOAT&&(J=i.RG32F),H===i.HALF_FLOAT&&(J=i.RG16F),H===i.UNSIGNED_BYTE&&(J=i.RG8)),T===i.RG_INTEGER&&(H===i.UNSIGNED_BYTE&&(J=i.RG8UI),H===i.UNSIGNED_SHORT&&(J=i.RG16UI),H===i.UNSIGNED_INT&&(J=i.RG32UI),H===i.BYTE&&(J=i.RG8I),H===i.SHORT&&(J=i.RG16I),H===i.INT&&(J=i.RG32I)),T===i.RGB_INTEGER&&(H===i.UNSIGNED_BYTE&&(J=i.RGB8UI),H===i.UNSIGNED_SHORT&&(J=i.RGB16UI),H===i.UNSIGNED_INT&&(J=i.RGB32UI),H===i.BYTE&&(J=i.RGB8I),H===i.SHORT&&(J=i.RGB16I),H===i.INT&&(J=i.RGB32I)),T===i.RGBA_INTEGER&&(H===i.UNSIGNED_BYTE&&(J=i.RGBA8UI),H===i.UNSIGNED_SHORT&&(J=i.RGBA16UI),H===i.UNSIGNED_INT&&(J=i.RGBA32UI),H===i.BYTE&&(J=i.RGBA8I),H===i.SHORT&&(J=i.RGBA16I),H===i.INT&&(J=i.RGBA32I)),T===i.RGB&&H===i.UNSIGNED_INT_5_9_9_9_REV&&(J=i.RGB9_E5),T===i.RGBA){const Re=re?Ba:Ze.getTransfer(Z);H===i.FLOAT&&(J=i.RGBA32F),H===i.HALF_FLOAT&&(J=i.RGBA16F),H===i.UNSIGNED_BYTE&&(J=Re===ct?i.SRGB8_ALPHA8:i.RGBA8),H===i.UNSIGNED_SHORT_4_4_4_4&&(J=i.RGBA4),H===i.UNSIGNED_SHORT_5_5_5_1&&(J=i.RGB5_A1)}return(J===i.R16F||J===i.R32F||J===i.RG16F||J===i.RG32F||J===i.RGBA16F||J===i.RGBA32F)&&e.get("EXT_color_buffer_float"),J}function x(R,T){let H;return R?T===null||T===Li||T===bs?H=i.DEPTH24_STENCIL8:T===Mn?H=i.DEPTH32F_STENCIL8:T===rr&&(H=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===Li||T===bs?H=i.DEPTH_COMPONENT24:T===Mn?H=i.DEPTH_COMPONENT32F:T===rr&&(H=i.DEPTH_COMPONENT16),H}function P(R,T){return g(R)===!0||R.isFramebufferTexture&&R.minFilter!==Ft&&R.minFilter!==xt?Math.log2(Math.max(T.width,T.height))+1:R.mipmaps!==void 0&&R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?T.mipmaps.length:1}function M(R){const T=R.target;T.removeEventListener("dispose",M),A(T),T.isVideoTexture&&u.delete(T)}function w(R){const T=R.target;T.removeEventListener("dispose",w),v(T)}function A(R){const T=n.get(R);if(T.__webglInit===void 0)return;const H=R.source,Z=d.get(H);if(Z){const re=Z[T.__cacheKey];re.usedTimes--,re.usedTimes===0&&S(R),Object.keys(Z).length===0&&d.delete(H)}n.remove(R)}function S(R){const T=n.get(R);i.deleteTexture(T.__webglTexture);const H=R.source,Z=d.get(H);delete Z[T.__cacheKey],a.memory.textures--}function v(R){const T=n.get(R);if(R.depthTexture&&(R.depthTexture.dispose(),n.remove(R.depthTexture)),R.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(T.__webglFramebuffer[Z]))for(let re=0;re<T.__webglFramebuffer[Z].length;re++)i.deleteFramebuffer(T.__webglFramebuffer[Z][re]);else i.deleteFramebuffer(T.__webglFramebuffer[Z]);T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer[Z])}else{if(Array.isArray(T.__webglFramebuffer))for(let Z=0;Z<T.__webglFramebuffer.length;Z++)i.deleteFramebuffer(T.__webglFramebuffer[Z]);else i.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&i.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let Z=0;Z<T.__webglColorRenderbuffer.length;Z++)T.__webglColorRenderbuffer[Z]&&i.deleteRenderbuffer(T.__webglColorRenderbuffer[Z]);T.__webglDepthRenderbuffer&&i.deleteRenderbuffer(T.__webglDepthRenderbuffer)}const H=R.textures;for(let Z=0,re=H.length;Z<re;Z++){const J=n.get(H[Z]);J.__webglTexture&&(i.deleteTexture(J.__webglTexture),a.memory.textures--),n.remove(H[Z])}n.remove(R)}let C=0;function U(){C=0}function N(){const R=C;return R>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+R+" texture units while this GPU supports only "+s.maxTextures),C+=1,R}function F(R){const T=[];return T.push(R.wrapS),T.push(R.wrapT),T.push(R.wrapR||0),T.push(R.magFilter),T.push(R.minFilter),T.push(R.anisotropy),T.push(R.internalFormat),T.push(R.format),T.push(R.type),T.push(R.generateMipmaps),T.push(R.premultiplyAlpha),T.push(R.flipY),T.push(R.unpackAlignment),T.push(R.colorSpace),T.join()}function V(R,T){const H=n.get(R);if(R.isVideoTexture&&ue(R),R.isRenderTargetTexture===!1&&R.version>0&&H.__version!==R.version){const Z=R.image;if(Z===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Z.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Y(H,R,T);return}}t.bindTexture(i.TEXTURE_2D,H.__webglTexture,i.TEXTURE0+T)}function B(R,T){const H=n.get(R);if(R.version>0&&H.__version!==R.version){Y(H,R,T);return}t.bindTexture(i.TEXTURE_2D_ARRAY,H.__webglTexture,i.TEXTURE0+T)}function te(R,T){const H=n.get(R);if(R.version>0&&H.__version!==R.version){Y(H,R,T);return}t.bindTexture(i.TEXTURE_3D,H.__webglTexture,i.TEXTURE0+T)}function G(R,T){const H=n.get(R);if(R.version>0&&H.__version!==R.version){z(H,R,T);return}t.bindTexture(i.TEXTURE_CUBE_MAP,H.__webglTexture,i.TEXTURE0+T)}const se={[fn]:i.REPEAT,[Pn]:i.CLAMP_TO_EDGE,[Aa]:i.MIRRORED_REPEAT},he={[Ft]:i.NEAREST,[Qh]:i.NEAREST_MIPMAP_NEAREST,[Zs]:i.NEAREST_MIPMAP_LINEAR,[xt]:i.LINEAR,[ga]:i.LINEAR_MIPMAP_NEAREST,[nn]:i.LINEAR_MIPMAP_LINEAR},pe={[Ip]:i.NEVER,[Op]:i.ALWAYS,[Lp]:i.LESS,[ud]:i.LEQUAL,[Np]:i.EQUAL,[kp]:i.GEQUAL,[Dp]:i.GREATER,[Up]:i.NOTEQUAL};function Ue(R,T){if(T.type===Mn&&e.has("OES_texture_float_linear")===!1&&(T.magFilter===xt||T.magFilter===ga||T.magFilter===Zs||T.magFilter===nn||T.minFilter===xt||T.minFilter===ga||T.minFilter===Zs||T.minFilter===nn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(R,i.TEXTURE_WRAP_S,se[T.wrapS]),i.texParameteri(R,i.TEXTURE_WRAP_T,se[T.wrapT]),(R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY)&&i.texParameteri(R,i.TEXTURE_WRAP_R,se[T.wrapR]),i.texParameteri(R,i.TEXTURE_MAG_FILTER,he[T.magFilter]),i.texParameteri(R,i.TEXTURE_MIN_FILTER,he[T.minFilter]),T.compareFunction&&(i.texParameteri(R,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(R,i.TEXTURE_COMPARE_FUNC,pe[T.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===Ft||T.minFilter!==Zs&&T.minFilter!==nn||T.type===Mn&&e.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||n.get(T).__currentAnisotropy){const H=e.get("EXT_texture_filter_anisotropic");i.texParameterf(R,H.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,s.getMaxAnisotropy())),n.get(T).__currentAnisotropy=T.anisotropy}}}function Ge(R,T){let H=!1;R.__webglInit===void 0&&(R.__webglInit=!0,T.addEventListener("dispose",M));const Z=T.source;let re=d.get(Z);re===void 0&&(re={},d.set(Z,re));const J=F(T);if(J!==R.__cacheKey){re[J]===void 0&&(re[J]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,H=!0),re[J].usedTimes++;const Re=re[R.__cacheKey];Re!==void 0&&(re[R.__cacheKey].usedTimes--,Re.usedTimes===0&&S(T)),R.__cacheKey=J,R.__webglTexture=re[J].texture}return H}function Y(R,T,H){let Z=i.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(Z=i.TEXTURE_2D_ARRAY),T.isData3DTexture&&(Z=i.TEXTURE_3D);const re=Ge(R,T),J=T.source;t.bindTexture(Z,R.__webglTexture,i.TEXTURE0+H);const Re=n.get(J);if(J.version!==Re.__version||re===!0){t.activeTexture(i.TEXTURE0+H);const ge=Ze.getPrimaries(Ze.workingColorSpace),we=T.colorSpace===Cn?null:Ze.getPrimaries(T.colorSpace),Ke=T.colorSpace===Cn||ge===we?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ke);let le=_(T.image,!1,s.maxTextureSize);le=De(T,le);const Te=r.convert(T.format,T.colorSpace),ke=r.convert(T.type);let Oe=y(T.internalFormat,Te,ke,T.colorSpace,T.isVideoTexture);Ue(Z,T);let Ee;const Je=T.mipmaps,qe=T.isVideoTexture!==!0,ut=Re.__version===void 0||re===!0,D=J.dataReady,_e=P(T,le);if(T.isDepthTexture)Oe=x(T.format===Ms,T.type),ut&&(qe?t.texStorage2D(i.TEXTURE_2D,1,Oe,le.width,le.height):t.texImage2D(i.TEXTURE_2D,0,Oe,le.width,le.height,0,Te,ke,null));else if(T.isDataTexture)if(Je.length>0){qe&&ut&&t.texStorage2D(i.TEXTURE_2D,_e,Oe,Je[0].width,Je[0].height);for(let q=0,ee=Je.length;q<ee;q++)Ee=Je[q],qe?D&&t.texSubImage2D(i.TEXTURE_2D,q,0,0,Ee.width,Ee.height,Te,ke,Ee.data):t.texImage2D(i.TEXTURE_2D,q,Oe,Ee.width,Ee.height,0,Te,ke,Ee.data);T.generateMipmaps=!1}else qe?(ut&&t.texStorage2D(i.TEXTURE_2D,_e,Oe,le.width,le.height),D&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,le.width,le.height,Te,ke,le.data)):t.texImage2D(i.TEXTURE_2D,0,Oe,le.width,le.height,0,Te,ke,le.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){qe&&ut&&t.texStorage3D(i.TEXTURE_2D_ARRAY,_e,Oe,Je[0].width,Je[0].height,le.depth);for(let q=0,ee=Je.length;q<ee;q++)if(Ee=Je[q],T.format!==Kt)if(Te!==null)if(qe){if(D)if(T.layerUpdates.size>0){const be=eh(Ee.width,Ee.height,T.format,T.type);for(const ve of T.layerUpdates){const We=Ee.data.subarray(ve*be/Ee.data.BYTES_PER_ELEMENT,(ve+1)*be/Ee.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,ve,Ee.width,Ee.height,1,Te,We)}T.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,0,Ee.width,Ee.height,le.depth,Te,Ee.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,q,Oe,Ee.width,Ee.height,le.depth,0,Ee.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else qe?D&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,0,Ee.width,Ee.height,le.depth,Te,ke,Ee.data):t.texImage3D(i.TEXTURE_2D_ARRAY,q,Oe,Ee.width,Ee.height,le.depth,0,Te,ke,Ee.data)}else{qe&&ut&&t.texStorage2D(i.TEXTURE_2D,_e,Oe,Je[0].width,Je[0].height);for(let q=0,ee=Je.length;q<ee;q++)Ee=Je[q],T.format!==Kt?Te!==null?qe?D&&t.compressedTexSubImage2D(i.TEXTURE_2D,q,0,0,Ee.width,Ee.height,Te,Ee.data):t.compressedTexImage2D(i.TEXTURE_2D,q,Oe,Ee.width,Ee.height,0,Ee.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):qe?D&&t.texSubImage2D(i.TEXTURE_2D,q,0,0,Ee.width,Ee.height,Te,ke,Ee.data):t.texImage2D(i.TEXTURE_2D,q,Oe,Ee.width,Ee.height,0,Te,ke,Ee.data)}else if(T.isDataArrayTexture)if(qe){if(ut&&t.texStorage3D(i.TEXTURE_2D_ARRAY,_e,Oe,le.width,le.height,le.depth),D)if(T.layerUpdates.size>0){const q=eh(le.width,le.height,T.format,T.type);for(const ee of T.layerUpdates){const be=le.data.subarray(ee*q/le.data.BYTES_PER_ELEMENT,(ee+1)*q/le.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ee,le.width,le.height,1,Te,ke,be)}T.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,le.width,le.height,le.depth,Te,ke,le.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Oe,le.width,le.height,le.depth,0,Te,ke,le.data);else if(T.isData3DTexture)qe?(ut&&t.texStorage3D(i.TEXTURE_3D,_e,Oe,le.width,le.height,le.depth),D&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,le.width,le.height,le.depth,Te,ke,le.data)):t.texImage3D(i.TEXTURE_3D,0,Oe,le.width,le.height,le.depth,0,Te,ke,le.data);else if(T.isFramebufferTexture){if(ut)if(qe)t.texStorage2D(i.TEXTURE_2D,_e,Oe,le.width,le.height);else{let q=le.width,ee=le.height;for(let be=0;be<_e;be++)t.texImage2D(i.TEXTURE_2D,be,Oe,q,ee,0,Te,ke,null),q>>=1,ee>>=1}}else if(Je.length>0){if(qe&&ut){const q=fe(Je[0]);t.texStorage2D(i.TEXTURE_2D,_e,Oe,q.width,q.height)}for(let q=0,ee=Je.length;q<ee;q++)Ee=Je[q],qe?D&&t.texSubImage2D(i.TEXTURE_2D,q,0,0,Te,ke,Ee):t.texImage2D(i.TEXTURE_2D,q,Oe,Te,ke,Ee);T.generateMipmaps=!1}else if(qe){if(ut){const q=fe(le);t.texStorage2D(i.TEXTURE_2D,_e,Oe,q.width,q.height)}D&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,Te,ke,le)}else t.texImage2D(i.TEXTURE_2D,0,Oe,Te,ke,le);g(T)&&m(Z),Re.__version=J.version,T.onUpdate&&T.onUpdate(T)}R.__version=T.version}function z(R,T,H){if(T.image.length!==6)return;const Z=Ge(R,T),re=T.source;t.bindTexture(i.TEXTURE_CUBE_MAP,R.__webglTexture,i.TEXTURE0+H);const J=n.get(re);if(re.version!==J.__version||Z===!0){t.activeTexture(i.TEXTURE0+H);const Re=Ze.getPrimaries(Ze.workingColorSpace),ge=T.colorSpace===Cn?null:Ze.getPrimaries(T.colorSpace),we=T.colorSpace===Cn||Re===ge?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,we);const Ke=T.isCompressedTexture||T.image[0].isCompressedTexture,le=T.image[0]&&T.image[0].isDataTexture,Te=[];for(let ee=0;ee<6;ee++)!Ke&&!le?Te[ee]=_(T.image[ee],!0,s.maxCubemapSize):Te[ee]=le?T.image[ee].image:T.image[ee],Te[ee]=De(T,Te[ee]);const ke=Te[0],Oe=r.convert(T.format,T.colorSpace),Ee=r.convert(T.type),Je=y(T.internalFormat,Oe,Ee,T.colorSpace),qe=T.isVideoTexture!==!0,ut=J.__version===void 0||Z===!0,D=re.dataReady;let _e=P(T,ke);Ue(i.TEXTURE_CUBE_MAP,T);let q;if(Ke){qe&&ut&&t.texStorage2D(i.TEXTURE_CUBE_MAP,_e,Je,ke.width,ke.height);for(let ee=0;ee<6;ee++){q=Te[ee].mipmaps;for(let be=0;be<q.length;be++){const ve=q[be];T.format!==Kt?Oe!==null?qe?D&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ee,be,0,0,ve.width,ve.height,Oe,ve.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ee,be,Je,ve.width,ve.height,0,ve.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):qe?D&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ee,be,0,0,ve.width,ve.height,Oe,Ee,ve.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ee,be,Je,ve.width,ve.height,0,Oe,Ee,ve.data)}}}else{if(q=T.mipmaps,qe&&ut){q.length>0&&_e++;const ee=fe(Te[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,_e,Je,ee.width,ee.height)}for(let ee=0;ee<6;ee++)if(le){qe?D&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ee,0,0,0,Te[ee].width,Te[ee].height,Oe,Ee,Te[ee].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ee,0,Je,Te[ee].width,Te[ee].height,0,Oe,Ee,Te[ee].data);for(let be=0;be<q.length;be++){const We=q[be].image[ee].image;qe?D&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ee,be+1,0,0,We.width,We.height,Oe,Ee,We.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ee,be+1,Je,We.width,We.height,0,Oe,Ee,We.data)}}else{qe?D&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ee,0,0,0,Oe,Ee,Te[ee]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ee,0,Je,Oe,Ee,Te[ee]);for(let be=0;be<q.length;be++){const ve=q[be];qe?D&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ee,be+1,0,0,Oe,Ee,ve.image[ee]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ee,be+1,Je,Oe,Ee,ve.image[ee])}}}g(T)&&m(i.TEXTURE_CUBE_MAP),J.__version=re.version,T.onUpdate&&T.onUpdate(T)}R.__version=T.version}function $(R,T,H,Z,re,J){const Re=r.convert(H.format,H.colorSpace),ge=r.convert(H.type),we=y(H.internalFormat,Re,ge,H.colorSpace),Ke=n.get(T),le=n.get(H);if(le.__renderTarget=T,!Ke.__hasExternalTextures){const Te=Math.max(1,T.width>>J),ke=Math.max(1,T.height>>J);re===i.TEXTURE_3D||re===i.TEXTURE_2D_ARRAY?t.texImage3D(re,J,we,Te,ke,T.depth,0,Re,ge,null):t.texImage2D(re,J,we,Te,ke,0,Re,ge,null)}t.bindFramebuffer(i.FRAMEBUFFER,R),xe(T)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Z,re,le.__webglTexture,0,ae(T)):(re===i.TEXTURE_2D||re>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&re<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Z,re,le.__webglTexture,J),t.bindFramebuffer(i.FRAMEBUFFER,null)}function K(R,T,H){if(i.bindRenderbuffer(i.RENDERBUFFER,R),T.depthBuffer){const Z=T.depthTexture,re=Z&&Z.isDepthTexture?Z.type:null,J=x(T.stencilBuffer,re),Re=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ge=ae(T);xe(T)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ge,J,T.width,T.height):H?i.renderbufferStorageMultisample(i.RENDERBUFFER,ge,J,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,J,T.width,T.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Re,i.RENDERBUFFER,R)}else{const Z=T.textures;for(let re=0;re<Z.length;re++){const J=Z[re],Re=r.convert(J.format,J.colorSpace),ge=r.convert(J.type),we=y(J.internalFormat,Re,ge,J.colorSpace),Ke=ae(T);H&&xe(T)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ke,we,T.width,T.height):xe(T)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ke,we,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,we,T.width,T.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Q(R,T){if(T&&T.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,R),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const Z=n.get(T.depthTexture);Z.__renderTarget=T,(!Z.__webglTexture||T.depthTexture.image.width!==T.width||T.depthTexture.image.height!==T.height)&&(T.depthTexture.image.width=T.width,T.depthTexture.image.height=T.height,T.depthTexture.needsUpdate=!0),V(T.depthTexture,0);const re=Z.__webglTexture,J=ae(T);if(T.depthTexture.format===fs)xe(T)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,re,0,J):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,re,0);else if(T.depthTexture.format===Ms)xe(T)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,re,0,J):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,re,0);else throw new Error("Unknown depthTexture format")}function Me(R){const T=n.get(R),H=R.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==R.depthTexture){const Z=R.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),Z){const re=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,Z.removeEventListener("dispose",re)};Z.addEventListener("dispose",re),T.__depthDisposeCallback=re}T.__boundDepthTexture=Z}if(R.depthTexture&&!T.__autoAllocateDepthBuffer){if(H)throw new Error("target.depthTexture not supported in Cube render targets");Q(T.__webglFramebuffer,R)}else if(H){T.__webglDepthbuffer=[];for(let Z=0;Z<6;Z++)if(t.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer[Z]),T.__webglDepthbuffer[Z]===void 0)T.__webglDepthbuffer[Z]=i.createRenderbuffer(),K(T.__webglDepthbuffer[Z],R,!1);else{const re=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,J=T.__webglDepthbuffer[Z];i.bindRenderbuffer(i.RENDERBUFFER,J),i.framebufferRenderbuffer(i.FRAMEBUFFER,re,i.RENDERBUFFER,J)}}else if(t.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=i.createRenderbuffer(),K(T.__webglDepthbuffer,R,!1);else{const Z=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,re=T.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,re),i.framebufferRenderbuffer(i.FRAMEBUFFER,Z,i.RENDERBUFFER,re)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function oe(R,T,H){const Z=n.get(R);T!==void 0&&$(Z.__webglFramebuffer,R,R.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),H!==void 0&&Me(R)}function Ae(R){const T=R.texture,H=n.get(R),Z=n.get(T);R.addEventListener("dispose",w);const re=R.textures,J=R.isWebGLCubeRenderTarget===!0,Re=re.length>1;if(Re||(Z.__webglTexture===void 0&&(Z.__webglTexture=i.createTexture()),Z.__version=T.version,a.memory.textures++),J){H.__webglFramebuffer=[];for(let ge=0;ge<6;ge++)if(T.mipmaps&&T.mipmaps.length>0){H.__webglFramebuffer[ge]=[];for(let we=0;we<T.mipmaps.length;we++)H.__webglFramebuffer[ge][we]=i.createFramebuffer()}else H.__webglFramebuffer[ge]=i.createFramebuffer()}else{if(T.mipmaps&&T.mipmaps.length>0){H.__webglFramebuffer=[];for(let ge=0;ge<T.mipmaps.length;ge++)H.__webglFramebuffer[ge]=i.createFramebuffer()}else H.__webglFramebuffer=i.createFramebuffer();if(Re)for(let ge=0,we=re.length;ge<we;ge++){const Ke=n.get(re[ge]);Ke.__webglTexture===void 0&&(Ke.__webglTexture=i.createTexture(),a.memory.textures++)}if(R.samples>0&&xe(R)===!1){H.__webglMultisampledFramebuffer=i.createFramebuffer(),H.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,H.__webglMultisampledFramebuffer);for(let ge=0;ge<re.length;ge++){const we=re[ge];H.__webglColorRenderbuffer[ge]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,H.__webglColorRenderbuffer[ge]);const Ke=r.convert(we.format,we.colorSpace),le=r.convert(we.type),Te=y(we.internalFormat,Ke,le,we.colorSpace,R.isXRRenderTarget===!0),ke=ae(R);i.renderbufferStorageMultisample(i.RENDERBUFFER,ke,Te,R.width,R.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ge,i.RENDERBUFFER,H.__webglColorRenderbuffer[ge])}i.bindRenderbuffer(i.RENDERBUFFER,null),R.depthBuffer&&(H.__webglDepthRenderbuffer=i.createRenderbuffer(),K(H.__webglDepthRenderbuffer,R,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(J){t.bindTexture(i.TEXTURE_CUBE_MAP,Z.__webglTexture),Ue(i.TEXTURE_CUBE_MAP,T);for(let ge=0;ge<6;ge++)if(T.mipmaps&&T.mipmaps.length>0)for(let we=0;we<T.mipmaps.length;we++)$(H.__webglFramebuffer[ge][we],R,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,we);else $(H.__webglFramebuffer[ge],R,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0);g(T)&&m(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Re){for(let ge=0,we=re.length;ge<we;ge++){const Ke=re[ge],le=n.get(Ke);t.bindTexture(i.TEXTURE_2D,le.__webglTexture),Ue(i.TEXTURE_2D,Ke),$(H.__webglFramebuffer,R,Ke,i.COLOR_ATTACHMENT0+ge,i.TEXTURE_2D,0),g(Ke)&&m(i.TEXTURE_2D)}t.unbindTexture()}else{let ge=i.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(ge=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ge,Z.__webglTexture),Ue(ge,T),T.mipmaps&&T.mipmaps.length>0)for(let we=0;we<T.mipmaps.length;we++)$(H.__webglFramebuffer[we],R,T,i.COLOR_ATTACHMENT0,ge,we);else $(H.__webglFramebuffer,R,T,i.COLOR_ATTACHMENT0,ge,0);g(T)&&m(ge),t.unbindTexture()}R.depthBuffer&&Me(R)}function j(R){const T=R.textures;for(let H=0,Z=T.length;H<Z;H++){const re=T[H];if(g(re)){const J=b(R),Re=n.get(re).__webglTexture;t.bindTexture(J,Re),m(J),t.unbindTexture()}}}const ne=[],I=[];function Se(R){if(R.samples>0){if(xe(R)===!1){const T=R.textures,H=R.width,Z=R.height;let re=i.COLOR_BUFFER_BIT;const J=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Re=n.get(R),ge=T.length>1;if(ge)for(let we=0;we<T.length;we++)t.bindFramebuffer(i.FRAMEBUFFER,Re.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+we,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Re.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+we,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Re.__webglMultisampledFramebuffer),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Re.__webglFramebuffer);for(let we=0;we<T.length;we++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(re|=i.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(re|=i.STENCIL_BUFFER_BIT)),ge){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Re.__webglColorRenderbuffer[we]);const Ke=n.get(T[we]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Ke,0)}i.blitFramebuffer(0,0,H,Z,0,0,H,Z,re,i.NEAREST),l===!0&&(ne.length=0,I.length=0,ne.push(i.COLOR_ATTACHMENT0+we),R.depthBuffer&&R.resolveDepthBuffer===!1&&(ne.push(J),I.push(J),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,I)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,ne))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ge)for(let we=0;we<T.length;we++){t.bindFramebuffer(i.FRAMEBUFFER,Re.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+we,i.RENDERBUFFER,Re.__webglColorRenderbuffer[we]);const Ke=n.get(T[we]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Re.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+we,i.TEXTURE_2D,Ke,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Re.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.resolveDepthBuffer===!1&&l){const T=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[T])}}}function ae(R){return Math.min(s.maxSamples,R.samples)}function xe(R){const T=n.get(R);return R.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function ue(R){const T=a.render.frame;u.get(R)!==T&&(u.set(R,T),R.update())}function De(R,T){const H=R.colorSpace,Z=R.format,re=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||H!==Wt&&H!==Cn&&(Ze.getTransfer(H)===ct?(Z!==Kt||re!==Qn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",H)),T}function fe(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=N,this.resetTextureUnits=U,this.setTexture2D=V,this.setTexture2DArray=B,this.setTexture3D=te,this.setTextureCube=G,this.rebindTextures=oe,this.setupRenderTarget=Ae,this.updateRenderTargetMipmap=j,this.updateMultisampleRenderTarget=Se,this.setupDepthRenderbuffer=Me,this.setupFrameBufferTexture=$,this.useMultisampledRTT=xe}function rv(i,e){function t(n,s=Cn){let r;const a=Ze.getTransfer(s);if(n===Qn)return i.UNSIGNED_BYTE;if(n===uc)return i.UNSIGNED_SHORT_4_4_4_4;if(n===hc)return i.UNSIGNED_SHORT_5_5_5_1;if(n===nd)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===ed)return i.BYTE;if(n===td)return i.SHORT;if(n===rr)return i.UNSIGNED_SHORT;if(n===cc)return i.INT;if(n===Li)return i.UNSIGNED_INT;if(n===Mn)return i.FLOAT;if(n===_r)return i.HALF_FLOAT;if(n===id)return i.ALPHA;if(n===sd)return i.RGB;if(n===Kt)return i.RGBA;if(n===rd)return i.LUMINANCE;if(n===ad)return i.LUMINANCE_ALPHA;if(n===fs)return i.DEPTH_COMPONENT;if(n===Ms)return i.DEPTH_STENCIL;if(n===dc)return i.RED;if(n===fc)return i.RED_INTEGER;if(n===od)return i.RG;if(n===pc)return i.RG_INTEGER;if(n===mc)return i.RGBA_INTEGER;if(n===_a||n===xa||n===va||n===ya)if(a===ct)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===_a)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===xa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===va)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ya)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===_a)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===xa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===va)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ya)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===_l||n===xl||n===vl||n===yl)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===_l)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===xl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===vl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===yl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===bl||n===Ml||n===Sl)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===bl||n===Ml)return a===ct?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Sl)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===wl||n===Tl||n===El||n===Al||n===Rl||n===Cl||n===Pl||n===Il||n===Ll||n===Nl||n===Dl||n===Ul||n===kl||n===Ol)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===wl)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Tl)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===El)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Al)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Rl)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Cl)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Pl)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Il)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Ll)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Nl)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Dl)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Ul)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===kl)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Ol)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===ba||n===Fl||n===Bl)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===ba)return a===ct?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Fl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Bl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===ld||n===zl||n===Hl||n===Vl)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===ba)return r.COMPRESSED_RED_RGTC1_EXT;if(n===zl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Hl)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Vl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===bs?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}class av extends qt{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}}class dt extends at{constructor(){super(),this.isGroup=!0,this.type="Group"}}const ov={type:"move"};class Po{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new dt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new dt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new dt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(const _ of e.hand.values()){const g=t.getJointPose(_,n),m=this._getHandJoint(c,_);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}const u=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],d=u.position.distanceTo(h.position),f=.02,p=.005;c.inputState.pinching&&d>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(ov)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new dt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}const lv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,cv=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class uv{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){const s=new Tt,r=e.properties.get(s);r.__webglTexture=t.texture,(t.depthNear!=n.depthNear||t.depthFar!=n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=s}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new _i({vertexShader:lv,fragmentShader:cv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new He(new Gt(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class hv extends Ui{constructor(e,t){super();const n=this;let s=null,r=1,a=null,o="local-floor",l=1,c=null,u=null,h=null,d=null,f=null,p=null;const _=new uv,g=t.getContextAttributes();let m=null,b=null;const y=[],x=[],P=new ie;let M=null;const w=new qt;w.viewport=new et;const A=new qt;A.viewport=new et;const S=[w,A],v=new av;let C=null,U=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let z=y[Y];return z===void 0&&(z=new Po,y[Y]=z),z.getTargetRaySpace()},this.getControllerGrip=function(Y){let z=y[Y];return z===void 0&&(z=new Po,y[Y]=z),z.getGripSpace()},this.getHand=function(Y){let z=y[Y];return z===void 0&&(z=new Po,y[Y]=z),z.getHandSpace()};function N(Y){const z=x.indexOf(Y.inputSource);if(z===-1)return;const $=y[z];$!==void 0&&($.update(Y.inputSource,Y.frame,c||a),$.dispatchEvent({type:Y.type,data:Y.inputSource}))}function F(){s.removeEventListener("select",N),s.removeEventListener("selectstart",N),s.removeEventListener("selectend",N),s.removeEventListener("squeeze",N),s.removeEventListener("squeezestart",N),s.removeEventListener("squeezeend",N),s.removeEventListener("end",F),s.removeEventListener("inputsourceschange",V);for(let Y=0;Y<y.length;Y++){const z=x[Y];z!==null&&(x[Y]=null,y[Y].disconnect(z))}C=null,U=null,_.reset(),e.setRenderTarget(m),f=null,d=null,h=null,s=null,b=null,Ge.stop(),n.isPresenting=!1,e.setPixelRatio(M),e.setSize(P.width,P.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return h},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(m=e.getRenderTarget(),s.addEventListener("select",N),s.addEventListener("selectstart",N),s.addEventListener("selectend",N),s.addEventListener("squeeze",N),s.addEventListener("squeezestart",N),s.addEventListener("squeezeend",N),s.addEventListener("end",F),s.addEventListener("inputsourceschange",V),g.xrCompatible!==!0&&await t.makeXRCompatible(),M=e.getPixelRatio(),e.getSize(P),s.renderState.layers===void 0){const z={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,z),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),b=new Ni(f.framebufferWidth,f.framebufferHeight,{format:Kt,type:Qn,colorSpace:e.outputColorSpace,stencilBuffer:g.stencil})}else{let z=null,$=null,K=null;g.depth&&(K=g.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,z=g.stencil?Ms:fs,$=g.stencil?bs:Li);const Q={colorFormat:t.RGBA8,depthFormat:K,scaleFactor:r};h=new XRWebGLBinding(s,t),d=h.createProjectionLayer(Q),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),b=new Ni(d.textureWidth,d.textureHeight,{format:Kt,type:Qn,depthTexture:new bd(d.textureWidth,d.textureHeight,$,void 0,void 0,void 0,void 0,void 0,void 0,z),stencilBuffer:g.stencil,colorSpace:e.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Ge.setContext(s),Ge.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function V(Y){for(let z=0;z<Y.removed.length;z++){const $=Y.removed[z],K=x.indexOf($);K>=0&&(x[K]=null,y[K].disconnect($))}for(let z=0;z<Y.added.length;z++){const $=Y.added[z];let K=x.indexOf($);if(K===-1){for(let Me=0;Me<y.length;Me++)if(Me>=x.length){x.push($),K=Me;break}else if(x[Me]===null){x[Me]=$,K=Me;break}if(K===-1)break}const Q=y[K];Q&&Q.connect($)}}const B=new L,te=new L;function G(Y,z,$){B.setFromMatrixPosition(z.matrixWorld),te.setFromMatrixPosition($.matrixWorld);const K=B.distanceTo(te),Q=z.projectionMatrix.elements,Me=$.projectionMatrix.elements,oe=Q[14]/(Q[10]-1),Ae=Q[14]/(Q[10]+1),j=(Q[9]+1)/Q[5],ne=(Q[9]-1)/Q[5],I=(Q[8]-1)/Q[0],Se=(Me[8]+1)/Me[0],ae=oe*I,xe=oe*Se,ue=K/(-I+Se),De=ue*-I;if(z.matrixWorld.decompose(Y.position,Y.quaternion,Y.scale),Y.translateX(De),Y.translateZ(ue),Y.matrixWorld.compose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldInverse.copy(Y.matrixWorld).invert(),Q[10]===-1)Y.projectionMatrix.copy(z.projectionMatrix),Y.projectionMatrixInverse.copy(z.projectionMatrixInverse);else{const fe=oe+ue,R=Ae+ue,T=ae-De,H=xe+(K-De),Z=j*Ae/R*fe,re=ne*Ae/R*fe;Y.projectionMatrix.makePerspective(T,H,Z,re,fe,R),Y.projectionMatrixInverse.copy(Y.projectionMatrix).invert()}}function se(Y,z){z===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(z.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;let z=Y.near,$=Y.far;_.texture!==null&&(_.depthNear>0&&(z=_.depthNear),_.depthFar>0&&($=_.depthFar)),v.near=A.near=w.near=z,v.far=A.far=w.far=$,(C!==v.near||U!==v.far)&&(s.updateRenderState({depthNear:v.near,depthFar:v.far}),C=v.near,U=v.far),w.layers.mask=Y.layers.mask|2,A.layers.mask=Y.layers.mask|4,v.layers.mask=w.layers.mask|A.layers.mask;const K=Y.parent,Q=v.cameras;se(v,K);for(let Me=0;Me<Q.length;Me++)se(Q[Me],K);Q.length===2?G(v,w,A):v.projectionMatrix.copy(w.projectionMatrix),he(Y,v,K)};function he(Y,z,$){$===null?Y.matrix.copy(z.matrixWorld):(Y.matrix.copy($.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(z.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(z.projectionMatrix),Y.projectionMatrixInverse.copy(z.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=Ss*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return v},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(Y){l=Y,d!==null&&(d.fixedFoveation=Y),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Y)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(v)};let pe=null;function Ue(Y,z){if(u=z.getViewerPose(c||a),p=z,u!==null){const $=u.views;f!==null&&(e.setRenderTargetFramebuffer(b,f.framebuffer),e.setRenderTarget(b));let K=!1;$.length!==v.cameras.length&&(v.cameras.length=0,K=!0);for(let Me=0;Me<$.length;Me++){const oe=$[Me];let Ae=null;if(f!==null)Ae=f.getViewport(oe);else{const ne=h.getViewSubImage(d,oe);Ae=ne.viewport,Me===0&&(e.setRenderTargetTextures(b,ne.colorTexture,d.ignoreDepthValues?void 0:ne.depthStencilTexture),e.setRenderTarget(b))}let j=S[Me];j===void 0&&(j=new qt,j.layers.enable(Me),j.viewport=new et,S[Me]=j),j.matrix.fromArray(oe.transform.matrix),j.matrix.decompose(j.position,j.quaternion,j.scale),j.projectionMatrix.fromArray(oe.projectionMatrix),j.projectionMatrixInverse.copy(j.projectionMatrix).invert(),j.viewport.set(Ae.x,Ae.y,Ae.width,Ae.height),Me===0&&(v.matrix.copy(j.matrix),v.matrix.decompose(v.position,v.quaternion,v.scale)),K===!0&&v.cameras.push(j)}const Q=s.enabledFeatures;if(Q&&Q.includes("depth-sensing")){const Me=h.getDepthInformation($[0]);Me&&Me.isValid&&Me.texture&&_.init(e,Me,s.renderState)}}for(let $=0;$<y.length;$++){const K=x[$],Q=y[$];K!==null&&Q!==void 0&&Q.update(K,z,c||a)}pe&&pe(Y,z),z.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:z}),p=null}const Ge=new yd;Ge.setAnimationLoop(Ue),this.setAnimationLoop=function(Y){pe=Y},this.dispose=function(){}}}const Ei=new In,dv=new Fe;function fv(i,e){function t(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,_d(i)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function s(g,m,b,y,x){m.isMeshBasicMaterial||m.isMeshLambertMaterial?r(g,m):m.isMeshToonMaterial?(r(g,m),h(g,m)):m.isMeshPhongMaterial?(r(g,m),u(g,m)):m.isMeshStandardMaterial?(r(g,m),d(g,m),m.isMeshPhysicalMaterial&&f(g,m,x)):m.isMeshMatcapMaterial?(r(g,m),p(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),_(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(a(g,m),m.isLineDashedMaterial&&o(g,m)):m.isPointsMaterial?l(g,m,b,y):m.isSpriteMaterial?c(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,t(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===Zt&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,t(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===Zt&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,t(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,t(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);const b=e.get(m),y=b.envMap,x=b.envMapRotation;y&&(g.envMap.value=y,Ei.copy(x),Ei.x*=-1,Ei.y*=-1,Ei.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(Ei.y*=-1,Ei.z*=-1),g.envMapRotation.value.setFromMatrix4(dv.makeRotationFromEuler(Ei)),g.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,g.aoMapTransform))}function a(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform))}function o(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,b,y){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*b,g.scale.value=y*.5,m.map&&(g.map.value=m.map,t(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function u(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function h(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function d(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function f(g,m,b){g.ior.value=m.ior,m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===Zt&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=b.texture,g.transmissionSamplerSize.value.set(b.width,b.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function _(g,m){const b=e.get(m).light;g.referencePosition.value.setFromMatrixPosition(b.matrixWorld),g.nearDistance.value=b.shadow.camera.near,g.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function pv(i,e,t,n){let s={},r={},a=[];const o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(b,y){const x=y.program;n.uniformBlockBinding(b,x)}function c(b,y){let x=s[b.id];x===void 0&&(p(b),x=u(b),s[b.id]=x,b.addEventListener("dispose",g));const P=y.program;n.updateUBOMapping(b,P);const M=e.render.frame;r[b.id]!==M&&(d(b),r[b.id]=M)}function u(b){const y=h();b.__bindingPointIndex=y;const x=i.createBuffer(),P=b.__size,M=b.usage;return i.bindBuffer(i.UNIFORM_BUFFER,x),i.bufferData(i.UNIFORM_BUFFER,P,M),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,y,x),x}function h(){for(let b=0;b<o;b++)if(a.indexOf(b)===-1)return a.push(b),b;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(b){const y=s[b.id],x=b.uniforms,P=b.__cache;i.bindBuffer(i.UNIFORM_BUFFER,y);for(let M=0,w=x.length;M<w;M++){const A=Array.isArray(x[M])?x[M]:[x[M]];for(let S=0,v=A.length;S<v;S++){const C=A[S];if(f(C,M,S,P)===!0){const U=C.__offset,N=Array.isArray(C.value)?C.value:[C.value];let F=0;for(let V=0;V<N.length;V++){const B=N[V],te=_(B);typeof B=="number"||typeof B=="boolean"?(C.__data[0]=B,i.bufferSubData(i.UNIFORM_BUFFER,U+F,C.__data)):B.isMatrix3?(C.__data[0]=B.elements[0],C.__data[1]=B.elements[1],C.__data[2]=B.elements[2],C.__data[3]=0,C.__data[4]=B.elements[3],C.__data[5]=B.elements[4],C.__data[6]=B.elements[5],C.__data[7]=0,C.__data[8]=B.elements[6],C.__data[9]=B.elements[7],C.__data[10]=B.elements[8],C.__data[11]=0):(B.toArray(C.__data,F),F+=te.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,U,C.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(b,y,x,P){const M=b.value,w=y+"_"+x;if(P[w]===void 0)return typeof M=="number"||typeof M=="boolean"?P[w]=M:P[w]=M.clone(),!0;{const A=P[w];if(typeof M=="number"||typeof M=="boolean"){if(A!==M)return P[w]=M,!0}else if(A.equals(M)===!1)return A.copy(M),!0}return!1}function p(b){const y=b.uniforms;let x=0;const P=16;for(let w=0,A=y.length;w<A;w++){const S=Array.isArray(y[w])?y[w]:[y[w]];for(let v=0,C=S.length;v<C;v++){const U=S[v],N=Array.isArray(U.value)?U.value:[U.value];for(let F=0,V=N.length;F<V;F++){const B=N[F],te=_(B),G=x%P,se=G%te.boundary,he=G+se;x+=se,he!==0&&P-he<te.storage&&(x+=P-he),U.__data=new Float32Array(te.storage/Float32Array.BYTES_PER_ELEMENT),U.__offset=x,x+=te.storage}}}const M=x%P;return M>0&&(x+=P-M),b.__size=x,b.__cache={},this}function _(b){const y={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(y.boundary=4,y.storage=4):b.isVector2?(y.boundary=8,y.storage=8):b.isVector3||b.isColor?(y.boundary=16,y.storage=12):b.isVector4?(y.boundary=16,y.storage=16):b.isMatrix3?(y.boundary=48,y.storage=48):b.isMatrix4?(y.boundary=64,y.storage=64):b.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",b),y}function g(b){const y=b.target;y.removeEventListener("dispose",g);const x=a.indexOf(y.__bindingPointIndex);a.splice(x,1),i.deleteBuffer(s[y.id]),delete s[y.id],delete r[y.id]}function m(){for(const b in s)i.deleteBuffer(s[b]);a=[],s={},r={}}return{bind:l,update:c,dispose:m}}class a1{constructor(e={}){const{canvas:t=em(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reverseDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=a;const p=new Uint32Array(4),_=new Int32Array(4);let g=null,m=null;const b=[],y=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Qe,this.toneMapping=mi,this.toneMappingExposure=1;const x=this;let P=!1,M=0,w=0,A=null,S=-1,v=null;const C=new et,U=new et;let N=null;const F=new Le(0);let V=0,B=t.width,te=t.height,G=1,se=null,he=null;const pe=new et(0,0,B,te),Ue=new et(0,0,B,te);let Ge=!1;const Y=new vc;let z=!1,$=!1;const K=new Fe,Q=new Fe,Me=new L,oe=new et,Ae={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let j=!1;function ne(){return A===null?G:1}let I=n;function Se(E,k){return t.getContext(E,k)}try{const E={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${lc}`),t.addEventListener("webglcontextlost",ee,!1),t.addEventListener("webglcontextrestored",be,!1),t.addEventListener("webglcontextcreationerror",ve,!1),I===null){const k="webgl2";if(I=Se(k,E),I===null)throw Se(k)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(E){throw console.error("THREE.WebGLRenderer: "+E.message),E}let ae,xe,ue,De,fe,R,T,H,Z,re,J,Re,ge,we,Ke,le,Te,ke,Oe,Ee,Je,qe,ut,D;function _e(){ae=new y_(I),ae.init(),qe=new rv(I,ae),xe=new p_(I,ae,e,qe),ue=new nv(I,ae),xe.reverseDepthBuffer&&d&&ue.buffers.depth.setReversed(!0),De=new S_(I),fe=new Hx,R=new sv(I,ae,ue,fe,xe,qe,De),T=new g_(x),H=new v_(x),Z=new Pm(I),ut=new d_(I,Z),re=new b_(I,Z,De,ut),J=new T_(I,re,Z,De),Oe=new w_(I,xe,R),le=new m_(fe),Re=new zx(x,T,H,ae,xe,ut,le),ge=new fv(x,fe),we=new Gx,Ke=new Kx(ae),ke=new h_(x,T,H,ue,J,f,l),Te=new ev(x,J,xe),D=new pv(I,De,xe,ue),Ee=new f_(I,ae,De),Je=new M_(I,ae,De),De.programs=Re.programs,x.capabilities=xe,x.extensions=ae,x.properties=fe,x.renderLists=we,x.shadowMap=Te,x.state=ue,x.info=De}_e();const q=new hv(x,I);this.xr=q,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){const E=ae.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){const E=ae.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return G},this.setPixelRatio=function(E){E!==void 0&&(G=E,this.setSize(B,te,!1))},this.getSize=function(E){return E.set(B,te)},this.setSize=function(E,k,W=!0){if(q.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}B=E,te=k,t.width=Math.floor(E*G),t.height=Math.floor(k*G),W===!0&&(t.style.width=E+"px",t.style.height=k+"px"),this.setViewport(0,0,E,k)},this.getDrawingBufferSize=function(E){return E.set(B*G,te*G).floor()},this.setDrawingBufferSize=function(E,k,W){B=E,te=k,G=W,t.width=Math.floor(E*W),t.height=Math.floor(k*W),this.setViewport(0,0,E,k)},this.getCurrentViewport=function(E){return E.copy(C)},this.getViewport=function(E){return E.copy(pe)},this.setViewport=function(E,k,W,X){E.isVector4?pe.set(E.x,E.y,E.z,E.w):pe.set(E,k,W,X),ue.viewport(C.copy(pe).multiplyScalar(G).round())},this.getScissor=function(E){return E.copy(Ue)},this.setScissor=function(E,k,W,X){E.isVector4?Ue.set(E.x,E.y,E.z,E.w):Ue.set(E,k,W,X),ue.scissor(U.copy(Ue).multiplyScalar(G).round())},this.getScissorTest=function(){return Ge},this.setScissorTest=function(E){ue.setScissorTest(Ge=E)},this.setOpaqueSort=function(E){se=E},this.setTransparentSort=function(E){he=E},this.getClearColor=function(E){return E.copy(ke.getClearColor())},this.setClearColor=function(){ke.setClearColor.apply(ke,arguments)},this.getClearAlpha=function(){return ke.getClearAlpha()},this.setClearAlpha=function(){ke.setClearAlpha.apply(ke,arguments)},this.clear=function(E=!0,k=!0,W=!0){let X=0;if(E){let O=!1;if(A!==null){const ce=A.texture.format;O=ce===mc||ce===pc||ce===fc}if(O){const ce=A.texture.type,ye=ce===Qn||ce===Li||ce===rr||ce===bs||ce===uc||ce===hc,Ce=ke.getClearColor(),Pe=ke.getClearAlpha(),Be=Ce.r,Xe=Ce.g,Ie=Ce.b;ye?(p[0]=Be,p[1]=Xe,p[2]=Ie,p[3]=Pe,I.clearBufferuiv(I.COLOR,0,p)):(_[0]=Be,_[1]=Xe,_[2]=Ie,_[3]=Pe,I.clearBufferiv(I.COLOR,0,_))}else X|=I.COLOR_BUFFER_BIT}k&&(X|=I.DEPTH_BUFFER_BIT),W&&(X|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),I.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",ee,!1),t.removeEventListener("webglcontextrestored",be,!1),t.removeEventListener("webglcontextcreationerror",ve,!1),we.dispose(),Ke.dispose(),fe.dispose(),T.dispose(),H.dispose(),J.dispose(),ut.dispose(),D.dispose(),Re.dispose(),q.dispose(),q.removeEventListener("sessionstart",Gc),q.removeEventListener("sessionend",Wc),vi.stop()};function ee(E){E.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),P=!0}function be(){console.log("THREE.WebGLRenderer: Context Restored."),P=!1;const E=De.autoReset,k=Te.enabled,W=Te.autoUpdate,X=Te.needsUpdate,O=Te.type;_e(),De.autoReset=E,Te.enabled=k,Te.autoUpdate=W,Te.needsUpdate=X,Te.type=O}function ve(E){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function We(E){const k=E.target;k.removeEventListener("dispose",We),_t(k)}function _t(E){Nt(E),fe.remove(E)}function Nt(E){const k=fe.get(E).programs;k!==void 0&&(k.forEach(function(W){Re.releaseProgram(W)}),E.isShaderMaterial&&Re.releaseShaderCache(E))}this.renderBufferDirect=function(E,k,W,X,O,ce){k===null&&(k=Ae);const ye=O.isMesh&&O.matrixWorld.determinant()<0,Ce=Ef(E,k,W,X,O);ue.setMaterial(X,ye);let Pe=W.index,Be=1;if(X.wireframe===!0){if(Pe=re.getWireframeAttribute(W),Pe===void 0)return;Be=2}const Xe=W.drawRange,Ie=W.attributes.position;let tt=Xe.start*Be,ht=(Xe.start+Xe.count)*Be;ce!==null&&(tt=Math.max(tt,ce.start*Be),ht=Math.min(ht,(ce.start+ce.count)*Be)),Pe!==null?(tt=Math.max(tt,0),ht=Math.min(ht,Pe.count)):Ie!=null&&(tt=Math.max(tt,0),ht=Math.min(ht,Ie.count));const pt=ht-tt;if(pt<0||pt===1/0)return;ut.setup(O,X,Ce,W,Pe);let Xt,it=Ee;if(Pe!==null&&(Xt=Z.get(Pe),it=Je,it.setIndex(Xt)),O.isMesh)X.wireframe===!0?(ue.setLineWidth(X.wireframeLinewidth*ne()),it.setMode(I.LINES)):it.setMode(I.TRIANGLES);else if(O.isLine){let Ne=X.linewidth;Ne===void 0&&(Ne=1),ue.setLineWidth(Ne*ne()),O.isLineSegments?it.setMode(I.LINES):O.isLineLoop?it.setMode(I.LINE_LOOP):it.setMode(I.LINE_STRIP)}else O.isPoints?it.setMode(I.POINTS):O.isSprite&&it.setMode(I.TRIANGLES);if(O.isBatchedMesh)if(O._multiDrawInstances!==null)it.renderMultiDrawInstances(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount,O._multiDrawInstances);else if(ae.get("WEBGL_multi_draw"))it.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else{const Ne=O._multiDrawStarts,kn=O._multiDrawCounts,st=O._multiDrawCount,mn=Pe?Z.get(Pe).bytesPerElement:1,Fi=fe.get(X).currentProgram.getUniforms();for(let $t=0;$t<st;$t++)Fi.setValue(I,"_gl_DrawID",$t),it.render(Ne[$t]/mn,kn[$t])}else if(O.isInstancedMesh)it.renderInstances(tt,pt,O.count);else if(W.isInstancedBufferGeometry){const Ne=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,kn=Math.min(W.instanceCount,Ne);it.renderInstances(tt,pt,kn)}else it.render(tt,pt)};function ot(E,k,W){E.transparent===!0&&E.side===tn&&E.forceSinglePass===!1?(E.side=Zt,E.needsUpdate=!0,Er(E,k,W),E.side=$n,E.needsUpdate=!0,Er(E,k,W),E.side=tn):Er(E,k,W)}this.compile=function(E,k,W=null){W===null&&(W=E),m=Ke.get(W),m.init(k),y.push(m),W.traverseVisible(function(O){O.isLight&&O.layers.test(k.layers)&&(m.pushLight(O),O.castShadow&&m.pushShadow(O))}),E!==W&&E.traverseVisible(function(O){O.isLight&&O.layers.test(k.layers)&&(m.pushLight(O),O.castShadow&&m.pushShadow(O))}),m.setupLights();const X=new Set;return E.traverse(function(O){if(!(O.isMesh||O.isPoints||O.isLine||O.isSprite))return;const ce=O.material;if(ce)if(Array.isArray(ce))for(let ye=0;ye<ce.length;ye++){const Ce=ce[ye];ot(Ce,W,O),X.add(Ce)}else ot(ce,W,O),X.add(ce)}),y.pop(),m=null,X},this.compileAsync=function(E,k,W=null){const X=this.compile(E,k,W);return new Promise(O=>{function ce(){if(X.forEach(function(ye){fe.get(ye).currentProgram.isReady()&&X.delete(ye)}),X.size===0){O(E);return}setTimeout(ce,10)}ae.get("KHR_parallel_shader_compile")!==null?ce():setTimeout(ce,10)})};let pn=null;function Un(E){pn&&pn(E)}function Gc(){vi.stop()}function Wc(){vi.start()}const vi=new yd;vi.setAnimationLoop(Un),typeof self<"u"&&vi.setContext(self),this.setAnimationLoop=function(E){pn=E,q.setAnimationLoop(E),E===null?vi.stop():vi.start()},q.addEventListener("sessionstart",Gc),q.addEventListener("sessionend",Wc),this.render=function(E,k){if(k!==void 0&&k.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),k.parent===null&&k.matrixWorldAutoUpdate===!0&&k.updateMatrixWorld(),q.enabled===!0&&q.isPresenting===!0&&(q.cameraAutoUpdate===!0&&q.updateCamera(k),k=q.getCamera()),E.isScene===!0&&E.onBeforeRender(x,E,k,A),m=Ke.get(E,y.length),m.init(k),y.push(m),Q.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),Y.setFromProjectionMatrix(Q),$=this.localClippingEnabled,z=le.init(this.clippingPlanes,$),g=we.get(E,b.length),g.init(),b.push(g),q.enabled===!0&&q.isPresenting===!0){const ce=x.xr.getDepthSensingMesh();ce!==null&&Za(ce,k,-1/0,x.sortObjects)}Za(E,k,0,x.sortObjects),g.finish(),x.sortObjects===!0&&g.sort(se,he),j=q.enabled===!1||q.isPresenting===!1||q.hasDepthSensing()===!1,j&&ke.addToRenderList(g,E),this.info.render.frame++,z===!0&&le.beginShadows();const W=m.state.shadowsArray;Te.render(W,E,k),z===!0&&le.endShadows(),this.info.autoReset===!0&&this.info.reset();const X=g.opaque,O=g.transmissive;if(m.setupLights(),k.isArrayCamera){const ce=k.cameras;if(O.length>0)for(let ye=0,Ce=ce.length;ye<Ce;ye++){const Pe=ce[ye];jc(X,O,E,Pe)}j&&ke.render(E);for(let ye=0,Ce=ce.length;ye<Ce;ye++){const Pe=ce[ye];Xc(g,E,Pe,Pe.viewport)}}else O.length>0&&jc(X,O,E,k),j&&ke.render(E),Xc(g,E,k);A!==null&&(R.updateMultisampleRenderTarget(A),R.updateRenderTargetMipmap(A)),E.isScene===!0&&E.onAfterRender(x,E,k),ut.resetDefaultState(),S=-1,v=null,y.pop(),y.length>0?(m=y[y.length-1],z===!0&&le.setGlobalState(x.clippingPlanes,m.state.camera)):m=null,b.pop(),b.length>0?g=b[b.length-1]:g=null};function Za(E,k,W,X){if(E.visible===!1)return;if(E.layers.test(k.layers)){if(E.isGroup)W=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(k);else if(E.isLight)m.pushLight(E),E.castShadow&&m.pushShadow(E);else if(E.isSprite){if(!E.frustumCulled||Y.intersectsSprite(E)){X&&oe.setFromMatrixPosition(E.matrixWorld).applyMatrix4(Q);const ye=J.update(E),Ce=E.material;Ce.visible&&g.push(E,ye,Ce,W,oe.z,null)}}else if((E.isMesh||E.isLine||E.isPoints)&&(!E.frustumCulled||Y.intersectsObject(E))){const ye=J.update(E),Ce=E.material;if(X&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),oe.copy(E.boundingSphere.center)):(ye.boundingSphere===null&&ye.computeBoundingSphere(),oe.copy(ye.boundingSphere.center)),oe.applyMatrix4(E.matrixWorld).applyMatrix4(Q)),Array.isArray(Ce)){const Pe=ye.groups;for(let Be=0,Xe=Pe.length;Be<Xe;Be++){const Ie=Pe[Be],tt=Ce[Ie.materialIndex];tt&&tt.visible&&g.push(E,ye,tt,W,oe.z,Ie)}}else Ce.visible&&g.push(E,ye,Ce,W,oe.z,null)}}const ce=E.children;for(let ye=0,Ce=ce.length;ye<Ce;ye++)Za(ce[ye],k,W,X)}function Xc(E,k,W,X){const O=E.opaque,ce=E.transmissive,ye=E.transparent;m.setupLightsView(W),z===!0&&le.setGlobalState(x.clippingPlanes,W),X&&ue.viewport(C.copy(X)),O.length>0&&Tr(O,k,W),ce.length>0&&Tr(ce,k,W),ye.length>0&&Tr(ye,k,W),ue.buffers.depth.setTest(!0),ue.buffers.depth.setMask(!0),ue.buffers.color.setMask(!0),ue.setPolygonOffset(!1)}function jc(E,k,W,X){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;m.state.transmissionRenderTarget[X.id]===void 0&&(m.state.transmissionRenderTarget[X.id]=new Ni(1,1,{generateMipmaps:!0,type:ae.has("EXT_color_buffer_half_float")||ae.has("EXT_color_buffer_float")?_r:Qn,minFilter:nn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Ze.workingColorSpace}));const ce=m.state.transmissionRenderTarget[X.id],ye=X.viewport||C;ce.setSize(ye.z,ye.w);const Ce=x.getRenderTarget();x.setRenderTarget(ce),x.getClearColor(F),V=x.getClearAlpha(),V<1&&x.setClearColor(16777215,.5),x.clear(),j&&ke.render(W);const Pe=x.toneMapping;x.toneMapping=mi;const Be=X.viewport;if(X.viewport!==void 0&&(X.viewport=void 0),m.setupLightsView(X),z===!0&&le.setGlobalState(x.clippingPlanes,X),Tr(E,W,X),R.updateMultisampleRenderTarget(ce),R.updateRenderTargetMipmap(ce),ae.has("WEBGL_multisampled_render_to_texture")===!1){let Xe=!1;for(let Ie=0,tt=k.length;Ie<tt;Ie++){const ht=k[Ie],pt=ht.object,Xt=ht.geometry,it=ht.material,Ne=ht.group;if(it.side===tn&&pt.layers.test(X.layers)){const kn=it.side;it.side=Zt,it.needsUpdate=!0,qc(pt,W,X,Xt,it,Ne),it.side=kn,it.needsUpdate=!0,Xe=!0}}Xe===!0&&(R.updateMultisampleRenderTarget(ce),R.updateRenderTargetMipmap(ce))}x.setRenderTarget(Ce),x.setClearColor(F,V),Be!==void 0&&(X.viewport=Be),x.toneMapping=Pe}function Tr(E,k,W){const X=k.isScene===!0?k.overrideMaterial:null;for(let O=0,ce=E.length;O<ce;O++){const ye=E[O],Ce=ye.object,Pe=ye.geometry,Be=X===null?ye.material:X,Xe=ye.group;Ce.layers.test(W.layers)&&qc(Ce,k,W,Pe,Be,Xe)}}function qc(E,k,W,X,O,ce){E.onBeforeRender(x,k,W,X,O,ce),E.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),O.onBeforeRender(x,k,W,X,E,ce),O.transparent===!0&&O.side===tn&&O.forceSinglePass===!1?(O.side=Zt,O.needsUpdate=!0,x.renderBufferDirect(W,k,X,O,E,ce),O.side=$n,O.needsUpdate=!0,x.renderBufferDirect(W,k,X,O,E,ce),O.side=tn):x.renderBufferDirect(W,k,X,O,E,ce),E.onAfterRender(x,k,W,X,O,ce)}function Er(E,k,W){k.isScene!==!0&&(k=Ae);const X=fe.get(E),O=m.state.lights,ce=m.state.shadowsArray,ye=O.state.version,Ce=Re.getParameters(E,O.state,ce,k,W),Pe=Re.getProgramCacheKey(Ce);let Be=X.programs;X.environment=E.isMeshStandardMaterial?k.environment:null,X.fog=k.fog,X.envMap=(E.isMeshStandardMaterial?H:T).get(E.envMap||X.environment),X.envMapRotation=X.environment!==null&&E.envMap===null?k.environmentRotation:E.envMapRotation,Be===void 0&&(E.addEventListener("dispose",We),Be=new Map,X.programs=Be);let Xe=Be.get(Pe);if(Xe!==void 0){if(X.currentProgram===Xe&&X.lightsStateVersion===ye)return Kc(E,Ce),Xe}else Ce.uniforms=Re.getUniforms(E),E.onBeforeCompile(Ce,x),Xe=Re.acquireProgram(Ce,Pe),Be.set(Pe,Xe),X.uniforms=Ce.uniforms;const Ie=X.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(Ie.clippingPlanes=le.uniform),Kc(E,Ce),X.needsLights=Rf(E),X.lightsStateVersion=ye,X.needsLights&&(Ie.ambientLightColor.value=O.state.ambient,Ie.lightProbe.value=O.state.probe,Ie.directionalLights.value=O.state.directional,Ie.directionalLightShadows.value=O.state.directionalShadow,Ie.spotLights.value=O.state.spot,Ie.spotLightShadows.value=O.state.spotShadow,Ie.rectAreaLights.value=O.state.rectArea,Ie.ltc_1.value=O.state.rectAreaLTC1,Ie.ltc_2.value=O.state.rectAreaLTC2,Ie.pointLights.value=O.state.point,Ie.pointLightShadows.value=O.state.pointShadow,Ie.hemisphereLights.value=O.state.hemi,Ie.directionalShadowMap.value=O.state.directionalShadowMap,Ie.directionalShadowMatrix.value=O.state.directionalShadowMatrix,Ie.spotShadowMap.value=O.state.spotShadowMap,Ie.spotLightMatrix.value=O.state.spotLightMatrix,Ie.spotLightMap.value=O.state.spotLightMap,Ie.pointShadowMap.value=O.state.pointShadowMap,Ie.pointShadowMatrix.value=O.state.pointShadowMatrix),X.currentProgram=Xe,X.uniformsList=null,Xe}function Yc(E){if(E.uniformsList===null){const k=E.currentProgram.getUniforms();E.uniformsList=Ma.seqWithValue(k.seq,E.uniforms)}return E.uniformsList}function Kc(E,k){const W=fe.get(E);W.outputColorSpace=k.outputColorSpace,W.batching=k.batching,W.batchingColor=k.batchingColor,W.instancing=k.instancing,W.instancingColor=k.instancingColor,W.instancingMorph=k.instancingMorph,W.skinning=k.skinning,W.morphTargets=k.morphTargets,W.morphNormals=k.morphNormals,W.morphColors=k.morphColors,W.morphTargetsCount=k.morphTargetsCount,W.numClippingPlanes=k.numClippingPlanes,W.numIntersection=k.numClipIntersection,W.vertexAlphas=k.vertexAlphas,W.vertexTangents=k.vertexTangents,W.toneMapping=k.toneMapping}function Ef(E,k,W,X,O){k.isScene!==!0&&(k=Ae),R.resetTextureUnits();const ce=k.fog,ye=X.isMeshStandardMaterial?k.environment:null,Ce=A===null?x.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:Wt,Pe=(X.isMeshStandardMaterial?H:T).get(X.envMap||ye),Be=X.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,Xe=!!W.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),Ie=!!W.morphAttributes.position,tt=!!W.morphAttributes.normal,ht=!!W.morphAttributes.color;let pt=mi;X.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(pt=x.toneMapping);const Xt=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,it=Xt!==void 0?Xt.length:0,Ne=fe.get(X),kn=m.state.lights;if(z===!0&&($===!0||E!==v)){const rn=E===v&&X.id===S;le.setState(X,E,rn)}let st=!1;X.version===Ne.__version?(Ne.needsLights&&Ne.lightsStateVersion!==kn.state.version||Ne.outputColorSpace!==Ce||O.isBatchedMesh&&Ne.batching===!1||!O.isBatchedMesh&&Ne.batching===!0||O.isBatchedMesh&&Ne.batchingColor===!0&&O.colorTexture===null||O.isBatchedMesh&&Ne.batchingColor===!1&&O.colorTexture!==null||O.isInstancedMesh&&Ne.instancing===!1||!O.isInstancedMesh&&Ne.instancing===!0||O.isSkinnedMesh&&Ne.skinning===!1||!O.isSkinnedMesh&&Ne.skinning===!0||O.isInstancedMesh&&Ne.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&Ne.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&Ne.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&Ne.instancingMorph===!1&&O.morphTexture!==null||Ne.envMap!==Pe||X.fog===!0&&Ne.fog!==ce||Ne.numClippingPlanes!==void 0&&(Ne.numClippingPlanes!==le.numPlanes||Ne.numIntersection!==le.numIntersection)||Ne.vertexAlphas!==Be||Ne.vertexTangents!==Xe||Ne.morphTargets!==Ie||Ne.morphNormals!==tt||Ne.morphColors!==ht||Ne.toneMapping!==pt||Ne.morphTargetsCount!==it)&&(st=!0):(st=!0,Ne.__version=X.version);let mn=Ne.currentProgram;st===!0&&(mn=Er(X,k,O));let Fi=!1,$t=!1,Us=!1;const mt=mn.getUniforms(),An=Ne.uniforms;if(ue.useProgram(mn.program)&&(Fi=!0,$t=!0,Us=!0),X.id!==S&&(S=X.id,$t=!0),Fi||v!==E){ue.buffers.depth.getReversed()?(K.copy(E.projectionMatrix),nm(K),im(K),mt.setValue(I,"projectionMatrix",K)):mt.setValue(I,"projectionMatrix",E.projectionMatrix),mt.setValue(I,"viewMatrix",E.matrixWorldInverse);const ni=mt.map.cameraPosition;ni!==void 0&&ni.setValue(I,Me.setFromMatrixPosition(E.matrixWorld)),xe.logarithmicDepthBuffer&&mt.setValue(I,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&mt.setValue(I,"isOrthographic",E.isOrthographicCamera===!0),v!==E&&(v=E,$t=!0,Us=!0)}if(O.isSkinnedMesh){mt.setOptional(I,O,"bindMatrix"),mt.setOptional(I,O,"bindMatrixInverse");const rn=O.skeleton;rn&&(rn.boneTexture===null&&rn.computeBoneTexture(),mt.setValue(I,"boneTexture",rn.boneTexture,R))}O.isBatchedMesh&&(mt.setOptional(I,O,"batchingTexture"),mt.setValue(I,"batchingTexture",O._matricesTexture,R),mt.setOptional(I,O,"batchingIdTexture"),mt.setValue(I,"batchingIdTexture",O._indirectTexture,R),mt.setOptional(I,O,"batchingColorTexture"),O._colorsTexture!==null&&mt.setValue(I,"batchingColorTexture",O._colorsTexture,R));const ks=W.morphAttributes;if((ks.position!==void 0||ks.normal!==void 0||ks.color!==void 0)&&Oe.update(O,W,mn),($t||Ne.receiveShadow!==O.receiveShadow)&&(Ne.receiveShadow=O.receiveShadow,mt.setValue(I,"receiveShadow",O.receiveShadow)),X.isMeshGouraudMaterial&&X.envMap!==null&&(An.envMap.value=Pe,An.flipEnvMap.value=Pe.isCubeTexture&&Pe.isRenderTargetTexture===!1?-1:1),X.isMeshStandardMaterial&&X.envMap===null&&k.environment!==null&&(An.envMapIntensity.value=k.environmentIntensity),$t&&(mt.setValue(I,"toneMappingExposure",x.toneMappingExposure),Ne.needsLights&&Af(An,Us),ce&&X.fog===!0&&ge.refreshFogUniforms(An,ce),ge.refreshMaterialUniforms(An,X,G,te,m.state.transmissionRenderTarget[E.id]),Ma.upload(I,Yc(Ne),An,R)),X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&(Ma.upload(I,Yc(Ne),An,R),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&mt.setValue(I,"center",O.center),mt.setValue(I,"modelViewMatrix",O.modelViewMatrix),mt.setValue(I,"normalMatrix",O.normalMatrix),mt.setValue(I,"modelMatrix",O.matrixWorld),X.isShaderMaterial||X.isRawShaderMaterial){const rn=X.uniformsGroups;for(let ni=0,ii=rn.length;ni<ii;ni++){const Zc=rn[ni];D.update(Zc,mn),D.bind(Zc,mn)}}return mn}function Af(E,k){E.ambientLightColor.needsUpdate=k,E.lightProbe.needsUpdate=k,E.directionalLights.needsUpdate=k,E.directionalLightShadows.needsUpdate=k,E.pointLights.needsUpdate=k,E.pointLightShadows.needsUpdate=k,E.spotLights.needsUpdate=k,E.spotLightShadows.needsUpdate=k,E.rectAreaLights.needsUpdate=k,E.hemisphereLights.needsUpdate=k}function Rf(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return M},this.getActiveMipmapLevel=function(){return w},this.getRenderTarget=function(){return A},this.setRenderTargetTextures=function(E,k,W){fe.get(E.texture).__webglTexture=k,fe.get(E.depthTexture).__webglTexture=W;const X=fe.get(E);X.__hasExternalTextures=!0,X.__autoAllocateDepthBuffer=W===void 0,X.__autoAllocateDepthBuffer||ae.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),X.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(E,k){const W=fe.get(E);W.__webglFramebuffer=k,W.__useDefaultFramebuffer=k===void 0},this.setRenderTarget=function(E,k=0,W=0){A=E,M=k,w=W;let X=!0,O=null,ce=!1,ye=!1;if(E){const Pe=fe.get(E);if(Pe.__useDefaultFramebuffer!==void 0)ue.bindFramebuffer(I.FRAMEBUFFER,null),X=!1;else if(Pe.__webglFramebuffer===void 0)R.setupRenderTarget(E);else if(Pe.__hasExternalTextures)R.rebindTextures(E,fe.get(E.texture).__webglTexture,fe.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){const Ie=E.depthTexture;if(Pe.__boundDepthTexture!==Ie){if(Ie!==null&&fe.has(Ie)&&(E.width!==Ie.image.width||E.height!==Ie.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");R.setupDepthRenderbuffer(E)}}const Be=E.texture;(Be.isData3DTexture||Be.isDataArrayTexture||Be.isCompressedArrayTexture)&&(ye=!0);const Xe=fe.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(Xe[k])?O=Xe[k][W]:O=Xe[k],ce=!0):E.samples>0&&R.useMultisampledRTT(E)===!1?O=fe.get(E).__webglMultisampledFramebuffer:Array.isArray(Xe)?O=Xe[W]:O=Xe,C.copy(E.viewport),U.copy(E.scissor),N=E.scissorTest}else C.copy(pe).multiplyScalar(G).floor(),U.copy(Ue).multiplyScalar(G).floor(),N=Ge;if(ue.bindFramebuffer(I.FRAMEBUFFER,O)&&X&&ue.drawBuffers(E,O),ue.viewport(C),ue.scissor(U),ue.setScissorTest(N),ce){const Pe=fe.get(E.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+k,Pe.__webglTexture,W)}else if(ye){const Pe=fe.get(E.texture),Be=k||0;I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,Pe.__webglTexture,W||0,Be)}S=-1},this.readRenderTargetPixels=function(E,k,W,X,O,ce,ye){if(!(E&&E.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ce=fe.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&ye!==void 0&&(Ce=Ce[ye]),Ce){ue.bindFramebuffer(I.FRAMEBUFFER,Ce);try{const Pe=E.texture,Be=Pe.format,Xe=Pe.type;if(!xe.textureFormatReadable(Be)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!xe.textureTypeReadable(Xe)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}k>=0&&k<=E.width-X&&W>=0&&W<=E.height-O&&I.readPixels(k,W,X,O,qe.convert(Be),qe.convert(Xe),ce)}finally{const Pe=A!==null?fe.get(A).__webglFramebuffer:null;ue.bindFramebuffer(I.FRAMEBUFFER,Pe)}}},this.readRenderTargetPixelsAsync=async function(E,k,W,X,O,ce,ye){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ce=fe.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&ye!==void 0&&(Ce=Ce[ye]),Ce){const Pe=E.texture,Be=Pe.format,Xe=Pe.type;if(!xe.textureFormatReadable(Be))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!xe.textureTypeReadable(Xe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(k>=0&&k<=E.width-X&&W>=0&&W<=E.height-O){ue.bindFramebuffer(I.FRAMEBUFFER,Ce);const Ie=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,Ie),I.bufferData(I.PIXEL_PACK_BUFFER,ce.byteLength,I.STREAM_READ),I.readPixels(k,W,X,O,qe.convert(Be),qe.convert(Xe),0);const tt=A!==null?fe.get(A).__webglFramebuffer:null;ue.bindFramebuffer(I.FRAMEBUFFER,tt);const ht=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await tm(I,ht,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,Ie),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,ce),I.deleteBuffer(Ie),I.deleteSync(ht),ce}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(E,k=null,W=0){E.isTexture!==!0&&(Js("WebGLRenderer: copyFramebufferToTexture function signature has changed."),k=arguments[0]||null,E=arguments[1]);const X=Math.pow(2,-W),O=Math.floor(E.image.width*X),ce=Math.floor(E.image.height*X),ye=k!==null?k.x:0,Ce=k!==null?k.y:0;R.setTexture2D(E,0),I.copyTexSubImage2D(I.TEXTURE_2D,W,0,0,ye,Ce,O,ce),ue.unbindTexture()},this.copyTextureToTexture=function(E,k,W=null,X=null,O=0){E.isTexture!==!0&&(Js("WebGLRenderer: copyTextureToTexture function signature has changed."),X=arguments[0]||null,E=arguments[1],k=arguments[2],O=arguments[3]||0,W=null);let ce,ye,Ce,Pe,Be,Xe,Ie,tt,ht;const pt=E.isCompressedTexture?E.mipmaps[O]:E.image;W!==null?(ce=W.max.x-W.min.x,ye=W.max.y-W.min.y,Ce=W.isBox3?W.max.z-W.min.z:1,Pe=W.min.x,Be=W.min.y,Xe=W.isBox3?W.min.z:0):(ce=pt.width,ye=pt.height,Ce=pt.depth||1,Pe=0,Be=0,Xe=0),X!==null?(Ie=X.x,tt=X.y,ht=X.z):(Ie=0,tt=0,ht=0);const Xt=qe.convert(k.format),it=qe.convert(k.type);let Ne;k.isData3DTexture?(R.setTexture3D(k,0),Ne=I.TEXTURE_3D):k.isDataArrayTexture||k.isCompressedArrayTexture?(R.setTexture2DArray(k,0),Ne=I.TEXTURE_2D_ARRAY):(R.setTexture2D(k,0),Ne=I.TEXTURE_2D),I.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,k.flipY),I.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),I.pixelStorei(I.UNPACK_ALIGNMENT,k.unpackAlignment);const kn=I.getParameter(I.UNPACK_ROW_LENGTH),st=I.getParameter(I.UNPACK_IMAGE_HEIGHT),mn=I.getParameter(I.UNPACK_SKIP_PIXELS),Fi=I.getParameter(I.UNPACK_SKIP_ROWS),$t=I.getParameter(I.UNPACK_SKIP_IMAGES);I.pixelStorei(I.UNPACK_ROW_LENGTH,pt.width),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,pt.height),I.pixelStorei(I.UNPACK_SKIP_PIXELS,Pe),I.pixelStorei(I.UNPACK_SKIP_ROWS,Be),I.pixelStorei(I.UNPACK_SKIP_IMAGES,Xe);const Us=E.isDataArrayTexture||E.isData3DTexture,mt=k.isDataArrayTexture||k.isData3DTexture;if(E.isRenderTargetTexture||E.isDepthTexture){const An=fe.get(E),ks=fe.get(k),rn=fe.get(An.__renderTarget),ni=fe.get(ks.__renderTarget);ue.bindFramebuffer(I.READ_FRAMEBUFFER,rn.__webglFramebuffer),ue.bindFramebuffer(I.DRAW_FRAMEBUFFER,ni.__webglFramebuffer);for(let ii=0;ii<Ce;ii++)Us&&I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,fe.get(E).__webglTexture,O,Xe+ii),E.isDepthTexture?(mt&&I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,fe.get(k).__webglTexture,O,ht+ii),I.blitFramebuffer(Pe,Be,ce,ye,Ie,tt,ce,ye,I.DEPTH_BUFFER_BIT,I.NEAREST)):mt?I.copyTexSubImage3D(Ne,O,Ie,tt,ht+ii,Pe,Be,ce,ye):I.copyTexSubImage2D(Ne,O,Ie,tt,ht+ii,Pe,Be,ce,ye);ue.bindFramebuffer(I.READ_FRAMEBUFFER,null),ue.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else mt?E.isDataTexture||E.isData3DTexture?I.texSubImage3D(Ne,O,Ie,tt,ht,ce,ye,Ce,Xt,it,pt.data):k.isCompressedArrayTexture?I.compressedTexSubImage3D(Ne,O,Ie,tt,ht,ce,ye,Ce,Xt,pt.data):I.texSubImage3D(Ne,O,Ie,tt,ht,ce,ye,Ce,Xt,it,pt):E.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,O,Ie,tt,ce,ye,Xt,it,pt.data):E.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,O,Ie,tt,pt.width,pt.height,Xt,pt.data):I.texSubImage2D(I.TEXTURE_2D,O,Ie,tt,ce,ye,Xt,it,pt);I.pixelStorei(I.UNPACK_ROW_LENGTH,kn),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,st),I.pixelStorei(I.UNPACK_SKIP_PIXELS,mn),I.pixelStorei(I.UNPACK_SKIP_ROWS,Fi),I.pixelStorei(I.UNPACK_SKIP_IMAGES,$t),O===0&&k.generateMipmaps&&I.generateMipmap(Ne),ue.unbindTexture()},this.copyTextureToTexture3D=function(E,k,W=null,X=null,O=0){return E.isTexture!==!0&&(Js("WebGLRenderer: copyTextureToTexture3D function signature has changed."),W=arguments[0]||null,X=arguments[1]||null,E=arguments[2],k=arguments[3],O=arguments[4]||0),Js('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(E,k,W,X,O)},this.initRenderTarget=function(E){fe.get(E).__webglFramebuffer===void 0&&R.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?R.setTextureCube(E,0):E.isData3DTexture?R.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?R.setTexture2DArray(E,0):R.setTexture2D(E,0),ue.unbindTexture()},this.resetState=function(){M=0,w=0,A=null,ue.reset(),ut.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Kn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorspace=Ze._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ze._getUnpackColorSpace()}}class Ed{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new Le(e),this.near=t,this.far=n}clone(){return new Ed(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class o1 extends at{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new In,this.environmentIntensity=1,this.environmentRotation=new In,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}class Ad{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Wl,this.updateRanges=[],this.version=0,this.uuid=hn()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=hn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=hn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const Bt=new L;class cr{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Bt.fromBufferAttribute(this,t),Bt.applyMatrix4(e),this.setXYZ(t,Bt.x,Bt.y,Bt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Bt.fromBufferAttribute(this,t),Bt.applyNormalMatrix(e),this.setXYZ(t,Bt.x,Bt.y,Bt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Bt.fromBufferAttribute(this,t),Bt.transformDirection(e),this.setXYZ(t,Bt.x,Bt.y,Bt.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=bn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=lt(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=lt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=lt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=lt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=lt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=bn(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=bn(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=bn(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=bn(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=lt(t,this.array),n=lt(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=lt(t,this.array),n=lt(n,this.array),s=lt(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=lt(t,this.array),n=lt(n,this.array),s=lt(s,this.array),r=lt(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new vt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new cr(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class Rd extends sn{static get type(){return"SpriteMaterial"}constructor(e){super(),this.isSpriteMaterial=!0,this.color=new Le(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}let ts;const Hs=new L,ns=new L,is=new L,ss=new ie,Vs=new ie,Cd=new Fe,Kr=new L,Gs=new L,Zr=new L,th=new ie,Io=new ie,nh=new ie;class mv extends at{constructor(e=new Rd){if(super(),this.isSprite=!0,this.type="Sprite",ts===void 0){ts=new ft;const t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Ad(t,5);ts.setIndex([0,1,2,0,2,3]),ts.setAttribute("position",new cr(n,3,0,!1)),ts.setAttribute("uv",new cr(n,2,3,!1))}this.geometry=ts,this.material=e,this.center=new ie(.5,.5)}raycast(e,t){e.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),ns.setFromMatrixScale(this.matrixWorld),Cd.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),is.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&ns.multiplyScalar(-is.z);const n=this.material.rotation;let s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));const a=this.center;Jr(Kr.set(-.5,-.5,0),is,a,ns,s,r),Jr(Gs.set(.5,-.5,0),is,a,ns,s,r),Jr(Zr.set(.5,.5,0),is,a,ns,s,r),th.set(0,0),Io.set(1,0),nh.set(1,1);let o=e.ray.intersectTriangle(Kr,Gs,Zr,!1,Hs);if(o===null&&(Jr(Gs.set(-.5,.5,0),is,a,ns,s,r),Io.set(0,1),o=e.ray.intersectTriangle(Kr,Zr,Gs,!1,Hs),o===null))return;const l=e.ray.origin.distanceTo(Hs);l<e.near||l>e.far||t.push({distance:l,point:Hs.clone(),uv:un.getInterpolation(Hs,Kr,Gs,Zr,th,Io,nh,new ie),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}}function Jr(i,e,t,n,s,r){ss.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(Vs.x=r*ss.x-s*ss.y,Vs.y=s*ss.x+r*ss.y):Vs.copy(ss),i.copy(e),i.x+=Vs.x,i.y+=Vs.y,i.applyMatrix4(Cd)}const ih=new L,sh=new et,rh=new et,gv=new L,ah=new Fe,$r=new L,Lo=new Ln,oh=new Fe,No=new xr;class _v extends He{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=au,this.bindMatrix=new Fe,this.bindMatrixInverse=new Fe,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){const e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Jt),this.boundingBox.makeEmpty();const t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,$r),this.boundingBox.expandByPoint($r)}computeBoundingSphere(){const e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Ln),this.boundingSphere.makeEmpty();const t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,$r),this.boundingSphere.expandByPoint($r)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){const n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Lo.copy(this.boundingSphere),Lo.applyMatrix4(s),e.ray.intersectsSphere(Lo)!==!1&&(oh.copy(s).invert(),No.copy(e.ray).applyMatrix4(oh),!(this.boundingBox!==null&&No.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,No)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){const e=new et,t=this.geometry.attributes.skinWeight;for(let n=0,s=t.count;n<s;n++){e.fromBufferAttribute(t,n);const r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===au?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Mp?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){const n=this.skeleton,s=this.geometry;sh.fromBufferAttribute(s.attributes.skinIndex,e),rh.fromBufferAttribute(s.attributes.skinWeight,e),ih.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let r=0;r<4;r++){const a=rh.getComponent(r);if(a!==0){const o=sh.getComponent(r);ah.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),t.addScaledVector(gv.copy(ih).applyMatrix4(ah),a)}}return t.applyMatrix4(this.bindMatrixInverse)}}class Pd extends at{constructor(){super(),this.isBone=!0,this.type="Bone"}}class ti extends Tt{constructor(e=null,t=1,n=1,s,r,a,o,l,c=Ft,u=Ft,h,d){super(null,a,o,l,c,u,s,r,h,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const lh=new Fe,xv=new Fe;class Mc{constructor(e=[],t=[]){this.uuid=hn(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){const e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new Fe)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){const n=new Fe;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){const n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){const n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){const e=this.bones,t=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,a=e.length;r<a;r++){const o=e[r]?e[r].matrixWorld:xv;lh.multiplyMatrices(o,t[r]),lh.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new Mc(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);const t=new Float32Array(e*e*4);t.set(this.boneMatrices);const n=new ti(t,e,e,Kt,Mn);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){const s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,s=e.bones.length;n<s;n++){const r=e.bones[n];let a=t[r];a===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",r),a=new Pd),this.bones.push(a),this.boneInverses.push(new Fe().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){const e={metadata:{version:4.6,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;const t=this.bones,n=this.boneInverses;for(let s=0,r=t.length;s<r;s++){const a=t[s];e.bones.push(a.uuid);const o=n[s];e.boneInverses.push(o.toArray())}return e}}class jl extends vt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const rs=new Fe,ch=new Fe,Qr=[],uh=new Jt,vv=new Fe,Ws=new He,Xs=new Ln;class yv extends He{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new jl(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,vv)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Jt),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,rs),uh.copy(e.boundingBox).applyMatrix4(rs),this.boundingBox.union(uh)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ln),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,rs),Xs.copy(e.boundingSphere).applyMatrix4(rs),this.boundingSphere.union(Xs)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(e,t){const n=this.matrixWorld,s=this.count;if(Ws.geometry=this.geometry,Ws.material=this.material,Ws.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Xs.copy(this.boundingSphere),Xs.applyMatrix4(n),e.ray.intersectsSphere(Xs)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,rs),ch.multiplyMatrices(n,rs),Ws.matrixWorld=ch,Ws.raycast(e,Qr);for(let a=0,o=Qr.length;a<o;a++){const l=Qr[a];l.instanceId=r,l.object=this,t.push(l)}Qr.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new jl(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){const n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new ti(new Float32Array(s*this.count),s,this.count,dc,Mn));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<n.length;c++)a+=n[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;r[l]=o,r.set(n,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}}class Sc extends sn{static get type(){return"LineBasicMaterial"}constructor(e){super(),this.isLineBasicMaterial=!0,this.color=new Le(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const Pa=new L,Ia=new L,hh=new Fe,js=new xr,ea=new Ln,Do=new L,dh=new L;class wc extends at{constructor(e=new ft,t=new Sc){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)Pa.fromBufferAttribute(t,s-1),Ia.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=Pa.distanceTo(Ia);e.setAttribute("lineDistance",new Ve(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){const n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ea.copy(n.boundingSphere),ea.applyMatrix4(s),ea.radius+=r,e.ray.intersectsSphere(ea)===!1)return;hh.copy(s).invert(),js.copy(e.ray).applyMatrix4(hh);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,u=n.index,d=n.attributes.position;if(u!==null){const f=Math.max(0,a.start),p=Math.min(u.count,a.start+a.count);for(let _=f,g=p-1;_<g;_+=c){const m=u.getX(_),b=u.getX(_+1),y=ta(this,e,js,l,m,b);y&&t.push(y)}if(this.isLineLoop){const _=u.getX(p-1),g=u.getX(f),m=ta(this,e,js,l,_,g);m&&t.push(m)}}else{const f=Math.max(0,a.start),p=Math.min(d.count,a.start+a.count);for(let _=f,g=p-1;_<g;_+=c){const m=ta(this,e,js,l,_,_+1);m&&t.push(m)}if(this.isLineLoop){const _=ta(this,e,js,l,p-1,f);_&&t.push(_)}}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function ta(i,e,t,n,s,r){const a=i.geometry.attributes.position;if(Pa.fromBufferAttribute(a,s),Ia.fromBufferAttribute(a,r),t.distanceSqToSegment(Pa,Ia,Do,dh)>n)return;Do.applyMatrix4(i.matrixWorld);const l=e.ray.origin.distanceTo(Do);if(!(l<e.near||l>e.far))return{distance:l,point:dh.clone().applyMatrix4(i.matrixWorld),index:s,face:null,faceIndex:null,barycoord:null,object:i}}const fh=new L,ph=new L;class Id extends wc{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)fh.fromBufferAttribute(t,s),ph.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+fh.distanceTo(ph);e.setAttribute("lineDistance",new Ve(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class bv extends wc{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}}class Ld extends sn{static get type(){return"PointsMaterial"}constructor(e){super(),this.isPointsMaterial=!0,this.color=new Le(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}const mh=new Fe,ql=new xr,na=new Ln,ia=new L;class Mv extends at{constructor(e=new ft,t=new Ld){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){const n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),na.copy(n.boundingSphere),na.applyMatrix4(s),na.radius+=r,e.ray.intersectsSphere(na)===!1)return;mh.copy(s).invert(),ql.copy(e.ray).applyMatrix4(mh);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,h=n.attributes.position;if(c!==null){const d=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let p=d,_=f;p<_;p++){const g=c.getX(p);ia.fromBufferAttribute(h,g),gh(ia,g,l,s,e,t,this)}}else{const d=Math.max(0,a.start),f=Math.min(h.count,a.start+a.count);for(let p=d,_=f;p<_;p++)ia.fromBufferAttribute(h,p),gh(ia,p,l,s,e,t,this)}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function gh(i,e,t,n,s,r,a){const o=ql.distanceSqToPoint(i);if(o<t){const l=new L;ql.closestPointToPoint(i,l),l.applyMatrix4(n);const c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}class l1 extends Tt{constructor(e,t,n,s,r,a,o,l,c){super(e,t,n,s,r,a,o,l,c),this.isVideoTexture=!0,this.minFilter=a!==void 0?a:xt,this.magFilter=r!==void 0?r:xt,this.generateMipmaps=!1;const u=this;function h(){u.needsUpdate=!0,e.requestVideoFrameCallback(h)}"requestVideoFrameCallback"in e&&e.requestVideoFrameCallback(h)}clone(){return new this.constructor(this.image).copy(this)}update(){const e=this.image;"requestVideoFrameCallback"in e===!1&&e.readyState>=e.HAVE_CURRENT_DATA&&(this.needsUpdate=!0)}}class ki extends Tt{constructor(e,t,n,s,r,a,o,l,c){super(e,t,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Nn{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(e,t){const n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){const e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const t=[];let n,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t){const n=this.getLengths();let s=0;const r=n.length;let a;t?a=t:a=e*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);const u=n[s],d=n[s+1]-u,f=(a-u)/d;return(s+f)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);const a=this.getPoint(s),o=this.getPoint(r),l=t||(a.isVector2?new ie:new L);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){const n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t){const n=new L,s=[],r=[],a=[],o=new L,l=new Fe;for(let f=0;f<=e;f++){const p=f/e;s[f]=this.getTangentAt(p,new L)}r[0]=new L,a[0]=new L;let c=Number.MAX_VALUE;const u=Math.abs(s[0].x),h=Math.abs(s[0].y),d=Math.abs(s[0].z);u<=c&&(c=u,n.set(1,0,0)),h<=c&&(c=h,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(s[f-1],s[f]),o.length()>Number.EPSILON){o.normalize();const p=Math.acos(yt(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,p))}a[f].crossVectors(s[f],r[f])}if(t===!0){let f=Math.acos(yt(r[0].dot(r[e]),-1,1));f/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(f=-f);for(let p=1;p<=e;p++)r[p].applyMatrix4(l.makeRotationAxis(s[p],f*p)),a[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){const e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}}class Tc extends Nn{constructor(e=0,t=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new ie){const n=t,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);const o=this.aStartAngle+e*r;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const u=Math.cos(this.aRotation),h=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*u-f*h+this.aX,c=d*h+f*u+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){const e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}}class Sv extends Tc{constructor(e,t,n,s,r,a){super(e,t,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}}function Ec(){let i=0,e=0,t=0,n=0;function s(r,a,o,l){i=r,e=o,t=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,u,h){let d=(a-r)/c-(o-r)/(c+u)+(o-a)/u,f=(o-a)/u-(l-a)/(u+h)+(l-o)/h;d*=u,f*=u,s(a,o,d,f)},calc:function(r){const a=r*r,o=a*r;return i+e*r+t*a+n*o}}}const sa=new L,Uo=new Ec,ko=new Ec,Oo=new Ec;class wv extends Nn{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new L){const n=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e;let o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,u;this.closed||o>0?c=s[(o-1)%r]:(sa.subVectors(s[0],s[1]).add(s[0]),c=sa);const h=s[o%r],d=s[(o+1)%r];if(this.closed||o+2<r?u=s[(o+2)%r]:(sa.subVectors(s[r-1],s[r-2]).add(s[r-1]),u=sa),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let p=Math.pow(c.distanceToSquared(h),f),_=Math.pow(h.distanceToSquared(d),f),g=Math.pow(d.distanceToSquared(u),f);_<1e-4&&(_=1),p<1e-4&&(p=_),g<1e-4&&(g=_),Uo.initNonuniformCatmullRom(c.x,h.x,d.x,u.x,p,_,g),ko.initNonuniformCatmullRom(c.y,h.y,d.y,u.y,p,_,g),Oo.initNonuniformCatmullRom(c.z,h.z,d.z,u.z,p,_,g)}else this.curveType==="catmullrom"&&(Uo.initCatmullRom(c.x,h.x,d.x,u.x,this.tension),ko.initCatmullRom(c.y,h.y,d.y,u.y,this.tension),Oo.initCatmullRom(c.z,h.z,d.z,u.z,this.tension));return n.set(Uo.calc(l),ko.calc(l),Oo.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(new L().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}}function _h(i,e,t,n,s){const r=(n-e)*.5,a=(s-t)*.5,o=i*i,l=i*o;return(2*t-2*n+r+a)*l+(-3*t+3*n-2*r-a)*o+r*i+t}function Tv(i,e){const t=1-i;return t*t*e}function Ev(i,e){return 2*(1-i)*i*e}function Av(i,e){return i*i*e}function tr(i,e,t,n){return Tv(i,e)+Ev(i,t)+Av(i,n)}function Rv(i,e){const t=1-i;return t*t*t*e}function Cv(i,e){const t=1-i;return 3*t*t*i*e}function Pv(i,e){return 3*(1-i)*i*i*e}function Iv(i,e){return i*i*i*e}function nr(i,e,t,n,s){return Rv(i,e)+Cv(i,t)+Pv(i,n)+Iv(i,s)}class Nd extends Nn{constructor(e=new ie,t=new ie,n=new ie,s=new ie){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new ie){const n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(nr(e,s.x,r.x,a.x,o.x),nr(e,s.y,r.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class Lv extends Nn{constructor(e=new L,t=new L,n=new L,s=new L){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new L){const n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(nr(e,s.x,r.x,a.x,o.x),nr(e,s.y,r.y,a.y,o.y),nr(e,s.z,r.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class Dd extends Nn{constructor(e=new ie,t=new ie){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new ie){const n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new ie){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Nv extends Nn{constructor(e=new L,t=new L){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new L){const n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new L){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Ud extends Nn{constructor(e=new ie,t=new ie,n=new ie){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new ie){const n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(tr(e,s.x,r.x,a.x),tr(e,s.y,r.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class kd extends Nn{constructor(e=new L,t=new L,n=new L){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new L){const n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(tr(e,s.x,r.x,a.x),tr(e,s.y,r.y,a.y),tr(e,s.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Od extends Nn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new ie){const n=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],u=s[a>s.length-2?s.length-1:a+1],h=s[a>s.length-3?s.length-1:a+2];return n.set(_h(o,l.x,c.x,u.x,h.x),_h(o,l.y,c.y,u.y,h.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(s.clone())}return this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(new ie().fromArray(s))}return this}}var La=Object.freeze({__proto__:null,ArcCurve:Sv,CatmullRomCurve3:wv,CubicBezierCurve:Nd,CubicBezierCurve3:Lv,EllipseCurve:Tc,LineCurve:Dd,LineCurve3:Nv,QuadraticBezierCurve:Ud,QuadraticBezierCurve3:kd,SplineCurve:Od});class Dv extends Nn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){const e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){const n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new La[n](t,e))}return this}getPoint(e,t){const n=e*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=n){const a=s[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}r++}return null}getLength(){const e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const e=[];let t=0;for(let n=0,s=this.curves.length;n<s;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){const t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){const t=[];let n;for(let s=0,r=this.curves;s<r.length;s++){const a=r[s],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){const u=l[c];n&&n.equals(u)||(t.push(u),n=u)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){const s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){const e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){const s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){const s=e.curves[t];this.curves.push(new La[s.type]().fromJSON(s))}return this}}class Na extends Dv{constructor(e){super(),this.type="Path",this.currentPoint=new ie,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){const n=new Dd(this.currentPoint.clone(),new ie(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,s){const r=new Ud(this.currentPoint.clone(),new ie(e,t),new ie(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(e,t,n,s,r,a){const o=new Nd(this.currentPoint.clone(),new ie(e,t),new ie(n,s),new ie(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){const t=[this.currentPoint.clone()].concat(e),n=new Od(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,s,r,a){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,n,s,r,a),this}absarc(e,t,n,s,r,a){return this.absellipse(e,t,n,n,s,r,a),this}ellipse(e,t,n,s,r,a,o,l){const c=this.currentPoint.x,u=this.currentPoint.y;return this.absellipse(e+c,t+u,n,s,r,a,o,l),this}absellipse(e,t,n,s,r,a,o,l){const c=new Tc(e,t,n,s,r,a,o,l);if(this.curves.length>0){const h=c.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(c);const u=c.getPoint(1);return this.currentPoint.copy(u),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){const e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}}class Ac extends ft{constructor(e=[new ie(0,-.5),new ie(.5,0),new ie(0,.5)],t=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:s},t=Math.floor(t),s=yt(s,0,Math.PI*2);const r=[],a=[],o=[],l=[],c=[],u=1/t,h=new L,d=new ie,f=new L,p=new L,_=new L;let g=0,m=0;for(let b=0;b<=e.length-1;b++)switch(b){case 0:g=e[b+1].x-e[b].x,m=e[b+1].y-e[b].y,f.x=m*1,f.y=-g,f.z=m*0,_.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case e.length-1:l.push(_.x,_.y,_.z);break;default:g=e[b+1].x-e[b].x,m=e[b+1].y-e[b].y,f.x=m*1,f.y=-g,f.z=m*0,p.copy(f),f.x+=_.x,f.y+=_.y,f.z+=_.z,f.normalize(),l.push(f.x,f.y,f.z),_.copy(p)}for(let b=0;b<=t;b++){const y=n+b*u*s,x=Math.sin(y),P=Math.cos(y);for(let M=0;M<=e.length-1;M++){h.x=e[M].x*x,h.y=e[M].y,h.z=e[M].x*P,a.push(h.x,h.y,h.z),d.x=b/t,d.y=M/(e.length-1),o.push(d.x,d.y);const w=l[3*M+0]*x,A=l[3*M+1],S=l[3*M+0]*P;c.push(w,A,S)}}for(let b=0;b<t;b++)for(let y=0;y<e.length-1;y++){const x=y+b*e.length,P=x,M=x+e.length,w=x+e.length+1,A=x+1;r.push(P,M,A),r.push(w,A,M)}this.setIndex(r),this.setAttribute("position",new Ve(a,3)),this.setAttribute("uv",new Ve(o,2)),this.setAttribute("normal",new Ve(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ac(e.points,e.segments,e.phiStart,e.phiLength)}}class Fd extends Ac{constructor(e=1,t=1,n=4,s=8){const r=new Na;r.absarc(0,-t/2,e,Math.PI*1.5,0),r.absarc(0,t/2,e,0,Math.PI*.5),super(r.getPoints(n),s),this.type="CapsuleGeometry",this.parameters={radius:e,length:t,capSegments:n,radialSegments:s}}static fromJSON(e){return new Fd(e.radius,e.length,e.capSegments,e.radialSegments)}}class Ha extends ft{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);const r=[],a=[],o=[],l=[],c=new L,u=new ie;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let h=0,d=3;h<=t;h++,d+=3){const f=n+h/t*s;c.x=e*Math.cos(f),c.y=e*Math.sin(f),a.push(c.x,c.y,c.z),o.push(0,0,1),u.x=(a[d]/e+1)/2,u.y=(a[d+1]/e+1)/2,l.push(u.x,u.y)}for(let h=1;h<=t;h++)r.push(h,h+1,0);this.setIndex(r),this.setAttribute("position",new Ve(a,3)),this.setAttribute("normal",new Ve(o,3)),this.setAttribute("uv",new Ve(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ha(e.radius,e.segments,e.thetaStart,e.thetaLength)}}class Mt extends ft{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const u=[],h=[],d=[],f=[];let p=0;const _=[],g=n/2;let m=0;b(),a===!1&&(e>0&&y(!0),t>0&&y(!1)),this.setIndex(u),this.setAttribute("position",new Ve(h,3)),this.setAttribute("normal",new Ve(d,3)),this.setAttribute("uv",new Ve(f,2));function b(){const x=new L,P=new L;let M=0;const w=(t-e)/n;for(let A=0;A<=r;A++){const S=[],v=A/r,C=v*(t-e)+e;for(let U=0;U<=s;U++){const N=U/s,F=N*l+o,V=Math.sin(F),B=Math.cos(F);P.x=C*V,P.y=-v*n+g,P.z=C*B,h.push(P.x,P.y,P.z),x.set(V,w,B).normalize(),d.push(x.x,x.y,x.z),f.push(N,1-v),S.push(p++)}_.push(S)}for(let A=0;A<s;A++)for(let S=0;S<r;S++){const v=_[S][A],C=_[S+1][A],U=_[S+1][A+1],N=_[S][A+1];(e>0||S!==0)&&(u.push(v,C,N),M+=3),(t>0||S!==r-1)&&(u.push(C,U,N),M+=3)}c.addGroup(m,M,0),m+=M}function y(x){const P=p,M=new ie,w=new L;let A=0;const S=x===!0?e:t,v=x===!0?1:-1;for(let U=1;U<=s;U++)h.push(0,g*v,0),d.push(0,v,0),f.push(.5,.5),p++;const C=p;for(let U=0;U<=s;U++){const F=U/s*l+o,V=Math.cos(F),B=Math.sin(F);w.x=S*B,w.y=g*v,w.z=S*V,h.push(w.x,w.y,w.z),d.push(0,v,0),M.x=V*.5+.5,M.y=B*.5*v+.5,f.push(M.x,M.y),p++}for(let U=0;U<s;U++){const N=P+U,F=C+U;x===!0?u.push(F,F+1,N):u.push(F+1,F,N),A+=3}c.addGroup(m,A,x===!0?1:2),m+=A}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Mt(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Rc extends Mt{constructor(e=1,t=1,n=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,n,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new Rc(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Is extends ft{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};const r=[],a=[];o(s),c(n),u(),this.setAttribute("position",new Ve(r,3)),this.setAttribute("normal",new Ve(r.slice(),3)),this.setAttribute("uv",new Ve(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(b){const y=new L,x=new L,P=new L;for(let M=0;M<t.length;M+=3)f(t[M+0],y),f(t[M+1],x),f(t[M+2],P),l(y,x,P,b)}function l(b,y,x,P){const M=P+1,w=[];for(let A=0;A<=M;A++){w[A]=[];const S=b.clone().lerp(x,A/M),v=y.clone().lerp(x,A/M),C=M-A;for(let U=0;U<=C;U++)U===0&&A===M?w[A][U]=S:w[A][U]=S.clone().lerp(v,U/C)}for(let A=0;A<M;A++)for(let S=0;S<2*(M-A)-1;S++){const v=Math.floor(S/2);S%2===0?(d(w[A][v+1]),d(w[A+1][v]),d(w[A][v])):(d(w[A][v+1]),d(w[A+1][v+1]),d(w[A+1][v]))}}function c(b){const y=new L;for(let x=0;x<r.length;x+=3)y.x=r[x+0],y.y=r[x+1],y.z=r[x+2],y.normalize().multiplyScalar(b),r[x+0]=y.x,r[x+1]=y.y,r[x+2]=y.z}function u(){const b=new L;for(let y=0;y<r.length;y+=3){b.x=r[y+0],b.y=r[y+1],b.z=r[y+2];const x=g(b)/2/Math.PI+.5,P=m(b)/Math.PI+.5;a.push(x,1-P)}p(),h()}function h(){for(let b=0;b<a.length;b+=6){const y=a[b+0],x=a[b+2],P=a[b+4],M=Math.max(y,x,P),w=Math.min(y,x,P);M>.9&&w<.1&&(y<.2&&(a[b+0]+=1),x<.2&&(a[b+2]+=1),P<.2&&(a[b+4]+=1))}}function d(b){r.push(b.x,b.y,b.z)}function f(b,y){const x=b*3;y.x=e[x+0],y.y=e[x+1],y.z=e[x+2]}function p(){const b=new L,y=new L,x=new L,P=new L,M=new ie,w=new ie,A=new ie;for(let S=0,v=0;S<r.length;S+=9,v+=6){b.set(r[S+0],r[S+1],r[S+2]),y.set(r[S+3],r[S+4],r[S+5]),x.set(r[S+6],r[S+7],r[S+8]),M.set(a[v+0],a[v+1]),w.set(a[v+2],a[v+3]),A.set(a[v+4],a[v+5]),P.copy(b).add(y).add(x).divideScalar(3);const C=g(P);_(M,v+0,b,C),_(w,v+2,y,C),_(A,v+4,x,C)}}function _(b,y,x,P){P<0&&b.x===1&&(a[y]=b.x-1),x.x===0&&x.z===0&&(a[y]=P/2/Math.PI+.5)}function g(b){return Math.atan2(b.z,-b.x)}function m(b){return Math.atan2(-b.y,Math.sqrt(b.x*b.x+b.z*b.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Is(e.vertices,e.indices,e.radius,e.details)}}class Bd extends Is{constructor(e=1,t=0){const n=(1+Math.sqrt(5))/2,s=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-n,0,-s,n,0,s,-n,0,s,n,-s,-n,0,-s,n,0,s,-n,0,s,n,0,-n,0,-s,n,0,-s,-n,0,s,n,0,s],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Bd(e.radius,e.detail)}}class Cc extends Na{constructor(e){super(e),this.uuid=hn(),this.type="Shape",this.holes=[]}getPointsHoles(e){const t=[];for(let n=0,s=this.holes.length;n<s;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){const s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){const e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){const s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){const s=e.holes[t];this.holes.push(new Na().fromJSON(s))}return this}}const Uv={triangulate:function(i,e,t=2){const n=e&&e.length,s=n?e[0]*t:i.length;let r=zd(i,0,s,t,!0);const a=[];if(!r||r.next===r.prev)return a;let o,l,c,u,h,d,f;if(n&&(r=zv(i,e,r,t)),i.length>80*t){o=c=i[0],l=u=i[1];for(let p=t;p<s;p+=t)h=i[p],d=i[p+1],h<o&&(o=h),d<l&&(l=d),h>c&&(c=h),d>u&&(u=d);f=Math.max(c-o,u-l),f=f!==0?32767/f:0}return ur(r,a,t,o,l,f,0),a}};function zd(i,e,t,n,s){let r,a;if(s===Jv(i,e,t,n)>0)for(r=e;r<t;r+=n)a=xh(r,i[r],i[r+1],a);else for(r=t-n;r>=e;r-=n)a=xh(r,i[r],i[r+1],a);return a&&Va(a,a.next)&&(dr(a),a=a.next),a}function Di(i,e){if(!i)return i;e||(e=i);let t=i,n;do if(n=!1,!t.steiner&&(Va(t,t.next)||gt(t.prev,t,t.next)===0)){if(dr(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function ur(i,e,t,n,s,r,a){if(!i)return;!a&&r&&Xv(i,n,s,r);let o=i,l,c;for(;i.prev!==i.next;){if(l=i.prev,c=i.next,r?Ov(i,n,s,r):kv(i)){e.push(l.i/t|0),e.push(i.i/t|0),e.push(c.i/t|0),dr(i),i=c.next,o=c.next;continue}if(i=c,i===o){a?a===1?(i=Fv(Di(i),e,t),ur(i,e,t,n,s,r,2)):a===2&&Bv(i,e,t,n,s,r):ur(Di(i),e,t,n,s,r,1);break}}}function kv(i){const e=i.prev,t=i,n=i.next;if(gt(e,t,n)>=0)return!1;const s=e.x,r=t.x,a=n.x,o=e.y,l=t.y,c=n.y,u=s<r?s<a?s:a:r<a?r:a,h=o<l?o<c?o:c:l<c?l:c,d=s>r?s>a?s:a:r>a?r:a,f=o>l?o>c?o:c:l>c?l:c;let p=n.next;for(;p!==e;){if(p.x>=u&&p.x<=d&&p.y>=h&&p.y<=f&&us(s,o,r,l,a,c,p.x,p.y)&&gt(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function Ov(i,e,t,n){const s=i.prev,r=i,a=i.next;if(gt(s,r,a)>=0)return!1;const o=s.x,l=r.x,c=a.x,u=s.y,h=r.y,d=a.y,f=o<l?o<c?o:c:l<c?l:c,p=u<h?u<d?u:d:h<d?h:d,_=o>l?o>c?o:c:l>c?l:c,g=u>h?u>d?u:d:h>d?h:d,m=Yl(f,p,e,t,n),b=Yl(_,g,e,t,n);let y=i.prevZ,x=i.nextZ;for(;y&&y.z>=m&&x&&x.z<=b;){if(y.x>=f&&y.x<=_&&y.y>=p&&y.y<=g&&y!==s&&y!==a&&us(o,u,l,h,c,d,y.x,y.y)&&gt(y.prev,y,y.next)>=0||(y=y.prevZ,x.x>=f&&x.x<=_&&x.y>=p&&x.y<=g&&x!==s&&x!==a&&us(o,u,l,h,c,d,x.x,x.y)&&gt(x.prev,x,x.next)>=0))return!1;x=x.nextZ}for(;y&&y.z>=m;){if(y.x>=f&&y.x<=_&&y.y>=p&&y.y<=g&&y!==s&&y!==a&&us(o,u,l,h,c,d,y.x,y.y)&&gt(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;x&&x.z<=b;){if(x.x>=f&&x.x<=_&&x.y>=p&&x.y<=g&&x!==s&&x!==a&&us(o,u,l,h,c,d,x.x,x.y)&&gt(x.prev,x,x.next)>=0)return!1;x=x.nextZ}return!0}function Fv(i,e,t){let n=i;do{const s=n.prev,r=n.next.next;!Va(s,r)&&Hd(s,n,n.next,r)&&hr(s,r)&&hr(r,s)&&(e.push(s.i/t|0),e.push(n.i/t|0),e.push(r.i/t|0),dr(n),dr(n.next),n=i=r),n=n.next}while(n!==i);return Di(n)}function Bv(i,e,t,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Yv(a,o)){let l=Vd(a,o);a=Di(a,a.next),l=Di(l,l.next),ur(a,e,t,n,s,r,0),ur(l,e,t,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function zv(i,e,t,n){const s=[];let r,a,o,l,c;for(r=0,a=e.length;r<a;r++)o=e[r]*n,l=r<a-1?e[r+1]*n:i.length,c=zd(i,o,l,n,!1),c===c.next&&(c.steiner=!0),s.push(qv(c));for(s.sort(Hv),r=0;r<s.length;r++)t=Vv(s[r],t);return t}function Hv(i,e){return i.x-e.x}function Vv(i,e){const t=Gv(i,e);if(!t)return e;const n=Vd(t,i);return Di(n,n.next),Di(t,t.next)}function Gv(i,e){let t=e,n=-1/0,s;const r=i.x,a=i.y;do{if(a<=t.y&&a>=t.next.y&&t.next.y!==t.y){const d=t.x+(a-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(d<=r&&d>n&&(n=d,s=t.x<t.next.x?t:t.next,d===r))return s}t=t.next}while(t!==e);if(!s)return null;const o=s,l=s.x,c=s.y;let u=1/0,h;t=s;do r>=t.x&&t.x>=l&&r!==t.x&&us(a<c?r:n,a,l,c,a<c?n:r,a,t.x,t.y)&&(h=Math.abs(a-t.y)/(r-t.x),hr(t,i)&&(h<u||h===u&&(t.x>s.x||t.x===s.x&&Wv(s,t)))&&(s=t,u=h)),t=t.next;while(t!==o);return s}function Wv(i,e){return gt(i.prev,i,e.prev)<0&&gt(e.next,i,i.next)<0}function Xv(i,e,t,n){let s=i;do s.z===0&&(s.z=Yl(s.x,s.y,e,t,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,jv(s)}function jv(i){let e,t,n,s,r,a,o,l,c=1;do{for(t=i,i=null,r=null,a=0;t;){for(a++,n=t,o=0,e=0;e<c&&(o++,n=n.nextZ,!!n);e++);for(l=c;o>0||l>0&&n;)o!==0&&(l===0||!n||t.z<=n.z)?(s=t,t=t.nextZ,o--):(s=n,n=n.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;t=n}r.nextZ=null,c*=2}while(a>1);return i}function Yl(i,e,t,n,s){return i=(i-t)*s|0,e=(e-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,i|e<<1}function qv(i){let e=i,t=i;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==i);return t}function us(i,e,t,n,s,r,a,o){return(s-a)*(e-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(s-a)*(n-o)}function Yv(i,e){return i.next.i!==e.i&&i.prev.i!==e.i&&!Kv(i,e)&&(hr(i,e)&&hr(e,i)&&Zv(i,e)&&(gt(i.prev,i,e.prev)||gt(i,e.prev,e))||Va(i,e)&&gt(i.prev,i,i.next)>0&&gt(e.prev,e,e.next)>0)}function gt(i,e,t){return(e.y-i.y)*(t.x-e.x)-(e.x-i.x)*(t.y-e.y)}function Va(i,e){return i.x===e.x&&i.y===e.y}function Hd(i,e,t,n){const s=aa(gt(i,e,t)),r=aa(gt(i,e,n)),a=aa(gt(t,n,i)),o=aa(gt(t,n,e));return!!(s!==r&&a!==o||s===0&&ra(i,t,e)||r===0&&ra(i,n,e)||a===0&&ra(t,i,n)||o===0&&ra(t,e,n))}function ra(i,e,t){return e.x<=Math.max(i.x,t.x)&&e.x>=Math.min(i.x,t.x)&&e.y<=Math.max(i.y,t.y)&&e.y>=Math.min(i.y,t.y)}function aa(i){return i>0?1:i<0?-1:0}function Kv(i,e){let t=i;do{if(t.i!==i.i&&t.next.i!==i.i&&t.i!==e.i&&t.next.i!==e.i&&Hd(t,t.next,i,e))return!0;t=t.next}while(t!==i);return!1}function hr(i,e){return gt(i.prev,i,i.next)<0?gt(i,e,i.next)>=0&&gt(i,i.prev,e)>=0:gt(i,e,i.prev)<0||gt(i,i.next,e)<0}function Zv(i,e){let t=i,n=!1;const s=(i.x+e.x)/2,r=(i.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==i);return n}function Vd(i,e){const t=new Kl(i.i,i.x,i.y),n=new Kl(e.i,e.x,e.y),s=i.next,r=e.prev;return i.next=e,e.prev=i,t.next=s,s.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function xh(i,e,t,n){const s=new Kl(i,e,t);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function dr(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Kl(i,e,t){this.i=i,this.x=e,this.y=t,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function Jv(i,e,t,n){let s=0;for(let r=e,a=t-n;r<t;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}class gi{static area(e){const t=e.length;let n=0;for(let s=t-1,r=0;r<t;s=r++)n+=e[s].x*e[r].y-e[r].x*e[s].y;return n*.5}static isClockWise(e){return gi.area(e)<0}static triangulateShape(e,t){const n=[],s=[],r=[];vh(e),yh(n,e);let a=e.length;t.forEach(vh);for(let l=0;l<t.length;l++)s.push(a),a+=t[l].length,yh(n,t[l]);const o=Uv.triangulate(n,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}}function vh(i){const e=i.length;e>2&&i[e-1].equals(i[0])&&i.pop()}function yh(i,e){for(let t=0;t<e.length;t++)i.push(e[t].x),i.push(e[t].y)}class Gd extends ft{constructor(e=new Cc([new ie(.5,.5),new ie(-.5,.5),new ie(-.5,-.5),new ie(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];const n=this,s=[],r=[];for(let o=0,l=e.length;o<l;o++){const c=e[o];a(c)}this.setAttribute("position",new Ve(s,3)),this.setAttribute("uv",new Ve(r,2)),this.computeVertexNormals();function a(o){const l=[],c=t.curveSegments!==void 0?t.curveSegments:12,u=t.steps!==void 0?t.steps:1,h=t.depth!==void 0?t.depth:1;let d=t.bevelEnabled!==void 0?t.bevelEnabled:!0,f=t.bevelThickness!==void 0?t.bevelThickness:.2,p=t.bevelSize!==void 0?t.bevelSize:f-.1,_=t.bevelOffset!==void 0?t.bevelOffset:0,g=t.bevelSegments!==void 0?t.bevelSegments:3;const m=t.extrudePath,b=t.UVGenerator!==void 0?t.UVGenerator:$v;let y,x=!1,P,M,w,A;m&&(y=m.getSpacedPoints(u),x=!0,d=!1,P=m.computeFrenetFrames(u,!1),M=new L,w=new L,A=new L),d||(g=0,f=0,p=0,_=0);const S=o.extractPoints(c);let v=S.shape;const C=S.holes;if(!gi.isClockWise(v)){v=v.reverse();for(let j=0,ne=C.length;j<ne;j++){const I=C[j];gi.isClockWise(I)&&(C[j]=I.reverse())}}const N=gi.triangulateShape(v,C),F=v;for(let j=0,ne=C.length;j<ne;j++){const I=C[j];v=v.concat(I)}function V(j,ne,I){return ne||console.error("THREE.ExtrudeGeometry: vec does not exist"),j.clone().addScaledVector(ne,I)}const B=v.length,te=N.length;function G(j,ne,I){let Se,ae,xe;const ue=j.x-ne.x,De=j.y-ne.y,fe=I.x-j.x,R=I.y-j.y,T=ue*ue+De*De,H=ue*R-De*fe;if(Math.abs(H)>Number.EPSILON){const Z=Math.sqrt(T),re=Math.sqrt(fe*fe+R*R),J=ne.x-De/Z,Re=ne.y+ue/Z,ge=I.x-R/re,we=I.y+fe/re,Ke=((ge-J)*R-(we-Re)*fe)/(ue*R-De*fe);Se=J+ue*Ke-j.x,ae=Re+De*Ke-j.y;const le=Se*Se+ae*ae;if(le<=2)return new ie(Se,ae);xe=Math.sqrt(le/2)}else{let Z=!1;ue>Number.EPSILON?fe>Number.EPSILON&&(Z=!0):ue<-Number.EPSILON?fe<-Number.EPSILON&&(Z=!0):Math.sign(De)===Math.sign(R)&&(Z=!0),Z?(Se=-De,ae=ue,xe=Math.sqrt(T)):(Se=ue,ae=De,xe=Math.sqrt(T/2))}return new ie(Se/xe,ae/xe)}const se=[];for(let j=0,ne=F.length,I=ne-1,Se=j+1;j<ne;j++,I++,Se++)I===ne&&(I=0),Se===ne&&(Se=0),se[j]=G(F[j],F[I],F[Se]);const he=[];let pe,Ue=se.concat();for(let j=0,ne=C.length;j<ne;j++){const I=C[j];pe=[];for(let Se=0,ae=I.length,xe=ae-1,ue=Se+1;Se<ae;Se++,xe++,ue++)xe===ae&&(xe=0),ue===ae&&(ue=0),pe[Se]=G(I[Se],I[xe],I[ue]);he.push(pe),Ue=Ue.concat(pe)}for(let j=0;j<g;j++){const ne=j/g,I=f*Math.cos(ne*Math.PI/2),Se=p*Math.sin(ne*Math.PI/2)+_;for(let ae=0,xe=F.length;ae<xe;ae++){const ue=V(F[ae],se[ae],Se);K(ue.x,ue.y,-I)}for(let ae=0,xe=C.length;ae<xe;ae++){const ue=C[ae];pe=he[ae];for(let De=0,fe=ue.length;De<fe;De++){const R=V(ue[De],pe[De],Se);K(R.x,R.y,-I)}}}const Ge=p+_;for(let j=0;j<B;j++){const ne=d?V(v[j],Ue[j],Ge):v[j];x?(w.copy(P.normals[0]).multiplyScalar(ne.x),M.copy(P.binormals[0]).multiplyScalar(ne.y),A.copy(y[0]).add(w).add(M),K(A.x,A.y,A.z)):K(ne.x,ne.y,0)}for(let j=1;j<=u;j++)for(let ne=0;ne<B;ne++){const I=d?V(v[ne],Ue[ne],Ge):v[ne];x?(w.copy(P.normals[j]).multiplyScalar(I.x),M.copy(P.binormals[j]).multiplyScalar(I.y),A.copy(y[j]).add(w).add(M),K(A.x,A.y,A.z)):K(I.x,I.y,h/u*j)}for(let j=g-1;j>=0;j--){const ne=j/g,I=f*Math.cos(ne*Math.PI/2),Se=p*Math.sin(ne*Math.PI/2)+_;for(let ae=0,xe=F.length;ae<xe;ae++){const ue=V(F[ae],se[ae],Se);K(ue.x,ue.y,h+I)}for(let ae=0,xe=C.length;ae<xe;ae++){const ue=C[ae];pe=he[ae];for(let De=0,fe=ue.length;De<fe;De++){const R=V(ue[De],pe[De],Se);x?K(R.x,R.y+y[u-1].y,y[u-1].x+I):K(R.x,R.y,h+I)}}}Y(),z();function Y(){const j=s.length/3;if(d){let ne=0,I=B*ne;for(let Se=0;Se<te;Se++){const ae=N[Se];Q(ae[2]+I,ae[1]+I,ae[0]+I)}ne=u+g*2,I=B*ne;for(let Se=0;Se<te;Se++){const ae=N[Se];Q(ae[0]+I,ae[1]+I,ae[2]+I)}}else{for(let ne=0;ne<te;ne++){const I=N[ne];Q(I[2],I[1],I[0])}for(let ne=0;ne<te;ne++){const I=N[ne];Q(I[0]+B*u,I[1]+B*u,I[2]+B*u)}}n.addGroup(j,s.length/3-j,0)}function z(){const j=s.length/3;let ne=0;$(F,ne),ne+=F.length;for(let I=0,Se=C.length;I<Se;I++){const ae=C[I];$(ae,ne),ne+=ae.length}n.addGroup(j,s.length/3-j,1)}function $(j,ne){let I=j.length;for(;--I>=0;){const Se=I;let ae=I-1;ae<0&&(ae=j.length-1);for(let xe=0,ue=u+g*2;xe<ue;xe++){const De=B*xe,fe=B*(xe+1),R=ne+Se+De,T=ne+ae+De,H=ne+ae+fe,Z=ne+Se+fe;Me(R,T,H,Z)}}}function K(j,ne,I){l.push(j),l.push(ne),l.push(I)}function Q(j,ne,I){oe(j),oe(ne),oe(I);const Se=s.length/3,ae=b.generateTopUV(n,s,Se-3,Se-2,Se-1);Ae(ae[0]),Ae(ae[1]),Ae(ae[2])}function Me(j,ne,I,Se){oe(j),oe(ne),oe(Se),oe(ne),oe(I),oe(Se);const ae=s.length/3,xe=b.generateSideWallUV(n,s,ae-6,ae-3,ae-2,ae-1);Ae(xe[0]),Ae(xe[1]),Ae(xe[3]),Ae(xe[1]),Ae(xe[2]),Ae(xe[3])}function oe(j){s.push(l[j*3+0]),s.push(l[j*3+1]),s.push(l[j*3+2])}function Ae(j){r.push(j.x),r.push(j.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return Qv(t,n,e)}static fromJSON(e,t){const n=[];for(let r=0,a=e.shapes.length;r<a;r++){const o=t[e.shapes[r]];n.push(o)}const s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new La[s.type]().fromJSON(s)),new Gd(n,e.options)}}const $v={generateTopUV:function(i,e,t,n,s){const r=e[t*3],a=e[t*3+1],o=e[n*3],l=e[n*3+1],c=e[s*3],u=e[s*3+1];return[new ie(r,a),new ie(o,l),new ie(c,u)]},generateSideWallUV:function(i,e,t,n,s,r){const a=e[t*3],o=e[t*3+1],l=e[t*3+2],c=e[n*3],u=e[n*3+1],h=e[n*3+2],d=e[s*3],f=e[s*3+1],p=e[s*3+2],_=e[r*3],g=e[r*3+1],m=e[r*3+2];return Math.abs(o-u)<Math.abs(a-c)?[new ie(a,1-l),new ie(c,1-h),new ie(d,1-p),new ie(_,1-m)]:[new ie(o,1-l),new ie(u,1-h),new ie(f,1-p),new ie(g,1-m)]}};function Qv(i,e,t){if(t.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){const r=i[n];t.shapes.push(r.uuid)}else t.shapes.push(i.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}class Wd extends Is{constructor(e=1,t=0){const n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Wd(e.radius,e.detail)}}class Xd extends Is{constructor(e=1,t=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Xd(e.radius,e.detail)}}class ir extends ft{constructor(e=.5,t=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);const o=[],l=[],c=[],u=[];let h=e;const d=(t-e)/s,f=new L,p=new ie;for(let _=0;_<=s;_++){for(let g=0;g<=n;g++){const m=r+g/n*a;f.x=h*Math.cos(m),f.y=h*Math.sin(m),l.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,u.push(p.x,p.y)}h+=d}for(let _=0;_<s;_++){const g=_*(n+1);for(let m=0;m<n;m++){const b=m+g,y=b,x=b+n+1,P=b+n+2,M=b+1;o.push(y,x,M),o.push(x,P,M)}}this.setIndex(o),this.setAttribute("position",new Ve(l,3)),this.setAttribute("normal",new Ve(c,3)),this.setAttribute("uv",new Ve(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ir(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}}class Pc extends ft{constructor(e=new Cc([new ie(0,.5),new ie(-.5,-.5),new ie(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};const n=[],s=[],r=[],a=[];let o=0,l=0;if(Array.isArray(e)===!1)c(e);else for(let u=0;u<e.length;u++)c(e[u]),this.addGroup(o,l,u),o+=l,l=0;this.setIndex(n),this.setAttribute("position",new Ve(s,3)),this.setAttribute("normal",new Ve(r,3)),this.setAttribute("uv",new Ve(a,2));function c(u){const h=s.length/3,d=u.extractPoints(t);let f=d.shape;const p=d.holes;gi.isClockWise(f)===!1&&(f=f.reverse());for(let g=0,m=p.length;g<m;g++){const b=p[g];gi.isClockWise(b)===!0&&(p[g]=b.reverse())}const _=gi.triangulateShape(f,p);for(let g=0,m=p.length;g<m;g++){const b=p[g];f=f.concat(b)}for(let g=0,m=f.length;g<m;g++){const b=f[g];s.push(b.x,b.y,0),r.push(0,0,1),a.push(b.x,b.y)}for(let g=0,m=_.length;g<m;g++){const b=_[g],y=b[0]+h,x=b[1]+h,P=b[2]+h;n.push(y,x,P),l+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON(),t=this.parameters.shapes;return ey(t,e)}static fromJSON(e,t){const n=[];for(let s=0,r=e.shapes.length;s<r;s++){const a=t[e.shapes[s]];n.push(a)}return new Pc(n,e.curveSegments)}}function ey(i,e){if(e.shapes=[],Array.isArray(i))for(let t=0,n=i.length;t<n;t++){const s=i[t];e.shapes.push(s.uuid)}else e.shapes.push(i.uuid);return e}class fr extends ft{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const l=Math.min(a+o,Math.PI);let c=0;const u=[],h=new L,d=new L,f=[],p=[],_=[],g=[];for(let m=0;m<=n;m++){const b=[],y=m/n;let x=0;m===0&&a===0?x=.5/t:m===n&&l===Math.PI&&(x=-.5/t);for(let P=0;P<=t;P++){const M=P/t;h.x=-e*Math.cos(s+M*r)*Math.sin(a+y*o),h.y=e*Math.cos(a+y*o),h.z=e*Math.sin(s+M*r)*Math.sin(a+y*o),p.push(h.x,h.y,h.z),d.copy(h).normalize(),_.push(d.x,d.y,d.z),g.push(M+x,1-y),b.push(c++)}u.push(b)}for(let m=0;m<n;m++)for(let b=0;b<t;b++){const y=u[m][b+1],x=u[m][b],P=u[m+1][b],M=u[m+1][b+1];(m!==0||a>0)&&f.push(y,x,M),(m!==n-1||l<Math.PI)&&f.push(x,P,M)}this.setIndex(f),this.setAttribute("position",new Ve(p,3)),this.setAttribute("normal",new Ve(_,3)),this.setAttribute("uv",new Ve(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new fr(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class jd extends Is{constructor(e=1,t=0){const n=[1,1,1,-1,-1,1,-1,1,-1,1,-1,-1],s=[2,1,0,0,3,2,1,3,0,2,3,1];super(n,s,e,t),this.type="TetrahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new jd(e.radius,e.detail)}}class vr extends ft{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);const a=[],o=[],l=[],c=[],u=new L,h=new L,d=new L;for(let f=0;f<=n;f++)for(let p=0;p<=s;p++){const _=p/s*r,g=f/n*Math.PI*2;h.x=(e+t*Math.cos(g))*Math.cos(_),h.y=(e+t*Math.cos(g))*Math.sin(_),h.z=t*Math.sin(g),o.push(h.x,h.y,h.z),u.x=e*Math.cos(_),u.y=e*Math.sin(_),d.subVectors(h,u).normalize(),l.push(d.x,d.y,d.z),c.push(p/s),c.push(f/n)}for(let f=1;f<=n;f++)for(let p=1;p<=s;p++){const _=(s+1)*f+p-1,g=(s+1)*(f-1)+p-1,m=(s+1)*(f-1)+p,b=(s+1)*f+p;a.push(_,g,b),a.push(g,m,b)}this.setIndex(a),this.setAttribute("position",new Ve(o,3)),this.setAttribute("normal",new Ve(l,3)),this.setAttribute("uv",new Ve(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new vr(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}}class qd extends ft{constructor(e=new kd(new L(-1,-1,0),new L(-1,1,0),new L(1,1,0)),t=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:s,closed:r};const a=e.computeFrenetFrames(t,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;const o=new L,l=new L,c=new ie;let u=new L;const h=[],d=[],f=[],p=[];_(),this.setIndex(p),this.setAttribute("position",new Ve(h,3)),this.setAttribute("normal",new Ve(d,3)),this.setAttribute("uv",new Ve(f,2));function _(){for(let y=0;y<t;y++)g(y);g(r===!1?t:0),b(),m()}function g(y){u=e.getPointAt(y/t,u);const x=a.normals[y],P=a.binormals[y];for(let M=0;M<=s;M++){const w=M/s*Math.PI*2,A=Math.sin(w),S=-Math.cos(w);l.x=S*x.x+A*P.x,l.y=S*x.y+A*P.y,l.z=S*x.z+A*P.z,l.normalize(),d.push(l.x,l.y,l.z),o.x=u.x+n*l.x,o.y=u.y+n*l.y,o.z=u.z+n*l.z,h.push(o.x,o.y,o.z)}}function m(){for(let y=1;y<=t;y++)for(let x=1;x<=s;x++){const P=(s+1)*(y-1)+(x-1),M=(s+1)*y+(x-1),w=(s+1)*y+x,A=(s+1)*(y-1)+x;p.push(P,M,A),p.push(M,w,A)}}function b(){for(let y=0;y<=t;y++)for(let x=0;x<=s;x++)c.x=y/t,c.y=x/s,f.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new qd(new La[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}}class $e extends sn{static get type(){return"MeshStandardMaterial"}constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new Le(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Le(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Fa,this.normalScale=new ie(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new In,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class En extends $e{static get type(){return"MeshPhysicalMaterial"}constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new ie(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return yt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Le(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Le(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Le(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}}class ty extends sn{static get type(){return"MeshToonMaterial"}constructor(e){super(),this.isMeshToonMaterial=!0,this.defines={TOON:""},this.color=new Le(16777215),this.map=null,this.gradientMap=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Le(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Fa,this.normalScale=new ie(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.gradientMap=e.gradientMap,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.alphaMap=e.alphaMap,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}class c1 extends sn{static get type(){return"MeshNormalMaterial"}constructor(e){super(),this.isMeshNormalMaterial=!0,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Fa,this.normalScale=new ie(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.flatShading=!1,this.setValues(e)}copy(e){return super.copy(e),this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.flatShading=e.flatShading,this}}function oa(i,e,t){return!i||!t&&i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function ny(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function iy(i){function e(s,r){return i[s]-i[r]}const t=i.length,n=new Array(t);for(let s=0;s!==t;++s)n[s]=s;return n.sort(e),n}function bh(i,e,t){const n=i.length,s=new i.constructor(n);for(let r=0,a=0;a!==n;++r){const o=t[r]*e;for(let l=0;l!==e;++l)s[a++]=i[o+l]}return s}function Yd(i,e,t,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let a=r[n];if(a!==void 0)if(Array.isArray(a))do a=r[n],a!==void 0&&(e.push(r.time),t.push.apply(t,a)),r=i[s++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[n],a!==void 0&&(e.push(r.time),a.toArray(t,t.length)),r=i[s++];while(r!==void 0);else do a=r[n],a!==void 0&&(e.push(r.time),t.push(a)),r=i[s++];while(r!==void 0)}class yr{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){const t=this.parameterPositions;let n=this._cachedIndex,s=t[n],r=t[n-1];e:{t:{let a;n:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break t}a=t.length;break n}if(!(e>=r)){const o=t[1];e<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break t}a=n,n=0;break n}break e}for(;n<a;){const o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){const t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}}class sy extends yr{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:os,endingEnd:os}}intervalChanged_(e,t,n){const s=this.parameterPositions;let r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case ls:r=e,o=2*t-n;break;case Ra:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case ls:a=e,l=2*n-t;break;case Ra:a=1,l=n+s[1]-s[0];break;default:a=e-1,l=t}const c=(n-t)*.5,u=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-n),this._offsetPrev=r*u,this._offsetNext=a*u}interpolate_(e,t,n,s){const r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,u=this._offsetPrev,h=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(s-t),_=p*p,g=_*p,m=-d*g+2*d*_-d*p,b=(1+d)*g+(-1.5-2*d)*_+(-.5+d)*p+1,y=(-1-f)*g+(1.5+f)*_+.5*p,x=f*g-f*_;for(let P=0;P!==o;++P)r[P]=m*a[u+P]+b*a[c+P]+y*a[l+P]+x*a[h+P];return r}}class Kd extends yr{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){const r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,u=(n-t)/(s-t),h=1-u;for(let d=0;d!==o;++d)r[d]=a[c+d]*h+a[l+d]*u;return r}}class ry extends yr{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}}class Dn{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=oa(t,this.TimeBufferType),this.values=oa(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){const t=e.constructor;let n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:oa(e.times,Array),values:oa(e.values,Array)};const s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new ry(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Kd(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new sy(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case ar:t=this.InterpolantFactoryMethodDiscrete;break;case or:t=this.InterpolantFactoryMethodLinear;break;case no:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){const n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ar;case this.InterpolantFactoryMethodLinear:return or;case this.InterpolantFactoryMethodSmooth:return no}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){const t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){const t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){const n=this.times,s=n.length;let r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);const o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0;const t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);const n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){const l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&ny(s))for(let o=0,l=s.length;o!==l;++o){const c=s[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){const e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===no,r=e.length-1;let a=1;for(let o=1;o<r;++o){let l=!1;const c=e[o],u=e[o+1];if(c!==u&&(o!==1||c!==e[0]))if(s)l=!0;else{const h=o*n,d=h-n,f=h+n;for(let p=0;p!==n;++p){const _=t[h+p];if(_!==t[d+p]||_!==t[f+p]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];const h=o*n,d=a*n;for(let f=0;f!==n;++f)t[d+f]=t[h+f]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){const e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}}Dn.prototype.TimeBufferType=Float32Array;Dn.prototype.ValueBufferType=Float32Array;Dn.prototype.DefaultInterpolation=or;class Ls extends Dn{constructor(e,t,n){super(e,t,n)}}Ls.prototype.ValueTypeName="bool";Ls.prototype.ValueBufferType=Array;Ls.prototype.DefaultInterpolation=ar;Ls.prototype.InterpolantFactoryMethodLinear=void 0;Ls.prototype.InterpolantFactoryMethodSmooth=void 0;class Zd extends Dn{}Zd.prototype.ValueTypeName="color";class Ts extends Dn{}Ts.prototype.ValueTypeName="number";class ay extends yr{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){const r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-t)/(s-t);let c=e*o;for(let u=c+o;c!==u;c+=4)Sn.slerpFlat(r,0,a,c-o,a,c,l);return r}}class Es extends Dn{InterpolantFactoryMethodLinear(e){return new ay(this.times,this.values,this.getValueSize(),e)}}Es.prototype.ValueTypeName="quaternion";Es.prototype.InterpolantFactoryMethodSmooth=void 0;class Ns extends Dn{constructor(e,t,n){super(e,t,n)}}Ns.prototype.ValueTypeName="string";Ns.prototype.ValueBufferType=Array;Ns.prototype.DefaultInterpolation=ar;Ns.prototype.InterpolantFactoryMethodLinear=void 0;Ns.prototype.InterpolantFactoryMethodSmooth=void 0;class As extends Dn{}As.prototype.ValueTypeName="vector";class Zl{constructor(e="",t=-1,n=[],s=gc){this.name=e,this.tracks=n,this.duration=t,this.blendMode=s,this.uuid=hn(),this.duration<0&&this.resetDuration()}static parse(e){const t=[],n=e.tracks,s=1/(e.fps||1);for(let a=0,o=n.length;a!==o;++a)t.push(ly(n[a]).scale(s));const r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r}static toJSON(e){const t=[],n=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode};for(let r=0,a=n.length;r!==a;++r)t.push(Dn.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(e,t,n,s){const r=t.length,a=[];for(let o=0;o<r;o++){let l=[],c=[];l.push((o+r-1)%r,o,(o+1)%r),c.push(0,1,0);const u=iy(l);l=bh(l,1,u),c=bh(c,1,u),!s&&l[0]===0&&(l.push(r),c.push(c[0])),a.push(new Ts(".morphTargetInfluences["+t[o].name+"]",l,c).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;if(!Array.isArray(e)){const s=e;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===t)return n[s];return null}static CreateClipsFromMorphTargetSequences(e,t,n){const s={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,l=e.length;o<l;o++){const c=e[o],u=c.name.match(r);if(u&&u.length>1){const h=u[1];let d=s[h];d||(s[h]=d=[]),d.push(c)}}const a=[];for(const o in s)a.push(this.CreateFromMorphTargetSequence(o,s[o],t,n));return a}static parseAnimation(e,t){if(!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;const n=function(h,d,f,p,_){if(f.length!==0){const g=[],m=[];Yd(f,g,m,p),g.length!==0&&_.push(new h(d,g,m))}},s=[],r=e.name||"default",a=e.fps||30,o=e.blendMode;let l=e.length||-1;const c=e.hierarchy||[];for(let h=0;h<c.length;h++){const d=c[h].keys;if(!(!d||d.length===0))if(d[0].morphTargets){const f={};let p;for(p=0;p<d.length;p++)if(d[p].morphTargets)for(let _=0;_<d[p].morphTargets.length;_++)f[d[p].morphTargets[_]]=-1;for(const _ in f){const g=[],m=[];for(let b=0;b!==d[p].morphTargets.length;++b){const y=d[p];g.push(y.time),m.push(y.morphTarget===_?1:0)}s.push(new Ts(".morphTargetInfluence["+_+"]",g,m))}l=f.length*a}else{const f=".bones["+t[h].name+"]";n(As,f+".position",d,"pos",s),n(Es,f+".quaternion",d,"rot",s),n(As,f+".scale",d,"scl",s)}}return s.length===0?null:new this(r,l,s,o)}resetDuration(){const e=this.tracks;let t=0;for(let n=0,s=e.length;n!==s;++n){const r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){const e=[];for(let t=0;t<this.tracks.length;t++)e.push(this.tracks[t].clone());return new this.constructor(this.name,this.duration,e,this.blendMode)}toJSON(){return this.constructor.toJSON(this)}}function oy(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Ts;case"vector":case"vector2":case"vector3":case"vector4":return As;case"color":return Zd;case"quaternion":return Es;case"bool":case"boolean":return Ls;case"string":return Ns}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function ly(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");const e=oy(i.type);if(i.times===void 0){const t=[],n=[];Yd(i.keys,t,n,"value"),i.times=t,i.values=n}return e.parse!==void 0?e.parse(i):new e(i.name,i.times,i.values,i.interpolation)}const di={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(this.files[i]=e)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};class cy{constructor(e,t,n){const s=this;let r=!1,a=0,o=0,l;const c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(u){o++,r===!1&&s.onStart!==void 0&&s.onStart(u,a,o),r=!0},this.itemEnd=function(u){a++,s.onProgress!==void 0&&s.onProgress(u,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return l?l(u):u},this.setURLModifier=function(u){return l=u,this},this.addHandler=function(u,h){return c.push(u,h),this},this.removeHandler=function(u){const h=c.indexOf(u);return h!==-1&&c.splice(h,2),this},this.getHandler=function(u){for(let h=0,d=c.length;h<d;h+=2){const f=c[h],p=c[h+1];if(f.global&&(f.lastIndex=0),f.test(u))return p}return null}}}const uy=new cy;class Oi{constructor(e){this.manager=e!==void 0?e:uy,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){const n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}}Oi.DEFAULT_MATERIAL_NAME="__DEFAULT";const Wn={};class hy extends Error{constructor(e,t){super(e),this.response=t}}class Ic extends Oi{constructor(e){super(e)}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const r=di.get(e);if(r!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0),r;if(Wn[e]!==void 0){Wn[e].push({onLoad:t,onProgress:n,onError:s});return}Wn[e]=[],Wn[e].push({onLoad:t,onProgress:n,onError:s});const a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin"}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;const u=Wn[e],h=c.body.getReader(),d=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),f=d?parseInt(d):0,p=f!==0;let _=0;const g=new ReadableStream({start(m){b();function b(){h.read().then(({done:y,value:x})=>{if(y)m.close();else{_+=x.byteLength;const P=new ProgressEvent("progress",{lengthComputable:p,loaded:_,total:f});for(let M=0,w=u.length;M<w;M++){const A=u[M];A.onProgress&&A.onProgress(P)}m.enqueue(x),b()}},y=>{m.error(y)})}}});return new Response(g)}else throw new hy(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(u=>new DOMParser().parseFromString(u,o));case"json":return c.json();default:if(o===void 0)return c.text();{const h=/charset="?([^;"\s]*)"?/i.exec(o),d=h&&h[1]?h[1].toLowerCase():void 0,f=new TextDecoder(d);return c.arrayBuffer().then(p=>f.decode(p))}}}).then(c=>{di.add(e,c);const u=Wn[e];delete Wn[e];for(let h=0,d=u.length;h<d;h++){const f=u[h];f.onLoad&&f.onLoad(c)}}).catch(c=>{const u=Wn[e];if(u===void 0)throw this.manager.itemError(e),c;delete Wn[e];for(let h=0,d=u.length;h<d;h++){const f=u[h];f.onError&&f.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}}class Jl extends Oi{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const r=this,a=di.get(e);if(a!==void 0)return r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0),a;const o=lr("img");function l(){u(),di.add(e,this),t&&t(this),r.manager.itemEnd(e)}function c(h){u(),s&&s(h),r.manager.itemError(e),r.manager.itemEnd(e)}function u(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),r.manager.itemStart(e),o.src=e,o}}class u1 extends Oi{constructor(e){super(e)}load(e,t,n,s){const r=this,a=new ti,o=new Ic(this.manager);return o.setResponseType("arraybuffer"),o.setRequestHeader(this.requestHeader),o.setPath(this.path),o.setWithCredentials(r.withCredentials),o.load(e,function(l){let c;try{c=r.parse(l)}catch(u){if(s!==void 0)s(u);else{console.error(u);return}}c.image!==void 0?a.image=c.image:c.data!==void 0&&(a.image.width=c.width,a.image.height=c.height,a.image.data=c.data),a.wrapS=c.wrapS!==void 0?c.wrapS:Pn,a.wrapT=c.wrapT!==void 0?c.wrapT:Pn,a.magFilter=c.magFilter!==void 0?c.magFilter:xt,a.minFilter=c.minFilter!==void 0?c.minFilter:xt,a.anisotropy=c.anisotropy!==void 0?c.anisotropy:1,c.colorSpace!==void 0&&(a.colorSpace=c.colorSpace),c.flipY!==void 0&&(a.flipY=c.flipY),c.format!==void 0&&(a.format=c.format),c.type!==void 0&&(a.type=c.type),c.mipmaps!==void 0&&(a.mipmaps=c.mipmaps,a.minFilter=nn),c.mipmapCount===1&&(a.minFilter=xt),c.generateMipmaps!==void 0&&(a.generateMipmaps=c.generateMipmaps),a.needsUpdate=!0,t&&t(a,c)},n,s),a}}class br extends Oi{constructor(e){super(e)}load(e,t,n,s){const r=new Tt,a=new Jl(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}}class Ga extends at{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Le(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}}class dy extends Ga{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(at.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Le(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}}const Fo=new Fe,Mh=new L,Sh=new L;class Lc{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ie(512,512),this.map=null,this.mapPass=null,this.matrix=new Fe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new vc,this._frameExtents=new ie(1,1),this._viewportCount=1,this._viewports=[new et(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,n=this.matrix;Mh.setFromMatrixPosition(e.matrixWorld),t.position.copy(Mh),Sh.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Sh),t.updateMatrixWorld(),Fo.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Fo),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Fo)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}class fy extends Lc{constructor(){super(new qt(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(e){const t=this.camera,n=Ss*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}}class py extends Ga{constructor(e,t,n=0,s=Math.PI/3,r=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(at.DEFAULT_UP),this.updateMatrix(),this.target=new at,this.distance=n,this.angle=s,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new fy}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}const wh=new Fe,qs=new L,Bo=new L;class my extends Lc{constructor(){super(new qt(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new ie(4,2),this._viewportCount=6,this._viewports=[new et(2,1,1,1),new et(0,1,1,1),new et(3,1,1,1),new et(1,1,1,1),new et(3,0,1,1),new et(1,0,1,1)],this._cubeDirections=[new L(1,0,0),new L(-1,0,0),new L(0,0,1),new L(0,0,-1),new L(0,1,0),new L(0,-1,0)],this._cubeUps=[new L(0,1,0),new L(0,1,0),new L(0,1,0),new L(0,1,0),new L(0,0,1),new L(0,0,-1)]}updateMatrices(e,t=0){const n=this.camera,s=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),qs.setFromMatrixPosition(e.matrixWorld),n.position.copy(qs),Bo.copy(n.position),Bo.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(Bo),n.updateMatrixWorld(),s.makeTranslation(-qs.x,-qs.y,-qs.z),wh.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(wh)}}class Nc extends Ga{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new my}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}}class gy extends Lc{constructor(){super(new yc(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class _y extends Ga{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(at.DEFAULT_UP),this.updateMatrix(),this.target=new at,this.shadow=new gy}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}class sr{static decodeText(e){if(console.warn("THREE.LoaderUtils: decodeText() has been deprecated with r165 and will be removed with r175. Use TextDecoder instead."),typeof TextDecoder<"u")return new TextDecoder().decode(e);let t="";for(let n=0,s=e.length;n<s;n++)t+=String.fromCharCode(e[n]);try{return decodeURIComponent(escape(t))}catch{return t}}static extractUrlBase(e){const t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}}class h1 extends ft{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){const e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}}class xy extends Oi{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"}}setOptions(e){return this.options=e,this}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const r=this,a=di.get(e);if(a!==void 0){if(r.manager.itemStart(e),a.then){a.then(c=>{t&&t(c),r.manager.itemEnd(e)}).catch(c=>{s&&s(c)});return}return setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0),a}const o={};o.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",o.headers=this.requestHeader;const l=fetch(e,o).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign(r.options,{colorSpaceConversion:"none"}))}).then(function(c){return di.add(e,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){s&&s(c),di.remove(e),r.manager.itemError(e),r.manager.itemEnd(e)});di.add(e,l),r.manager.itemStart(e)}}class d1{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=Th(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const t=Th();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}}function Th(){return performance.now()}class vy{constructor(e,t,n){this.binding=e,this.valueSize=n;let s,r,a;switch(t){case"quaternion":s=this._slerp,r=this._slerpAdditive,a=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":s=this._select,r=this._select,a=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:s=this._lerp,r=this._lerpAdditive,a=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=s,this._mixBufferRegionAdditive=r,this._setIdentity=a,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(e,t){const n=this.buffer,s=this.valueSize,r=e*s+s;let a=this.cumulativeWeight;if(a===0){for(let o=0;o!==s;++o)n[r+o]=n[o];a=t}else{a+=t;const o=t/a;this._mixBufferRegion(n,r,0,o,s)}this.cumulativeWeight=a}accumulateAdditive(e){const t=this.buffer,n=this.valueSize,s=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(t,s,0,e,n),this.cumulativeWeightAdditive+=e}apply(e){const t=this.valueSize,n=this.buffer,s=e*t+t,r=this.cumulativeWeight,a=this.cumulativeWeightAdditive,o=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,r<1){const l=t*this._origIndex;this._mixBufferRegion(n,s,l,1-r,t)}a>0&&this._mixBufferRegionAdditive(n,s,this._addIndex*t,1,t);for(let l=t,c=t+t;l!==c;++l)if(n[l]!==n[l+t]){o.setValue(n,s);break}}saveOriginalState(){const e=this.binding,t=this.buffer,n=this.valueSize,s=n*this._origIndex;e.getValue(t,s);for(let r=n,a=s;r!==a;++r)t[r]=t[s+r%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){const e=this.valueSize*3;this.binding.setValue(this.buffer,e)}_setAdditiveIdentityNumeric(){const e=this._addIndex*this.valueSize,t=e+this.valueSize;for(let n=e;n<t;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){const e=this._origIndex*this.valueSize,t=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[t+n]=this.buffer[e+n]}_select(e,t,n,s,r){if(s>=.5)for(let a=0;a!==r;++a)e[t+a]=e[n+a]}_slerp(e,t,n,s){Sn.slerpFlat(e,t,e,t,e,n,s)}_slerpAdditive(e,t,n,s,r){const a=this._workIndex*r;Sn.multiplyQuaternionsFlat(e,a,e,t,e,n),Sn.slerpFlat(e,t,e,t,e,a,s)}_lerp(e,t,n,s,r){const a=1-s;for(let o=0;o!==r;++o){const l=t+o;e[l]=e[l]*a+e[n+o]*s}}_lerpAdditive(e,t,n,s,r){for(let a=0;a!==r;++a){const o=t+a;e[o]=e[o]+e[n+a]*s}}}const Dc="\\[\\]\\.:\\/",yy=new RegExp("["+Dc+"]","g"),Uc="[^"+Dc+"]",by="[^"+Dc.replace("\\.","")+"]",My=/((?:WC+[\/:])*)/.source.replace("WC",Uc),Sy=/(WCOD+)?/.source.replace("WCOD",by),wy=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Uc),Ty=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Uc),Ey=new RegExp("^"+My+Sy+wy+Ty+"$"),Ay=["material","materials","bones","map"];class Ry{constructor(e,t,n){const s=n||rt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();const n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){const n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){const e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){const e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}}class rt{constructor(e,t,n){this.path=t,this.parsedPath=n||rt.parseTrackName(t),this.node=rt.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new rt.Composite(e,t,n):new rt(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(yy,"")}static parseTrackName(e){const t=Ey.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);const n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){const r=n.nodeName.substring(s+1);Ay.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){const n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){const n=function(r){for(let a=0;a<r.length;a++){const o=r[a];if(o.name===t||o.uuid===t)return o;const l=n(o.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){const n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){const n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){const n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){const n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node;const t=this.parsedPath,n=t.objectName,s=t.propertyName;let r=t.propertyIndex;if(e||(e=rt.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let u=0;u<e.length;u++)if(e[u].name===c){c=u;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}const a=e[s];if(a===void 0){const c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.needsUpdate!==void 0?o=this.Versioning.NeedsUpdate:e.matrixWorldNeedsUpdate!==void 0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}}rt.Composite=Ry;rt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};rt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};rt.prototype.GetterByBindingType=[rt.prototype._getValue_direct,rt.prototype._getValue_array,rt.prototype._getValue_arrayElement,rt.prototype._getValue_toArray];rt.prototype.SetterByBindingTypeAndVersioning=[[rt.prototype._setValue_direct,rt.prototype._setValue_direct_setNeedsUpdate,rt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[rt.prototype._setValue_array,rt.prototype._setValue_array_setNeedsUpdate,rt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[rt.prototype._setValue_arrayElement,rt.prototype._setValue_arrayElement_setNeedsUpdate,rt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[rt.prototype._setValue_fromArray,rt.prototype._setValue_fromArray_setNeedsUpdate,rt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];class Cy{constructor(e,t,n=null,s=t.blendMode){this._mixer=e,this._clip=t,this._localRoot=n,this.blendMode=s;const r=t.tracks,a=r.length,o=new Array(a),l={endingStart:os,endingEnd:os};for(let c=0;c!==a;++c){const u=r[c].createInterpolant(null);o[c]=u,u.settings=l}this._interpolantSettings=l,this._interpolants=o,this._propertyBindings=new Array(a),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._weightInterpolant=null,this.loop=wp,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(e){return this._startTime=e,this}setLoop(e,t){return this.loop=e,this.repetitions=t,this}setEffectiveWeight(e){return this.weight=e,this._effectiveWeight=this.enabled?e:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(e){return this._scheduleFading(e,0,1)}fadeOut(e){return this._scheduleFading(e,1,0)}crossFadeFrom(e,t,n){if(e.fadeOut(t),this.fadeIn(t),n){const s=this._clip.duration,r=e._clip.duration,a=r/s,o=s/r;e.warp(1,a,t),this.warp(o,1,t)}return this}crossFadeTo(e,t,n){return e.crossFadeFrom(this,t,n)}stopFading(){const e=this._weightInterpolant;return e!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}setEffectiveTimeScale(e){return this.timeScale=e,this._effectiveTimeScale=this.paused?0:e,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(e){return this.timeScale=this._clip.duration/e,this.stopWarping()}syncWith(e){return this.time=e.time,this.timeScale=e.timeScale,this.stopWarping()}halt(e){return this.warp(this._effectiveTimeScale,0,e)}warp(e,t,n){const s=this._mixer,r=s.time,a=this.timeScale;let o=this._timeScaleInterpolant;o===null&&(o=s._lendControlInterpolant(),this._timeScaleInterpolant=o);const l=o.parameterPositions,c=o.sampleValues;return l[0]=r,l[1]=r+n,c[0]=e/a,c[1]=t/a,this}stopWarping(){const e=this._timeScaleInterpolant;return e!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(e,t,n,s){if(!this.enabled){this._updateWeight(e);return}const r=this._startTime;if(r!==null){const l=(e-r)*n;l<0||n===0?t=0:(this._startTime=null,t=n*l)}t*=this._updateTimeScale(e);const a=this._updateTime(t),o=this._updateWeight(e);if(o>0){const l=this._interpolants,c=this._propertyBindings;switch(this.blendMode){case Ep:for(let u=0,h=l.length;u!==h;++u)l[u].evaluate(a),c[u].accumulateAdditive(o);break;case gc:default:for(let u=0,h=l.length;u!==h;++u)l[u].evaluate(a),c[u].accumulate(s,o)}}}_updateWeight(e){let t=0;if(this.enabled){t=this.weight;const n=this._weightInterpolant;if(n!==null){const s=n.evaluate(e)[0];t*=s,e>n.parameterPositions[1]&&(this.stopFading(),s===0&&(this.enabled=!1))}}return this._effectiveWeight=t,t}_updateTimeScale(e){let t=0;if(!this.paused){t=this.timeScale;const n=this._timeScaleInterpolant;if(n!==null){const s=n.evaluate(e)[0];t*=s,e>n.parameterPositions[1]&&(this.stopWarping(),t===0?this.paused=!0:this.timeScale=t)}}return this._effectiveTimeScale=t,t}_updateTime(e){const t=this._clip.duration,n=this.loop;let s=this.time+e,r=this._loopCount;const a=n===Tp;if(e===0)return r===-1?s:a&&(r&1)===1?t-s:s;if(n===Sp){r===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));e:{if(s>=t)s=t;else if(s<0)s=0;else{this.time=s;break e}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=s,this._mixer.dispatchEvent({type:"finished",action:this,direction:e<0?-1:1})}}else{if(r===-1&&(e>=0?(r=0,this._setEndings(!0,this.repetitions===0,a)):this._setEndings(this.repetitions===0,!0,a)),s>=t||s<0){const o=Math.floor(s/t);s-=t*o,r+=Math.abs(o);const l=this.repetitions-r;if(l<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,s=e>0?t:0,this.time=s,this._mixer.dispatchEvent({type:"finished",action:this,direction:e>0?1:-1});else{if(l===1){const c=e<0;this._setEndings(c,!c,a)}else this._setEndings(!1,!1,a);this._loopCount=r,this.time=s,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:o})}}else this.time=s;if(a&&(r&1)===1)return t-s}return s}_setEndings(e,t,n){const s=this._interpolantSettings;n?(s.endingStart=ls,s.endingEnd=ls):(e?s.endingStart=this.zeroSlopeAtStart?ls:os:s.endingStart=Ra,t?s.endingEnd=this.zeroSlopeAtEnd?ls:os:s.endingEnd=Ra)}_scheduleFading(e,t,n){const s=this._mixer,r=s.time;let a=this._weightInterpolant;a===null&&(a=s._lendControlInterpolant(),this._weightInterpolant=a);const o=a.parameterPositions,l=a.sampleValues;return o[0]=r,l[0]=t,o[1]=r+e,l[1]=n,this}}const Py=new Float32Array(1);class f1 extends Ui{constructor(e){super(),this._root=e,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1}_bindAction(e,t){const n=e._localRoot||this._root,s=e._clip.tracks,r=s.length,a=e._propertyBindings,o=e._interpolants,l=n.uuid,c=this._bindingsByRootAndName;let u=c[l];u===void 0&&(u={},c[l]=u);for(let h=0;h!==r;++h){const d=s[h],f=d.name;let p=u[f];if(p!==void 0)++p.referenceCount,a[h]=p;else{if(p=a[h],p!==void 0){p._cacheIndex===null&&(++p.referenceCount,this._addInactiveBinding(p,l,f));continue}const _=t&&t._propertyBindings[h].binding.parsedPath;p=new vy(rt.create(n,f,_),d.ValueTypeName,d.getValueSize()),++p.referenceCount,this._addInactiveBinding(p,l,f),a[h]=p}o[h].resultBuffer=p.buffer}}_activateAction(e){if(!this._isActiveAction(e)){if(e._cacheIndex===null){const n=(e._localRoot||this._root).uuid,s=e._clip.uuid,r=this._actionsByClip[s];this._bindAction(e,r&&r.knownActions[0]),this._addInactiveAction(e,s,n)}const t=e._propertyBindings;for(let n=0,s=t.length;n!==s;++n){const r=t[n];r.useCount++===0&&(this._lendBinding(r),r.saveOriginalState())}this._lendAction(e)}}_deactivateAction(e){if(this._isActiveAction(e)){const t=e._propertyBindings;for(let n=0,s=t.length;n!==s;++n){const r=t[n];--r.useCount===0&&(r.restoreOriginalState(),this._takeBackBinding(r))}this._takeBackAction(e)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;const e=this;this.stats={actions:{get total(){return e._actions.length},get inUse(){return e._nActiveActions}},bindings:{get total(){return e._bindings.length},get inUse(){return e._nActiveBindings}},controlInterpolants:{get total(){return e._controlInterpolants.length},get inUse(){return e._nActiveControlInterpolants}}}}_isActiveAction(e){const t=e._cacheIndex;return t!==null&&t<this._nActiveActions}_addInactiveAction(e,t,n){const s=this._actions,r=this._actionsByClip;let a=r[t];if(a===void 0)a={knownActions:[e],actionByRoot:{}},e._byClipCacheIndex=0,r[t]=a;else{const o=a.knownActions;e._byClipCacheIndex=o.length,o.push(e)}e._cacheIndex=s.length,s.push(e),a.actionByRoot[n]=e}_removeInactiveAction(e){const t=this._actions,n=t[t.length-1],s=e._cacheIndex;n._cacheIndex=s,t[s]=n,t.pop(),e._cacheIndex=null;const r=e._clip.uuid,a=this._actionsByClip,o=a[r],l=o.knownActions,c=l[l.length-1],u=e._byClipCacheIndex;c._byClipCacheIndex=u,l[u]=c,l.pop(),e._byClipCacheIndex=null;const h=o.actionByRoot,d=(e._localRoot||this._root).uuid;delete h[d],l.length===0&&delete a[r],this._removeInactiveBindingsForAction(e)}_removeInactiveBindingsForAction(e){const t=e._propertyBindings;for(let n=0,s=t.length;n!==s;++n){const r=t[n];--r.referenceCount===0&&this._removeInactiveBinding(r)}}_lendAction(e){const t=this._actions,n=e._cacheIndex,s=this._nActiveActions++,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_takeBackAction(e){const t=this._actions,n=e._cacheIndex,s=--this._nActiveActions,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_addInactiveBinding(e,t,n){const s=this._bindingsByRootAndName,r=this._bindings;let a=s[t];a===void 0&&(a={},s[t]=a),a[n]=e,e._cacheIndex=r.length,r.push(e)}_removeInactiveBinding(e){const t=this._bindings,n=e.binding,s=n.rootNode.uuid,r=n.path,a=this._bindingsByRootAndName,o=a[s],l=t[t.length-1],c=e._cacheIndex;l._cacheIndex=c,t[c]=l,t.pop(),delete o[r],Object.keys(o).length===0&&delete a[s]}_lendBinding(e){const t=this._bindings,n=e._cacheIndex,s=this._nActiveBindings++,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_takeBackBinding(e){const t=this._bindings,n=e._cacheIndex,s=--this._nActiveBindings,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_lendControlInterpolant(){const e=this._controlInterpolants,t=this._nActiveControlInterpolants++;let n=e[t];return n===void 0&&(n=new Kd(new Float32Array(2),new Float32Array(2),1,Py),n.__cacheIndex=t,e[t]=n),n}_takeBackControlInterpolant(e){const t=this._controlInterpolants,n=e.__cacheIndex,s=--this._nActiveControlInterpolants,r=t[s];e.__cacheIndex=s,t[s]=e,r.__cacheIndex=n,t[n]=r}clipAction(e,t,n){const s=t||this._root,r=s.uuid;let a=typeof e=="string"?Zl.findByName(s,e):e;const o=a!==null?a.uuid:e,l=this._actionsByClip[o];let c=null;if(n===void 0&&(a!==null?n=a.blendMode:n=gc),l!==void 0){const h=l.actionByRoot[r];if(h!==void 0&&h.blendMode===n)return h;c=l.knownActions[0],a===null&&(a=c._clip)}if(a===null)return null;const u=new Cy(this,a,t,n);return this._bindAction(u,c),this._addInactiveAction(u,o,r),u}existingAction(e,t){const n=t||this._root,s=n.uuid,r=typeof e=="string"?Zl.findByName(n,e):e,a=r?r.uuid:e,o=this._actionsByClip[a];return o!==void 0&&o.actionByRoot[s]||null}stopAllAction(){const e=this._actions,t=this._nActiveActions;for(let n=t-1;n>=0;--n)e[n].stop();return this}update(e){e*=this.timeScale;const t=this._actions,n=this._nActiveActions,s=this.time+=e,r=Math.sign(e),a=this._accuIndex^=1;for(let c=0;c!==n;++c)t[c]._update(s,e,r,a);const o=this._bindings,l=this._nActiveBindings;for(let c=0;c!==l;++c)o[c].apply(a);return this}setTime(e){this.time=0;for(let t=0;t<this._actions.length;t++)this._actions[t].time=0;return this.update(e)}getRoot(){return this._root}uncacheClip(e){const t=this._actions,n=e.uuid,s=this._actionsByClip,r=s[n];if(r!==void 0){const a=r.knownActions;for(let o=0,l=a.length;o!==l;++o){const c=a[o];this._deactivateAction(c);const u=c._cacheIndex,h=t[t.length-1];c._cacheIndex=null,c._byClipCacheIndex=null,h._cacheIndex=u,t[u]=h,t.pop(),this._removeInactiveBindingsForAction(c)}delete s[n]}}uncacheRoot(e){const t=e.uuid,n=this._actionsByClip;for(const a in n){const o=n[a].actionByRoot,l=o[t];l!==void 0&&(this._deactivateAction(l),this._removeInactiveAction(l))}const s=this._bindingsByRootAndName,r=s[t];if(r!==void 0)for(const a in r){const o=r[a];o.restoreOriginalState(),this._removeInactiveBinding(o)}}uncacheAction(e,t){const n=this.existingAction(e,t);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}}const Eh=new Fe;class p1{constructor(e,t,n=0,s=1/0){this.ray=new xr(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new xc,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Eh.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Eh),this}intersectObject(e,t=!0,n=[]){return $l(e,this,n,t),n.sort(Ah),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)$l(e[s],this,n,t);return n.sort(Ah),n}}function Ah(i,e){return i.distance-e.distance}function $l(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){const r=i.children;for(let a=0,o=r.length;a<o;a++)$l(r[a],e,t,!0)}}const Rh=new L,la=new L;class m1{constructor(e=new L,t=new L){this.start=e,this.end=t}set(e,t){return this.start.copy(e),this.end.copy(t),this}copy(e){return this.start.copy(e.start),this.end.copy(e.end),this}getCenter(e){return e.addVectors(this.start,this.end).multiplyScalar(.5)}delta(e){return e.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(e,t){return this.delta(t).multiplyScalar(e).add(this.start)}closestPointToPointParameter(e,t){Rh.subVectors(e,this.start),la.subVectors(this.end,this.start);const n=la.dot(la);let r=la.dot(Rh)/n;return t&&(r=yt(r,0,1)),r}closestPointToPoint(e,t,n){const s=this.closestPointToPointParameter(e,t);return this.delta(n).multiplyScalar(s).add(this.start)}applyMatrix4(e){return this.start.applyMatrix4(e),this.end.applyMatrix4(e),this}equals(e){return e.start.equals(this.start)&&e.end.equals(this.end)}clone(){return new this.constructor().copy(this)}}const ca=new Jt;class g1 extends Id{constructor(e,t=16776960){const n=new Uint16Array([0,1,1,2,2,3,3,0,4,5,5,6,6,7,7,4,0,4,1,5,2,6,3,7]),s=new Float32Array(24),r=new ft;r.setIndex(new vt(n,1)),r.setAttribute("position",new vt(s,3)),super(r,new Sc({color:t,toneMapped:!1})),this.object=e,this.type="BoxHelper",this.matrixAutoUpdate=!1,this.update()}update(e){if(e!==void 0&&console.warn("THREE.BoxHelper: .update() has no longer arguments."),this.object!==void 0&&ca.setFromObject(this.object),ca.isEmpty())return;const t=ca.min,n=ca.max,s=this.geometry.attributes.position,r=s.array;r[0]=n.x,r[1]=n.y,r[2]=n.z,r[3]=t.x,r[4]=n.y,r[5]=n.z,r[6]=t.x,r[7]=t.y,r[8]=n.z,r[9]=n.x,r[10]=t.y,r[11]=n.z,r[12]=n.x,r[13]=n.y,r[14]=t.z,r[15]=t.x,r[16]=n.y,r[17]=t.z,r[18]=t.x,r[19]=t.y,r[20]=t.z,r[21]=n.x,r[22]=t.y,r[23]=t.z,s.needsUpdate=!0,this.geometry.computeBoundingSphere()}setFromObject(e){return this.object=e,this.update(),this}copy(e,t){return super.copy(e,t),this.object=e.object,this}dispose(){this.geometry.dispose(),this.material.dispose()}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:lc}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=lc);function Ql(i,e=!1){const t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},a={},o=i[0].morphTargetsRelative,l=new ft;let c=0;for(let u=0;u<i.length;++u){const h=i[u];let d=0;if(t!==(h.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const f in h.attributes){if(!n.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have compatible attributes; make sure "'+f+'" attribute exists among all geometries, or in none of them.'),null;r[f]===void 0&&(r[f]=[]),r[f].push(h.attributes[f]),d++}if(d!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of attributes."),null;if(o!==h.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const f in h.morphAttributes){if(!s.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+".  .morphAttributes must be consistent throughout all geometries."),null;a[f]===void 0&&(a[f]=[]),a[f].push(h.morphAttributes[f])}if(e){let f;if(t)f=h.index.count;else if(h.attributes.position!==void 0)f=h.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,f,u),c+=f}}if(t){let u=0;const h=[];for(let d=0;d<i.length;++d){const f=i[d].index;for(let p=0;p<f.count;++p)h.push(f.getX(p)+u);u+=i[d].attributes.position.count}l.setIndex(h)}for(const u in r){const h=Ch(r[u]);if(!h)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" attribute."),null;l.setAttribute(u,h)}for(const u in a){const h=a[u][0].length;if(h===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[u]=[];for(let d=0;d<h;++d){const f=[];for(let _=0;_<a[u].length;++_)f.push(a[u][_][d]);const p=Ch(f);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" morphAttribute."),null;l.morphAttributes[u].push(p)}}return l}function Ch(i){let e,t,n,s=-1,r=0;for(let c=0;c<i.length;++c){const u=i[c];if(e===void 0&&(e=u.array.constructor),e!==u.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=u.itemSize),t!==u.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=u.normalized),n!==u.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=u.gpuType),s!==u.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=u.count*t}const a=new e(r),o=new vt(a,t,n);let l=0;for(let c=0;c<i.length;++c){const u=i[c];if(u.isInterleavedBufferAttribute){const h=l/t;for(let d=0,f=u.count;d<f;d++)for(let p=0;p<t;p++){const _=u.getComponent(d,p);o.setComponent(d+h,p,_)}}else a.set(u.array,l);l+=u.count*t}return s!==void 0&&(o.gpuType=s),o}function _1(i,e=1e-4){e=Math.max(e,Number.EPSILON);const t={},n=i.getIndex(),s=i.getAttribute("position"),r=n?n.count:s.count;let a=0;const o=Object.keys(i.attributes),l={},c={},u=[],h=["getX","getY","getZ","getW"],d=["setX","setY","setZ","setW"];for(let b=0,y=o.length;b<y;b++){const x=o[b],P=i.attributes[x];l[x]=new P.constructor(new P.array.constructor(P.count*P.itemSize),P.itemSize,P.normalized);const M=i.morphAttributes[x];M&&(c[x]||(c[x]=[]),M.forEach((w,A)=>{const S=new w.array.constructor(w.count*w.itemSize);c[x][A]=new w.constructor(S,w.itemSize,w.normalized)}))}const f=e*.5,p=Math.log10(1/e),_=Math.pow(10,p),g=f*_;for(let b=0;b<r;b++){const y=n?n.getX(b):b;let x="";for(let P=0,M=o.length;P<M;P++){const w=o[P],A=i.getAttribute(w),S=A.itemSize;for(let v=0;v<S;v++)x+=`${~~(A[h[v]](y)*_+g)},`}if(x in t)u.push(t[x]);else{for(let P=0,M=o.length;P<M;P++){const w=o[P],A=i.getAttribute(w),S=i.morphAttributes[w],v=A.itemSize,C=l[w],U=c[w];for(let N=0;N<v;N++){const F=h[N],V=d[N];if(C[V](a,A[F](y)),S)for(let B=0,te=S.length;B<te;B++)U[B][V](a,S[B][F](y))}}t[x]=a,u.push(a),a++}}const m=i.clone();for(const b in i.attributes){const y=l[b];if(m.setAttribute(b,new y.constructor(y.array.slice(0,a*y.itemSize),y.itemSize,y.normalized)),b in c)for(let x=0;x<c[b].length;x++){const P=c[b][x];m.morphAttributes[b][x]=new P.constructor(P.array.slice(0,a*P.itemSize),P.itemSize,P.normalized)}}return m.setIndex(u),m}function Ph(i,e){if(e===Ap)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(e===Gl||e===cd){let t=i.getIndex();if(t===null){const a=[],o=i.getAttribute("position");if(o!==void 0){for(let l=0;l<o.count;l++)a.push(l);i.setIndex(a),t=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}const n=t.count-2,s=[];if(e===Gl)for(let a=1;a<=n;a++)s.push(t.getX(0)),s.push(t.getX(a)),s.push(t.getX(a+1));else for(let a=0;a<n;a++)a%2===0?(s.push(t.getX(a)),s.push(t.getX(a+1)),s.push(t.getX(a+2))):(s.push(t.getX(a+2)),s.push(t.getX(a+1)),s.push(t.getX(a)));s.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");const r=i.clone();return r.setIndex(s),r.clearGroups(),r}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),i}function Wa(i,e=2){return i.userData.worldTextureScale=e,i.onBeforeCompile=t=>{t.uniforms.townTileMetres={value:e},t.vertexShader=`uniform float townTileMetres;
`+t.vertexShader,t.vertexShader=t.vertexShader.replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
      vec4 townPosition=vec4(transformed,1.0);
      #ifdef USE_BATCHING
        townPosition=batchingMatrix*townPosition;
      #endif
      #ifdef USE_INSTANCING
        townPosition=instanceMatrix*townPosition;
      #endif
      townPosition=modelMatrix*townPosition;
      vec3 townNormal=inverseTransformDirection(transformedNormal,viewMatrix);
      vec3 townAxis=abs(townNormal);
      vec2 townUV=townAxis.y>=townAxis.x && townAxis.y>=townAxis.z ? townPosition.xz :
        townAxis.x>townAxis.z ? vec2(townPosition.z*sign(townNormal.x),townPosition.y) :
        vec2(-townPosition.x*sign(townNormal.z),townPosition.y);
      townUV/=townTileMetres;
      #ifdef USE_MAP
        vMapUv=(mapTransform*vec3(townUV,1.0)).xy;
      #endif
      #ifdef USE_NORMALMAP
        vNormalMapUv=(normalMapTransform*vec3(townUV,1.0)).xy;
      #endif
      #ifdef USE_ROUGHNESSMAP
        vRoughnessMapUv=(roughnessMapTransform*vec3(townUV,1.0)).xy;
      #endif
      #ifdef USE_AOMAP
        vAoMapUv=(aoMapTransform*vec3(townUV,1.0)).xy;
      #endif
      #ifdef USE_BUMPMAP
        vBumpMapUv=(bumpMapTransform*vec3(townUV,1.0)).xy;
      #endif`)},i.customProgramCacheKey=()=>"town-world-uv-v1",i}const Ih={2:[96,255],3:[92,178,255],4:[80,142,202,255],soft:[180,255],soft3:[172,214,255]},zo=new Map;function Iy(i=3){if(zo.has(i))return zo.get(i);const e=Ih[i]||Ih[3],t=new Uint8Array(e.length*4);for(let s=0;s<e.length;s++)t[s*4]=t[s*4+1]=t[s*4+2]=e[s],t[s*4+3]=255;const n=new ti(t,e.length,1,Kt);return n.minFilter=n.magFilter=Ft,n.generateMipmaps=!1,n.needsUpdate=!0,zo.set(i,n),n}const Jd="lights_toon_pars_fragment",Lh="vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;",Ly=`
	vec3 celBand = getGradientIrradiance( geometryNormal, directLight.direction );
	vec3 irradiance = celBand * mix( uShadowTint, vec3( 1.0 ), celBand ) * directLight.color;`;let ec="";{const i=ze[Jd];i.includes(Lh)&&(ec=`uniform vec3 uShadowTint;
`+i.replace(Lh,Ly))}const $d="map_fragment",Nh="diffuseColor *= sampledDiffuseColor;",Ny=`diffuseColor.rgb *= mix( vec3( 1.0 ), sampledDiffuseColor.rgb, uFlatten );
	diffuseColor.a *= sampledDiffuseColor.a;`,Dy=`uniform float uFlatten;
`;let tc="";{const i=ze[$d];i.includes(Nh)&&(tc=i.replace(Nh,Ny))}const Qd="lights_fragment_begin",Ho="getPointLightInfo( pointLight, geometryPosition, directLight );";let nc="";{const i=ze[Qd];i.includes(Ho)&&(nc=i.replace(Ho,Ho+`
		directLight.color *= step( 0.0, dot( geometryNormal, directLight.direction ) );`))}const Uy=.65;function ky(i){return!!(i.normalMap||i.roughnessMap||i.bumpMap||i.aoMap)}function Oy(i,e,t=1,{base:n=null,baseKey:s=""}={}){const r=!!ec,a=!!tc&&t<1&&!!i.map,o=!!nc&&i.userData?.lampsStopAtWalls===!0;if(!r&&!a&&!n&&!o)return i;const l={value:new Le(e)},c={value:t};i.userData.shadowTint=l,i.userData.flatten=c,i.onBeforeCompile=(h,d)=>{n?.(h,d),r&&(h.uniforms.uShadowTint=l,h.fragmentShader=h.fragmentShader.replace("#include <"+Jd+">",ec)),a&&(h.uniforms.uFlatten=c,h.fragmentShader=Dy+h.fragmentShader.replace("#include <"+$d+">",tc)),o&&(h.fragmentShader=h.fragmentShader.replace("#include <"+Qd+">",nc))};const u=new Le(e).getHexString();return i.customProgramCacheKey=()=>"cel_"+u+"_"+(a?t:1)+"_"+s+(o?"_walls":""),i}const kc=7102348,Fy=.66;function By(i){return i?i.r*.2126+i.g*.7152+i.b*.0722:0}function zy(i){return By(i.color)>=Fy?"soft3":3}function Hy(i){return i.userData?.keepPhysical!==!0?!1:i.userData.keepPhysicalStrict===!0?!0:!!i.transparent&&(i.opacity??1)<.95}const Vy=.3,Vo=new WeakMap;function Oc(i,{tint:e=kc,bands:t=null}={}){if(Vo.has(i))return Vo.get(i);const n=new ty({color:i.color?i.color.clone():new Le(16777215),map:i.map||null,alphaMap:i.alphaMap||null,gradientMap:Iy(t??zy(i)),transparent:i.transparent,opacity:i.opacity,side:i.side,alphaTest:i.alphaTest,fog:i.fog,vertexColors:i.vertexColors,emissive:i.emissive?i.emissive.clone():new Le(0),emissiveMap:i.emissiveMap||null,emissiveIntensity:i.emissiveIntensity??1});n.depthWrite=i.depthWrite,n.depthTest=i.depthTest,n.shadowSide=i.shadowSide,n.polygonOffset=i.polygonOffset,n.polygonOffsetFactor=i.polygonOffsetFactor,n.polygonOffsetUnits=i.polygonOffsetUnits,n.name=i.name,n.userData={...i.userData},Object.defineProperty(n.userData,"celFrom",{value:i,enumerable:!1,writable:!0,configurable:!0});const s=i.userData?.worldTextureScale;Number.isFinite(s)&&Wa(n,s);const r=typeof n.onBeforeCompile=="function"?n.onBeforeCompile:null,a=Number.isFinite(s)?"worlduv"+s:"",o=i.userData?.keepPhysical===!0;return Oy(n,e,ky(i)?o?Vy:Uy:1,{base:r,baseKey:a}),Vo.set(i,n),Gy(i,n),n}function Gy(i,e){i.emissive&&i.emissive.isColor&&(e.emissive=i.emissive);for(const t of["emissiveIntensity","opacity","visible"]){let n=i[t];try{Object.defineProperty(i,t,{configurable:!0,enumerable:!0,get(){return n},set(s){n=s,e[t]=s,t==="opacity"&&(e.needsUpdate=e.needsUpdate)}})}catch{}}}function Wy(i,e){return!i||i.isMeshToonMaterial||!i.isMeshStandardMaterial&&!i.isMeshPhongMaterial&&!i.isMeshLambertMaterial?!0:Hy(i)}function Xy(i,{tint:e=kc,seen:t=null,force:n=!1,collect:s=null}={}){const r={converted:0,skipped:0,visited:0};return i&&i.traverse(a=>{if(!a.isMesh&&!a.isPoints&&!a.isLine)return;if(!n&&t){if(t.has(a))return;t.add(a)}r.visited++,a.isSkinnedMesh;const o=l=>{if(Wy(l))return r.skipped++,l;r.converted++;const c=Oc(l,{tint:e});return s&&c.userData.flatten&&s.add(c.userData.flatten),c};a.material=Array.isArray(a.material)?a.material.map(o):o(a.material)}),r}function x1({tint:i=kc}={}){const e=new WeakSet,t=new Set,n=new WeakMap;let s=1;function r(o){s=o;for(const l of t)n.has(l)||n.set(l,l.value),l.value=n.get(l)*o;return o}const a={converted:0,skipped:0,visited:0,sweeps:0};return{stats:a,setFlatten(o){for(const l of t)l.value=o,n.set(l,o);return s!==1&&r(s),o},scaleFlatten:r,apply(o){const l=Xy(o,{tint:i,seen:e,collect:t});return a.converted+=l.converted,a.skipped+=l.skipped,a.visited+=l.visited,a.sweeps++,s!==1&&l.converted&&r(s),l}}}class Xa extends Oi{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new Zy(t)}),this.register(function(t){return new Jy(t)}),this.register(function(t){return new ab(t)}),this.register(function(t){return new ob(t)}),this.register(function(t){return new lb(t)}),this.register(function(t){return new Qy(t)}),this.register(function(t){return new eb(t)}),this.register(function(t){return new tb(t)}),this.register(function(t){return new nb(t)}),this.register(function(t){return new Ky(t)}),this.register(function(t){return new ib(t)}),this.register(function(t){return new $y(t)}),this.register(function(t){return new rb(t)}),this.register(function(t){return new sb(t)}),this.register(function(t){return new qy(t)}),this.register(function(t){return new cb(t)}),this.register(function(t){return new ub(t)})}load(e,t,n,s){const r=this;let a;if(this.resourcePath!=="")a=this.resourcePath;else if(this.path!==""){const c=sr.extractUrlBase(e);a=sr.resolveURL(c,this.path)}else a=sr.extractUrlBase(e);this.manager.itemStart(e);const o=function(c){s?s(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},l=new Ic(this.manager);l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{r.parse(c,a,function(u){t(u),r.manager.itemEnd(e)},o)}catch(u){o(u)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,s){let r;const a={},o={},l=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===ef){try{a[Ye.KHR_BINARY_GLTF]=new hb(e)}catch(h){s&&s(h);return}r=JSON.parse(a[Ye.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}const c=new wb(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let u=0;u<this.pluginCallbacks.length;u++){const h=this.pluginCallbacks[u](c);h.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[h.name]=h,a[h.name]=!0}if(r.extensionsUsed)for(let u=0;u<r.extensionsUsed.length;++u){const h=r.extensionsUsed[u],d=r.extensionsRequired||[];switch(h){case Ye.KHR_MATERIALS_UNLIT:a[h]=new Yy;break;case Ye.KHR_DRACO_MESH_COMPRESSION:a[h]=new db(r,this.dracoLoader);break;case Ye.KHR_TEXTURE_TRANSFORM:a[h]=new fb;break;case Ye.KHR_MESH_QUANTIZATION:a[h]=new pb;break;default:d.indexOf(h)>=0&&o[h]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+h+'".')}}c.setExtensions(a),c.setPlugins(o),c.parse(n,s)}parseAsync(e,t){const n=this;return new Promise(function(s,r){n.parse(e,t,s,r)})}}function jy(){let i={};return{get:function(e){return i[e]},add:function(e,t){i[e]=t},remove:function(e){delete i[e]},removeAll:function(){i={}}}}const Ye={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"};class qy{constructor(e){this.parser=e,this.name=Ye.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){const e=this.parser,t=this.parser.json.nodes||[];for(let n=0,s=t.length;n<s;n++){const r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){const t=this.parser,n="light:"+e;let s=t.cache.get(n);if(s)return s;const r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e];let c;const u=new Le(16777215);l.color!==void 0&&u.setRGB(l.color[0],l.color[1],l.color[2],Wt);const h=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new _y(u),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new Nc(u),c.distance=h;break;case"spot":c=new py(u),c.distance=h,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),c.decay=2,jn(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),s=Promise.resolve(c),t.cache.add(n,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){const t=this,n=this.parser,r=n.json.nodes[e],o=(r.extensions&&r.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(l){return n._getNodeRef(t.cache,o,l)})}}class Yy{constructor(){this.name=Ye.KHR_MATERIALS_UNLIT}getMaterialType(){return Ot}extendParams(e,t,n){const s=[];e.color=new Le(1,1,1),e.opacity=1;const r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){const a=r.baseColorFactor;e.color.setRGB(a[0],a[1],a[2],Wt),e.opacity=a[3]}r.baseColorTexture!==void 0&&s.push(n.assignTexture(e,"map",r.baseColorTexture,Qe))}return Promise.all(s)}}class Ky{constructor(e){this.parser=e,this.name=Ye.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){const s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=s.extensions[this.name].emissiveStrength;return r!==void 0&&(t.emissiveIntensity=r),Promise.resolve()}}class Zy{constructor(e){this.parser=e,this.name=Ye.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:En}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],a=s.extensions[this.name];if(a.clearcoatFactor!==void 0&&(t.clearcoat=a.clearcoatFactor),a.clearcoatTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatMap",a.clearcoatTexture)),a.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=a.clearcoatRoughnessFactor),a.clearcoatRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatRoughnessMap",a.clearcoatRoughnessTexture)),a.clearcoatNormalTexture!==void 0&&(r.push(n.assignTexture(t,"clearcoatNormalMap",a.clearcoatNormalTexture)),a.clearcoatNormalTexture.scale!==void 0)){const o=a.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new ie(o,o)}return Promise.all(r)}}class Jy{constructor(e){this.parser=e,this.name=Ye.KHR_MATERIALS_DISPERSION}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:En}extendMaterialParams(e,t){const s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=s.extensions[this.name];return t.dispersion=r.dispersion!==void 0?r.dispersion:0,Promise.resolve()}}class $y{constructor(e){this.parser=e,this.name=Ye.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:En}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],a=s.extensions[this.name];return a.iridescenceFactor!==void 0&&(t.iridescence=a.iridescenceFactor),a.iridescenceTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceMap",a.iridescenceTexture)),a.iridescenceIor!==void 0&&(t.iridescenceIOR=a.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),a.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=a.iridescenceThicknessMinimum),a.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=a.iridescenceThicknessMaximum),a.iridescenceThicknessTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceThicknessMap",a.iridescenceThicknessTexture)),Promise.all(r)}}class Qy{constructor(e){this.parser=e,this.name=Ye.KHR_MATERIALS_SHEEN}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:En}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[];t.sheenColor=new Le(0,0,0),t.sheenRoughness=0,t.sheen=1;const a=s.extensions[this.name];if(a.sheenColorFactor!==void 0){const o=a.sheenColorFactor;t.sheenColor.setRGB(o[0],o[1],o[2],Wt)}return a.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=a.sheenRoughnessFactor),a.sheenColorTexture!==void 0&&r.push(n.assignTexture(t,"sheenColorMap",a.sheenColorTexture,Qe)),a.sheenRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"sheenRoughnessMap",a.sheenRoughnessTexture)),Promise.all(r)}}class eb{constructor(e){this.parser=e,this.name=Ye.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:En}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],a=s.extensions[this.name];return a.transmissionFactor!==void 0&&(t.transmission=a.transmissionFactor),a.transmissionTexture!==void 0&&r.push(n.assignTexture(t,"transmissionMap",a.transmissionTexture)),Promise.all(r)}}class tb{constructor(e){this.parser=e,this.name=Ye.KHR_MATERIALS_VOLUME}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:En}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],a=s.extensions[this.name];t.thickness=a.thicknessFactor!==void 0?a.thicknessFactor:0,a.thicknessTexture!==void 0&&r.push(n.assignTexture(t,"thicknessMap",a.thicknessTexture)),t.attenuationDistance=a.attenuationDistance||1/0;const o=a.attenuationColor||[1,1,1];return t.attenuationColor=new Le().setRGB(o[0],o[1],o[2],Wt),Promise.all(r)}}class nb{constructor(e){this.parser=e,this.name=Ye.KHR_MATERIALS_IOR}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:En}extendMaterialParams(e,t){const s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=s.extensions[this.name];return t.ior=r.ior!==void 0?r.ior:1.5,Promise.resolve()}}class ib{constructor(e){this.parser=e,this.name=Ye.KHR_MATERIALS_SPECULAR}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:En}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],a=s.extensions[this.name];t.specularIntensity=a.specularFactor!==void 0?a.specularFactor:1,a.specularTexture!==void 0&&r.push(n.assignTexture(t,"specularIntensityMap",a.specularTexture));const o=a.specularColorFactor||[1,1,1];return t.specularColor=new Le().setRGB(o[0],o[1],o[2],Wt),a.specularColorTexture!==void 0&&r.push(n.assignTexture(t,"specularColorMap",a.specularColorTexture,Qe)),Promise.all(r)}}class sb{constructor(e){this.parser=e,this.name=Ye.EXT_MATERIALS_BUMP}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:En}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],a=s.extensions[this.name];return t.bumpScale=a.bumpFactor!==void 0?a.bumpFactor:1,a.bumpTexture!==void 0&&r.push(n.assignTexture(t,"bumpMap",a.bumpTexture)),Promise.all(r)}}class rb{constructor(e){this.parser=e,this.name=Ye.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:En}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],a=s.extensions[this.name];return a.anisotropyStrength!==void 0&&(t.anisotropy=a.anisotropyStrength),a.anisotropyRotation!==void 0&&(t.anisotropyRotation=a.anisotropyRotation),a.anisotropyTexture!==void 0&&r.push(n.assignTexture(t,"anisotropyMap",a.anisotropyTexture)),Promise.all(r)}}class ab{constructor(e){this.parser=e,this.name=Ye.KHR_TEXTURE_BASISU}loadTexture(e){const t=this.parser,n=t.json,s=n.textures[e];if(!s.extensions||!s.extensions[this.name])return null;const r=s.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,a)}}class ob{constructor(e){this.parser=e,this.name=Ye.EXT_TEXTURE_WEBP,this.isSupported=null}loadTexture(e){const t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;const a=r.extensions[t],o=s.images[a.source];let l=n.textureLoader;if(o.uri){const c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return this.detectSupport().then(function(c){if(c)return n.loadTextureImage(e,a.source,l);if(s.extensionsRequired&&s.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: WebP required by asset but unsupported.");return n.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){const t=new Image;t.src="data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}}class lb{constructor(e){this.parser=e,this.name=Ye.EXT_TEXTURE_AVIF,this.isSupported=null}loadTexture(e){const t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;const a=r.extensions[t],o=s.images[a.source];let l=n.textureLoader;if(o.uri){const c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return this.detectSupport().then(function(c){if(c)return n.loadTextureImage(e,a.source,l);if(s.extensionsRequired&&s.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: AVIF required by asset but unsupported.");return n.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){const t=new Image;t.src="data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAABcAAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQAMAAAAABNjb2xybmNseAACAAIABoAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAAB9tZGF0EgAKCBgABogQEDQgMgkQAAAAB8dSLfI=",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}}class cb{constructor(e){this.name=Ye.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){const t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){const s=n.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),a=this.parser.options.meshoptDecoder;if(!a||!a.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(o){const l=s.byteOffset||0,c=s.byteLength||0,u=s.count,h=s.byteStride,d=new Uint8Array(o,l,c);return a.decodeGltfBufferAsync?a.decodeGltfBufferAsync(u,h,d,s.mode,s.filter).then(function(f){return f.buffer}):a.ready.then(function(){const f=new ArrayBuffer(u*h);return a.decodeGltfBuffer(new Uint8Array(f),u,h,d,s.mode,s.filter),f})})}else return null}}class ub{constructor(e){this.name=Ye.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){const t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;const s=t.meshes[n.mesh];for(const c of s.primitives)if(c.mode!==ln.TRIANGLES&&c.mode!==ln.TRIANGLE_STRIP&&c.mode!==ln.TRIANGLE_FAN&&c.mode!==void 0)return null;const a=n.extensions[this.name].attributes,o=[],l={};for(const c in a)o.push(this.parser.getDependency("accessor",a[c]).then(u=>(l[c]=u,l[c])));return o.length<1?null:(o.push(this.parser.createNodeMesh(e)),Promise.all(o).then(c=>{const u=c.pop(),h=u.isGroup?u.children:[u],d=c[0].count,f=[];for(const p of h){const _=new Fe,g=new L,m=new Sn,b=new L(1,1,1),y=new yv(p.geometry,p.material,d);for(let x=0;x<d;x++)l.TRANSLATION&&g.fromBufferAttribute(l.TRANSLATION,x),l.ROTATION&&m.fromBufferAttribute(l.ROTATION,x),l.SCALE&&b.fromBufferAttribute(l.SCALE,x),y.setMatrixAt(x,_.compose(g,m,b));for(const x in l)if(x==="_COLOR_0"){const P=l[x];y.instanceColor=new jl(P.array,P.itemSize,P.normalized)}else x!=="TRANSLATION"&&x!=="ROTATION"&&x!=="SCALE"&&p.geometry.setAttribute(x,l[x]);at.prototype.copy.call(y,p),this.parser.assignFinalMaterial(y),f.push(y)}return u.isGroup?(u.clear(),u.add(...f),u):f[0]}))}}const ef="glTF",Ys=12,Dh={JSON:1313821514,BIN:5130562};class hb{constructor(e){this.name=Ye.KHR_BINARY_GLTF,this.content=null,this.body=null;const t=new DataView(e,0,Ys),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==ef)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");const s=this.header.length-Ys,r=new DataView(e,Ys);let a=0;for(;a<s;){const o=r.getUint32(a,!0);a+=4;const l=r.getUint32(a,!0);if(a+=4,l===Dh.JSON){const c=new Uint8Array(e,Ys+a,o);this.content=n.decode(c)}else if(l===Dh.BIN){const c=Ys+a;this.body=e.slice(c,c+o)}a+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}}class db{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=Ye.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){const n=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},l={},c={};for(const u in a){const h=ic[u]||u.toLowerCase();o[h]=a[u]}for(const u in e.attributes){const h=ic[u]||u.toLowerCase();if(a[u]!==void 0){const d=n.accessors[e.attributes[u]],f=ms[d.componentType];c[h]=f.name,l[h]=d.normalized===!0}}return t.getDependency("bufferView",r).then(function(u){return new Promise(function(h,d){s.decodeDracoFile(u,function(f){for(const p in f.attributes){const _=f.attributes[p],g=l[p];g!==void 0&&(_.normalized=g)}h(f)},o,c,Wt,d)})})}}class fb{constructor(){this.name=Ye.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}}class pb{constructor(){this.name=Ye.KHR_MESH_QUANTIZATION}}class tf extends yr{constructor(e,t,n,s){super(e,t,n,s)}copySampleValue_(e){const t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let a=0;a!==s;a++)t[a]=n[r+a];return t}interpolate_(e,t,n,s){const r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=o*2,c=o*3,u=s-t,h=(n-t)/u,d=h*h,f=d*h,p=e*c,_=p-c,g=-2*f+3*d,m=f-d,b=1-g,y=m-d+h;for(let x=0;x!==o;x++){const P=a[_+x+o],M=a[_+x+l]*u,w=a[p+x+o],A=a[p+x]*u;r[x]=b*P+y*M+g*w+m*A}return r}}const mb=new Sn;class gb extends tf{interpolate_(e,t,n,s){const r=super.interpolate_(e,t,n,s);return mb.fromArray(r).normalize().toArray(r),r}}const ln={POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6},ms={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Uh={9728:Ft,9729:xt,9984:Qh,9985:ga,9986:Zs,9987:nn},kh={33071:Pn,33648:Aa,10497:fn},Go={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},ic={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},ui={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},_b={CUBICSPLINE:void 0,LINEAR:or,STEP:ar},Wo={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function xb(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new $e({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:$n})),i.DefaultMaterial}function Ai(i,e,t){for(const n in t.extensions)i[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function jn(i,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(i.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function vb(i,e,t){let n=!1,s=!1,r=!1;for(let c=0,u=e.length;c<u;c++){const h=e[c];if(h.POSITION!==void 0&&(n=!0),h.NORMAL!==void 0&&(s=!0),h.COLOR_0!==void 0&&(r=!0),n&&s&&r)break}if(!n&&!s&&!r)return Promise.resolve(i);const a=[],o=[],l=[];for(let c=0,u=e.length;c<u;c++){const h=e[c];if(n){const d=h.POSITION!==void 0?t.getDependency("accessor",h.POSITION):i.attributes.position;a.push(d)}if(s){const d=h.NORMAL!==void 0?t.getDependency("accessor",h.NORMAL):i.attributes.normal;o.push(d)}if(r){const d=h.COLOR_0!==void 0?t.getDependency("accessor",h.COLOR_0):i.attributes.color;l.push(d)}}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l)]).then(function(c){const u=c[0],h=c[1],d=c[2];return n&&(i.morphAttributes.position=u),s&&(i.morphAttributes.normal=h),r&&(i.morphAttributes.color=d),i.morphTargetsRelative=!0,i})}function yb(i,e){if(i.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)i.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){const t=e.extras.targetNames;if(i.morphTargetInfluences.length===t.length){i.morphTargetDictionary={};for(let n=0,s=t.length;n<s;n++)i.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function bb(i){let e;const t=i.extensions&&i.extensions[Ye.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+Xo(t.attributes):e=i.indices+":"+Xo(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,s=i.targets.length;n<s;n++)e+=":"+Xo(i.targets[n]);return e}function Xo(i){let e="";const t=Object.keys(i).sort();for(let n=0,s=t.length;n<s;n++)e+=t[n]+":"+i[t[n]]+";";return e}function sc(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function Mb(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":i.search(/\.ktx2($|\?)/i)>0||i.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}const Sb=new Fe;class wb{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new jy,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,s=-1,r=!1,a=-1;if(typeof navigator<"u"){const o=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(o)===!0;const l=o.match(/Version\/(\d+)/);s=n&&l?parseInt(l[1],10):-1,r=o.indexOf("Firefox")>-1,a=r?o.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&s<17||r&&a<98?this.textureLoader=new br(this.options.manager):this.textureLoader=new xy(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Ic(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){const n=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(a){return a._markDefs&&a._markDefs()}),Promise.all(this._invokeAll(function(a){return a.beforeRoot&&a.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(a){const o={scene:a[0][s.scene||0],scenes:a[0],animations:a[1],cameras:a[2],asset:s.asset,parser:n,userData:{}};return Ai(r,o,s),jn(o,s),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(o)})).then(function(){for(const l of o.scenes)l.updateMatrixWorld();e(o)})}).catch(t)}_markDefs(){const e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){const a=t[s].joints;for(let o=0,l=a.length;o<l;o++)e[a[o]].isBone=!0}for(let s=0,r=e.length;s<r;s++){const a=e[s];a.mesh!==void 0&&(this._addNodeRef(this.meshCache,a.mesh),a.skin!==void 0&&(n[a.mesh].isSkinnedMesh=!0)),a.camera!==void 0&&this._addNodeRef(this.cameraCache,a.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;const s=n.clone(),r=(a,o)=>{const l=this.associations.get(a);l!=null&&this.associations.set(o,l);for(const[c,u]of a.children.entries())r(u,o.children[c])};return r(n,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){const t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){const s=e(t[n]);if(s)return s}return null}_invokeAll(e){const t=Object.values(this.plugins);t.unshift(this);const n=[];for(let s=0;s<t.length;s++){const r=e(t[s]);r&&n.push(r)}return n}getDependency(e,t){const n=e+":"+t;let s=this.cache.get(n);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(n,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){const n=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,a){return n.getDependency(e,a)})),this.cache.add(e,t)}return t}loadBuffer(e){const t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[Ye.KHR_BINARY_GLTF].body);const s=this.options;return new Promise(function(r,a){n.load(sr.resolveURL(t.uri,s.path),r,void 0,function(){a(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){const t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){const s=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+s)})}loadAccessor(e){const t=this,n=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){const a=Go[s.type],o=ms[s.componentType],l=s.normalized===!0,c=new o(s.count*a);return Promise.resolve(new vt(c,a,l))}const r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(a){const o=a[0],l=Go[s.type],c=ms[s.componentType],u=c.BYTES_PER_ELEMENT,h=u*l,d=s.byteOffset||0,f=s.bufferView!==void 0?n.bufferViews[s.bufferView].byteStride:void 0,p=s.normalized===!0;let _,g;if(f&&f!==h){const m=Math.floor(d/f),b="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+m+":"+s.count;let y=t.cache.get(b);y||(_=new c(o,m*f,s.count*f/u),y=new Ad(_,f/u),t.cache.add(b,y)),g=new cr(y,l,d%f/u,p)}else o===null?_=new c(s.count*l):_=new c(o,d,s.count*l),g=new vt(_,l,p);if(s.sparse!==void 0){const m=Go.SCALAR,b=ms[s.sparse.indices.componentType],y=s.sparse.indices.byteOffset||0,x=s.sparse.values.byteOffset||0,P=new b(a[1],y,s.sparse.count*m),M=new c(a[2],x,s.sparse.count*l);o!==null&&(g=new vt(g.array.slice(),g.itemSize,g.normalized)),g.normalized=!1;for(let w=0,A=P.length;w<A;w++){const S=P[w];if(g.setX(S,M[w*l]),l>=2&&g.setY(S,M[w*l+1]),l>=3&&g.setZ(S,M[w*l+2]),l>=4&&g.setW(S,M[w*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}g.normalized=p}return g})}loadTexture(e){const t=this.json,n=this.options,r=t.textures[e].source,a=t.images[r];let o=this.textureLoader;if(a.uri){const l=n.manager.getHandler(a.uri);l!==null&&(o=l)}return this.loadTextureImage(e,r,o)}loadTextureImage(e,t,n){const s=this,r=this.json,a=r.textures[e],o=r.images[t],l=(o.uri||o.bufferView)+":"+a.sampler;if(this.textureCache[l])return this.textureCache[l];const c=this.loadImageSource(t,n).then(function(u){u.flipY=!1,u.name=a.name||o.name||"",u.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(u.name=o.uri);const d=(r.samplers||{})[a.sampler]||{};return u.magFilter=Uh[d.magFilter]||xt,u.minFilter=Uh[d.minFilter]||nn,u.wrapS=kh[d.wrapS]||fn,u.wrapT=kh[d.wrapT]||fn,u.generateMipmaps=!u.isCompressedTexture&&u.minFilter!==Ft&&u.minFilter!==xt,s.associations.set(u,{textures:e}),u}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){const n=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(h=>h.clone());const a=s.images[e],o=self.URL||self.webkitURL;let l=a.uri||"",c=!1;if(a.bufferView!==void 0)l=n.getDependency("bufferView",a.bufferView).then(function(h){c=!0;const d=new Blob([h],{type:a.mimeType});return l=o.createObjectURL(d),l});else if(a.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");const u=Promise.resolve(l).then(function(h){return new Promise(function(d,f){let p=d;t.isImageBitmapLoader===!0&&(p=function(_){const g=new Tt(_);g.needsUpdate=!0,d(g)}),t.load(sr.resolveURL(h,r.path),p,void 0,f)})}).then(function(h){return c===!0&&o.revokeObjectURL(l),jn(h,a),h.userData.mimeType=a.mimeType||Mb(a.uri),h}).catch(function(h){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),h});return this.sourceCache[e]=u,u}assignTexture(e,t,n,s){const r=this;return this.getDependency("texture",n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),r.extensions[Ye.KHR_TEXTURE_TRANSFORM]){const o=n.extensions!==void 0?n.extensions[Ye.KHR_TEXTURE_TRANSFORM]:void 0;if(o){const l=r.associations.get(a);a=r.extensions[Ye.KHR_TEXTURE_TRANSFORM].extendTexture(a,o),r.associations.set(a,l)}}return s!==void 0&&(a.colorSpace=s),e[t]=a,a})}assignFinalMaterial(e){const t=e.geometry;let n=e.material;const s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){const o="PointsMaterial:"+n.uuid;let l=this.cache.get(o);l||(l=new Ld,sn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(o,l)),n=l}else if(e.isLine){const o="LineBasicMaterial:"+n.uuid;let l=this.cache.get(o);l||(l=new Sc,sn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(o,l)),n=l}if(s||r||a){let o="ClonedMaterial:"+n.uuid+":";s&&(o+="derivative-tangents:"),r&&(o+="vertex-colors:"),a&&(o+="flat-shading:");let l=this.cache.get(o);l||(l=n.clone(),r&&(l.vertexColors=!0),a&&(l.flatShading=!0),s&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(o,l),this.associations.set(l,this.associations.get(n))),n=l}e.material=n}getMaterialType(){return $e}loadMaterial(e){const t=this,n=this.json,s=this.extensions,r=n.materials[e];let a;const o={},l=r.extensions||{},c=[];if(l[Ye.KHR_MATERIALS_UNLIT]){const h=s[Ye.KHR_MATERIALS_UNLIT];a=h.getMaterialType(),c.push(h.extendParams(o,r,t))}else{const h=r.pbrMetallicRoughness||{};if(o.color=new Le(1,1,1),o.opacity=1,Array.isArray(h.baseColorFactor)){const d=h.baseColorFactor;o.color.setRGB(d[0],d[1],d[2],Wt),o.opacity=d[3]}h.baseColorTexture!==void 0&&c.push(t.assignTexture(o,"map",h.baseColorTexture,Qe)),o.metalness=h.metallicFactor!==void 0?h.metallicFactor:1,o.roughness=h.roughnessFactor!==void 0?h.roughnessFactor:1,h.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(o,"metalnessMap",h.metallicRoughnessTexture)),c.push(t.assignTexture(o,"roughnessMap",h.metallicRoughnessTexture))),a=this._invokeOne(function(d){return d.getMaterialType&&d.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(d){return d.extendMaterialParams&&d.extendMaterialParams(e,o)})))}r.doubleSided===!0&&(o.side=tn);const u=r.alphaMode||Wo.OPAQUE;if(u===Wo.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,u===Wo.MASK&&(o.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&a!==Ot&&(c.push(t.assignTexture(o,"normalMap",r.normalTexture)),o.normalScale=new ie(1,1),r.normalTexture.scale!==void 0)){const h=r.normalTexture.scale;o.normalScale.set(h,h)}if(r.occlusionTexture!==void 0&&a!==Ot&&(c.push(t.assignTexture(o,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&a!==Ot){const h=r.emissiveFactor;o.emissive=new Le().setRGB(h[0],h[1],h[2],Wt)}return r.emissiveTexture!==void 0&&a!==Ot&&c.push(t.assignTexture(o,"emissiveMap",r.emissiveTexture,Qe)),Promise.all(c).then(function(){const h=new a(o);return r.name&&(h.name=r.name),jn(h,r),t.associations.set(h,{materials:e}),r.extensions&&Ai(s,h,r),h})}createUniqueName(e){const t=rt.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){const t=this,n=this.extensions,s=this.primitiveCache;function r(o){return n[Ye.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,t).then(function(l){return Oh(l,o,t)})}const a=[];for(let o=0,l=e.length;o<l;o++){const c=e[o],u=bb(c),h=s[u];if(h)a.push(h.promise);else{let d;c.extensions&&c.extensions[Ye.KHR_DRACO_MESH_COMPRESSION]?d=r(c):d=Oh(new ft,c,t),s[u]={primitive:c,promise:d},a.push(d)}}return Promise.all(a)}loadMesh(e){const t=this,n=this.json,s=this.extensions,r=n.meshes[e],a=r.primitives,o=[];for(let l=0,c=a.length;l<c;l++){const u=a[l].material===void 0?xb(this.cache):this.getDependency("material",a[l].material);o.push(u)}return o.push(t.loadGeometries(a)),Promise.all(o).then(function(l){const c=l.slice(0,l.length-1),u=l[l.length-1],h=[];for(let f=0,p=u.length;f<p;f++){const _=u[f],g=a[f];let m;const b=c[f];if(g.mode===ln.TRIANGLES||g.mode===ln.TRIANGLE_STRIP||g.mode===ln.TRIANGLE_FAN||g.mode===void 0)m=r.isSkinnedMesh===!0?new _v(_,b):new He(_,b),m.isSkinnedMesh===!0&&m.normalizeSkinWeights(),g.mode===ln.TRIANGLE_STRIP?m.geometry=Ph(m.geometry,cd):g.mode===ln.TRIANGLE_FAN&&(m.geometry=Ph(m.geometry,Gl));else if(g.mode===ln.LINES)m=new Id(_,b);else if(g.mode===ln.LINE_STRIP)m=new wc(_,b);else if(g.mode===ln.LINE_LOOP)m=new bv(_,b);else if(g.mode===ln.POINTS)m=new Mv(_,b);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+g.mode);Object.keys(m.geometry.morphAttributes).length>0&&yb(m,r),m.name=t.createUniqueName(r.name||"mesh_"+e),jn(m,r),g.extensions&&Ai(s,m,g),t.assignFinalMaterial(m),h.push(m)}for(let f=0,p=h.length;f<p;f++)t.associations.set(h[f],{meshes:e,primitives:f});if(h.length===1)return r.extensions&&Ai(s,h[0],r),h[0];const d=new dt;r.extensions&&Ai(s,d,r),t.associations.set(d,{meshes:e});for(let f=0,p=h.length;f<p;f++)d.add(h[f]);return d})}loadCamera(e){let t;const n=this.json.cameras[e],s=n[n.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new qt(At.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):n.type==="orthographic"&&(t=new yc(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),jn(t,n),Promise.resolve(t)}loadSkin(e){const t=this.json.skins[e],n=[];for(let s=0,r=t.joints.length;s<r;s++)n.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(s){const r=s.pop(),a=s,o=[],l=[];for(let c=0,u=a.length;c<u;c++){const h=a[c];if(h){o.push(h);const d=new Fe;r!==null&&d.fromArray(r.array,c*16),l.push(d)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new Mc(o,l)})}loadAnimation(e){const t=this.json,n=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,a=[],o=[],l=[],c=[],u=[];for(let h=0,d=s.channels.length;h<d;h++){const f=s.channels[h],p=s.samplers[f.sampler],_=f.target,g=_.node,m=s.parameters!==void 0?s.parameters[p.input]:p.input,b=s.parameters!==void 0?s.parameters[p.output]:p.output;_.node!==void 0&&(a.push(this.getDependency("node",g)),o.push(this.getDependency("accessor",m)),l.push(this.getDependency("accessor",b)),c.push(p),u.push(_))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l),Promise.all(c),Promise.all(u)]).then(function(h){const d=h[0],f=h[1],p=h[2],_=h[3],g=h[4],m=[];for(let b=0,y=d.length;b<y;b++){const x=d[b],P=f[b],M=p[b],w=_[b],A=g[b];if(x===void 0)continue;x.updateMatrix&&x.updateMatrix();const S=n._createAnimationTracks(x,P,M,w,A);if(S)for(let v=0;v<S.length;v++)m.push(S[v])}return new Zl(r,void 0,m)})}createNodeMesh(e){const t=this.json,n=this,s=t.nodes[e];return s.mesh===void 0?null:n.getDependency("mesh",s.mesh).then(function(r){const a=n._getNodeRef(n.meshCache,s.mesh,r);return s.weights!==void 0&&a.traverse(function(o){if(o.isMesh)for(let l=0,c=s.weights.length;l<c;l++)o.morphTargetInfluences[l]=s.weights[l]}),a})}loadNode(e){const t=this.json,n=this,s=t.nodes[e],r=n._loadNodeShallow(e),a=[],o=s.children||[];for(let c=0,u=o.length;c<u;c++)a.push(n.getDependency("node",o[c]));const l=s.skin===void 0?Promise.resolve(null):n.getDependency("skin",s.skin);return Promise.all([r,Promise.all(a),l]).then(function(c){const u=c[0],h=c[1],d=c[2];d!==null&&u.traverse(function(f){f.isSkinnedMesh&&f.bind(d,Sb)});for(let f=0,p=h.length;f<p;f++)u.add(h[f]);return u})}_loadNodeShallow(e){const t=this.json,n=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];const r=t.nodes[e],a=r.name?s.createUniqueName(r.name):"",o=[],l=s._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&o.push(l),r.camera!==void 0&&o.push(s.getDependency("camera",r.camera).then(function(c){return s._getNodeRef(s.cameraCache,r.camera,c)})),s._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){o.push(c)}),this.nodeCache[e]=Promise.all(o).then(function(c){let u;if(r.isBone===!0?u=new Pd:c.length>1?u=new dt:c.length===1?u=c[0]:u=new at,u!==c[0])for(let h=0,d=c.length;h<d;h++)u.add(c[h]);if(r.name&&(u.userData.name=r.name,u.name=a),jn(u,r),r.extensions&&Ai(n,u,r),r.matrix!==void 0){const h=new Fe;h.fromArray(r.matrix),u.applyMatrix4(h)}else r.translation!==void 0&&u.position.fromArray(r.translation),r.rotation!==void 0&&u.quaternion.fromArray(r.rotation),r.scale!==void 0&&u.scale.fromArray(r.scale);return s.associations.has(u)||s.associations.set(u,{}),s.associations.get(u).nodes=e,u}),this.nodeCache[e]}loadScene(e){const t=this.extensions,n=this.json.scenes[e],s=this,r=new dt;n.name&&(r.name=s.createUniqueName(n.name)),jn(r,n),n.extensions&&Ai(t,r,n);const a=n.nodes||[],o=[];for(let l=0,c=a.length;l<c;l++)o.push(s.getDependency("node",a[l]));return Promise.all(o).then(function(l){for(let u=0,h=l.length;u<h;u++)r.add(l[u]);const c=u=>{const h=new Map;for(const[d,f]of s.associations)(d instanceof sn||d instanceof Tt)&&h.set(d,f);return u.traverse(d=>{const f=s.associations.get(d);f!=null&&h.set(d,f)}),h};return s.associations=c(r),r})}_createAnimationTracks(e,t,n,s,r){const a=[],o=e.name?e.name:e.uuid,l=[];ui[r.path]===ui.weights?e.traverse(function(d){d.morphTargetInfluences&&l.push(d.name?d.name:d.uuid)}):l.push(o);let c;switch(ui[r.path]){case ui.weights:c=Ts;break;case ui.rotation:c=Es;break;case ui.position:case ui.scale:c=As;break;default:n.itemSize===1?c=Ts:c=As;break}const u=s.interpolation!==void 0?_b[s.interpolation]:or,h=this._getArrayFromAccessor(n);for(let d=0,f=l.length;d<f;d++){const p=new c(l[d]+"."+ui[r.path],t.array,h,u);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(p),a.push(p)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){const n=sc(t.constructor),s=new Float32Array(t.length);for(let r=0,a=t.length;r<a;r++)s[r]=t[r]*n;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){const s=this instanceof Es?gb:tf;return new s(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}}function Tb(i,e,t){const n=e.attributes,s=new Jt;if(n.POSITION!==void 0){const o=t.json.accessors[n.POSITION],l=o.min,c=o.max;if(l!==void 0&&c!==void 0){if(s.set(new L(l[0],l[1],l[2]),new L(c[0],c[1],c[2])),o.normalized){const u=sc(ms[o.componentType]);s.min.multiplyScalar(u),s.max.multiplyScalar(u)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;const r=e.targets;if(r!==void 0){const o=new L,l=new L;for(let c=0,u=r.length;c<u;c++){const h=r[c];if(h.POSITION!==void 0){const d=t.json.accessors[h.POSITION],f=d.min,p=d.max;if(f!==void 0&&p!==void 0){if(l.setX(Math.max(Math.abs(f[0]),Math.abs(p[0]))),l.setY(Math.max(Math.abs(f[1]),Math.abs(p[1]))),l.setZ(Math.max(Math.abs(f[2]),Math.abs(p[2]))),d.normalized){const _=sc(ms[d.componentType]);l.multiplyScalar(_)}o.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(o)}i.boundingBox=s;const a=new Ln;s.getCenter(a.center),a.radius=s.min.distanceTo(s.max)/2,i.boundingSphere=a}function Oh(i,e,t){const n=e.attributes,s=[];function r(a,o){return t.getDependency("accessor",a).then(function(l){i.setAttribute(o,l)})}for(const a in n){const o=ic[a]||a.toLowerCase();o in i.attributes||s.push(r(n[a],o))}if(e.indices!==void 0&&!i.index){const a=t.getDependency("accessor",e.indices).then(function(o){i.setIndex(o)});s.push(a)}return Ze.workingColorSpace!==Wt&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Ze.workingColorSpace}" not supported.`),jn(i,e),Tb(i,e,t),Promise.all(s).then(function(){return e.targets!==void 0?vb(i,e.targets,t):i})}const v1=Object.freeze(Object.defineProperty({__proto__:null,GLTFLoader:Xa},Symbol.toStringTag,{value:"Module"})),Mr=i=>{if(i&&typeof i=="object"){for(const e of Object.values(i))Mr(e);Object.freeze(i)}return i},Ds=Mr([{id:"tea",inventoryName:"Green tea",shop:"sakura",name:"Green tea",jp:"Green tea",price:120,text:`NAGI · Nagi
A chilled bottle of green tea. Thuan keeps the oldest stock at the front.`,bagColour:"#64835b",mailOrder:!0,brand:{name:"NAGI",jp:"Nagi",line:"Green tea",paper:"#f5edcf",ink:"#224b35",accent:"#738c43",symbol:"leaf"},pack:{shape:"bottle",size:[.092,.26,.092],colour:"#657d3c",net:"500ml",flash:"Fragrant",tag:"Clean and easy",art:"tea",back:{ingredients:"Green tea, vitamin C",unit:"bottle",recycle:"PET",food:!0}},label:{source:"painted",sheet:0,cell:0},cells:{brand:0,price:39,flavours:[{name:"Barley tea",hue:-70,cell:18},{name:"Oolong",hue:-35,cell:19}]},purpose:{zone:"drinks",for:["Christina","Thuan"],why:"The everyday bottle: with lunch, on a hot walk, on the verandah.",placed:"First column, eye level: the drink most people come in for is the first one they see."},shelf:{fitting:"fridge",column:0,levels:[2,3,4]},capacity:24,supplier:"sakura"},{id:"coffee",inventoryName:"Canned coffee",shop:"sakura",name:"Canned coffee",jp:"Canned coffee",price:120,text:`PORT 88 · Port88
A small can of coffee for the walk down to the harbour.`,bagColour:"#815549",mailOrder:!0,brand:{name:"PORT 88",jp:"Port88",line:"Canned coffee",paper:"#322823",ink:"#f5e5c1",accent:"#bd4826",symbol:"gull"},pack:{shape:"can",size:[.094,.135,.094],net:"190g",flash:"Less sugar",tag:"One for the harbour morning",art:"coffee",back:{ingredients:"Milk, coffee, sugar, emulsifier",unit:"bottle",recycle:"CAN",food:!0}},label:{source:"painted",sheet:0,cell:1},cells:{brand:1,price:40,flavours:[{name:"Café au lait",hue:25,cell:25},{name:"Sugar free",hue:-150,cell:26}]},purpose:{zone:"drinks",for:["Sverker","Ms Ganaha","Erik"],why:"A sweet canned coffee before a dawn shift or between rounds.",placed:"Under the tea, where a working hand reaches without looking."},shelf:{fitting:"fridge",column:0,levels:[0,1]},capacity:24,supplier:"sakura"},{id:"water",inventoryName:"Spring water",shop:"sakura",name:"Spring water",jp:"Natural water",price:110,text:"Water from the hills above the harbour.",bagColour:"#8dbfc1",brand:{name:"MIZUNOWA",jp:"Mizunowa",line:"Natural water",paper:"#d3e5df",ink:"#2e6572",accent:"#6dabae",symbol:"wave"},pack:{shape:"bottle",size:[.092,.26,.092],colour:"#afd5d4",net:"500ml",flash:"Natural",tag:"Island spring water",art:"water",back:{ingredients:"Water (mineral water)",unit:"bottle",recycle:"PET",food:!0}},label:{source:"painted",sheet:0,cell:9},cells:{brand:9,price:48,flavours:[{name:"Sparkling",hue:40,cell:20}]},purpose:{zone:"drinks",for:["Riku","Officer Mori"],why:"Spring water for runs, patrols and long afternoons on the quay.",placed:"Second column, eye level: the second most asked-for drink."},shelf:{fitting:"fridge",column:1,levels:[2,3,4]},capacity:24,supplier:"sakura"},{id:"orange",inventoryName:"Mandarin juice",shop:"sakura",name:"Mandarin juice",jp:"Orange juice",price:120,text:"MIKANBI · Mandarin juice",bagColour:"#e5d9bc",brand:{name:"MIKANBI",jp:"Orange day",line:"Orange juice",paper:"#f1a134",ink:"#28502e",accent:"#db7324",symbol:"sun"},pack:{shape:"bottle",size:[.092,.26,.092],colour:"#e6a038",net:"500ml",flash:"100% juice",tag:"Mandarin",art:"orange",back:{ingredients:"100% mandarin juice",unit:"bottle",recycle:"PLA",food:!0},declared:{shape:"carton",size:[.093,.2,.093]}},label:{source:"painted",sheet:1,cell:12},cells:{brand:28,price:64,flavours:[{name:"Apple",hue:45,cell:22},{name:"Grape",hue:-95,cell:23}]},purpose:{zone:"drinks",for:["Nhung"],why:"Mandarin juice for a child’s lunch, or a breakfast in a hurry.",placed:"Low in the juice column, at a child’s reach."},shelf:{fitting:"fridge",column:1,levels:[0,1]},capacity:24,supplier:"sakura"},{id:"cola",inventoryName:"Sea breeze cola",shop:"sakura",name:"Sea breeze cola",jp:"Cola",price:120,text:"A small bottle of cola.",bagColour:"#b63231",brand:{name:"SHIOSAI",jp:"Shiosai",line:"Cola",paper:"#b63231",ink:"#fff0d3",accent:"#e8b855",symbol:"wave"},pack:{shape:"bottle",size:[.092,.26,.092],colour:"#443126",net:"500ml",flash:"Extra fizz",tag:"Crisp and cold",art:"cola",back:{ingredients:"Sugars, carbonation, caramel colour, acidulant, flavouring, caffeine",unit:"bottle",recycle:"PET",food:!0}},label:{source:"painted",sheet:0,cell:8},cells:{brand:8,price:47,flavours:[{name:"Zero",hue:180,cell:21}]},purpose:{zone:"drinks",for:["Kōji","Riku"],why:"A cold cola after school or a shift.",placed:"Eye level in the third column: the impulse drink."},shelf:{fitting:"fridge",column:2,levels:[2,3,4]},capacity:24,supplier:"sakura"},{id:"soda",inventoryName:"Ramune soda",shop:"sakura",name:"Ramune soda",jp:"Ramune",price:100,text:"AOZORA · Ramune soda",bagColour:"#e5d9bc",brand:{name:"AOZORA",jp:"Blue sky",line:"Ramune",paper:"#d9eced",ink:"#25557e",accent:"#69aed0",symbol:"wave"},pack:{shape:"bottle",size:[.074,.26,.074],colour:"#afd6da",detail:"marble",net:"200ml",flash:"Ramune",tag:"Marble inside",art:"soda",back:{ingredients:"Sugar, carbonation, acidulant, flavouring",unit:"bottle",recycle:"PET",food:!0}},label:{source:"painted",sheet:1,cell:13},cells:{brand:29,price:65,flavours:[{name:"Melon",hue:-90,cell:24}]},purpose:{zone:"drinks",for:["Vy"],why:"Ramune with the marble: the summer drink children ask for by name.",placed:"Low under the cola, where children look."},shelf:{fitting:"fridge",column:2,levels:[0,1]},capacity:24,supplier:"sakura"},{id:"milk",inventoryName:"Asamori milk",shop:"sakura",name:"Asamori milk",jp:"Milk",price:110,text:"A small carton of milk.",bagColour:"#dbe5df",brand:{name:"ASAMORI",jp:"Asamori",line:"Milk",paper:"#f4ebdb",ink:"#356b8b",accent:"#80a4bb",symbol:"sun"},pack:{shape:"carton",size:[.093,.2,.093],net:"500ml",flash:"Whole milk",tag:"Asamori Dairy",art:"milk",back:{ingredients:"100% fresh milk",unit:"bottle",recycle:"PLA",food:!0}},label:{source:"painted",sheet:0,cell:12},cells:{brand:12,price:51,flavours:[{name:"Coffee milk",hue:-170,cell:29},{name:"Strawberry",hue:140,cell:30}]},purpose:{zone:"drinks",for:["Miss Higa","Thao"],why:"For the morning tea, the children, and the bathhouse fridge when it runs out.",placed:"Top of the last column: for people who knew what they came for."},shelf:{fitting:"fridge",column:3,levels:[3,4]},capacity:24,supplier:"sakura"},{id:"beer",inventoryName:"Umineko lager",shop:"sakura",name:"Umineko lager",jp:"Beer",price:220,text:"A chilled can of the local fictional lager.",bagColour:"#c9ab59",brand:{name:"UMINEKO",jp:"Umineko",line:"Beer",paper:"#eddda0",ink:"#38523d",accent:"#9f5433",symbol:"gull"},pack:{shape:"can",size:[.094,.135,.094],net:"350ml",flash:"Draft",tag:"The harbour town lager",art:"beer",back:{ingredients:"Malt, hops",unit:"bottle",recycle:"CAN",food:!0}},label:{source:"painted",sheet:0,cell:10},cells:{brand:10,price:49,flavours:[{name:"Dry",hue:-30,cell:27},{name:"Black",hue:170,cell:28}]},purpose:{zone:"drinks",for:["Erik","Tetsuo","Johansson"],why:"Umineko lager for the evening at home, the boat, or the walk to Minato.",placed:"The column nearest the till: beer is the last thing picked up, and Thuan sees who buys it."},shelf:{fitting:"fridge",column:3,levels:[0,1,2]},capacity:24,supplier:"sakura",drink:{alcohol:!0,container:"can",handColour:"#2d6b9a"}},{id:"rice",inventoryName:"Plum rice ball",shop:"sakura",name:"Plum rice ball",jp:"Onigiri",price:110,text:`SAKURA · Sakura knot
Rice, a little pickled plum and a strip of nori. Wrapped this afternoon.`,bagColour:"#eee3c3",mailOrder:!0,brand:{name:"SAKURA",jp:"Sakura knot",line:"Plum rice ball",paper:"#fff5de",ink:"#354b35",accent:"#ba3d39",symbol:"rice"},pack:{shape:"bag",size:[.15,.12,.09],net:"1 piece",flash:"Hand-pressed",tag:"Kishu plum inside",art:"rice",back:{ingredients:"Rice, pickled plum, nori, salt",unit:"pack",recycle:"PLA",food:!0}},label:{source:"painted",sheet:0,cell:2},cells:{brand:2,price:41,flavours:[{name:"Salmon",hue:-25,cell:37},{name:"Tuna mayo",hue:150,cell:38},{name:"Kelp",hue:95,cell:39}]},purpose:{zone:"fresh",for:["Thuan","Chin","Ms Ganaha","Officer Mori"],why:"The lunch eaten standing up: plum onigiri, made this afternoon.",placed:"Eye level in the chiller: the shop’s best seller where nobody has to look for it."},shelf:{fitting:"chiller",bay:0,deck:"upper"},capacity:24,supplier:"sakura"},{id:"bento",inventoryName:"Makunouchi bento",shop:"sakura",name:"Makunouchi bento",jp:"Makunouchi bento",price:480,text:"MINATOYA · Makunouchi bento",bagColour:"#e5d9bc",brand:{name:"MINATOYA",jp:"Minatoya",line:"Makunouchi bento",paper:"#e4d7b6",ink:"#4a3a2a",accent:"#9d4a34",symbol:"rice"},pack:{shape:"tray",size:[.19,.052,.135],net:"1 meal",flash:"Makunouchi",tag:"Made by hand today",art:"bento",back:{ingredients:"Rice, grilled salmon, rolled omelette, fried chicken, simmered vegetables, pickles",unit:"pack",recycle:"PLA",food:!0}},label:{source:"fresh"},cells:{brand:32,price:68,flavours:[{name:"Karaage",hue:-25,cell:42}]},purpose:{zone:"fresh",for:["Sverker","Tetsuo"],why:"A proper lunch for people who cannot leave their work: the power house, the workshop, the office.",placed:"Under the rice balls: the dearer lunch beside the cheap one."},shelf:{fitting:"chiller",bay:0,deck:"lower"},capacity:24,supplier:"sakura"},{id:"sandwich",inventoryName:"Egg sandwiches",shop:"sakura",name:"Egg sandwiches",jp:"Egg sandwich",price:230,text:"KOMUGI · Egg sandwiches",bagColour:"#e5d9bc",brand:{name:"KOMUGI",jp:"Komugi",line:"Egg sandwich",paper:"#f4ecd8",ink:"#6f422c",accent:"#c9924c",symbol:"leaf"},pack:{shape:"wedge",size:[.12,.12,.052],net:"2 halves",flash:"Egg",tag:"Fluffy egg salad",art:"sandwich",back:{ingredients:"Bread, egg, mayonnaise, salt, pepper",unit:"pack",recycle:"PLA",food:!0},declared:{shape:"box"}},label:{source:"fresh"},cells:{brand:33,price:69,flavours:[{name:"Ham",hue:-30,cell:40},{name:"Tuna",hue:150,cell:41}]},purpose:{zone:"fresh",for:["Johansson","Nhung"],why:"Egg sandwiches eaten at a desk or on the ferry.",placed:"Middle bay, eye level, over the bread it is made from."},shelf:{fitting:"chiller",bay:1,deck:"upper"},capacity:24,supplier:"sakura"},{id:"bread",inventoryName:"Milk bread",shop:"sakura",name:"Milk bread",jp:"Milk bread",price:150,text:"KOMUGI · Milk bread",bagColour:"#e5d9bc",brand:{name:"KOMUGI",jp:"Komugi",line:"Milk bread",paper:"#f1dcae",ink:"#6f422c",accent:"#c9924c",symbol:"leaf"},pack:{shape:"bag",size:[.19,.235,.12],net:"6 slices",flash:"Milk",tag:"Soft white loaf",art:"bread",back:{ingredients:"Wheat flour, milk, sugar, butter, yeast, salt",unit:"pack",recycle:"PLA",food:!0}},label:{source:"painted",sheet:1,cell:15},cells:{brand:31,price:67,flavours:[{name:"Melon bread",hue:60,cell:35},{name:"Raisin",hue:-40,cell:36}]},purpose:{zone:"fresh",for:["Ms Ganaha"],why:"Milk bread for tomorrow’s breakfast.",placed:"Under the sandwiches: the household buy below the snack."},shelf:{fitting:"chiller",bay:1,deck:"lower"},capacity:24,supplier:"sakura"},{id:"pudding",inventoryName:"Custard pudding",shop:"sakura",name:"Custard pudding",jp:"Custard Pudding",price:130,text:"ASAMORI · Custard pudding",bagColour:"#e5d9bc",brand:{name:"ASAMORI",jp:"Asamori",line:"Custard Pudding",paper:"#f6e0ab",ink:"#8a5a24",accent:"#c98f3c",symbol:"sun"},pack:{shape:"foil-cup",size:[.076,.062,.076],net:"85g",flash:"Custard",tag:"Melt-in-the-mouth",art:"pudding",back:{ingredients:"Milk, sugar, egg, caramel sauce",unit:"pack",recycle:"PLA",food:!0},declared:{shape:"cup"}},label:{source:"fresh"},cells:{brand:34,price:70,flavours:[{name:"Caramel",hue:-18,cell:33},{name:"Matcha",hue:70,cell:34}]},purpose:{zone:"fresh",for:["Vy","Nhung","Christina"],why:"A small treat: after homework, after a long shelf, after the bath.",placed:"Top deck of the last bay: the treat at eye level, where it is hard to walk past."},shelf:{fitting:"chiller",bay:2,deck:"upper"},capacity:24,supplier:"sakura"},{id:"yogurt",inventoryName:"Plain yogurt",shop:"sakura",name:"Plain yogurt",jp:"Plain yogurt",price:110,text:"ASAMORI · Plain yogurt",bagColour:"#e5d9bc",brand:{name:"ASAMORI",jp:"Asamori",line:"Plain yogurt",paper:"#eef0df",ink:"#32638b",accent:"#81aa7d",symbol:"sun"},pack:{shape:"cup",size:[.096,.078,.096],net:"400g",flash:"Plain",tag:"100% fresh milk",art:"yogurt",back:{ingredients:"Fresh milk, dairy products",unit:"pack",recycle:"PLA",food:!0}},label:{source:"painted",sheet:1,cell:14},cells:{brand:30,price:66,flavours:[{name:"Aloe",hue:-80,cell:31},{name:"Blueberry",hue:60,cell:32}]},purpose:{zone:"fresh",for:["Miss Higa"],why:"Plain yoghurt for a light breakfast and a careful stomach.",placed:"Under the pudding, for the people with good intentions."},shelf:{fitting:"chiller",bay:2,deck:"lower"},capacity:24,supplier:"sakura"},{id:"noodles",inventoryName:"Instant shoyu noodles",shop:"sakura",name:"Instant shoyu noodles",jp:"Cup noodles",price:150,text:"A sealed cup of noodles to take home.",bagColour:"#d8b46e",brand:{name:"YUNAGI",jp:"Yuunagi",line:"Soy sauce ramen",paper:"#ecd0a1",ink:"#8d3028",accent:"#394e41",symbol:"sun"},pack:{shape:"cup",size:[.136,.13,.136],net:"78g",flash:"Soy sauce",tag:"Ready in 3 minutes",art:"noodles",back:{ingredients:"Fried noodles (wheat flour, vegetable oil, salt), soup (soy sauce, salt, spices), toppings (naruto, spring onion)",unit:"pack",recycle:"PLA",food:!0}},label:{source:"painted",sheet:0,cell:11},cells:{brand:11,price:50,flavours:[{name:"Miso",hue:25,cell:11},{name:"Curry",hue:55,cell:12},{name:"Seafood",hue:-150,cell:13}]},purpose:{zone:"pantry",for:["Kōji","Erik","Riku"],why:"Cup noodles for a late night or a typhoon day indoors.",placed:"Pantry, front face: quick food first."},shelf:{fitting:"west",bay:"west-front",order:0},capacity:24,supplier:"sakura"},{id:"soup",inventoryName:"Miso soup sachets",shop:"sakura",name:"Miso soup sachets",jp:"Miso soup",price:120,text:"MISATO · Miso soup sachets",bagColour:"#e5d9bc",brand:{name:"MISATO",jp:"Misato",line:"Miso soup",paper:"#f1dfbd",ink:"#8e3529",accent:"#b15231",symbol:"sun"},pack:{shape:"box",size:[.14,.17,.05],net:"8 servings",flash:"Mixed miso",tag:"Just add hot water",art:"soup",back:{ingredients:"Miso, wakame, spring onion, tofu, bonito extract",unit:"pack",recycle:"PLA",food:!0}},label:{source:"painted",sheet:1,cell:6},cells:{brand:22,price:58,flavours:[{name:"Corn",hue:35,cell:14},{name:"Clam",hue:-140,cell:15}]},purpose:{zone:"pantry",for:["Erik","Ms Uezu","Thao"],why:"Miso sachets for one bowl when cooking a pot is too much.",placed:"Beside the noodles: the other thing you add hot water to."},shelf:{fitting:"west",bay:"west-front",order:1},capacity:24,supplier:"sakura"},{id:"curry",inventoryName:"Curry roux",shop:"sakura",name:"Curry roux",jp:"Curry roux",price:180,text:"HINODE · Curry roux",bagColour:"#e5d9bc",brand:{name:"HINODE",jp:"Sunrise",line:"Curry roux",paper:"#e7af32",ink:"#7e3024",accent:"#b73c24",symbol:"sun"},pack:{shape:"box",size:[.16,.13,.045],net:"200g",flash:"Medium hot",tag:"Serves 10",art:"curry",back:{ingredients:"Wheat flour, beef fat, curry powder, salt, sugar, spices",unit:"pack",recycle:"PLA",food:!0}},label:{source:"painted",sheet:1,cell:4},cells:{brand:20,price:56,flavours:[{name:"Hot",hue:-25,cell:16},{name:"Mild",hue:40,cell:17}]},purpose:{zone:"pantry",for:["Mrs Sato"],why:"Curry roux for a family dinner; Mrs Sato swears it is not for the shop.",placed:"Pantry, front face, low: a heavy box for a cook who comes back every week."},shelf:{fitting:"west",bay:"west-front",order:2},capacity:24,supplier:"sakura"},{id:"soy",inventoryName:"Soy sauce",shop:"sakura",name:"Soy sauce",jp:"Soy sauce",price:160,text:"KAMEJIRUSHI · Soy sauce",bagColour:"#e5d9bc",brand:{name:"KAMEJIRUSHI",jp:"Turtle",line:"Soy sauce",paper:"#efe2c7",ink:"#722b24",accent:"#ac352b",symbol:"flower"},pack:{shape:"bottle",size:[.092,.26,.092],colour:"#392d23",net:"500ml",flash:"Brewed",tag:"Dark soy",art:"soy",back:{ingredients:"Soybeans, wheat, salt",unit:"pack",recycle:"PET",food:!0}},label:{source:"painted",sheet:1,cell:5},cells:{brand:21,price:57,flavours:[]},purpose:{zone:"pantry",for:["Mrs Sato","Thao"],why:"Soy sauce for a kitchen that ran out mid-service.",placed:"Pantry, back face: the staple, found by people who already know where it is."},shelf:{fitting:"west",bay:"west-back",order:0},capacity:24,supplier:"sakura"},{id:"tuna",inventoryName:"Tinned tuna",shop:"sakura",name:"Tinned tuna",jp:"Tuna flakes",price:160,text:"SHIOHAMA · Tinned tuna",bagColour:"#e5d9bc",brand:{name:"SHIOHAMA",jp:"Ushiohama",line:"Tuna flakes",paper:"#dce4d7",ink:"#265c6b",accent:"#679999",symbol:"gull"},pack:{shape:"can",size:[.102,.046,.102],net:"80g",flash:"In oil",tag:"Tuna flakes",art:"tuna",back:{ingredients:"Tuna, soybean oil, salt, vegetable extract",unit:"pack",recycle:"CAN",food:!0}},label:{source:"painted",sheet:1,cell:8},cells:{brand:24,price:60,flavours:[]},purpose:{zone:"pantry",for:["Nhung","Erik"],why:"Tinned tuna for onigiri at home and for the cat that is not officially fed.",placed:"Back face, with the other tins."},shelf:{fitting:"west",bay:"west-back",order:1},capacity:24,supplier:"sakura"},{id:"peaches",inventoryName:"Tinned peaches",shop:"sakura",name:"Tinned peaches",jp:"White peach pickled in syrup",price:190,text:"MOMOSATO · Tinned peaches",bagColour:"#e5d9bc",brand:{name:"MOMOSATO",jp:"Momosato",line:"White peach pickled in syrup",paper:"#f5e4c9",ink:"#a95151",accent:"#cd8b7c",symbol:"leaf"},pack:{shape:"can",size:[.106,.095,.106],net:"425g",flash:"White peach",tag:"In light syrup",art:"peaches",back:{ingredients:"White peaches, sugar, acidulant",unit:"pack",recycle:"CAN",food:!0}},label:{source:"painted",sheet:1,cell:7},cells:{brand:23,price:59,flavours:[]},purpose:{zone:"pantry",for:["Christina","Miss Higa"],why:"Tinned peaches for visiting someone who is ill, as one does.",placed:"Back face, high: an occasional buy, not in the way."},shelf:{fitting:"west",bay:"west-back",order:2},capacity:24,supplier:"sakura"},{id:"chips",inventoryName:"Salted potato crisps",shop:"sakura",name:"Salted potato crisps",jp:"Potato chips",price:100,text:"KOGANE · Salted potato crisps",bagColour:"#e5d9bc",brand:{name:"KOGANE",jp:"Kogane",line:"Potato chips",paper:"#f8dc7e",ink:"#a42a23",accent:"#bf3928",symbol:"sun"},pack:{shape:"bag",size:[.16,.22,.07],net:"60g",flash:"Lightly salted",tag:"Crunchy and good",art:"chips",back:{ingredients:"Potatoes, vegetable oil, salt",unit:"pack",recycle:"PLA",food:!0}},label:{source:"painted",sheet:1,cell:0},cells:{brand:16,price:52,flavours:[{name:"Nori seaweed",hue:95,cell:0},{name:"Consommé",hue:-38,cell:1},{name:"Sour cream",hue:150,cell:2}]},purpose:{zone:"sweets",for:["Mr Fujita","Kōji"],why:"Salted crisps with a beer or a baseball game on the radio.",placed:"Front face at a grown-up’s eye, seen on the way back from the beer."},shelf:{fitting:"middle",bay:"middle-front",order:1},capacity:24,supplier:"sakura"},{id:"crackers",inventoryName:"Soy rice crackers",shop:"sakura",name:"Soy rice crackers",jp:"Soy sauce cracker",price:110,text:"HAMABE · Soy rice crackers",bagColour:"#e5d9bc",brand:{name:"HAMABE",jp:"Hamabe",line:"Soy sauce cracker",paper:"#f1e2bf",ink:"#233b51",accent:"#ac7840",symbol:"wave"},pack:{shape:"bag",size:[.16,.22,.07],net:"12 pieces",flash:"Soy sauce",tag:"Toasted soy glaze",art:"crackers",back:{ingredients:"Rice, soy sauce, sugar, nori",unit:"pack",recycle:"PLA",food:!0}},label:{source:"painted",sheet:1,cell:1},cells:{brand:17,price:53,flavours:[{name:"Shrimp",hue:-28,cell:3},{name:"Sesame",hue:40,cell:4}]},purpose:{zone:"sweets",for:["Christina","Mrs Sato","Nhung"],why:"Soy rice crackers with tea, for visitors.",placed:"Front face, the low boards: a big bag for visitors, easy to lift down, under the crisps."},shelf:{fitting:"middle",bay:"middle-front",order:0},capacity:24,supplier:"sakura"},{id:"biscuit",inventoryName:"Butter biscuits",shop:"sakura",name:"Butter biscuits",jp:"Biscuit",price:100,text:`KOMOREBI · Komorebi
A paper packet of biscuits. The corner is folded closed with care.`,bagColour:"#c19464",mailOrder:!0,brand:{name:"KOMOREBI",jp:"Komorebi",line:"Butter biscuit",paper:"#f5e4ad",ink:"#982d24",accent:"#ce9234",symbol:"sun"},pack:{shape:"box",size:[.18,.22,.075],net:"12 pieces",flash:"Real butter",tag:"Baked crisp",art:"biscuit",back:{ingredients:"Wheat flour, butter, sugar, egg, salt",unit:"pack",recycle:"PLA",food:!0}},label:{source:"painted",sheet:0,cell:3},cells:{brand:3,price:42,flavours:[{name:"Chocolate",hue:-25,cell:5},{name:"Strawberry",hue:-60,cell:6}]},purpose:{zone:"sweets",for:["Nhung","Miss Higa","Thuan"],why:"Butter biscuits for a reading afternoon or a night at the press.",placed:"Front face, top: the gift-sized packet where it can be seen."},shelf:{fitting:"middle",bay:"middle-front",order:2},capacity:24,supplier:"sakura"},{id:"chocolate",inventoryName:"Milk chocolate",shop:"sakura",name:"Milk chocolate",jp:"Milk chocolate",price:100,text:"TSUKINO · Milk chocolate",bagColour:"#e5d9bc",brand:{name:"TSUKINO",jp:"Moon",line:"Milk chocolate",paper:"#67252b",ink:"#f4d48a",accent:"#a07443",symbol:"star"},pack:{shape:"box",size:[.17,.1,.018],net:"50g",flash:"Milk",tag:"Melts smoothly",art:"chocolate",back:{ingredients:"Sugar, cocoa mass, whole milk powder, cocoa butter, flavouring",unit:"pack",recycle:"PLA",food:!0},declared:{shape:"flat"}},label:{source:"painted",sheet:1,cell:2},cells:{brand:18,price:54,flavours:[{name:"Bitter",hue:25,cell:9},{name:"Strawberry",hue:-40,cell:10}]},purpose:{zone:"sweets",for:["Vy"],why:"Milk chocolate after school.",placed:"Back face, low: at a child’s eye, below a parent’s."},shelf:{fitting:"middle",bay:"middle-back",order:1},capacity:24,supplier:"sakura"},{id:"candy",inventoryName:"Fruit sweets",shop:"sakura",name:"Fruit sweets",jp:"Fruit candy",price:90,text:"MARUAME · Fruit sweets",bagColour:"#e5d9bc",brand:{name:"MARUAME",jp:"Maruame",line:"Fruit candy",paper:"#f6cd4d",ink:"#315a36",accent:"#e8812b",symbol:"sun"},pack:{shape:"bag",size:[.16,.22,.07],net:"90g",flash:"5 flavours",tag:"Made with fruit juice",art:"candy",back:{ingredients:"Sugar, glucose syrup, fruit juice, acidulant, flavouring, colour",unit:"pack",recycle:"PLA",food:!0}},label:{source:"painted",sheet:1,cell:3},cells:{brand:19,price:55,flavours:[{name:"Melon",hue:90,cell:7},{name:"Grape",hue:-110,cell:8}]},purpose:{zone:"sweets",for:["Vy"],why:"Fruit sweets, the ten-yen kind of treat.",placed:"The lowest shelf of the back face, where small hands find it first."},shelf:{fitting:"middle",bay:"middle-back",order:0},capacity:24,supplier:"sakura"},{id:"detergent",inventoryName:"Laundry powder",shop:"sakura",name:"Laundry powder",jp:"Washing detergent",price:240,text:"SUZUKAZE · Laundry powder",bagColour:"#e5d9bc",brand:{name:"SUZUKAZE",jp:"Suzukaze",line:"Washing detergent",paper:"#eef0df",ink:"#284e81",accent:"#dd7b33",symbol:"wave"},pack:{shape:"box",size:[.18,.255,.095],net:"1.0kg",flash:"Whiter whites",tag:"Laundry powder",art:"detergent",back:{ingredients:"Surfactants, carbonates, optical brightener, enzymes",unit:"pack",recycle:"PLA",food:!1}},label:{source:"painted",sheet:1,cell:9},cells:{brand:25,price:61,flavours:[{name:"Floral",hue:-80,cell:43}]},purpose:{zone:"daily",for:["Miss Higa"],why:"Laundry powder: the bathhouse towels and a family’s week.",placed:"Bottom of the front face: the heaviest thing in the shop, low and near the door out."},shelf:{fitting:"east",bay:"east-front-1",order:0},capacity:24,supplier:"sakura"},{id:"soap",inventoryName:"Sakura soap",shop:"sakura",name:"Sakura soap",jp:"Soap",price:90,text:`HANAMORI · Hanamori
A lightly scented bar wrapped in pale pink paper.`,bagColour:"#c8899b",mailOrder:!0,brand:{name:"HANAMORI",jp:"Hanamori",line:"Soap",paper:"#f8dedb",ink:"#944355",accent:"#ba727e",symbol:"flower"},pack:{shape:"box",size:[.14,.08,.07],net:"100g",flash:"Gentle",tag:"Flower scent",art:"soap",back:{ingredients:"Soap base, fragrance, glycerin",unit:"pack",recycle:"PLA",food:!1},declared:{size:[.1,.065,.04]}},label:{source:"painted",sheet:0,cell:4},cells:{brand:4,price:43,flavours:[{name:"Citrus",hue:70,cell:44},{name:"Mint",hue:140,cell:45}]},purpose:{zone:"daily",for:["Miss Higa","Thuan"],why:"Sakura soap for the bath and the shop’s own washroom.",placed:"Above the detergent: washing beside washing."},shelf:{fitting:"east",bay:"east-front-1",order:1},capacity:24,supplier:"sakura"},{id:"tissues",inventoryName:"Facial tissues",shop:"sakura",name:"Facial tissues",jp:"Facial tissue",price:130,text:"KOMACHI · Facial tissues",bagColour:"#e5d9bc",brand:{name:"KOMACHI",jp:"Komachi",line:"Facial tissue",paper:"#dce5d2",ink:"#c25a58",accent:"#99b6a0",symbol:"flower"},pack:{shape:"box",size:[.22,.075,.11],detail:"tissue-slot",net:"160 pairs",flash:"Soft",tag:"2-ply",art:"tissues",back:{ingredients:"100% pulp",unit:"pack",recycle:"PLA",food:!1}},label:{source:"painted",sheet:1,cell:10},cells:{brand:26,price:62,flavours:[{name:"Lotion",hue:-60,cell:46}]},purpose:{zone:"daily",for:["Miss Higa","Nhung","Officer Mori"],why:"Tissues for hay fever, a cold, or a sad film.",placed:"Front face, next bay: bulky and light, at hand height."},shelf:{fitting:"east",bay:"east-front-2",order:0},capacity:24,supplier:"sakura"},{id:"toothpaste",inventoryName:"Mint toothpaste",shop:"sakura",name:"Mint toothpaste",jp:"Medicinal toothpaste",price:180,text:"HAKUSEN · Mint toothpaste",bagColour:"#e5d9bc",brand:{name:"HAKUSEN",jp:"White rice",line:"Medicinal toothpaste",paper:"#f2efe5",ink:"#20518a",accent:"#be4038",symbol:"star"},pack:{shape:"box",size:[.205,.05,.045],net:"120g",flash:"Medicated",tag:"Mint flavour",art:"toothpaste",back:{ingredients:"Calcium carbonate, glycerin, flavouring, sodium fluoride",unit:"pack",recycle:"PLA",food:!1}},label:{source:"painted",sheet:1,cell:11},cells:{brand:27,price:63,flavours:[{name:"Mint",hue:120,cell:47}]},purpose:{zone:"daily",for:["Johansson"],why:"Mint toothpaste, the thing you notice has run out at night.",placed:"Above the tissues, with the bathroom."},shelf:{fitting:"east",bay:"east-front-2",order:1},capacity:24,supplier:"sakura"},{id:"battery",inventoryName:"Radio batteries",shop:"sakura",name:"Radio batteries",jp:"Dry battery",price:180,text:`HOSHIMARU · Hoshimaru
Two dry-cell batteries. Ask before fitting them to the shop radio.`,bagColour:"#b07856",mailOrder:!0,brand:{name:"HOSHIMARU",jp:"Hoshimaru",line:"Dry battery · AA",paper:"#253f59",ink:"#f9e1a0",accent:"#c15734",symbol:"star"},pack:{shape:"box",size:[.105,.15,.03],net:"4 pack",flash:"Long life",tag:"Alkaline AA",art:"battery",back:{ingredients:"Alkaline battery LR6 1.5V",unit:"pack",recycle:"PLA",food:!1}},label:{source:"painted",sheet:0,cell:7},cells:{brand:7,price:46,flavours:[{name:"AAA",hue:140,cell:48}]},purpose:{zone:"daily",for:["Chin","Tetsuo","Sverker"],why:"Dry cells for radios, torches and the harbour lamp.",placed:"Back face, nearest the till: small, dear and easy to pocket, so Thuan can see them."},shelf:{fitting:"east",bay:"east-back-1",order:0},capacity:24,supplier:"sakura"},{id:"notebook",inventoryName:"Pocket notebook",shop:"sakura",name:"Pocket notebook",jp:"University Notes",price:80,text:`SHIOFUMI · Shiofumi
Ruled pages for tide times, errands and things you meant to remember.`,bagColour:"#878c92",mailOrder:!0,brand:{name:"SHIOFUMI",jp:"Shiofumi",line:"University Notes",paper:"#e8e1c8",ink:"#364d66",accent:"#63849d",symbol:"wave"},pack:{shape:"box",size:[.15,.18,.025],detail:"pages",net:"30 sheets",flash:"7mm ruled",tag:"Semi-B5",art:"notebook",back:{ingredients:"Fine paper · 30 sheets · 7mm ruled · sewn binding",unit:"pack",recycle:"PLA",food:!1},declared:{shape:"flat",size:[.18,.252,.006]}},label:{source:"painted",sheet:0,cell:5},cells:{brand:5,price:44,flavours:[{name:"Graph paper",hue:60,cell:49}]},purpose:{zone:"daily",for:["Johansson","Nhung","Vy"],why:"Pocket notebooks for tide times, articles and homework.",placed:"Beside the batteries: stationery with the small things."},shelf:{fitting:"east",bay:"east-back-1",order:1},capacity:24,supplier:"sakura"},{id:"postcard",inventoryName:"Harbour postcard",shop:"sakura",name:"Harbour postcard",jp:"Postcard",price:50,text:`SHIOFUMI · Shiofumi
A printed view of the old breakwater. Thuan knows the photographer.`,bagColour:"#799aa5",mailOrder:!0,brand:{name:"SHIOFUMI",jp:"Shiofumi",line:"Port postcard",paper:"#efe4c8",ink:"#2c5f6e",accent:"#bf633e",symbol:"gull"},pack:{shape:"box",size:[.15,.18,.025],detail:"pages",net:"1 card",flash:"Harbour town",tag:"Harbour morning",art:"postcard",back:{ingredients:"Postcard · a morning on the harbour",unit:"pack",recycle:"PLA",food:!1},declared:{shape:"flat",size:[.148,.1,.004]}},label:{source:"painted",sheet:0,cell:6},cells:{brand:6,price:45,flavours:[]},purpose:{zone:"daily",for:["Johansson","Nhung"],why:"Harbour postcards for visitors and for letters to the main island.",placed:"Back face, by the till, beside the stamps Thuan sells."},shelf:{fitting:"east",bay:"east-back-2",order:0},capacity:24,supplier:"sakura"},{id:"bun",inventoryName:"Steamed pork bun",shop:"sakura",name:"Steamed pork bun",jp:"Meat bun",price:150,unitCost:80,text:"A wrapped steamed bun to take away.",bagColour:null,brand:{name:"SAKURA",jp:"Sakura Shop",line:"Other meat buns",paper:"#f3deb6",ink:"#934033",accent:"#d3934c",symbol:"sun"},pack:{shape:"bag",size:[.15,.12,.09],net:"1 piece",flash:"Piping hot",tag:"Pork bun",art:"bun",back:{ingredients:"Wheat flour, pork, onion, soy sauce, sugar",unit:"pack",recycle:"PLA",food:!0}},label:{source:"painted",sheet:0,cell:14},cells:{key:"buns",brand:14,price:null,flavours:[]},purpose:{zone:"counter",for:["Officer Mori","Ms Uezu","Kōji","Vy"],why:"A steamed pork bun to eat walking out of the door.",placed:"In the steamer on the counter: smelt while paying, bought on impulse."},shelf:{fitting:"steamer"},capacity:12,supplier:"sakura"}]),nf=Mr(Object.assign(Object.create(null),Object.fromEntries(Ds.map(i=>[i.id,i])))),sf=Mr([{key:"stock",cell:13,what:"Sakura's delivery carton: the cartons on the delivery shelf, by the back door and in the back room.",brand:{name:"SAKURA",jp:"Sakura Shop",line:"Delivery box · Handle with care",paper:"#e5d1ac",ink:"#60523f",accent:"#9d493d",symbol:"flower"},pack:{shape:"box",size:[.32,.22,.25]}},{key:"shop",cell:15,what:"Sakura Shōten's own mark, painted on the first packaging sheet; nothing on the floor carries it yet."},{key:"magazine-sea",cell:35,what:"A monthly for the rack under the window: read standing up, never sold.",brand:{name:"UMIKAZE",jp:"Sea breeze",line:"Monthly Sea breeze",paper:"#d7e5ec",ink:"#20496b",accent:"#3d7fa6",symbol:"wave"},pack:{shape:"magazine",size:[.21,.245,.013]}},{key:"magazine-night",cell:36,what:"A weekly for the rack under the window: read standing up, never sold.",brand:{name:"HOSHIZORA",jp:"Starzora",line:"Weekly Starry sky",paper:"#2b3a5c",ink:"#f2e2b0",accent:"#c58a3a",symbol:"star"},pack:{shape:"magazine",size:[.21,.245,.013]}},{key:"magazine-rod",cell:37,what:"The fishing monthly for the rack under the window: read standing up, never sold.",brand:{name:"KATSUO",jp:"Bonito",line:"Fishing and the sea",paper:"#f0e3c4",ink:"#2f5c45",accent:"#b5622f",symbol:"gull"},pack:{shape:"magazine",size:[.21,.245,.013]}},{key:"newspaper",cell:38,what:"The Minato Shimbun's evening edition, on the rack and in the comics.",brand:{name:"MINATO",jp:"Minato Shimbun",line:"Evening edition",paper:"#e8e4d6",ink:"#3a3530",accent:"#8d3f31",symbol:"wave"},pack:{shape:"newspaper",size:[.285,.021,.205]}}]),y1=Mr([]),Eb=i=>({id:i.id,jp:i.jp,name:i.inventoryName,cost:i.price,color:parseInt(i.bagColour.slice(1),16),text:i.text,brand:i.brand.name,brandJp:i.brand.jp}),Sr=Object.freeze(Ds.filter(i=>i.cells.price!=null).sort((i,e)=>i.cells.price-e.cells.price).map(Eb)),b1=Object.freeze(Sr.filter(i=>Ds.find(e=>e.id===i.id).mailOrder)),Fh=Object.freeze({x:-25,z:-43.7,width:8.8,depth:7.4,door:Object.freeze([-25,0,-39.35])}),Ab=Object.freeze({width:8.4,depth:7,bounds:{minX:-4.2,maxX:4.2,minZ:-3.5,maxZ:3.5},doorX:0,spawn:[0,0,2.9],exit:[0,1.1,3.42],yaw:0,staff:{Chin:[-1.25,0,-1.9],Tetsuo:[1.5,0,-1.9]}}),M1=Object.freeze({title:"Dock Electrical & Repair Workshop",jp:"Dock Electrical Workshop",sub:"ELECTRICAL · INSTRUMENTS · REPAIRS",industrialWorkshop:!0,x:Fh.x,z:Fh.z,line:"Chin and Tetsuo’s workshop, refitted to Johansson’s Swedish drawings: 400/230 V at 50 Hz through its own converter, the Form 3D printer by the window.",directions:"On the western quay, beside the harbour warehouse. Look for the blue electrical workshop sign."}),S1=Object.freeze({z:1.6,width:8.8,depth:7.4}),Rb=Object.freeze({width:8.4,depth:7,doorX:0,bounds:{minX:-4.2,maxX:4.2,minZ:-3.5,maxZ:3.5},spawn:[0,0,2.9],exit:[0,1.1,3.42],yaw:0,staff:{Nhung:[-2.6,0,1.2]}}),w1=Object.freeze({title:"Front-Row Books",jp:"Front-Row Books",sub:"BOOKS · NEWSPAPERS · LOCAL STORIES",bookshop:!0,side:-1,line:"The old bookshop, where Nhung prints the town’s small paper in the evenings; the reading copies stay, the last second-hand books go by the honesty tin, and the new ones are at Sakura.",directions:"On the west pavement, north of Minato Izakaya. The window reading chair is still there; leave the coins in the tin on the counter."}),Tn=new Map,ei=(i,e,t=0)=>{const n=Math.sin(i*127.1+e*311.7+t*74.7)*43758.5453;return n-Math.floor(n)};function wr(i,e,t){const n=new ti(e,t,t,Kt);return n.colorSpace=Qe,n.wrapS=n.wrapT=fn,n.magFilter=xt,n.minFilter=nn,n.generateMipmaps=!0,n.anisotropy=8,n.userData.sharedAsset=!0,n.needsUpdate=!0,Tn.set(i,n),n}function rf(i=256){if(Tn.has("paving"))return Tn.get("paving");const e=10,t=20,n=new Uint8Array(i*i*4),s=[[232,231,226],[226,225,221],[238,236,231],[229,226,220],[236,226,218]];for(let r=0;r<i;r++)for(let a=0;a<i;a++){const o=r/i*t,l=Math.floor(o),c=a/i*e+(l%2?.5:0),u=Math.floor(c)%e,h=c-Math.floor(c),d=o-l,f=Math.min(h,1-h,d*.5,(1-d)*.5),p=1-At.smoothstep(f,.02,.045),_=ei(u,l,3),g=s[_>.92?4:Math.floor(_*4)],m=.95+.05*At.smoothstep(f,.03,.12),b=(ei(a,r,9)-.5)*5,y=(r*i+a)*4;for(let x=0;x<3;x++)n[y+x]=Math.round(At.clamp(At.lerp(g[x]*m+b,150,p*.55),0,255));n[y+3]=255}return wr("paving",n,i)}function T1(i=256){if(Tn.has("turf"))return Tn.get("turf");const e=new Uint8Array(i*i*4),t=(n,s,r,a)=>{const o=n*r,l=s*r,c=Math.floor(o),u=Math.floor(l);let h=o-c,d=l-u;h=h*h*(3-2*h),d=d*d*(3-2*d);const f=(p,_)=>ei((p%r+r)%r,(_%r+r)%r,a);return At.lerp(At.lerp(f(c,u),f(c+1,u),h),At.lerp(f(c,u+1),f(c+1,u+1),h),d)};for(let n=0;n<i;n++)for(let s=0;s<i;s++){const r=s/i,a=n/i,o=t(r,a,4,1)*.6+t(r,a,8,2)*.4,l=Math.sin((r+a)*Math.PI*8)*.5+.5,c=ei(s,n,5),u=196+o*20+l*7+(c>.93?10:0)-(c<.05?9:0),h=(n*i+s)*4;e[h]=Math.round(u*.97),e[h+1]=Math.round(Math.min(255,u)),e[h+2]=Math.round(u*.9),e[h+3]=255}return wr("turf",e,i)}function af(i=256){if(Tn.has("asphalt"))return Tn.get("asphalt");const e=new Uint8Array(i*i*4),t=(n,s,r,a)=>{const o=n*r,l=s*r,c=Math.floor(o),u=Math.floor(l);let h=o-c,d=l-u;h=h*h*(3-2*h),d=d*d*(3-2*d);const f=(p,_)=>ei((p%r+r)%r,(_%r+r)%r,a);return At.lerp(At.lerp(f(c,u),f(c+1,u),h),At.lerp(f(c,u+1),f(c+1,u+1),h),d)};for(let n=0;n<i;n++)for(let s=0;s<i;s++){const r=s/i,a=n/i,l=t(r,a,3,4)>.78?-14:0,c=ei(s,n,7),u=c>.9?16:c<.06?-12:0,h=204+t(r,a,6,5)*10+l+u,d=(n*i+s)*4;e[d]=Math.round(h*.97),e[d+1]=Math.round(h*.98),e[d+2]=Math.round(Math.min(255,h*1.02)),e[d+3]=255}return wr("asphalt",e,i)}function of(i=256){if(Tn.has("concrete"))return Tn.get("concrete");const e=new Uint8Array(i*i*4);for(let t=0;t<i;t++)for(let n=0;n<i;n++){const s=n/i,r=t/i,a=Math.min(s,1-s,r,1-r),o=1-At.smoothstep(a,.004,.012),l=(Math.sin(s*9.1+Math.sin(r*5.3)*1.7)+Math.sin(r*7.7+s*3.1))*2.2,c=Math.abs(r-.62-Math.sin(s*14)*.03)<.0035&&s>.18&&s<.55?-28:0,u=(ei(n,t,11)-.5)*7,h=236+l+u+c-o*48,d=(t*i+n)*4;e[d]=e[d+1]=Math.round(At.clamp(h,0,255)),e[d+2]=Math.round(At.clamp(h-2,0,255)),e[d+3]=255}return wr("concrete",e,i)}function E1(i=256){if(Tn.has("grit"))return Tn.get("grit");const e=new Uint8Array(i*i*4);for(let t=0;t<i;t++)for(let n=0;n<i;n++){const s=n/i,r=t/i,a=Math.sin((r+Math.sin(s*Math.PI*2)*.015)*Math.PI*36)*2.2,o=ei(n,t,13),l=o>.94?-26:o>.88?-12:o<.05?9:0,c=(Math.sin(s*Math.PI*4+Math.cos(r*Math.PI*2)*1.3)+Math.sin(r*Math.PI*6))*2.4,u=228+a+l+c+(ei(n>>1,t>>1,17)-.5)*8,h=(t*i+n)*4;e[h]=Math.round(At.clamp(u,0,255)),e[h+1]=Math.round(At.clamp(u-1,0,255)),e[h+2]=Math.round(At.clamp(u-4,0,255)),e[h+3]=255}return wr("grit",e,i)}let as=null;function Cb(){if(as)return as;const i=128,e=new Uint8Array(i*i*4);for(let t=0;t<i;t++)for(let n=0;n<i;n++){const s=Math.hypot(n-i/2+.5,t-i/2+.5)/(i/2),r=Math.max(0,1-s),a=(t*i+n)*4;e[a]=e[a+1]=e[a+2]=255,e[a+3]=Math.round(255*r*r*(3-2*r))}return as=new ti(e,i,i),as.needsUpdate=!0,as.colorSpace=Qe,as}let hi=null;function Pb(){if(hi)return hi;const i=64,e=new Uint8Array(i*i*4);for(let t=0;t<i;t++)for(let n=0;n<i;n++){const s=Math.min(1,Math.hypot(n-i/2+.5,t-i/2+.5)/(i/2)),r=Math.pow(1-s,2.4),a=(t*i+n)*4;e[a]=e[a+1]=e[a+2]=255,e[a+3]=Math.round(255*r)}return hi=new ti(e,i,i),hi.needsUpdate=!0,hi.colorSpace=Qe,hi.magFilter=hi.minFilter=xt,hi}function lf(i,e,{color:t=16762506,strength:n=.5,name:s="Lamp light pool"}={}){const r=new Ot({map:Cb(),color:t,transparent:!0,opacity:0,depthWrite:!1,blending:Ea,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,toneMapped:!1}),a=new dt;a.name=s+"s";for(const o of e){const l=new He(new Ha(o.radius??2.4,32),r);l.rotation.x=-Math.PI/2,l.position.set(o.x,o.y+.06,o.z),l.renderOrder=3,l.name=s,l.userData.lightPool=!0,l.raycast=()=>{},l.userData.dynamicProp=!0,l.castShadow=l.receiveShadow=!1,a.add(l)}return a.visible=!1,i.add(a),{group:a,material:r,update(o,l=1){const c=Math.max(0,Math.min(1,o||0));r.opacity=Math.min(1,c*n*l),a.visible=c>.02}}}function Ib(i,e,{color:t=16761994,strength:n=.8}={}){const s=new Rd({map:Pb(),color:t,transparent:!0,opacity:0,depthWrite:!1,blending:Ea,toneMapped:!1}),r=new dt;r.name="Lamp halos";for(const a of e){const o=new mv(s),l=a.size??1.3;o.scale.set(l,l,1),o.position.set(a.x,a.y,a.z),o.renderOrder=3,o.name="Lamp halo",o.userData.lampHalo=!0,o.raycast=()=>{},o.userData.dynamicProp=!0,r.add(o)}return r.visible=!1,i.add(r),{group:r,material:s,update(a){const o=Math.max(0,Math.min(1,a||0));s.opacity=o*n,r.visible=o>.02}}}function A1(i,e,{pool:t={},halo:n={}}={}){const s=lf(i,e.map(a=>({...a.ground,radius:a.radius})),t),r=Ib(i,e.map(a=>({...a.head,size:a.size})),n);return{pools:s,halos:r,update(a,o=1){s.update(a,o),r.update(a)}}}const jo=Object.freeze({depth:.03,back:9278615,edge:8225927}),qo=new Map,Bh=i=>(qo.has(i)||qo.set(i,new $e({color:i,roughness:.6,metalness:.25})),qo.get(i));function cf(i,e,t,{depth:n=jo.depth,back:s=jo.back,edge:r=jo.edge,name:a="Sign"}={}){const o=Bh(r),l=Bh(s),c=new He(new wt(e,t,n),[o,o,o,o,i,l]);return c.name=a,c.userData.signPlate=!0,c}const ua=Object.freeze({depth:3,storey:2.8,sill:.95}),cn={glow:{value:0},daylight:{value:1},sky:{value:new Le(12375260)},hour:{value:-1}},Lb=Object.freeze({on:Object.freeze([17.25,19.5]),off:Object.freeze([21.5,25]),owl:.1,early:.25,wake:Object.freeze([4.5,6.25]),dawn:7}),zt=Lb,on=i=>Number(i).toFixed(3),gs=24,Rs=Array.from({length:gs},()=>new et(0,0,0,-1)),uf=Array.from({length:gs},()=>new et);cn.homeA={value:Rs};cn.homeB={value:uf};function R1([i,e,t],[n,s,r]){const a=Rs.findIndex(o=>o.w<0);return a<0?-1:(Rs[a].set(i,e,t,1),uf[a].set(n,s,r,0),a)}function C1(i,e){i>=0&&i<gs&&Rs[i].w>=0&&(Rs[i].w=Math.max(0,Math.min(1,e)))}function P1(){for(const i of Rs)i.set(0,0,0,-1)}const Nb=new Set;function I1(i,e){cn.hour.value=Number.isFinite(e)?(e%1440+1440)%1440/60:-1;const t=Math.max(0,Math.min(1,i||0));cn.glow.value=t,cn.daylight.value=1-t*.85,cn.sky.value.setRGB(.74-t*.6,.83-t*.62,.86-t*.55,Qe)}function Db({name:i="window interior"}={}){const e=new Ot({color:16777215});return e.name=i,e.userData.windowInterior=!0,e.onBeforeCompile=t=>{t.uniforms.uGlow=cn.glow,t.uniforms.uHour=cn.hour,t.uniforms.uDaylight=cn.daylight,t.uniforms.uSky=cn.sky,t.uniforms.uHomeA=cn.homeA,t.uniforms.uHomeB=cn.homeB,t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
attribute vec3 winMin;
attribute vec3 winMax;
varying vec3 vIWorld;
varying vec3 vINormal;
varying vec3 vWinMin;
varying vec3 vWinMax;`).replace("#include <project_vertex>",`#include <project_vertex>
vec4 iWorld=vec4(transformed,1.0);
vec3 iNormal=normal;
#ifdef USE_INSTANCING
iWorld=instanceMatrix*iWorld;iNormal=mat3(instanceMatrix)*iNormal;
#endif
vIWorld=(modelMatrix*iWorld).xyz;
vINormal=normalize(mat3(modelMatrix)*iNormal);
vWinMin=(modelMatrix*vec4(winMin,1.0)).xyz;
vWinMax=(modelMatrix*vec4(winMax,1.0)).xyz;`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
uniform float uGlow;
uniform float uHour;
// The pane's own evening (WINDOW_EVENING, paneLitAt): -1 for the hour means no clock, so lit all night.
float paneLit(float a,float b){
 if(uHour<0.)return 1.;
 float hs=uHour<12.?uHour+24.:uHour;
 float on=${on(zt.on[0])}+a*${on(zt.on[1]-zt.on[0])};
 float off=b<${on(zt.owl)}?${on(24+zt.dawn)}:${on(zt.off[0])}+(b-${on(zt.owl)})/${on(1-zt.owl)}*${on(zt.off[1]-zt.off[0])};
 if(hs>=on&&hs<off)return 1.;
 float wake=${on(zt.wake[0])}+fract(b*7.3)*${on(zt.wake[1]-zt.wake[0])};
 return (fract(a*9.1)<${on(zt.early)}&&uHour>=wake&&uHour<${on(zt.dawn)})?1.:0.;
}
uniform float uDaylight;
uniform vec3 uSky;
uniform vec4 uHomeA[${gs}];
uniform vec4 uHomeB[${gs}];
varying vec3 vIWorld;
varying vec3 vINormal;
varying vec3 vWinMin;
varying vec3 vWinMax;
// A registered home's light level for a pane centred at p, or the fallback.
float homeLit(vec3 p,float fallback){
 for(int i=0;i<${gs};i++){
  vec4 a=uHomeA[i];if(a.w<0.)continue;vec3 b=uHomeB[i].xyz;
  if(all(greaterThanEqual(p,a.xyz))&&all(lessThanEqual(p,b)))return a.w;
 }
 return fallback;
}
float wHash(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
vec3 wLin(vec3 c){return pow(c,vec3(2.2));}
vec3 wPick4(float h,vec3 a,vec3 b,vec3 c,vec3 d){return h<.25?a:h<.5?b:h<.75?c:d;}
vec3 windowRoom(){
 vec3 lo=min(vWinMin,vWinMax),hi=max(vWinMin,vWinMax),size=hi-lo,centre=(lo+hi)*.5;
 // The pane's thin side is the way it faces; the fragment's normal says which side is out.
 bool alongX=size.x<size.z;
 float out_=alongX?sign(vINormal.x):sign(vINormal.z);
 if(abs(alongX?vINormal.x:vINormal.z)<.5)return wLin(vec3(.36,.38,.38));
 vec3 V=normalize(vIWorld-cameraPosition);
 float pa=alongX?vIWorld.x:vIWorld.z,pt=alongX?vIWorld.z:vIWorld.x,va=alongX?V.x:V.z,vt=alongX?V.z:V.x;
 float tLo=alongX?lo.z:lo.x,tHi=alongX?hi.z:hi.x,width=tHi-tLo;
 // Panes sit on round numbers, and the outline arrives through interpolation a hair
 // either side of them, so the cell is offset well away from any boundary.
 vec3 cell=floor(centre*3.1+.437);
 float seed=wHash(cell+.5);
 float seed2=wHash(cell.zxy+7.1),seed3=wHash(cell.yzx+3.7),seed4=wHash(cell.yxz+11.3),seed5=wHash(cell.zyx+5.9);
 // The room: a little wider than its window, floor below the sill, a storey high.
 float margin=clamp(width*.35,.35,1.1),rA=tLo-margin,rB=tHi+margin;
 float floorY=lo.y-clamp(lo.y-floor(lo.y/${ua.storey.toFixed(2)})*${ua.storey.toFixed(2)},0.,${ua.sill.toFixed(2)});
 float ceilY=max(floorY+2.45,hi.y+.22);
 float depth=${ua.depth.toFixed(2)}*(.8+.4*seed2);
 // Where along the window this fragment is (0..1 across, 0..1 up), for the curtains.
 float gu=clamp((pt-tLo)/max(width,.01),0.,1.),gv=clamp((vIWorld.y-lo.y)/max(size.y,.01),0.,1.);
 float inward=-out_*va;
 // Daylight inside is dimmer than out; at night most rooms have the light on.
 float lit=homeLit(centre,step(.22,seed3)*paneLit(seed4,seed5));
 float night=uGlow;
 vec3 lamp=mix(vec3(1.),wLin(vec3(1.,.82,.58))*1.25,night)*lit;
 float level=mix(.62*uDaylight+.08,0.,night)+night*1.0;
 vec3 wall=wLin(wPick4(seed,vec3(.93,.89,.80),vec3(.86,.90,.84),vec3(.84,.87,.90),vec3(.92,.84,.76)));
 vec3 floorC=wLin(wPick4(seed2,vec3(.62,.46,.30),vec3(.78,.74,.52),vec3(.55,.40,.28),vec3(.72,.62,.45)));
 vec3 ceil=wLin(vec3(.95,.94,.90));
 vec3 furn=wLin(wPick4(fract(seed*7.3),vec3(.42,.30,.22),vec3(.30,.40,.52),vec3(.62,.34,.28),vec3(.35,.45,.33)));
 vec3 col=wall;
 float shade=1.;
 if(inward>.001){
  float tBack=depth/inward;
  float tSide=abs(vt)>1e-4?((vt>0.?rB:rA)-pt)/vt:1e5;
  float tY=abs(V.y)>1e-4?((V.y>0.?ceilY:floorY)-vIWorld.y)/V.y:1e5;
  float t=min(tBack,min(max(tSide,0.),max(tY,0.)));
  vec3 Q=vIWorld+V*t;
  float qt=alongX?Q.z:Q.x,h=Q.y-floorY,d=(alongX?Q.x:Q.z);d=abs(d-pa);
  float u=(qt-rA)/max(rB-rA,.01);
  if(t==tBack){
   col=wall;
   // A cabinet or a sofa back against the far wall, and a picture over it.
   float f0=.15+.3*seed2,f1=f0+.3+.25*seed;
   if(h<.55+.5*seed3&&u>f0&&u<f1)col=furn*.9;
   else if(h>1.35&&h<1.85&&u>f0+.08&&u<f0+.28)col=wLin(vec3(.80,.55,.42))*mix(.6,1.,seed);
   else if(h<.08)col=wall*.7;
  }else if(t==tY&&V.y<0.){
   col=floorC;
   float plank=smoothstep(.86,.94,fract(qt*2.5));col*=1.-.1*plank;
   if(seed2>.5&&abs(u-.5)<.3&&d>.5&&d<depth-.6)col=mix(col,wLin(vec3(.70,.25,.22)),.75);
  }else if(t==tY){
   col=ceil;
   float r=length(vec2(u-.5,(d/depth)-.45));
   if(r<.08)col=mix(col,vec3(1.6,1.5,1.3),night*lit+.2);
  }else{
   col=wall*.82;
  }
  // Light falls off into the room by day; a lamp fills it evenly at night.
  shade=mix(1.-.45*clamp(d/depth,0.,1.),.9,night);
  // Something standing in the middle of the room, so it has parallax: a table, a chair.
  float mid=depth*(.38+.2*seed);
  float tMid=mid/inward;
  if(tMid<t){
   vec3 M=vIWorld+V*tMid;float mu=((alongX?M.z:M.x)-rA)/max(rB-rA,.01),mh=M.y-floorY;
   float m0=.55-.3*seed3;
   if(mh<.72&&mh>.0&&mu>m0&&mu<m0+.32&&(mh>.66||abs(mu-m0-.03)<.025||abs(mu-m0-.29)<.025)){col=furn*.65;shade=mix(.8,.9,night);}
  }
 }
 col*=shade*level*mix(vec3(1.),lamp,night);
 // Curtains: open, drawn to the sides, sheer, or (now and then) shut. They hang just
 // inside the glass, so they light up from behind at night.
 float kind=fract(seed*13.7+seed3);
 vec3 cloth=wLin(wPick4(fract(seed2*5.1),vec3(.95,.93,.86),vec3(.86,.78,.62),vec3(.70,.80,.84),vec3(.88,.72,.70)));
 vec3 clothLit=cloth*(mix(.75*uDaylight+.1,0.,night)+night*(lit>0.?1.1:.12));
 float fold=.9+.1*sin(gu*90.);
 if(kind<.45){float edge=.12+.1*seed;if(gu<edge||gu>1.-edge)col=clothLit*fold;}
 else if(kind<.62){col=mix(col,clothLit,.55);}
 else if(kind<.68){col=clothLit*fold;}
 // Glass: the sky in it at a glancing angle, and one painted streak.
 float facing=abs(dot(V,vec3(alongX?out_:0.,0.,alongX?0.:out_)));
 float fres=.06+.5*pow(1.-facing,3.);
 float streak=step(.93,fract((gu*1.3+gv*.9)*1.5+seed))*.18*(1.-night);
 col=mix(col,wLin(uSky),clamp(fres*(1.-.6*night)+streak,0.,.85));
 return col;
}`).replace("vec4 diffuseColor = vec4( diffuse, opacity );","vec4 diffuseColor = vec4( windowRoom(), opacity );")},e.customProgramCacheKey=()=>"window-interior-3",Nb.add(e),e}const Ub=new Jt;function kb(i,e=null){const t=e||(i.computeBoundingBox(),i.boundingBox),n=i.attributes.position.count,s=new Float32Array(n*3),r=new Float32Array(n*3);for(let a=0;a<n;a++)s.set([t.min.x,t.min.y,t.min.z],a*3),r.set([t.max.x,t.max.y,t.max.z],a*3);return i.setAttribute("winMin",new vt(s,3)),i.setAttribute("winMax",new vt(r,3)),i}function Ob(i,e=Bb()){const t=i.geometry.clone();return kb(t,Ub.setFromBufferAttribute(t.attributes.position)),i.geometry=t,i.material=e,i.castShadow=!1,i.userData.windowInterior=!0,i}let Fb=null;function Bb(){return Fb??=Db({name:"window interior (town)"})}const Sa=new Map;function zb(){const i="painted-plaster";if(Sa.has(i))return Sa.get(i);const e=new Uint8Array(16384*4);let t=1729;for(let s=0;s<e.length;s+=4){t=Math.imul(t,1664525)+1013904223>>>0;const r=238+(t>>>28);e[s]=e[s+1]=e[s+2]=r,e[s+3]=255}const n=new ti(e,128,128);return n.colorSpace=Qe,n.wrapS=n.wrapT=fn,n.magFilter=xt,n.minFilter=nn,n.generateMipmaps=!0,n.userData.sharedAsset=!0,n.needsUpdate=!0,Sa.set(i,n),n}const Hb={concrete:{painted:of,roughness:.95},paving:{painted:rf,roughness:1},asphalt:{painted:af,roughness:.9},bamboo:{map:"materials/oga-bamboo.jpg",normal:"materials/oga-bamboo-normal.jpg",roughness:.84}};function Vb({mobile:i=!1,anisotropy:e=4}={}){const t=Sa,n=new Map,s=new br;function r(l,c=!1){if(t.has(l))return t.get(l);const u=s.load(wn(l),void 0,void 0,()=>{});return u.userData.sharedAsset=!0,u.colorSpace=c?Qe:Cn,u.wrapS=u.wrapT=fn,u.anisotropy=Math.min(e,i?2:8),t.set(l,u),u}function a(l="plaster",c=16777215){const u=l+"/"+c;if(n.has(u))return n.get(u);const h=Hb[l];let d;if(h){const f=h.painted?h.painted():r(h.map,!0);d=new $e({color:c,map:f,roughness:h.roughness,metalness:0,dithering:!0}),h.normal&&(d.normalMap=r(h.normal),d.normalScale=new ie(.35,.35)),h.bump&&(d.bumpMap=f,d.bumpScale=h.bump)}else{const f=l==="plaster"?zb():r(l+".jpg",!0),p=r("materials/"+l+"-nor_gl.jpg"),_=r("materials/"+l+"-arm.jpg");d=new $e({color:c,map:f,normalMap:p,normalScale:new ie(l==="plaster"?.16:.4,l==="plaster"?.16:.4),roughnessMap:_,aoMap:_,aoMapIntensity:.45,roughness:.94,metalness:0,dithering:!0})}return d.userData.keepPhysical=!0,n.set(u,d),d}function o(l,c=16777215,u=2){const h="world/"+l+"/"+c+"/"+u;return n.has(h)||n.set(h,Wa(a(l,c).clone(),u)),n.get(h)}return{material:a,worldMaterial:o,texture:r}}function Gb(i,{name:e="shop-door",width:t=1.45,glass:n=!0,shadows:s=!1}={}){const r=new dt;r.name=e,i.add(r);const a=Vb(),o=a.material("timber",7624251),l=new $e({color:3157031,roughness:.85}),c=new $e({color:10258528,roughness:.35,metalness:.65}),u=new $e({color:4807773,roughness:.42,metalness:.05,emissive:15055479,emissiveIntensity:0});function h(p,_,g,m){const b=new He(new wt(...p),g);return b.position.set(..._),b.castShadow=s,b.receiveShadow=!0,b.userData.staticProp=g!==u,m&&(b.name=m),r.add(b),b}h([t+.28,2.6,.08],[0,1.3,.12],l,"door-recess");for(const p of[-t/2-.06,t/2+.06])h([.12,2.58,.2],[p,1.29,.23],o,"door-jamb");h([t+.24,.12,.2],[0,2.58,.23],o,"door-lintel");const d=h([t,2.4,.1],[0,1.28,.23],o,"door-leaf");let f=d;if(n){f=Ob(h([t-.24,1.28,.035],[0,1.75,.3],u,"door-glazing"));for(const p of[1.08,1.75,2.42])h([t-.16,.055,.07],[0,p,.335],o);h([.055,1.35,.07],[0,1.75,.335],o)}for(const p of[-t*.29,0,t*.29])h([.024,.71,.025],[p,.63,.292],l);return h([.04,.3,.06],[t*.33,1.12,.37],c,"door-handle"),h([t+.32,.1,.5],[0,.05,.29],new $e({color:9868682,roughness:.96}),"door-threshold"),{group:r,leaf:d,pane:f,update(p,_){u.emissiveIntensity=p?(1-_)*.16:0}}}const wa=new Map;function Wb(){const i="painted-plaster";if(wa.has(i))return wa.get(i);const e=new Uint8Array(16384*4);let t=1729;for(let s=0;s<e.length;s+=4){t=Math.imul(t,1664525)+1013904223>>>0;const r=238+(t>>>28);e[s]=e[s+1]=e[s+2]=r,e[s+3]=255}const n=new ti(e,128,128);return n.colorSpace=Qe,n.wrapS=n.wrapT=fn,n.magFilter=xt,n.minFilter=nn,n.generateMipmaps=!0,n.userData.sharedAsset=!0,n.needsUpdate=!0,wa.set(i,n),n}const Xb={concrete:{painted:of,roughness:.95},paving:{painted:rf,roughness:1},asphalt:{painted:af,roughness:.9},bamboo:{map:"materials/oga-bamboo.jpg",normal:"materials/oga-bamboo-normal.jpg",roughness:.84}};function jb({mobile:i=!1,anisotropy:e=4}={}){const t=wa,n=new Map,s=new br;function r(l,c=!1){if(t.has(l))return t.get(l);const u=s.load(wn(l),void 0,void 0,()=>{});return u.userData.sharedAsset=!0,u.colorSpace=c?Qe:Cn,u.wrapS=u.wrapT=fn,u.anisotropy=Math.min(e,i?2:8),t.set(l,u),u}function a(l="plaster",c=16777215){const u=l+"/"+c;if(n.has(u))return n.get(u);const h=Xb[l];let d;if(h){const f=h.painted?h.painted():r(h.map,!0);d=new $e({color:c,map:f,roughness:h.roughness,metalness:0,dithering:!0}),h.normal&&(d.normalMap=r(h.normal),d.normalScale=new ie(.35,.35)),h.bump&&(d.bumpMap=f,d.bumpScale=h.bump)}else{const f=l==="plaster"?Wb():r(l+".jpg",!0),p=r("materials/"+l+"-nor_gl.jpg"),_=r("materials/"+l+"-arm.jpg");d=new $e({color:c,map:f,normalMap:p,normalScale:new ie(l==="plaster"?.16:.4,l==="plaster"?.16:.4),roughnessMap:_,aoMap:_,aoMapIntensity:.45,roughness:.94,metalness:0,dithering:!0})}return d.userData.keepPhysical=!0,n.set(u,d),d}function o(l,c=16777215,u=2){const h="world/"+l+"/"+c+"/"+u;return n.has(h)||n.set(h,Wa(a(l,c).clone(),u)),n.get(h)}return{material:a,worldMaterial:o,texture:r}}const ja={layout:{objects:[{id:"workshop-shell",asset:"workshop-shell",name:"Room shell, door and lights",position:[0,0,0],rotation:[0,0,0],scale:1,visible:!0,support:"attached"},{id:"electrical-workshop",asset:"electrical-workshop",name:"The electrical workshop: benches, instruments, board and services",position:[0,0,0],rotation:[0,0,0],scale:1,visible:!0,support:"attached"},{id:"form3d-bench",asset:"form3d-bench",name:"Chin’s Form 3D printer in its rack",position:[0,0,0],rotation:[0,0,0],scale:1,visible:!0,support:"attached"},{id:"grid-converter",asset:"grid-converter",name:"Frequency converter and step-up transformer",position:[0,0,0],rotation:[0,0,0],scale:1,visible:!0,support:"attached"},{id:"star-port",asset:"star-port",name:"Star Port arcade cabinet",position:[-.98,0,3.21],rotation:[0,0,0],scale:1,visible:!0,support:"resting"},{id:"workshop-sign",asset:"workshop-sign",name:"Workshop name board",position:[0,0,0],rotation:[0,0,0],scale:1,visible:!0,support:"attached"}],assets:{},colliders:[]}},Da=new Map;let ha;const qb=()=>Object.keys(ja.layout?.assets||{}).every(i=>Da.has(i));async function hf(i){const e=Uint8Array.from(atob(i.glb),a=>a.charCodeAt(0)),t=await new Xa().parseAsync(e.buffer,""),n=t.scene,s=new dt;s.add(n),s.updateMatrixWorld(!0);const r=new Jt().setFromObject(n);if(r.isEmpty()||!r.min.toArray().concat(r.max.toArray()).every(Number.isFinite))throw Error("Invalid workshop prop bounds.");return n.position.set(-(r.min.x+r.max.x)/2,-r.min.y,-(r.min.z+r.max.z)/2),s.updateMatrixWorld(!0),s}async function Yb(){return ha||(ha=Promise.all(Object.entries(ja.layout?.assets||{}).map(async([i,e])=>{Da.has(i)||Da.set(i,await hf(e))})).then(()=>!0).catch(()=>(ha=null,!1))),ha}function df({room:i,collider:e,layout:t=ja.layout}){const n=new Set(Object.keys(t?.assets||{}));for(const s of t?.objects||[]){if(!s.visible||!n.has(s.asset))continue;const r=Da.get(s.asset);if(!r)throw Error("Load the workshop props before entering.");const a=r.clone(!0);a.name=s.name,a.position.fromArray(s.position),a.rotation.y=At.degToRad(s.rotation[1]),a.scale.setScalar(s.scale),a.userData.sharedAsset=!0,a.userData.roomObject=s.id,i.add(a);const o=t.colliders?.find(l=>l.owner===s.id);if(!o)throw Error("Published workshop prop lacks its checked collision shape.");e(o.x,o.z,o.w,o.d,o.height,o.minY)}}const L1=Object.freeze(Object.defineProperty({__proto__:null,addPublishedWorkshopProps:df,parseWorkshopProp:hf,preloadWorkshopProps:Yb,workshopPropsReady:qb},Symbol.toStringTag,{value:"Module"})),Vt=Object.freeze({seat:.46,table:.72,lowTable:.36,serviceCounter:.78,till:.26}),N1=Vt.serviceCounter+Vt.till;function D1(i,{from:e,to:t,bodies:n,props:s,floor:r=0}){const a=(t-r)/(e-r),o=t-e;i.traverse(l=>{l.isMesh&&(n?.test(l.name)?(l.position.y=r+(l.position.y-r)*a,l.scale.y*=a):s?.test(l.name)&&(l.position.y+=o))})}const ff=Object.freeze([{id:"cable-ring",type:"cableRing",name:"Johansson cable ring",material:40,price:120,seconds:8,colour:13097935,description:"A slotted ring for keeping workshop cables together.",parameters:{ringOuterDiameter:115,ringInnerDiameter:40,ringHeight:18,ringTray:!0,ringTrayWidth:10}},{id:"pencil-capsule",type:"applePencilCase",name:"Johansson pencil capsule",material:100,price:280,seconds:16,colour:15131350,description:"A slim two-piece capsule with the raised Johansson mark.",parameters:{pencilLength:166,pencilDiameter:8.9,pencilClearance:.4,pencilWall:1.2,pencilCapClearance:.7,pencilEndProtection:7,pencilLogo:!0,pencilPrintLayout:!1}},{id:"spur-gear",type:"spurGear",name:"Involute spur gear",material:60,price:180,seconds:10,colour:13870942,description:"A working pattern with twenty-four involute teeth and a central bore.",parameters:{gearTeeth:24,gearModule:1.25,gearThickness:6,gearBore:5}},{id:"hex-bolt",type:"hexBolt",name:"Threaded hex bolt",material:30,price:100,seconds:8,colour:9219e3,description:"A coarse threaded bolt with a hexagonal head.",parameters:{boltDiameter:8,boltLength:25}},{id:"l-bracket",type:"lBracket",name:"Reinforced L-bracket",material:80,price:220,seconds:12,colour:12482416,description:"A four-hole angle bracket with twin reinforcing gussets.",parameters:{bracketWidth:40,bracketHeight:40,bracketLeg:35,bracketThickness:4,bracketHole:5}}].map(i=>Object.freeze({...i,parameters:Object.freeze(i.parameters)}))),pf=i=>ff.find(e=>e.id===i),U1=i=>ff.filter(e=>i.includes(e.name));function k1(i){return["1. Materials: ¥"+i.material,"2. Thuan’s buying price: ¥"+i.price,"3. Earnings: ¥"+i.price+" − ¥"+i.material+" = ¥"+(i.price-i.material),"4. Machine time: "+i.seconds+" seconds while you explore."].join(`
`)}const Yo='Figtree,"LINE Seed JP","Hiragino Sans","Yu Gothic",sans-serif';function Kb(i,e,t){const n=globalThis.document?.fonts;if(!n?.load)return;let s=!1;i.addEventListener("dispose",()=>{s=!0}),Promise.all([400,700,800].map(r=>n.load(`${r} 24px "LINE Seed JP"`,t))).then(()=>{s||(e(i.image.getContext("2d")),i.needsUpdate=!0)}).catch(()=>{})}const Fc=[...Ds.map(i=>({key:i.cells.key||i.id,cell:i.cells.brand,brand:i.brand})),...sf.map(i=>({key:i.key,cell:i.cell,brand:i.brand}))].sort((i,e)=>i.cell-e.cell),xi=Object.freeze(Object.fromEntries(Fc.filter(i=>i.brand).map(({key:i,brand:e})=>[i,{name:e.name,jp:e.jp,line:e.line,paper:e.paper,ink:e.ink,accent:e.accent,symbol:e.symbol}]))),Zb=Object.freeze(Fc.map(i=>i.key)),Jb=Object.freeze(Object.assign(Object.create(null),Object.fromEntries(Fc.map(i=>[i.key,i.cell])))),Yt='"Hiragino Kaku Gothic ProN","Noto Sans CJK JP","Yu Gothic",sans-serif',pr='"Hiragino Mincho ProN","Noto Serif CJK JP","Yu Mincho",serif',$b=Object.freeze(["bento","sandwich","pudding","newspaper"]),mf=i=>()=>(i=i*16807%2147483647,i/2147483647);function qn(i,e,t,n,s,r,a){i.beginPath(),i.ellipse(e,t,n,s,0,0,Math.PI*2),i.fillStyle=r,i.fill(),a&&(i.strokeStyle=a,i.stroke())}function hs(i,e,t,n,s,r){i.beginPath(),i.moveTo(e+r,t),i.arcTo(e+n,t,e+n,t+s,r),i.arcTo(e+n,t+s,e,t+s,r),i.arcTo(e,t+s,e,t,r),i.arcTo(e,t,e+n,t,r),i.closePath()}function Bc(i,e,t){const n=i.createLinearGradient(0,0,e,t);n.addColorStop(0,"rgba(255,255,255,.28)"),n.addColorStop(.35,"rgba(255,255,255,0)"),n.addColorStop(.62,"rgba(255,255,255,.12)"),n.addColorStop(1,"rgba(255,255,255,0)"),i.fillStyle=n,i.fillRect(0,0,e,t)}function Qb(i,e,t){const n=mf(7),s=t/512;i.fillStyle="#1c1a18",i.fillRect(0,0,e,t);const r=e*.035,a=t*.07,o=e*.74,l=t*.86;i.fillStyle="#2a2522",hs(i,r,a,o,l,18*s),i.fill();const c=o*.38;i.fillStyle="#f4f0e4",hs(i,r+8*s,a+8*s,c,l-16*s,12*s),i.fill();for(let p=0;p<900;p++){i.fillStyle=n()>.5?"#fffdf6":"#e4dcc8";const _=r+12*s+n()*(c-8*s),g=a+12*s+n()*(l-24*s);i.beginPath(),i.ellipse(_,g,3.2*s,1.8*s,n()*3,0,7),i.fill()}for(let p=0;p<40;p++)i.fillStyle="#1a1410",i.beginPath(),i.ellipse(r+20*s+n()*(c-30*s),a+20*s+n()*(l-40*s),2*s,1.1*s,n()*3,0,7),i.fill();qn(i,r+c/2+8*s,a+l/2,24*s,22*s,"#b3203a"),qn(i,r+c/2+2*s,a+l/2-7*s,7*s,5*s,"rgba(255,255,255,.35)");const u=r+c+16*s,h=o-c-24*s;i.fillStyle="#e9855b",hs(i,u,a+10*s,h*.55,l*.34,10*s),i.fill(),i.strokeStyle="#f7c4a4",i.lineWidth=3*s;for(let p=1;p<6;p++)i.beginPath(),i.moveTo(u+p*h*.09,a+14*s),i.quadraticCurveTo(u+p*h*.09+14*s,a+l*.2,u+p*h*.09,a+l*.34),i.stroke();i.fillStyle="#d8d4c2",i.fillRect(u,a+l*.3,h*.55,8*s);for(let p=0;p<3;p++){const _=u+h*.6+p*h*.13;i.fillStyle="#f6cf4a",hs(i,_,a+12*s,h*.12,l*.3,6*s),i.fill(),i.strokeStyle="#d9a72c",i.lineWidth=2*s;for(let g=1;g<4;g++)i.beginPath(),i.moveTo(_+4*s,a+12*s+g*l*.075),i.lineTo(_+h*.12-4*s,a+12*s+g*l*.075),i.stroke()}i.fillStyle="#3f8f3a",i.beginPath(),i.moveTo(u,a+l*.42);for(let p=0;p<=12;p++)i.lineTo(u+p*h/12,a+l*(.42+(p%2?.04:0)));i.lineTo(u+h,a+l*.47),i.lineTo(u,a+l*.47),i.fill();for(let p=0;p<5;p++)qn(i,u+h*.12+p*h*.11+p%2*6*s,a+l*.6+p%2*14*s,h*.07,l*.07,p%2?"#a8611f":"#bd7426","#7a3f10");qn(i,u+h*.7,a+l*.62,h*.08,l*.06,"#c96d2e"),qn(i,u+h*.85,a+l*.6,h*.06,l*.05,"#e3b25a"),qn(i,u+h*.78,a+l*.72,h*.06,l*.05,"#3a6a2c"),i.fillStyle="#e9d64a",i.fillRect(u,a+l*.82,h*.45,l*.1),i.fillStyle="#9a3c6a",i.fillRect(u+h*.5,a+l*.82,h*.45,l*.1),i.fillStyle="rgba(255,255,255,.07)",i.fillRect(r,a,o,l),Bc(i,o+r,t);const d=e*.795,f=e*.19;i.fillStyle="#f2e8d2",i.fillRect(d,0,f,t),i.fillStyle="#b5322a",i.fillRect(d,0,f,t*.13),i.fillRect(d,t*.87,f,t*.13),i.fillStyle="#fff3dc",i.font=`bold ${38*s}px ${Yt}`,i.textAlign="center",i.textBaseline="middle",i.fillText("ミナトヤ",d+f/2,t*.065,f*.9),i.fillStyle="#2c1e16",i.font=`bold ${54*s}px ${pr}`,["幕","の","内"].forEach((p,_)=>i.fillText(p,d+f/2,t*(.24+_*.13),f)),i.font=`bold ${30*s}px ${Yt}`,i.fillText("弁当",d+f/2,t*.64,f),i.fillStyle="#b5322a",i.font=`bold ${40*s}px ${Yt}`,i.fillText("¥480",d+f/2,t*.77,f*.9),i.fillStyle="#fff3dc",i.font=`bold ${22*s}px ${Yt}`,i.fillText("本日製造",d+f/2,t*.935,f*.9)}function eM(i,e,t){const n=t/512;i.fillStyle="#f6f1e6",i.fillRect(0,0,e,t),i.fillStyle="#c8322a",i.fillRect(0,0,e,t*.17),i.fillStyle="#fff6e4",i.font=`bold ${54*n}px ${Yt}`,i.textAlign="left",i.textBaseline="middle",i.fillText("たまごサンド",e*.04,t*.085,e*.6),i.textAlign="right",i.font=`bold ${34*n}px ${Yt}`,i.fillText("KOMUGI",e*.96,t*.085,e*.34),[["#f7e3a0","#f1c94a"],["#f6dc8e","#7fb34a"],["#f7e3a0","#f1c94a"]].forEach(([r,a],o)=>{const l=e*(.05+o*.215),c=e*.2,u=t*.24,h=t*.92;i.fillStyle="#fbf3df",i.beginPath(),i.moveTo(l,h),i.lineTo(l+c,h),i.lineTo(l+c/2,u),i.closePath(),i.fill(),i.fillStyle="#d9b06a",i.lineWidth=5*n,i.strokeStyle="#c99a52",i.stroke();const d=(f,p,_)=>{i.save(),i.beginPath(),i.moveTo(l,h),i.lineTo(l+c,h),i.lineTo(l+c/2,u),i.closePath(),i.clip(),i.fillStyle=p,i.fillRect(l,u+(h-u)*f,c,_*n),i.restore()};d(.45,r,58),d(.62,a,26),d(.72,r,40)}),i.fillStyle="rgba(255,255,255,.1)",i.fillRect(e*.03,t*.21,e*.66,t*.74),Bc(i,e*.7,t),i.fillStyle="#2c2420",i.textAlign="center",i.font=`bold ${40*n}px ${pr}`,i.fillText("ふんわり玉子",e*.84,t*.34,e*.28),i.font=`${26*n}px ${Yt}`,i.fillText("朝焼きパン使用",e*.84,t*.48,e*.28),i.fillStyle="#c8322a",hs(i,e*.73,t*.58,e*.22,t*.22,14*n),i.fill(),i.fillStyle="#fff",i.font=`bold ${56*n}px ${Yt}`,i.fillText("¥230",e*.84,t*.69,e*.2),i.fillStyle="#2c2420",i.font=`${22*n}px ${Yt}`,i.fillText("要冷蔵 10℃以下",e*.84,t*.88,e*.28)}function tM(i,e,t){const n=t/512,s=i.createLinearGradient(0,0,e,t);s.addColorStop(0,"#d9d2c0"),s.addColorStop(.5,"#f4efe2"),s.addColorStop(1,"#cfc6b0"),i.fillStyle=s,i.fillRect(0,0,e,t);for(let o=0;o<e;o+=6*n)i.fillStyle=o%(12*n)<6*n?"rgba(255,255,255,.18)":"rgba(0,0,0,.03)",i.fillRect(o,0,3*n,t);const r=e*.3,a=t*.6;qn(i,r,a+t*.22,e*.2,t*.07,"#f6f6f2","#cfcfc8"),i.fillStyle="#f5d77a",i.beginPath(),i.moveTo(r-e*.13,a+t*.2),i.lineTo(r+e*.13,a+t*.2),i.lineTo(r+e*.1,a-t*.18),i.lineTo(r-e*.1,a-t*.18),i.closePath(),i.fill(),i.fillStyle="#7a3410",i.beginPath(),i.moveTo(r-e*.1,a-t*.18),i.lineTo(r+e*.1,a-t*.18),i.lineTo(r+e*.104,a-t*.1),i.quadraticCurveTo(r+e*.06,a-t*.02,r+e*.04,a-t*.1),i.quadraticCurveTo(r,a+t*.02,r-e*.03,a-t*.1),i.quadraticCurveTo(r-e*.07,a-t*.04,r-e*.104,a-t*.1),i.closePath(),i.fill(),qn(i,r+e*.02,a-t*.25,e*.03,t*.035,"#ffffff"),qn(i,r+e*.02,a-t*.3,e*.014,t*.02,"#c8102e"),i.fillStyle="#5a2a10",i.textAlign="left",i.textBaseline="middle",i.font=`bold ${84*n}px ${pr}`,i.fillText("なめらか",e*.52,t*.3,e*.45),i.fillStyle="#c8322a",i.font=`bold ${108*n}px ${Yt}`,i.fillText("プリン",e*.52,t*.55,e*.45),i.fillStyle="#5a2a10",i.font=`${28*n}px ${Yt}`,i.fillText("ASAMORI 牧場たまご使用",e*.52,t*.75,e*.45),i.fillStyle="#c8322a",hs(i,e*.52,t*.82,e*.2,t*.12,10*n),i.fill(),i.fillStyle="#fff",i.font=`bold ${40*n}px ${Yt}`,i.fillText("¥130",e*.545,t*.88,e*.16),Bc(i,e,t)}function nM(i,e,t){const n=t/512,s=mf(11);i.fillStyle="#ece6d6",i.fillRect(0,0,e,t),i.fillStyle="#1d1b18",i.textAlign="left",i.textBaseline="middle",i.font=`bold ${78*n}px ${pr}`,i.fillText("琉球海風新報",e*.03,t*.1,e*.6),i.fillStyle="#b5322a",i.fillRect(e*.66,t*.03,e*.31,t*.13),i.fillStyle="#fff",i.font=`bold ${28*n}px ${Yt}`,i.fillText("1997年10月4日 土曜日",e*.675,t*.095,e*.29),i.fillStyle="#1d1b18",i.fillRect(e*.03,t*.19,e*.94,4*n),i.font=`bold ${64*n}px ${Yt}`,i.fillText("台風20号 南へそれる",e*.03,t*.29,e*.6),i.font=`bold ${36*n}px ${pr}`,i.fillText("港の連絡船、通常どおり運航",e*.03,t*.4,e*.6);const r=e*.66,a=t*.24,o=e*.31,l=t*.36,c=i.createLinearGradient(0,a,0,a+l);c.addColorStop(0,"#8a8a86"),c.addColorStop(.55,"#b8b6ae"),c.addColorStop(.56,"#5e6466"),c.addColorStop(1,"#43494a"),i.fillStyle=c,i.fillRect(r,a,o,l),i.fillStyle="#2a2a28",i.fillRect(r+o*.1,a+l*.42,o*.35,l*.12),i.fillRect(r+o*.2,a+l*.32,o*.08,l*.12),i.fillRect(r+o*.6,a+l*.47,o*.3,l*.06);for(let u=0;u<500;u++)i.fillStyle=`rgba(0,0,0,${s()*.12})`,i.fillRect(r+s()*o,a+s()*l,2*n,2*n);i.fillStyle="#4a463e";for(let u=0;u<22;u++){const h=e*.04+u*e*.028;if(h>e*.62)break;for(let d=t*.47;d<t*.95;d+=13*n)s()>.08&&i.fillRect(h,d,e*.016,8*n)}for(let u=0;u<10;u++){const h=r+u*o*.1;for(let d=t*.64;d<t*.95;d+=13*n)s()>.1&&i.fillRect(h+2*n,d,o*.06,8*n)}i.fillStyle="#1d1b18",i.fillRect(e*.03,t*.96,e*.94,3*n)}const iM={bento:Qb,sandwich:eM,pudding:tM,newspaper:nM};function sM(i,e,t,n){const s=iM[e];return s?(i.save(),s(i,t,n),i.restore(),!0):!1}const rM=Object.freeze([{id:"tea",file:"thuan-labels/golden-tea.webp",title:"GOLDEN MILK TEA · Golden milk tea",position:[-6.325,2.02,1.3],yaw:Math.PI/2,approach:[-5.15,1.55,1.3]},{id:"coffee",file:"thuan-labels/night-shift.webp",title:"NIGHT SHIFT · Night shift",position:[-6.325,2.02,3.8],yaw:Math.PI/2,approach:[-5.15,1.55,3.8]},{id:"biscuit",file:"thuan-labels/stick-bites.webp",title:"STICK BITES · Stick Bites",position:[6.325,2.02,2.8],yaw:-Math.PI/2,approach:[5.1,1.55,2.8]}]),Ua=4,gf=20,qa=Ua*2,dn=Ua,mr=gf,St=256,kt=128,Ya=new Map(Zb.map(i=>[i,Jb[i]])),zc=i=>Ya.get(i==="bun"?"buns":i),Hc=i=>nf[i]?.cells.price??null,Ka=new Map;for(const{id:i,cells:e}of[...Ds].filter(t=>t.cells.flavours.length).sort((t,n)=>t.cells.flavours[0].cell-n.cells.flavours[0].cell))e.flavours.forEach(({name:t,hue:n,cell:s},r)=>Ka.set(i+":"+(r+1),{index:s,id:i,name:t,hue:n}));if([...Ya.values(),...Sr.map(i=>Hc(i.id))].some(i=>i>=dn*mr)||[...Ka.values()].some(i=>i.index>=dn*mr))throw Error("A Sakura label is outside the atlas");const gr=(i,e=!1)=>[(i%dn+(e?dn:0))*St,Math.floor(i/dn)*kt];function O1(i,e){const t=e>0&&Ka.get((i==="bun"?"buns":i)+":"+e);if(!t)return[0,0];const n=zc(i),[s,r]=gr(n),[a,o]=gr(t.index,!0);return[(a-s)/St/qa,-(o-r)/kt/mr]}function aM(i,e){const t=e*Math.PI/180,n=Math.cos(t),s=Math.sin(t),r=[.213+n*.787-s*.213,.715-n*.715-s*.715,.072-n*.072+s*.928,.213-n*.213+s*.143,.715+n*.285+s*.14,.072-n*.072-s*.283,.213-n*.213-s*.787,.715-n*.715+s*.715,.072+n*.928+s*.072];for(let a=0;a<i.length;a+=4){const o=i[a],l=i[a+1],c=i[a+2];i[a]=r[0]*o+r[1]*l+r[2]*c,i[a+1]=r[3]*o+r[4]*l+r[5]*c,i[a+2]=r[6]*o+r[7]*l+r[8]*c}}function oM(i,[e,t],[n,s],{name:r,hue:a}){let o;try{o=i.getImageData(e,t,St,kt)}catch{return!1}if(!o?.data)return!1;aM(o.data,a),i.putImageData(o,n,s),i.save(),i.translate(n,s),i.font="bold 19px sans-serif";const l=Math.min(St-24,(i.measureText(r).width||r.length*10)+22);return i.fillStyle="rgba(255,250,236,.94)",i.fillRect(St-12-l,kt-40,l,26),i.fillStyle="#b63831",i.fillRect(St-12-l,kt-40,5,26),i.fillStyle="#2f2a24",i.textAlign="center",i.textBaseline="middle",i.fillText(r,St-12-l/2+2,kt-27,l-10),i.restore(),!0}function _f(i){if(typeof i.getImageData=="function"){for(const e of Ka.values())if(!oM(i,gr(zc(e.id)),gr(e.index,!0),e))return}}const lM=Ds.filter(i=>i.label.source==="designed");function cM(i,e){for(const[t,n]of e){const[s,r]=gr(t);i.save(),i.imageSmoothingEnabled=!0,i.imageSmoothingQuality="high",i.drawImage(n,s,r,St,kt),i.restore()}}const uM=new Gt(1.06,1.59);let da=null;const Ko=new Map;function xf(i,e,t,n,s,r){if(i.save(),i.translate(t,n),i.fillStyle=r,i.strokeStyle=r,i.lineWidth=2.5,e==="leaf")for(const a of[-1,1])i.beginPath(),i.ellipse(a*s*.32,0,s*.38,s*.82,a*.6,0,Math.PI*2),i.fill();else if(e==="gull")i.beginPath(),i.moveTo(-s,s*.25),i.quadraticCurveTo(-s*.45,-s*.55,0,s*.02),i.quadraticCurveTo(s*.45,-s*.55,s,s*.25),i.stroke();else if(e==="wave")for(let a=-1;a<=1;a++)i.beginPath(),i.moveTo(-s,a*5),i.bezierCurveTo(-s*.3,a*5-6,s*.3,a*5+6,s,a*5),i.stroke();else if(e==="rice")i.beginPath(),i.moveTo(0,-s),i.lineTo(s,s*.8),i.lineTo(-s,s*.8),i.closePath(),i.fill();else if(e==="flower")for(let a=0;a<5;a++){const o=a*Math.PI*2/5;i.beginPath(),i.arc(Math.cos(o)*s*.5,Math.sin(o)*s*.5,s*.42,0,Math.PI*2),i.fill()}else if(e==="star"){i.beginPath();for(let a=0;a<10;a++){const o=a*Math.PI/5-Math.PI/2,l=a%2?s*.43:s;i.lineTo(Math.cos(o)*l,Math.sin(o)*l)}i.closePath(),i.fill()}else{i.beginPath(),i.arc(0,0,s*.5,0,Math.PI*2),i.fill();for(let a=0;a<12;a++){const o=a*Math.PI/6;i.beginPath(),i.moveTo(Math.cos(o)*s*.65,Math.sin(o)*s*.65),i.lineTo(Math.cos(o)*s,Math.sin(o)*s),i.stroke()}}i.restore()}function vf(i){for(const e of Sr){const t=Hc(e.id),n=t%dn*St,s=Math.floor(t/dn)*kt,r=xi[e.id];i.save(),i.translate(n,s),i.fillStyle="#fff4d9",i.fillRect(0,0,St,kt),i.fillStyle="#b63831",i.fillRect(0,0,St,8),i.textAlign="left",i.fillStyle="#41362a",i.font=`700 23px ${Yo}`,i.fillText(r.name,10,37,236),i.font=`400 17px ${Yo}`,i.fillText(e.jp,10,63,236),i.textAlign="right",i.fillStyle="#a62e28",i.font=`700 45px ${Yo}`,i.fillText("¥"+e.cost,244,112,230),i.restore()}}function hM(){const i=document.createElement("canvas");i.width=qa*St,i.height=mr*kt;const e=i.getContext("2d",{willReadFrequently:!0});e.fillStyle="#f0e5ca",e.fillRect(0,0,i.width,i.height);for(const[t,n]of Ya){const s=xi[t]||xi.stock,r=n%dn*St,a=Math.floor(n/dn)*kt;if($b.includes(t)){e.save(),e.translate(r,a),sM(e,t,St,kt),e.restore();continue}e.save(),e.translate(r,a),e.fillStyle=s.paper,e.fillRect(0,0,St,kt),e.strokeStyle=s.ink,e.lineWidth=2,e.strokeRect(6,6,St-12,kt-12),e.fillStyle=s.accent,e.fillRect(8,90,St-16,30),xf(e,s.symbol,25,31,12,s.ink),e.textAlign="center",e.textBaseline="middle",e.fillStyle=s.ink,e.font=`${t==="coffee"?"italic ":""}bold ${s.name.length>8?26:34}px Georgia,serif`,e.fillText(s.name,143,34,194),e.font="bold 23px serif",e.fillText(s.jp,128,70,228),e.fillStyle=["water","cola","biscuit","buns","milk"].includes(t)?s.ink:"#fff2d4",e.font="bold 16px sans-serif",e.fillText(s.line,128,105,226),e.restore()}return vf(e),_f(e),i}function Vc(){if(!da){const i=new ki(hM());i.colorSpace=Qe,i.anisotropy=2,da=new Ot({map:i,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-4}),da.name="Sakura fictional packaging atlas",Kb(i,vf,Sr.map(n=>xi[n.id].name+n.jp+"¥"+n.cost).join(""));const e=new Map,t=n=>{cM(n,e),_f(n),i.needsUpdate=!0};for(const[n,s]of[[0,"packaging-atlas.webp"],[1,"packaging-groceries.webp"]])new Jl().load(wn("graphics/konbini/"+s),r=>{const a=i.image,o=a.getContext("2d");o.drawImage(r,0,n*512,dn*St,512),t(o)},void 0,()=>{});for(const n of lM)new Jl().load(wn("graphics/"+n.label.image),s=>{e.set(n.cells.brand,s),t(i.image.getContext("2d"))},void 0,()=>{console.warn("Sakura label unavailable: "+n.label.image+"; the shelf keeps its drawn label.")})}return da}function dM(i){const e=xi[i],t=document.createElement("canvas");t.width=256,t.height=384;const n=t.getContext("2d");n.fillStyle=e.paper,n.fillRect(0,0,256,384),n.fillStyle=e.ink,n.textAlign="center",n.font="bold 36px serif",n.fillText(e.name,128,78,235),xf(n,e.symbol,128,185,55,e.ink),n.font="bold 28px serif",n.fillText(e.line,128,288,230),n.font="20px serif",n.fillText("Sakura Shop",128,350);const s=new ki(t);return s.colorSpace=Qe,s}function fM(i){if(!Ko.has(i.id)){const e=new Ot({map:dM(i.id),toneMapped:!1});e.name="Sakura advertisement "+i.id,Ko.set(i.id,e),new br().load(wn("graphics/konbini/"+i.file),t=>{t.colorSpace=Qe,t.anisotropy=2;const n=e.map;e.map=t,e.needsUpdate=!0,n.dispose()},void 0,()=>{console.warn("Sakura poster unavailable: "+i.file+"; retaining the printed brand panel.")})}return Ko.get(i.id)}function F1({room:i,reg:e,action:t,posterSpecs:n=rM}){const s=[],r=[],a=[],o=[],l=[];let c=0;const u=[];function h(p,_,g,m){const b=new Fe().makeRotationY(g);b.setPosition(..._),p.applyMatrix4(b);const y=p.attributes.position,x=p.attributes.normal,P=p.attributes.uv,M=s.length/3;for(let w=0;w<y.count;w++)s.push(y.getX(w),y.getY(w),y.getZ(w)),r.push(x.getX(w),x.getY(w),x.getZ(w)),a.push((m%dn+(2+P.getX(w)*(St-4))/St)/qa,1-(Math.floor(m/dn)+(2+(1-P.getY(w))*(kt-4))/kt)/mr);for(const w of p.index.array)o.push(M+w);p.dispose(),c++}function d(p,_,g,m,{yaw:b=0,radius:y=null,price:x=!1,stockKey:P=null}={}){const M=x?Hc(p):Ya.get(p);if(M==null||M<0)throw Error("Unknown Sakura label: "+p);const w=y?new Mt(y,y,m,16,1,!0,-1.3,2.6):new Gt(g,m),A=s.length;h(w,_,b,M),P&&l.push({key:P,start:A,end:s.length}),u.push({id:p,price:x,position:[..._],width:g,height:m})}function f(){const p=new ft;p.setAttribute("position",new Ve(s,3)),p.setAttribute("normal",new Ve(r,3)),p.setAttribute("uv",new Ve(a,2)),p.setIndex(o),p.computeBoundingSphere();const _=new He(p,Vc());_.name="Sakura branded packaging and shelf prices",_.userData.preserveMaterial=!0,_.userData.labelCount=c,_.userData.labels=u,i.add(_);const g=new dt;g.name="Sakura Showa advertisements",g.userData.sharedAsset=!0;for(const b of n){const y=new He(uM,fM(b));y.name=b.title,y.position.set(...b.position),y.rotation.y=b.yaw,g.add(y);const x=new at;x.position.set(...b.approach),x.name="Read "+b.title,i.add(x);const P=Sr.find(M=>M.id===b.id);e(x,x.name,()=>t("inspect",b.title,xi[b.id].line+" · "+P.name+" · ¥"+P.cost+`
Available here at Sakura. `+P.text),!0)}i.add(g);const m=p.attributes.position.array.slice();return{mesh:_,posters:g,labels:u,updateStock(b){const y=p.attributes.position.array;for(const x of l){const[P,M]=x.key.split(":"),w=Number(M)<(b[P]?.shelf??1/0);for(let A=x.start;A<x.end;A++)y[A]=w?m[A]:0}p.attributes.position.needsUpdate=!0}}}return{label:d,finish:f}}const zh=12,pM=new Set(["coffee","beer"]);function mM(i){const e=i.index.array;for(let n=0;n<e.length;n+=3){const s=e[n+1];e[n+1]=e[n+2],e[n+2]=s}const t=i.attributes.normal.array;for(let n=0;n<t.length;n++)t[n]=-t[n];return i}const Zo=new Map,yf=new $e({vertexColors:!0,roughness:.62}),gM={shape:"box",size:[.15,.18,.025]};function _M(i){if(i&&typeof i=="object")return{id:i.id,brand:i.brand,pack:i.pack,slot:i.cells.brand};const e=nf[i],t=sf.find(n=>n.key===i);return{id:i,brand:xi[i==="bun"?"buns":i]||xi.stock,pack:e?.pack||t?.pack||gM,slot:zc(i)}}function xM(i,{sides:e=zh}={}){const t=i&&typeof i=="object",n=t?i.id:i,s=e===zh?n:n+":"+e;if(!t&&Zo.has(s))return Zo.get(s);const r=[],a=[],{brand:o,pack:l,slot:c}=_M(i),[u,h,d]=l.size,f=(M,w,A=[0,0,0])=>{M.translate(...A);const S=new Le(w),v=new Float32Array(M.attributes.position.count*3);for(let C=0;C<v.length;C+=3)v.set(S.toArray(),C);M.setAttribute("color",new vt(v,3)),r.push(M)},p=(M,w,A,S,v)=>f(new wt(M,w,A),v,[0,S,0]),_=(M,w,A,S,v=M)=>f(new Mt(M,v,w,e),S,[0,A,0]),g=(M,w,A=0)=>{M.translate(0,w,A);const S=M.attributes.uv;for(let v=0;v<S.count;v++)S.setXY(v,(c%Ua+.025+S.getX(v)*.95)/qa,1-(Math.floor(c/Ua)+.025+(1-S.getY(v))*.95)/gf);a.push(M)},m=(M,w,A,S)=>{g(new Gt(M,w),S,A/2+.001),g(new Gt(M,w).rotateY(Math.PI),S,-A/2-.001)};if(l.shape==="bottle"){const M=l.colour,w=u/2,A=l.detail==="marble";_(w,.16,.08,M),_(.023,.035,.1775,M,w),A?_(.023,.044,.217,M):_(.023,.05,.22,M),_(.025,.018,.254,o.ink),A&&(_(.031,.026,.185,12902876,.034),_(.025,.006,.242,15329496)),g(new Mt(w+.001,w+.001,.123,e,1,!0,-Math.PI*.76,Math.PI*1.52),.085)}else if(l.shape==="can"){const M=u/2,w=h,A=w-.002,S=w+.002,v=M*.82,C=pM.has(n);f(new Mt(M,M,A-.006,e,1,!0),o.paper,[0,(A+.006)/2,0]),f(new Mt(M+.0015,M+.0015,.006,e,1,!0),11056045,[0,.003,0]),f(new Ha(M+.0015,e).rotateX(Math.PI/2),11056045,[0,0,0]),f(new ir(M,M+.0015,e).rotateX(-Math.PI/2),11056045,[0,.006,0]),f(new Mt(M+.0015,M+.0015,S-A,e,1,!0),13291720,[0,(A+S)/2,0]),f(new ir(v,M+.0015,e).rotateX(-Math.PI/2),13291720,[0,S,0]),f(new ir(M,M+.0015,e).rotateX(Math.PI/2),13291720,[0,A,0]),f(mM(new Mt(v,v,S-A,e,1,!0)),13291720,[0,(A+S)/2,0]);{const U=new Cc().absarc(0,0,v+.001,0,Math.PI*2);C&&U.holes.push(new Na().absarc(0,.01,.007,0,Math.PI*2,!0)),f(new Pc(U,e).rotateX(-Math.PI/2),13291720,[0,A,0])}C&&_(.02,.002,A-.0035,5265488),f(new vr(M*.79,.0014,3,e).rotateX(Math.PI/2),8951180,[0,A+.0014,0]),g(new Mt(M+.001,M+.001,w*.87,e,1,!0,-Math.PI*.8,Math.PI*1.6),w/2)}else if(l.shape==="cup"){const M=u/2,w=h;_(M,w,w/2,o.paper,M*.76),_(M+.003,.005,w+.002,o.ink),g(new Mt(M+.001,M*.76+.001,w*.9,e,1,!0,-Math.PI*.7,Math.PI*1.4),w/2)}else if(l.shape==="magazine"){const M=u,w=h,A=d;p(M,w,A,w/2,o.paper),m(M*.97,w*.95,A,w/2)}else if(l.shape==="newspaper"){const M=u,w=h,A=d;p(M,w,A,w/2,o.paper),g(new Gt(M*.95,A*.95).rotateX(-Math.PI/2),w+.001)}else if(l.shape==="carton")p(.093,.177,.093,.0885,o.paper),f(new Mt(0,.066,.055,4).rotateY(Math.PI/4),o.paper,[0,.2045,0]),p(.082,.013,.006,.237,o.ink),m(.086,.157,.093,.09);else if(l.shape==="tray"){const M=u,w=h,A=d;p(M,w*.62,A,w*.31,o.ink),p(M+.004,w*.42,A+.004,w*.79,o.paper),g(new Gt(M*.9,A*.86).rotateX(-Math.PI/2),w+.001),f(new wt(M*.03,.004,A*.9),o.accent,[M*.47,w+.002,0])}else if(l.shape==="wedge"){const A=new Mt(.082,.082,.052,3).rotateX(Math.PI/2).rotateZ(Math.PI);f(A,o.paper,[0,.082*.62,0]),g(new Gt(.082*1.05,.082*.78),.082*.66,.052/2+.001),g(new Gt(.082*1.05,.082*.78).rotateY(Math.PI),.082*.66,-.052/2-.001)}else if(l.shape==="foil-cup"){const M=u/2,w=h;_(M,w,w/2,o.paper,M*.72),_(M+.003,.004,w+.001,14208942),g(new Mt(M+.001,M*.72+.001,w*.82,e,1,!0,-Math.PI*.7,Math.PI*1.4),w/2)}else if(l.shape==="bag"){const M=u,w=h,A=d,S=new wt(M,w,A,1,4,1),v=S.attributes.position;for(let C=0;C<v.count;C++){const U=Math.abs(v.getY(C))/(w/2);v.setX(C,v.getX(C)*(1-.08*U)),v.setZ(C,v.getZ(C)*(1-.6*U**4))}S.computeVertexNormals(),f(S,o.paper,[0,w/2,0]),p(M*.9,.009,A*.42,w-.002,o.accent),p(M*.9,.009,A*.42,.007,o.accent),m(M*.88,w*.72,A,w/2)}else{const[M,w,A]=[u,h,d];if(l.detail==="pages"){const S=w*.92-.002,v=w*.92+.002,C=M*.92,U=(M-C)/2;p(M,S,A,S/2,o.paper),p(M,w-v,A,(w+v)/2,o.paper);for(const N of[-1,1])f(new wt(U,v-S,A),o.paper,[N*(C+U)/2,w*.92,0]);p(C,v-S,A+.001,w*.92,15657175)}else p(M,w,A,w/2,o.paper);m(M*.95,w*.89,A,w*.5),l.detail==="tissue-slot"&&p(.105,.0022,.018,w+.0011,16381932)}const b=Ql(r),y=Ql(a);[...r,...a].forEach(M=>M.dispose()),b.computeBoundingBox(),y.computeBoundingBox();const x=b.boundingBox.clone().union(y.boundingBox),P={body:b,art:y,bounds:x};return t||Zo.set(s,P),P}function vM(i){const e=xM(i),t=new dt;return t.name="Branded "+i,t.userData.sharedAsset=!0,t.add(new He(e.body,yf),new He(e.art,Vc())),t}function B1(){return[yf,Vc()]}const Ta=Object.freeze({"workshop-shell":{name:"Room shell, door and lights",position:[0,0,0],locked:!0},"electrical-workshop":{name:"The electrical workshop: benches, instruments, board and services",position:[0,0,0],locked:!0},"form3d-bench":{name:"Chin’s Form 3D printer in its rack",position:[0,0,0],locked:!0},"grid-converter":{name:"Frequency converter and step-up transformer",position:[0,0,0],locked:!0},"star-port":{name:"Star Port arcade cabinet",position:[-.98,0,3.21]},"workshop-sign":{name:"Workshop name board",position:[0,0,0],locked:!0}}),yM=i=>({id:i,asset:i,name:Ta[i].name,position:[...Ta[i].position],rotation:[0,0,0],scale:1,visible:!0,support:Ta[i].locked?"attached":"resting"}),bM=Object.freeze({height:2.7,depth:.34,bay:.9,shelves:7,plinth:.12,runs:[{wall:"back",at:-3.5,from:-4.2,to:4.2,labels:["Maps & Charts","Local Authors","Newspapers","Magazines","Ferry Reading","New in Paperback","Second-hand","Bargains · ¥100","Rare & Old"]},{wall:"east",at:4.2,from:-3.16,to:3,labels:["Island History","Sea & Boats","Travel","Nature","Cookery","Children’s","Picture Books"]},{wall:"west",at:-4.2,from:-3.16,to:1.5,labels:["Fiction","Mystery","Poetry","Classics","Essays"]}]}),fa=[7488829,4023920,11904619,5927240,13548436,6905989,9187114,3099243,14272930,4930092,10185530,7178874,14866109,3815994,11027759];function MM(i){if(typeof document>"u")return null;const e=document.createElement("canvas"),t=256,n=48;e.width=t,e.height=n*i.length;const s=e.getContext("2d");if(!s)return null;i.forEach((a,o)=>{s.fillStyle="#f2e8d0",s.fillRect(0,o*n,t,n),s.strokeStyle="#8a6a44",s.lineWidth=3,s.strokeRect(2,o*n+2,t-4,n-4),s.fillStyle="#3b2f25",s.font="bold 24px Georgia, serif",s.textAlign="center",s.textBaseline="middle",s.fillText(a,t/2,o*n+n/2,t-16)});const r=new ki(e);return r.colorSpace=Qe,r}function SM({room:i,collider:e,reg:t,action:n}){const s=new dt;s.name="Front-Row bookshop: floor-to-ceiling shelves",i.add(s);const r=bM,a=[],o=[],l=[],c=[];let u=11;const h=()=>(u=u*16807%2147483647)/2147483647,d=new Le,f=(v,C,U,N,F,V,B,te=0,G=0)=>{const se=new wt(v,C,U);te&&se.rotateZ(te),G&&se.rotateY(G),se.translate(N,F,V),d.set(B);const he=se.attributes.position.count,pe=new Float32Array(he*3),Ue=se.attributes.normal;for(let Ge=0;Ge<he;Ge++){const z=Ue.getY(Ge)>.7?new Le(15327174):d;pe[Ge*3]=z.r,pe[Ge*3+1]=z.g,pe[Ge*3+2]=z.b}se.setAttribute("color",new vt(pe,3)),a.push(se)},p=(v,C,U)=>{const N=new wt(...C);N.translate(...U),v.push(N)},_=Array.from({length:r.shelves},(v,C)=>r.plinth+C*(r.height-r.plinth-.14)/r.shelves);for(const v of r.runs){const C=v.wall==="back"?"x":"z",U=v.wall==="east"?-1:1,N=($,K,Q)=>C==="x"?[$,Q,v.at+K]:[v.at+U*K,Q,$],F=($,K,Q)=>C==="x"?[$,Q,K]:[K,Q,$],V=[],B=v.to-v.from,te=Math.max(1,Math.round(B/r.bay)),G=B/te,se=r.depth,he=r.height;p(l,F(B,.03,he),N((v.from+v.to)/2,.015,he/2)),p(o,F(B,se,r.plinth),N((v.from+v.to)/2,se/2,r.plinth/2)),p(o,F(B+.04,se+.05,.1),N((v.from+v.to)/2,(se+.05)/2,he-.05));for(let $=0;$<=te;$++)p(o,F(.035,se,he),N(v.from+$*G,se/2,he/2));for(const $ of _.slice(1))p(o,F(B,se-.02,.028),N((v.from+v.to)/2,se/2,$));for(let $=0;$<te;$++){const K=v.from+$*G+.03,Q=v.from+($+1)*G-.03;for(let oe=0;oe<_.length;oe++){const Ae=_[oe]+(oe?.014:0),j=(_[oe+1]??he-.1)-Ae-.03;let ne=K;const I=h()<.35?K+(Q-K)*(.2+h()*.6):null;for(;ne<Q-.02;){if(I!==null&&Math.abs(ne-I)<.02){const De=.2+h()*.06;for(let fe=0;fe<3+Math.floor(h()*3);fe++){const R=.03+h()*.015;f(...F(De,se*.7,R),...N(ne+De/2,se*.42,Ae+fe*.04+R/2),fa[Math.floor(h()*fa.length)])}ne+=De+.01;continue}const Se=.018+h()*.035,ae=Math.min(j,j*(.62+h()*.34)),xe=se*(.62+h()*.25);if(ne+Se>Q)break;const ue=ne+Se+.06>Q&&h()<.5?(C==="x"?-1:1)*U*.22:0;f(...F(Se,xe,ae),...N(ne+Se/2,xe/2+.02,Ae+ae/2),fa[Math.floor(h()*fa.length)],C==="x"?ue:0,0),ne+=Se+.002}}const Me=v.labels[$%v.labels.length];V.push([Me,(K+Q)/2])}const pe=MM(V.map(([$])=>$));V.forEach(([,$],K)=>{const Q=pe?new $e({map:pe,roughness:.9}):new $e({color:15919312}),Me=new Gt(.5,.09);if(pe){const Ae=Me.attributes.uv,j=V.length;for(let ne=0;ne<Ae.count;ne++)Ae.setY(ne,(j-1-K+Ae.getY(ne))/j)}const oe=new He(Me,Q);oe.name="Section card: "+V[K][0],oe.position.set(...N($,se+.031,he-.05)),oe.rotation.y=v.wall==="back"?0:v.wall==="east"?-Math.PI/2:Math.PI/2,s.add(oe)});const[Ue,,Ge]=N((v.from+v.to)/2,se/2,0),[Y,,z]=F(B,se,0);e(Ue,Ge,Y+.03,z+.03,he)}const g=new He(new Mt(.015,.015,6.1,10),new $e({color:13214042,roughness:.35,metalness:.6}));g.rotation.x=Math.PI/2,g.position.set(4.2-r.depth-.06,2.42,-.08),s.add(g);for(const v of[-3,2.85])p(c,[.06,.04,.04],[4.2-r.depth-.03,2.42,v]);const m=new dt;m.name="Library ladder",m.position.set(4.2-r.depth-.06,2.42,.95),s.add(m);const b=.26,y=2.5,x=new $e({color:8017202,roughness:.7});for(const v of[-.21,.21]){const C=new He(new wt(.045,y,.045),x);C.position.set(-Math.sin(b)*y/2,-Math.cos(b)*y/2,v),C.rotation.z=b,m.add(C)}for(let v=1;v<9;v++){const C=v/9,U=new He(new Mt(.014,.014,.42,8),x);U.rotation.x=Math.PI/2,U.position.set(-Math.sin(b)*y*C,-Math.cos(b)*y*C,0),m.add(U)}const P=new He(new vr(.03,.008,6,12,Math.PI),new $e({color:13214042,metalness:.6,roughness:.35}));P.position.set(0,.02,0),m.add(P),e(4.2-r.depth-.06-Math.sin(b)*y/2,.95,Math.sin(b)*y+.1,.5,2.4);const M=(v,C,U)=>{if(!v.length)return;const N=new He(Ql(v,!1),C);N.name=U,N.receiveShadow=!0,s.add(N),v.forEach(F=>F.dispose())};M(a,new $e({vertexColors:!0,roughness:.88}),"Books"),M(o,new $e({color:9071173,roughness:.75}),"Bookcase timber"),M(l,new $e({color:4930348,roughness:.8}),"Bookcase backs"),M(c,new $e({color:13214042,roughness:.35,metalness:.6}),"Ladder rail brackets");const w=new $e({color:3099196,roughness:.6,side:tn}),A=new $e({color:16773583,emissive:16766602,emissiveIntensity:1.6});for(const[v,C]of[[0,-2],[0,.4],[2.4,-1.4]]){const U=new He(new Mt(.006,.006,.45,6),w);U.position.set(v,2.52,C),s.add(U);const N=new He(new Rc(.2,.16,20,1,!0),w);N.position.set(v,2.24,C),s.add(N);const F=new He(new fr(.05,12,8),A);F.position.set(v,2.18,C),s.add(F);const V=new Nc(16767392,1.6,6,2);V.position.set(v,2.1,C),s.add(V)}const S=(v,C,U,N)=>{const F=new at;F.position.set(...v),s.add(F),t(F,C,()=>n("read",U,N),!0)};return S([3.6,1,-.4],"Browse the collected editions","Front-Row collected editions","Island histories, sea guides, cookery and children’s books from the floor to the ceiling: the reading copies, which stayed when the stock for sale went to Sakura. Nhung’s recommendations are still on paper slips tucked into the spines; the ladder runs along the rail for the top shelves."),S([-3.6,1,-1.2],"Browse fiction and poetry","Fiction, mystery and poetry",'Paperbacks two deep, the poetry in thin spines you have to tilt your head to read. A slip in one of them, in Nhung’s hand: "Read the third poem first."'),S([.6,1,-2.9],"Look along the back wall","Maps, papers and second-hand","Old sea charts rolled on the top shelf, the island’s papers bound by year, and a bay of second-hand books at ¥100 each."),s}const pa=new Map;function wM(i){return pf(i)?(pa.has(i)||pa.set(i,fetch(new URL("./assets/workshop/"+i+".json",document.baseURI||location.href)).then(e=>{if(!e.ok)throw Error("Could not load model");return e.json()}).catch(e=>{throw pa.delete(i),e})),pa.get(i)):Promise.reject(new Error("Unknown workshop model"))}function bf(i,e=13097935){const t=new dt;t.name="Form 3D · "+i.name;const n=new $e({color:e,roughness:.53,metalness:.08,flatShading:!0});for(const c of i.solids){const u=new ft;u.setAttribute("position",new Ve(c.mesh.vertices.flat(),3)),u.setIndex(c.mesh.faces.flat()),u.computeVertexNormals();const h=new He(u,n);h.name=c.name,t.add(h)}t.rotation.x=-Math.PI/2,t.updateMatrixWorld(!0);const s=new Jt().setFromObject(t),r=s.getSize(new L),a=s.getCenter(new L),o=1.1/Math.max(r.x,r.y,r.z);t.scale.setScalar(o),t.position.copy(a).multiplyScalar(-o);const l=new dt;return l.add(t),l}function z1(i,e){return{id:"print-"+i.id,kind:"printed-model",title:i.name,color:i.colour,meshData:e,note:"Examined the Form 3D "+i.name+".",pages:[[i.name,i.description+`

Thuan buys this for ¥`+i.price+" at Sakura Konbini."]]}}function TM({room:i,x:e,z:t}){const n=new dt;n.name="Form 3D printing machine",n.position.set(e,.91,t),i.add(n);const s=new Map,r=v=>(s.has(v)||s.set(v,new $e({color:v,roughness:.58})),s.get(v));function a(v,C,U,N){const F=new He(new wt(...C),r(N));return F.name=v,F.position.set(...U),n.add(F),F}a("Printer base",[1.02,.09,.49],[0,.045,0],5335147),a("Print bed",[.76,.025,.37],[0,.105,0],11647152);for(const v of[-.47,.47])a("Gantry upright",[.055,.78,.055],[v,.44,-.13],7703948);a("Gantry top",[1,.06,.08],[0,.85,-.13],5335147);const o=a("Moving print rail",[.94,.045,.045],[0,.25,-.1],11384492),l=a("Print head",[.14,.12,.12],[0,.24,0],13206873),c=a("Brass nozzle",[.026,.065,.026],[0,.155,0],14005371),u=new Ot({color:8826257}),h=new He(new wt(.14,.025,.02),u);h.name="Printer status lamp",h.position.set(.31,.06,.25),n.add(h);const d=new He(new Mt(.16,.16,.1,20),r(13097935));d.rotation.z=Math.PI/2,d.position.set(.6,.63,-.1),n.add(d);const f=document.createElement("canvas");f.width=512,f.height=96;const p=f.getContext("2d");p.fillStyle="#263a3d",p.fillRect(0,0,512,96),p.fillStyle="#e3e8d8",p.font="bold 38px monospace",p.textAlign="center",p.fillText("FORM 3D",256,63);const _=new ki(f);_.colorSpace=Qe;const g=new He(new Gt(.6,.11),new Ot({map:_}));g.position.set(-.09,.04,.251),n.add(g);const m=new dt;m.position.set(0,.3,.02),n.add(m);let b=!1,y=null,x=null,P=0,M=0,w=.2;const A=()=>{for(;m.children.length;){const v=m.children[0];v.traverse(C=>{C.geometry?.dispose(),C.material?.dispose()}),m.remove(v)}};function S(v,C=0){if(b)return;M+=C;const U=v.workshop.job,N=pf(U?.id||v.workshop.selected);if(N&&x!==N.id){x=N.id;const B=++P;wM(N.id).then(te=>{if(b||B!==P)return;A(),y=N.id;const G=bf(te,N.colour);G.scale.setScalar(.32),w=new Jt().setFromObject(G).getSize(new L).y,m.add(G)}).catch(()=>{})}const F=U&&U.remaining>0,V=U?1-U.remaining/N.seconds:1;o.position.y=.25+V*w,l.position.set(F?Math.sin(M*6)*.32:.37,o.position.y-.005,F?Math.sin(M*3)*.11:0),c.position.set(l.position.x,l.position.y-.09,l.position.z),d.rotation.x=F?M*1.5:d.rotation.x,m.visible=y===N?.id,m.scale.y=F?Math.max(.03,V):1,m.position.y=.12+w*m.scale.y/2,u.color.setHex(F?15184994:U?10413737:7576459)}return{group:n,update:S,dispose(){b=!0,P++}}}const ka=Object.freeze([{id:"B-WB-01",tag:"B-WB-01",title:"ESD workbench with instrument shelf 1800 x 800",group:"back",min:[-3,.007,-3.495],max:[-1.2,1.37,-2.685]},{id:"B-WB-02",tag:"B-WB-02",title:"HV test bench (insulated) 1200 x 750",group:"back",min:[1.9,.007,-3.495],max:[3.1,1.485,-2.735]},{id:"B-WB-03",tag:"B-WB-03",title:"Rework / soldering bench 1600 x 750",group:"west",min:[-4.195,.007,-2.5],max:[-3.43,1.37,-.9]},{id:"B-CAB-01",tag:"B-CAB-01",title:"Component drawer cabinet",group:"street",min:[-2.6,.007,2.985],max:[-2.04,.927,3.495]},{id:"B-CAB-01#1",tag:"B-CAB-01",title:"Component drawer cabinet",group:"street",min:[-2.04,.007,2.985],max:[-1.48,.927,3.495]},{id:"B-SHF-01",tag:"B-SHF-01",title:"Boltless steel shelving",group:"west",min:[-4.168,.007,3.06],max:[-3.233,1.807,3.495]},{id:"B-TRL-01",tag:"B-TRL-01",title:"Mobile tool trolley",group:"back",min:[-1.089,.007,-3.495],max:[-.411,.762,-3.025]},{id:"P-PC-01",tag:"P-PC-01",title:"Workstation PC tower",group:"street",min:[-2.822,.007,3.025],max:[-2.618,.479,3.495]},{id:"W-SNK-01",tag:"W-SNK-01",title:"Stainless sink unit with mixer",group:"street",min:[.899,.007,2.902],max:[1.501,1.158,3.495]},{id:"W-FD-01",tag:"W-FD-01",title:"Floor drain with trap",group:"floor",min:[1.492,-.222,2.53],max:[1.908,.008,2.77]},{id:"P-LDR-01",tag:"P-LDR-01",title:"Insulated step ladder (GRP)",group:"west",min:[-4.195,.007,2.46],max:[-3.925,1.22,2.94]},{id:"B-CHR-02",tag:"B-CHR-02",title:"Ergonomic high-back workshop chair",group:"back",min:[-2.378,.008,-2.741],max:[-1.722,1.212,-2.057]},{id:"B-CHR-01",tag:"B-CHR-01",title:"ESD swivel chair",group:"floor",min:[-3.419,.007,-2.196],max:[-2.82,1.017,-1.603]},{id:"E-MSB-01",tag:"E-MSB-01",title:"Workshop sub-distribution board",group:"east",min:[4.059,1.3,2.166],max:[4.195,1.725,2.534]},{id:"H-LTO-01",tag:"H-LTO-01",title:"Lockout / tagout padlock & hasp",group:"east",min:[4.15,1.3,1.935],max:[4.195,1.519,2.027]},{id:"T-NCV-01",tag:"T-NCV-01",title:"Non-contact voltage detector",group:"east",min:[4.177,1.401,2.677],max:[4.195,1.423,2.883]},{id:"H-FAK-01",tag:"H-FAK-01",title:"First aid kit (wall)",group:"east",min:[4.046,1.401,2.997],max:[4.195,1.667,3.343]},{id:"W-EYE-01",tag:"W-EYE-01",title:"Plumbed eyewash station (tempered)",group:"east",min:[3.9,.78,2.536],max:[4.194,1.289,2.963]},{id:"W-HTR-01",tag:"W-HTR-01",title:"Electric panel heater 1000 W",group:"east",min:[4.086,.152,1.002],max:[4.195,.548,1.798]},{id:"W-HTR-01#1",tag:"W-HTR-01",title:"Electric panel heater 1000 W",group:"west",min:[-4.195,.152,.752],max:[-4.086,.548,1.548]},{id:"W-WHR-01",tag:"W-WHR-01",title:"Under-sink water heater 10 L with drip tray",group:"street",min:[1.058,.125,3.087],max:[1.482,.744,3.413]},{id:"H-RHK-01",tag:"H-RHK-01",title:"Insulated rescue hook",group:"east",min:[4.014,.25,-2.539],max:[4.174,1.793,-2.461]},{id:"P-DIN-01",tag:"P-DIN-01",title:"DIN-rail control panel under test",group:"east",min:[4.117,1.05,-1.6],max:[4.195,1.55,-1]},{id:"E-ESP-01",tag:"E-ESP-01",title:"Emergency stop station",group:"back",min:[1.513,1.1,-3.495],max:[1.587,1.311,-3.381]},{id:"E-ESP-01#1",tag:"E-ESP-01",title:"Emergency stop station",group:"east",min:[3.863,1.3,3.381],max:[3.937,1.511,3.495]},{id:"H-FEX-01",tag:"H-FEX-01",title:"CO2 fire extinguisher 2 kg",group:"east",min:[3.887,.3,3.273],max:[4.013,.94,3.495]},{id:"P-BIN-01",tag:"P-BIN-01",title:"Louvred panel with parts bins",group:"street",min:[-2.49,1.58,3.296],max:[-1.59,2.18,3.495]},{id:"V-EXF-01",tag:"V-EXF-01",title:"Wall extract fan 150 mm",group:"west",min:[-4.195,2.2,-1.749],max:[-4.047,2.399,-1.551]},{id:"P-WSP-01",tag:"P-WSP-01",title:"Hook-up wire spool dispenser",group:"west",min:[-4.195,1.48,-1.606],max:[-3.975,1.62,-1.094]},{id:"E-EBB-01",tag:"E-EBB-01",title:"Earth bar & ESD common point ground",group:"back",min:[-2.891,.7,-2.755],max:[-2.509,.822,-2.643]},{id:"H-SMK-01",tag:"H-SMK-01",title:"Optical smoke detector",group:"ceiling",min:[.539,2.684,-.861],max:[.661,2.75,-.739]},{id:"W-SUP-01",tag:"W-SUP-01",title:"Ceiling supply air diffuser",group:"ceiling",min:[-2.099,2.748,.801],max:[-1.5,3.211,1.4]},{id:"W-SUP-01#1",tag:"W-SUP-01",title:"Ceiling supply air diffuser",group:"ceiling",min:[2.101,2.748,1.201],max:[2.7,3.211,1.799]},{id:"W-EXV-01",tag:"W-EXV-01",title:"Extract air valve 125",group:"ceiling",min:[-3.35,2.735,-1.85],max:[-3.15,2.885,-1.65]},{id:"W-EXV-01#1",tag:"W-EXV-01",title:"Extract air valve 125",group:"ceiling",min:[2.5,2.735,-3.1],max:[2.7,2.885,-2.9]},{id:"V-LUM-01",tag:"V-LUM-01",title:"LED linear ceiling luminaire 1200 mm",group:"ceiling",min:[-3.499,2.256,-2.489],max:[-2.301,2.749,-2.411]},{id:"V-LUM-01#1",tag:"V-LUM-01",title:"LED linear ceiling luminaire 1200 mm",group:"ceiling",min:[.001,2.256,-2.489],max:[1.198,2.749,-2.411]},{id:"V-LUM-01#2",tag:"V-LUM-01",title:"LED linear ceiling luminaire 1200 mm",group:"ceiling",min:[2.301,2.254,-2.489],max:[3.499,2.749,-2.411]},{id:"V-LUM-01#3",tag:"V-LUM-01",title:"LED linear ceiling luminaire 1200 mm",group:"ceiling",min:[-3.499,2.254,1.461],max:[-2.302,2.749,1.539]},{id:"V-LUM-01#4",tag:"V-LUM-01",title:"LED linear ceiling luminaire 1200 mm",group:"ceiling",min:[.001,2.256,1.461],max:[1.199,2.748,1.539]},{id:"V-LUM-01#5",tag:"V-LUM-01",title:"LED linear ceiling luminaire 1200 mm",group:"ceiling",min:[2.301,2.256,1.461],max:[3.499,2.749,1.539]},{id:"T-OSC-01",tag:"T-OSC-01",title:"Digital storage oscilloscope, 4 channel",group:"back",min:[-2.915,.908,-3.47],max:[-2.451,1.128,-2.899]},{id:"T-PRB-01",tag:"T-PRB-01",title:"Passive oscilloscope probe 10:1",group:"back",min:[-2.929,.908,-2.904],max:[-2.471,.94,-2.734]},{id:"P-BRD-01",tag:"P-BRD-01",title:"Breadboard prototype with jumpers",group:"back",min:[-2.362,.908,-2.837],max:[-2.198,.944,-2.783]},{id:"P-PCB-01",tag:"P-PCB-01",title:"PCBs & dev boards under work",group:"back",min:[-2.072,.907,-2.935],max:[-1.768,.948,-2.745]},{id:"B-WST-01",tag:"B-WST-01",title:"ESD wrist strap & coiled ground cord",group:"back",min:[-2.094,.907,-3.124],max:[-1.666,1.004,-2.977]},{id:"S-CUT-01",tag:"S-CUT-01",title:"Flush side cutters (ESD)",group:"back",min:[-1.801,.908,-2.809],max:[-1.659,.922,-2.71]},{id:"T-DMM-01",tag:"T-DMM-01",title:"Handheld digital multimeter, CAT III 1000 V",group:"back",min:[-1.651,.909,-3.164],max:[-1.487,1.096,-2.755]},{id:"P-MUG-01",tag:"P-MUG-01",title:"Coffee mug & coaster",group:"back",min:[-1.365,.907,-2.87],max:[-1.234,1.012,-2.771]},{id:"E-PSU-01",tag:"E-PSU-01",title:"Programmable linear DC power supply",group:"back",min:[-2.982,1.37,-3.495],max:[-2.678,1.539,-3.138]},{id:"T-AWG-01",tag:"T-AWG-01",title:"Function / arbitrary waveform generator",group:"back",min:[-2.585,1.37,-3.478],max:[-2.275,1.494,-3.162]},{id:"E-ELD-01",tag:"E-ELD-01",title:"DC electronic load",group:"back",min:[-2.179,1.37,-3.495],max:[-1.92,1.474,-3.073]},{id:"T-DMM-02",tag:"T-DMM-02",title:"Bench digital multimeter 6.5 digit",group:"back",min:[-1.814,1.37,-3.492],max:[-1.546,1.474,-3.146]},{id:"E-IST-01",tag:"E-IST-01",title:"Isolation transformer 1 kVA",group:"back",min:[1.893,.907,-3.495],max:[2.347,1.196,-3.083]},{id:"E-VAR-01",tag:"E-VAR-01",title:"Variable autotransformer (variac) 0-260 V",group:"back",min:[2.331,.909,-3.437],max:[2.669,1.097,-3.164]},{id:"E-DBT-01",tag:"E-DBT-01",title:"Series lamp current limiter",group:"back",min:[2.71,.908,-3.433],max:[3.01,1.084,-3.207]},{id:"E-BPR-01",tag:"E-BPR-01",title:"Bench power rail with 30 mA RCD",group:"back",min:[2.067,.908,-3.495],max:[2.895,.983,-3.337]},{id:"T-PRB-02",tag:"T-PRB-02",title:"High-voltage differential probe",group:"back",min:[2.173,.908,-3.197],max:[2.813,.943,-2.963]},{id:"E-BPR-01#1",tag:"E-BPR-01",title:"Bench power rail with 30 mA RCD",group:"west",min:[-4.195,.908,-1.765],max:[-4.037,.983,-.937]},{id:"S-DSP-01",tag:"S-DSP-01",title:"Desoldering pump",group:"west",min:[-3.533,.909,-1.198],max:[-3.507,.936,-.902]},{id:"S-MIC-01",tag:"S-MIC-01",title:"Stereo inspection microscope",group:"west",min:[-3.879,.909,-1.309],max:[-3.621,1.267,-1.091]},{id:"S-PCB-01",tag:"S-PCB-01",title:"PCB holder / vice",group:"west",min:[-3.649,.908,-1.655],max:[-3.51,1.057,-1.386]},{id:"S-CUT-01#1",tag:"S-CUT-01",title:"Flush side cutters (ESD)",group:"west",min:[-3.57,.908,-1.835],max:[-3.51,.922,-1.685]},{id:"S-FEX-01",tag:"S-FEX-01",title:"Bench fume extractor",group:"west",min:[-3.858,.909,-2.091],max:[-3.642,1.464,-1.628]},{id:"S-SRD-01",tag:"S-SRD-01",title:"Solder reel dispenser",group:"west",min:[-4.112,.909,-2.03],max:[-3.967,1.033,-1.89]},{id:"S-SLD-01",tag:"S-SLD-01",title:"Temperature-controlled soldering station",group:"west",min:[-3.771,.907,-2.344],max:[-3.529,1.111,-2.056]},{id:"S-MAG-01",tag:"S-MAG-01",title:"LED magnifier lamp",group:"west",min:[-4.175,.907,-2.5],max:[-3.505,1.411,-2.3]},{id:"S-SCR-01",tag:"S-SCR-01",title:"Insulated screwdriver set (1000 V)",group:"west",min:[-4.046,1.37,-2.349],max:[-3.994,1.635,-2.051]},{id:"P-MAN-01",tag:"P-MAN-01",title:"Manuals, wiring regs & notebook",group:"west",min:[-4.172,1.37,-1.753],max:[-3.868,1.462,-1.296]},{id:"P-MON-01",tag:"P-MON-01",title:"Dual monitors on desk arm",group:"street",min:[-2.658,.928,3.241],max:[-1.422,1.511,3.46]},{id:"P-KBM-01",tag:"P-KBM-01",title:"Keyboard & mouse",group:"street",min:[-2.321,.928,3.005],max:[-1.759,.96,3.195]},{id:"P-LAP-01",tag:"P-LAP-01",title:"Rugged laptop",group:"back",min:[-.824,.735,-3.452],max:[-.416,.991,-3.108]},{id:"S-STR-01",tag:"S-STR-01",title:"Automatic wire stripper",group:"back",min:[-.997,.734,-3.271],max:[-.923,.748,-3.049]},{id:"S-CRP-01",tag:"S-CRP-01",title:"Ratchet crimping tool",group:"back",min:[-.98,.734,-3.482],max:[-.899,.751,-3.238]},{id:"P-CDT-01",tag:"P-CDT-01",title:"Conduit & trunking offcuts",group:"west",min:[-4.195,1.698,3.135],max:[-2.981,1.737,3.465]},{id:"P-CTI-01",tag:"P-CTI-01",title:"Cable ties, sleeving & tape",group:"west",min:[-3.783,1.059,3.155],max:[-3.438,1.087,3.362]},{id:"P-CCL-01",tag:"P-CCL-01",title:"Coiled cable stock (stacked)",group:"west",min:[-4.08,.498,3.104],max:[-3.72,.832,3.456]},{id:"X-SHV-01#rack-back",tag:"X-SHV-01",title:"Instrument shelving 1000 (back wall, by the HV bench)",group:"storage",min:[3.12,0,-3.49],max:[4.12,2.012,-3.046]},{id:"T-LGA-01",tag:"T-LGA-01",title:"USB logic analyser",group:"storage",on:"rack-back",min:[3.166,1.02,-3.477],max:[3.365,1.034,-3.063]},{id:"T-PRB-03",tag:"T-PRB-03",title:"AC/DC current probe",group:"storage",on:"rack-back",min:[3.166,1.46,-3.313],max:[3.636,1.495,-3.227]},{id:"T-TIC-01",tag:"T-TIC-01",title:"Thermal imaging camera",group:"storage",on:"rack-back",min:[3.165,.58,-3.353],max:[3.245,.782,-3.187]},{id:"T-LCR-01",tag:"T-LCR-01",title:"LCR meter with Kelvin clips",group:"storage",on:"rack-back",min:[3.295,.58,-3.435],max:[3.496,.756,-3.105]},{id:"X-SHV-01#rack-east",tag:"X-SHV-01",title:"Instrument shelving 1600 (east wall)",group:"storage",min:[3.746,0,-.85],max:[4.19,2.012,.75]},{id:"T-CLM-01",tag:"T-CLM-01",title:"Clamp meter AC/DC 1000 A",group:"storage",on:"rack-east",min:[3.883,1.02,-.805],max:[4.057,1.277,-.555]},{id:"T-IRT-01",tag:"T-IRT-01",title:"Insulation resistance / installation tester",group:"storage",on:"rack-east",min:[3.851,1.46,-.836],max:[4.089,1.614,-.494]},{id:"T-VPT-01",tag:"T-VPT-01",title:"Two-pole voltage tester",group:"storage",on:"rack-east",min:[3.871,.58,-.845],max:[4.069,.611,-.535]},{id:"S-UCL-01",tag:"S-UCL-01",title:"Ultrasonic cleaner 2 L",group:"storage",on:"rack-east",min:[3.885,.58,-.524],max:[4.055,.719,-.326]},{id:"S-HAR-01",tag:"S-HAR-01",title:"Hot-air rework station",group:"storage",on:"rack-east",min:[3.839,1.02,-.504],max:[4.101,1.341,-.291]},{id:"X-SHV-01#rack-printer",tag:"X-SHV-01",title:"Printer rack 1200 (Chin’s Form 3D printer)",group:"storage",min:[2.02,0,2.866],max:[3.22,2.082,3.49]}]),fi=Object.freeze({path:"models/workshop/electrical-workshop.glb",benchTop:.9075,form3d:Object.freeze({x:2.62,z:3.18,printerZ:3.18}),converter:Object.freeze({x:-3.6,z:-3.22})}),Mf=Object.freeze({"E-MSB-01":["Workshop distribution board","The board Johansson drew to Swedish rules: a 40 A four-pole main switch, an RCD on every group and sixteen-amp breakers marked in Swedish. Tetsuo has added a second set of labels in katakana underneath, in pencil, “until I learn what säkring means”.","Tetsuo"],"B-WB-02":["High-voltage test bench","An insulated test bench behind its own guard, with a two-hand start and a lamp that says when the bench is live. Tetsuo tests the ferry’s shore-power leads here before they go back aboard.","Tetsuo"],"E-IST-01":["Insulation tester","Five hundred volts DC between each core and earth; a megohm is a pass. Tetsuo writes every reading in the repair book, the date first, the Swedish way: 1997-…","Tetsuo"],"E-VAR-01":["Variable transformer","A variac on the bench, for bringing an old radio up slowly so that its capacitors remember what they are for.","Tetsuo"],"T-OSC-01":["Oscilloscope","The trace shows the room’s own mains: fifty cycles a second, from a converter, on an island that runs at sixty. Chin calls the trace “the Swedish wave” and will not have it explained to him again.","Chin"],"B-WB-03":["Rework and soldering bench","A soldering station, a fume arm and a microscope over a dissipative mat. Chin builds the Form 3D printer’s spare boards here, slowly, with his tongue between his teeth.","Chin"],"W-EYE-01":["Plumbed eyewash","Tempered water to both eyes for fifteen minutes. The sign is in Swedish, Japanese and a drawing, which Chin says is the only one anybody reads.",null],"H-FEX-01":["Fire extinguisher","Carbon dioxide, for electrical fires, by the door where the rules want it. Checked every month; the tag says so in two scripts.",null],"W-SNK-01":["Sink and water heater","A stainless sink with a ten-litre heater under it, set to sixty degrees. Hot water at the tap, a Swedish rule Chin approves of entirely.",null],"X-SHV-01":["Instrument shelving","Steel shelving with every level labelled twice, in Swedish and in Tetsuo’s katakana. What is not in use goes back on its shelf at the end of the day: Johansson’s rule, which Chin calls “the Swedish tidiness” and secretly likes.","Tetsuo"],"H-LTO-01":["Lock-out station","Padlocks, tags and hasps. Isolate, lock, tag, prove it dead: the same four words on the wall in three languages.","Tetsuo"]}),EM=Object.freeze(Object.keys(Mf)),AM=`Minato’s mains come into the room at 200 V three-phase, 60 Hz. The room was drawn in Sweden for 400/230 V at 50 Hz, so the supply goes through a static frequency converter (60 Hz in, 50 Hz out) and a 25 kVA step-up transformer, Dyn11, which gives the neutral the Swedish board wants. The fan hums a little lower than everything else on the island.

“Every machine in here thinks it is in Sweden,” says Tetsuo. “The kettle does not care. The clock on the oscilloscope cares very much.”`;function RM(i=ka){const e=[];for(const t of i){if(t.group==="ceiling")continue;const[n,s,r]=t.min,[a,o,l]=t.max;s>1||o<.25||e.push({id:t.id,x:(n+a)/2,z:(r+l)/2,w:a-n+.03,d:l-r+.03,height:o})}return e}const CM=Object.freeze(RM());let Jo=null;function PM(){return Jo??=new Xa().loadAsync(wn(fi.path)).then(i=>{const e=Oc(i.scene.getObjectByProperty("isMesh",!0).material,{bands:3}),t=e.clone();t.emissive=new Le(16052710),t.emissiveIntensity=.55;const n=new Set(ka.filter(s=>s.group==="ceiling").map(s=>s.id));return i.scene.traverse(s=>{s.isMesh&&(s.material=s.name.startsWith("V-LUM-01")?t:e,s.castShadow=!n.has(s.name),s.receiveShadow=!0,s.userData.workshopModel=s.name)}),i.scene}).catch(i=>{throw Jo=null,i}),Jo}function $o(i,{w:e=512,h:t=192,bg:n="#e9e4d4",ink:s="#23302e"}={}){const r=document.createElement("canvas");r.width=e,r.height=t;const a=r.getContext("2d");a.fillStyle=n,a.fillRect(0,0,e,t),a.fillStyle=s,a.textAlign="center";const o=t/(i.length+1);i.forEach(([c,u,h],d)=>{a.font=(h?"bold ":"")+u+"px sans-serif",a.fillText(c,e/2,o*(d+1)+u*.35,e-24)});const l=new ki(r);return l.colorSpace=Qe,l}function IM({room:i,collider:e,reg:t,action:n,sound:s=()=>Kh.blip(100,"sine",.05)}){const{x:r,z:a}=fi.converter,o=new dt;o.name="Frequency converter and step-up transformer",o.position.set(r,0,a),i.add(o);const l=new Map,c=f=>(l.has(f)||l.set(f,new $e({color:f,roughness:.7,metalness:.15})),l.get(f)),u=(f,p,_,g)=>{const m=new He(new wt(...p),c(g));return m.name=f,m.position.set(..._),m.castShadow=m.receiveShadow=!0,o.add(m),m};u("Converter cabinet",[.5,1.7,.44],[-.3,.85,0],12173757),u("Converter plinth",[.52,.08,.46],[-.3,.04,0],3882814);for(let f=0;f<6;f++)u("Converter louvre",[.36,.018,.02],[-.3,.25+f*.05,.225],8226435);u("Converter display",[.2,.09,.02],[-.3,1.36,.225],2902852),u("Converter fan grille",[.26,.26,.02],[-.3,1.58,.225],6252646),u("Transformer plinth",[.54,.1,.46],[.3,.05,0],3882814),u("Transformer tank",[.44,.72,.3],[.3,.46,0],7309948);for(let f=0;f<5;f++)u("Cooling fin",[.03,.6,.08],[.13+f*.085,.44,.19],6256747),u("Cooling fin",[.03,.6,.08],[.13+f*.085,.44,-.19],6256747);for(let f=0;f<3;f++)u("LV bushing",[.045,.11,.045],[.18+f*.12,.875,.07],14275779),u("HV bushing",[.04,.08,.04],[.18+f*.12,.86,-.07],10181180);u("Cable up the wall",[.06,1.32,.06],[.3,1.55,-.2],2829616),u("Cable tray along the back wall",[7.6,.05,.2],[3.6+.3,2.25,-.13],9147537),u("Cable tray along the east wall",[.2,.05,5.7],[7.6+.1,2.25,2.85],9147537),u("Minato meter board",[.42,.56,.04],[-.3,2,-.2],13946296),u("Meter",[.14,.2,.08],[-.36,2.04,-.16],3095096);const h=(f,p,_,g)=>{const m=cf(new Ot({map:f}),p,_,{name:"Sign: supply corner"});return m.position.set(...g),o.add(m),m};h($o([["FREKVENSOMFORMARE",38,!0],["60 Hz → 50 Hz · 3 × 400/230 V",28],["周波数変換器",30,!0]]),.44,.17,[-.3,1.08,.235]),h($o([["TRANSFORMATOR 25 kVA Dyn11",30,!0],["200 V 60 Hz → 400/230 V 50 Hz",26],["昇圧変圧器 · JOHANSSON ELEKTRISKA",24]],{bg:"#f0e6c2"}),.42,.15,[.3,.66,.235]),h($o([["MINATO POWER & LIGHT",30,!0],["200 V 3φ 60 Hz · 引込口",26]],{bg:"#e4e0d6"}),.42,.15,[-.3,2.38,-.17]),e(r-.3,a,.55,.5,1.7),e(r+.3,a,.57,.5,.95);const d=new at;return d.name="Look at the frequency converter",d.position.set(r,1.1,a+.5),d.userData.workers=["Tetsuo"],i.add(d),t?.(d,d.name,()=>{try{s()}catch{}n?.("inspect","Frequency converter and transformer",AM)},!0),o}function LM({room:i,collider:e,reg:t,action:n}){const s=new dt;s.name="Electrical workshop (the owner’s library)",s.userData.sharedAsset=!0,i.add(s);for(const l of CM)e(l.x,l.z,l.w,l.d,l.height);const r=ka.filter(l=>l.tag==="V-LUM-01").map(l=>({x:(l.min[0]+l.max[0])/2,y:0,z:(l.min[2]+l.max[2])/2,radius:1.25})),a=lf(i,r,{color:15659775,strength:.18,name:"Luminaire light pool"});a.update(1);for(const l of EM){const c=ka.find(p=>p.tag===l);if(!c)continue;const[u,h,d]=Mf[l],f=new at;f.name="Look at the "+u.toLowerCase(),f.position.set((c.min[0]+c.max[0])/2,Math.min(1.25,Math.max(.6,(c.min[1]+c.max[1])/2)),(c.min[2]+c.max[2])/2),f.userData.workshopModel=c.id,d&&(f.userData.workers=[d]),i.add(f),t(f,f.name,()=>n("inspect",u,h),!0)}const o=typeof window>"u"||!window.document?Promise.resolve(!1):PM().then(l=>s.parent?(s.add(l.clone()),s.userData.ready=!0,!0):!1).catch(l=>(s.userData.loadError=!0,console.warn("Electrical workshop models unavailable",l),!1));return{holder:s,ready:o,pools:a,dispose(){a.group.parent?.remove(a.group),a.material.dispose()}}}const _s=Object.freeze({path:"models/workshop/workshop-lived-in.glb",surfaces:{wall:"graphics/workshop/workshop-wall.webp",floor:"graphics/workshop/workshop-floor.webp",ceiling:"graphics/workshop/workshop-ceiling.webp"},consoleBench:Object.freeze({x:.525,z:-3.19,w:1.68,d:.65,height:.9}),consoles:Object.freeze({x:.5,y:1,z:-2.72})}),Qo=Object.freeze({title:"Retro console repairs",text:"Tetsuo’s evening work: a Tanuki 16 with no picture (a dried-out capacitor on the video line, now swapped, colour bars on the old Ume Vision), a Minato Pocket with a torn screen ribbon, and on the shelf a Hoshizora SX whose lid sensor sticks, the Sato children’s Gekko 8 with a dead second pad, and Chin’s own Tanuki, tagged “do not sell”. Each one has a brown repair tag and a line on the whiteboard.",worker:"Tetsuo"});function NM(){const i=_s.consoleBench;return[{id:"LW-console-bench",x:i.x,z:i.z,w:i.w,d:i.d,height:i.height}]}const el=new Map;function tl(i,e,t,n=0,s=0){const r=i+"/"+e+"/"+t;if(el.has(r))return el.get(r);const a=new br().load(wn(i),void 0,void 0,()=>{});return a.colorSpace=Qe,a.wrapS=a.wrapT=fn,a.anisotropy=4,a.repeat.set(e,t),a.offset.set(n,s),a.userData.sharedAsset=!0,el.set(r,a),a}function DM(i,{width:e=8.4,depth:t=7,height:n=2.75}={}){const s=_s.surfaces,r=(u,h,d=16777215)=>{const f=Wa(new $e({color:d,map:u,roughness:h,metalness:0,dithering:!0}),1);return f.userData.keepPhysical=!0,f},a=r(tl(s.wall,1/4.2,1/n),.86),o=r(tl(s.floor,1/e,1/t,.5,.5),.7,12896189),l=r(tl(s.ceiling,1/2.4,1/2.4),.95);let c=0;return i.traverse(u=>{u.isMesh&&(u.name==="Workshop concrete floor"?(u.material=o,c++):u.name==="Timber ceiling"?(u.material=l,c++):(u.name==="Plaster rear wall"||u.name==="Side wall"||u.name==="Street wall")&&(u.material=a,c++))}),c}let nl=null;function UM(){return nl??=new Xa().loadAsync(wn(_s.path)).then(i=>(i.scene.traverse(e=>{if(!e.isMesh)return;const t=n=>Oc(n,{bands:n.map?"soft3":3});e.material=Array.isArray(e.material)?e.material.map(t):t(e.material),e.castShadow=e.name!=="LW-trunking"&&e.name!=="LW-exit-sign",e.receiveShadow=!0,e.userData.workshopModel=e.name}),i.scene)).catch(i=>{throw nl=null,i}),nl}function kM({room:i,collider:e}){const t=new dt;t.name="Workshop lived-in details",i.add(t);for(const s of NM())e?.(s.x,s.z,s.w,s.d,s.height);const n=typeof window>"u"||!window.document?Promise.resolve(!1):UM().then(s=>t.parent?(t.add(s.clone()),t.userData.ready=!0,!0):!1).catch(s=>(t.userData.loadError=!0,console.warn("Workshop details unavailable",s),!1));return{holder:t,ready:n}}function OM({site:i,room:e,reg:t,collider:n,action:s,exit:r,studioLayout:a=void 0}){let o=null,l=null,c=null;const u=[],h=new Map,d=i.industrialWorkshop?a===void 0?ja.layout:a:null;let f=null;const p=(...z)=>{f?f.solids.push(z):n(...z)},_=(...z)=>{f?f.prompts.push(z):t(...z)};function g(z){i.industrialWorkshop&&(f={id:z,before:new Set(e.children),solids:[],prompts:[]})}function m(){if(!f)return;const z=f;f=null;const $=Ta[z.id],K=d?d.objects.find(j=>j.id===z.id):yM(z.id),Q=new dt;Q.name="world-room:"+z.id,Q.userData.roomObject=z.id,Q.userData.worldRoomObject=z.id;for(const j of[...e.children])z.before.has(j)||(Q.add(j),j.position.sub(new L(...$.position)));e.add(Q),Q.position.fromArray(K?.position||$.position),Q.rotation.y=At.degToRad(K?.rotation[1]||0),Q.visible=!!K?.visible;const Me=[],oe=Math.cos(Q.rotation.y),Ae=Math.sin(Q.rotation.y);for(const[j,ne,I,Se,ae,xe]of z.solids){const ue=j-$.position[0],De=ne-$.position[2],fe={x:Q.position.x+ue*oe+De*Ae,z:Q.position.z-ue*Ae+De*oe,w:Math.abs(oe)*I+Math.abs(Ae)*Se,d:Math.abs(Ae)*I+Math.abs(oe)*Se,height:ae+Q.position.y,minY:(xe??0)+Q.position.y,owner:z.id};Me.push(fe),Q.visible&&n(fe.x,fe.z,fe.w,fe.d,fe.height,fe.minY)}if(Q.visible)for(const j of z.prompts)t(...j);h.set(z.id,{group:Q,colliders:Q.visible?Me:[]})}g("workshop-shell");const b=i.bookshop?Rb:i.industrialWorkshop?Ab:null;if(!b)return null;const{width:y,depth:x,doorX:P}=b,M=y/2,w=x/2;e.name=i.title+" interior";const A=jb(),S=A.material("timber",9597775),v=A.material("timber",5720119),C=A.material("plaster",14207921),U=A.material(i.industrialWorkshop?"concrete":"timber",i.industrialWorkshop?9606540:10191972),N=new Map,F=z=>(N.has(z)||N.set(z,new $e({color:z,roughness:.82})),N.get(z));function V(z,$,K,Q,Me=!1){const oe=new He(new wt(...$),typeof Q=="number"?F(Q):Q);return oe.name=z,oe.position.set(...K),oe.receiveShadow=!0,e.add(oe),Me&&p(K[0],K[2],$[0]+.03,$[2]+.03,K[1]+$[1]/2),oe}function B(z,$,K,Q,Me,oe){const Ae=new at;return Ae.name=$,Ae.position.set(...z),e.add(Ae),oe&&(Ae.userData.workers=[oe]),_(Ae,$,K==="exit"?r:()=>s(K,Q,Me),!0),Ae}function te(z,$,K,Q=1.5){const Me=document.createElement("canvas");Me.width=512,Me.height=160;const oe=Me.getContext("2d");oe.fillStyle="#e6d7b7",oe.fillRect(0,0,512,160),oe.fillStyle="#3d4942",oe.textAlign="center",oe.font="bold 36px serif",oe.fillText(z,256,65,480),oe.font="21px sans-serif",oe.fillText($,256,120,480);const Ae=new ki(Me);Ae.colorSpace=Qe;const j=cf(new Ot({map:Ae}),Q,.44,{name:"Sign: "+z});j.position.set(...K),e.add(j)}function G(z,$,K,Q,Me=.48,oe=.9){V(z,[Q,.1,Me],[$,oe-.05,K],S,!0);for(const Ae of[-Q/2+.08,Q/2-.08])V(z+" leg",[.07,oe-.1,Me-.1],[$+Ae,(oe-.1)/2,K],v)}function se(z,$,K=0){const Q=new dt;Q.position.set(z,0,$),Q.rotation.y=K,e.add(Q);const Me=(oe,Ae)=>{const j=new He(new wt(...oe),S);j.position.set(...Ae),Q.add(j)};Me([.43,.08,.43],[0,Vt.seat-.04,0]),Me([.43,.45,.06],[0,Vt.seat+.22,.19]);for(const oe of[-.16,.16])for(const Ae of[-.16,.16])Me([.045,Vt.seat-.08,.045],[oe,(Vt.seat-.08)/2,Ae]);return p(z,$,.48,.48,.96),Q}V(i.industrialWorkshop?"Workshop concrete floor":"Fitted timber floor",[y+.16,.12,x+.16],[0,-.06,0],U),V("Plaster rear wall",[y+.16,2.75,.12],[0,1.375,-w-.06],C);for(const z of[-M-.06,M+.06])V("Side wall",[.12,2.75,x+.24],[z,1.375,0],C);for(const[z,$]of[[-M,P-.52],[P+.52,M]])$>z&&V("Street wall",[$-z,2.75,.12],[(z+$)/2,1.375,w+.06],C);V("Door lintel",[1.04,.22,.12],[P,2.64,w+.06],v),V("Timber ceiling",[y+.16,.12,x+.16],[0,2.81,0],C);for(const z of[-w,w])V("Wall skirting",[y,.14,.08],[0,.1,z],v);for(const z of[-M,M])V("Wall skirting",[.08,.14,x],[z,.1,0],v);const he=Gb(e,{name:i.id+"-inside-door",width:1});he.group.position.set(P,0,w-.02),he.group.rotation.y=Math.PI,B(b.exit,"Exit to "+(i.bookshop?"Main Street":"the street"),"exit");const pe=P<0?Math.min(M-.65,P+2):Math.max(-M+.65,P-1.8);V("Window surround",[1.08,1.22,.06],[pe,1.75,w-.02],v);const Ue=new $e({color:7571582,emissive:13086326,emissiveIntensity:.2,roughness:.5});V("Street window",[.96,1.1,.025],[pe,1.75,w-.065],Ue);for(const z of[-.46,0,.46])V("Window joinery",[.04,1.1,.04],[pe+z,1.75,w-.09],v);const Ge=new $e({color:15983805,emissive:16766619,emissiveIntensity:.8});if(!i.industrialWorkshop)for(const z of[-y*.25,y*.25])V("Ceiling strip",[.14,.055,Math.min(1.1,x*.5)],[z,2.7,0],Ge);e.add(new dy(16771792,7828581,1.35));const Y=new Nc(16767908,i.industrialWorkshop?.55:1.35,8,2);if(Y.position.set(0,2.35,0),e.add(Y),i.industrialWorkshop&&DM(e,{width:y,depth:x}),m(),i.bookshop){SM({room:e,collider:p,reg:_,action:s}),G("Bookselling counter",-2.55,2.12,1.65,.55,Vt.serviceCounter),V("Brass till",[.25,.19,.22],[-3.05,Vt.serviceCounter+.095,2.12],5466205),B([-2.55,1,2.12],"Read the note on the counter","read","A note on the counter","“The books and the stationery are at Sakura Shōten now. The reading copies stay: please put each one back in its place. The paper is ¥80, the paperbacks ¥300; the tin is by the till. Surgery is 9–12 and 2–5 at the town hall. Nhung”","Nhung");const z=B([-1.85,1,2.12],"Buy newspaper · ¥80","buy","Evening newspaper",{cost:80,item:"Evening newspaper",text:"Nhung’s small town paper, a page of harbour news and corrections, printed at the back bench in the evening. You leave ¥80 in the tin by the till."});z.userData.npcInteraction=!1,G("Newspaper and book wrapping desk",-2.55,-2.84,2.45,.5,Vt.table),V("Wrapping paper roll",[.65,.11,.22],[-2.7,Vt.table+.055,-2.84],13153427),V("Evening newspaper proofs",[.48,.025,.36],[-2,Vt.table+.0125,-2.84],15854296),B([-1.65,1,-2.55],"Read the editor’s proofs","read","Editor’s desk","Corrections and harbour reports for the next edition, in Nhung’s hand.","Nhung"),G("New arrivals display",1.62,-2.84,4,.5,Vt.table);for(let Q=0;Q<12;Q++)V("New and second-hand books",[.22,.11,.32],[.1+Q%6*.53,Vt.table+.055+Math.floor(Q/6)*.13,-2.84],[8473662,5072488,10785383][Q%3]);const $=B([-1.4,1,2.12],"Buy a second-hand paperback · ¥300","buy","Second-hand paperback",{cost:300,item:"Second-hand paperback",text:"One of the last of the shop’s second-hand paperbacks, wrapped in brown paper from the roll; ¥300 in the tin by the till."});$.userData.npcInteraction=!1,G("Reading table",2.15,.4,1.45,.8,Vt.table),B([1.4,1,-2.45],"Look at the last of the display","read","What is left on the display","A sea adventure, an island history and a well-loved poetry collection, each with one of Nhung’s slips in it. New books come in through Sakura now: ask Thuan at the till.","Nhung"),B([2.15,1,.4],"Browse the local history books","read","Local history reading table","Reading copies stay in the shop. Please return each book to its marked place.");const K=se(-3.7,2.85,Math.PI/2);K.userData.seat={position:[-3.7,0,2.85],stand:[-3.02,0,2.95],surfaceY:Vt.seat,eyeY:1.12,yaw:Math.PI/2,pitch:0,front:.22},K.userData.npcInteraction=!1,_(K,"Sit in the reading chair",()=>s("seat","Reading chair","A quiet chair beside the window. Read for a while, with the harbour outside."),!0),te("FRONT-ROW BOOKS","THE TOWN PAPER · READING COPIES",[0,2.42,-1.4],2.6)}else if(i.industrialWorkshop){g("electrical-workshop"),l=LM({room:e,collider:p,reg:_,action:s}),c=kM({room:e,collider:p}),B([_s.consoles.x,_s.consoles.y,_s.consoles.z],"Look at the console repairs","read",Qo.title,Qo.text,Qo.worker),B([-2.1,1,-2.85],"Complete the airport radio service","island-repair"),B([-2.6,1.4,-3.15],"Tune workshop radio","radio","Workshop radio","Tetsuo has restored the tuner on the instrument shelf. Harbour weather and late-night music come through clearly, at fifty cycles a second.","Tetsuo"),B([4,1.5,2],"Read the electrical safety checklist","read","Workshop safety checklist","Before work on anything: disconnect it, secure it against reconnection (lock and tag), prove it dead with a tested tester (live, dead, live), earth and short-circuit it where needed, and screen off live parts nearby. In Swedish, in Japanese and in Tetsuo’s pencil: the same five steps."),m(),g("form3d-bench"),o=TM({room:e,x:fi.form3d.x,z:fi.form3d.printerZ}),o.group.rotation.y=Math.PI,B([fi.form3d.x,1.25,fi.form3d.printerZ-.35],"Use Form 3D printer","workshop","Form 3D printer",null,"Chin"),m(),g("grid-converter"),IM({room:e,collider:p,reg:_,action:s}),m(),g("star-port"),V("Star Port cabinet",[.6,1.48,.47],[-.98,.74,w-.29],4931917,!0),V("Star Port screen",[.46,.43,.028],[-.98,1.09,w-.545],3428183);const z=B([-.98,1,w-.57],"Play Star Port","arcade","Star Port");z.userData.npcInteraction=!1,m(),g("workshop-sign"),te("CHIN & TETSUO ELECTRICAL","SWEDISH STANDARD · 400/230 V 50 Hz",[0,2.2,-w+.3],3.65)}return m(),i.industrialWorkshop&&a===void 0&&df({room:e,collider:n}),{...b,workshopObjects:h,ready:l?Promise.all([l.ready,c?.ready]).then(([z])=>z):Promise.resolve(!0),livedIn:c,compact:!0,workshop:o,electrical:l,owned:u,ownedUpdate:z=>{u.forEach($=>$.update(z))},dispose:()=>{u.forEach(z=>z.dispose()),l?.dispose()}}}const H1=Object.freeze(Object.defineProperty({__proto__:null,buildCompactShop:OM},Symbol.toStringTag,{value:"Module"})),FM=[["14 September 1997","Harbour maintenance notice"],["14 September 1997","The evening deliveries"],["12 September 1997","A letter from Nam Phuoc"]],BM=["The Venture","The Gallows Years","Kings of Bengal","The Poppy","The Watchman’s Daughter","The Engine Room"],zM=[["THE VENTURE","The rain has not let up in three days. At the waterside inn, a young sailor watches the clerk put away his pen. A berth is available. The price of passage is work."],["THE GALLOWS YEARS","The old captain keeps his coat on by the fire. Nobody asks him about the rope marks. He has come to hear whether the packet ship made harbour before the storm."],["KINGS OF BENGAL","Between the cargo columns somebody has pressed a flower. The accounts say nothing about it. The flower says nothing about the accounts."],["THE POPPY","A boat waits at the river steps. Its owner counts the bundles once, then again. On the other bank, the morning market has begun."],["THE WATCHMAN’S DAUGHTER","She carries a white bowl through the crowded lane. It was her father’s. In a new city, it is useful to know the weight of one familiar thing."],["THE ENGINE ROOM","The watch changes at four. A hand rests on the bearing housing; the new engineer listens before he touches a tool. Above them, the harbour lights drift past."]],Sf=[...BM.map((i,e)=>({id:e?"book"+(e+1):"book",title:i,kind:"book",place:"Nhung’s bookshop · display shelf",pos:e?[5.5,1.1+e*.08,21.2]:[5.25,1.12,19.5],color:[6504246,4546144,6575925,7423543,4279897,5594690][e],note:"Read "+i+".",pages:[[i,"Nhung’s reading copy. Please return it to the display shelf."],zM[e],["BOOKMARK","A faded ferry ticket marks this page. On the back: “Meet me after the last boat.”"]]})),{id:"cv",title:"NILS JOHANSSON · MARINE SERVICE FOLIO",kind:"folio",place:"Harbour office · Quayside",pos:[-6.05,1.02,-35],color:14603707,note:"Found Johansson’s marine service folio.",pages:[["MARINE SERVICE",`Nils Johansson · Visiting engineer

Diesel machinery, pumps, controls and workshop measurements.

Leave a written fault report with the harbour office. Record what happened, when it happened and which checks have already been made.`],["DAILY RECORD · 14 SEPTEMBER 1997",`06:40 — fishing boat cooling-water pump
09:10 — workshop instrument check
13:00 — harbour winch inspection
16:30 — collect replacement seals

A blue pencil underlines the last entry twice.`]]},...FM.map(([i,e],t)=>({id:["bligh","discipline","vietnam"][t],title:e,kind:"paper",place:t===2?"Harbour notice board":"Evening Press · paper rack",pos:t===2?[5.6,1.4,-37.3]:[-5.4,1.2,-.4-t*1.25],color:14207920,note:"Read "+e+".",pages:[[e,i+`

`+["The outer pier remains open to pedestrians. Keep the mooring lanes clear. Return borrowed tools before the office closes.","The press has bundled the evening edition. Deliver one parcel to the Harbour Line terminal and two to the general store.",`Dear Nils,
The rain arrived before breakfast. The sewing machine is behaving itself. I have put the last length of blue cloth aside. Write when you reach the next harbour.`][t]]]})),{id:"journal",title:"Evening edition",kind:"paper",place:"Harbour notice board",pos:[5.5,1.25,-37.7],color:13288874,note:"Read the evening edition.",pages:[["Minato Nippo · 14 SEPTEMBER 1997",`Local baseball: Harbour 3, Mountain 2.
The harbour office remains staffed through the night.
Harbour Line: check the terminal timetable for day and night services.
A ginger cat has been seen near the ramen stall.`]]},{id:"keychain",title:"Brass key tag",kind:"keychain",place:"Chin’s pattern bench",pos:[-6.2,1.12,-5],color:10455638,note:"Inspected Chin’s brass key tag.",pages:[["KEY TAG","The stamping reads COLD STORE. The key is missing."]]},{id:"stepwise",title:"Workshop calculator",kind:"calculator",place:"Instruments · drafting bench",pos:[5.2,1.06,-10],color:4482132,note:"Checked the workshop calculator.",pages:[["MEASUREMENT NOTES",`1. Record the known values.
2. Keep the units consistent.
3. Estimate the answer before calculating.
4. Check the result.`]]},...[["github","Workshop parts ledger","Seals, belts, bearings and four pencils."],["linkedin","Service certificates","Inspection stamps and neatly folded carbon copies."],["etsy","Parcel for Sato","Household goods, wrapped in brown paper."],["wordpress","Airmail envelope","A letter from Nam Phuoc. The stamp has been carefully kept."]].map(([i,e,t],n)=>({id:i,title:e,kind:n===1?"paper":"parcel",place:"Wall delivery shelf · east lane",pos:[6.65,1.04+n%2*.65,10.4+Math.floor(n/2)*.85],color:10849122,note:"Found "+e+".",pages:[[e,t+`

14 September 1997`]]})),{id:"model",title:"Johansson Town · 1:40",kind:"model",place:"Chin’s workshop",pos:[-6.2,1.12,-3.6],color:7495748,note:"Chin: “Don’t drop it. We’re inside.”",pages:[["JOHANSSON TOWN","A scale model of the old shopping street. 1:40. Handle with care."]]}],HM=[["14 September 1997","Harbour maintenance notice"],["14 September 1997","The evening deliveries"],["12 September 1997","A letter from Nam Phuoc"]],VM=["The Venture","The Gallows Years","Kings of Bengal","The Poppy","The Watchman’s Daughter","The Engine Room"],GM=[["THE VENTURE","The rain has not let up in three days. At the waterside inn, a young sailor watches the clerk put away his pen. A berth is available. The price of passage is work."],["THE GALLOWS YEARS","The old captain keeps his coat on by the fire. Nobody asks him about the rope marks. He has come to hear whether the packet ship made harbour before the storm."],["KINGS OF BENGAL","Between the cargo columns somebody has pressed a flower. The accounts say nothing about it. The flower says nothing about the accounts."],["THE POPPY","A boat waits at the river steps. Its owner counts the bundles once, then again. On the other bank, the morning market has begun."],["THE WATCHMAN’S DAUGHTER","She carries a white bowl through the crowded lane. It was her father’s. In a new city, it is useful to know the weight of one familiar thing."],["THE ENGINE ROOM","The watch changes at four. A hand rests on the bearing housing; the new engineer listens before he touches a tool. Above them, the harbour lights drift past."]];[...VM.map((i,e)=>({id:e?"book"+(e+1):"book",title:i,kind:"book",place:"Nhung’s bookshop · display shelf",pos:e?[5.5,1.1+e*.08,21.2]:[5.25,1.12,19.5],color:[6504246,4546144,6575925,7423543,4279897,5594690][e],note:"Read "+i+".",pages:[[i,"Nhung’s reading copy. Please return it to the display shelf."],GM[e],["BOOKMARK","A faded ferry ticket marks this page. On the back: “Meet me after the last boat.”"]]})),...HM.map(([i,e],t)=>({id:["bligh","discipline","vietnam"][t],title:e,kind:"paper",place:t===2?"Harbour notice board":"Evening Press · paper rack",pos:t===2?[5.6,1.4,-37.3]:[-5.4,1.2,-.4-t*1.25],color:14207920,note:"Read "+e+".",pages:[[e,i+`

`+["The outer pier remains open to pedestrians. Keep the mooring lanes clear. Return borrowed tools before the office closes.","The press has bundled the evening edition. Deliver one parcel to the Harbour Line terminal and two to the general store.",`Dear Nils,
The rain arrived before breakfast. The sewing machine is behaving itself. I have put the last length of blue cloth aside. Write when you reach the next harbour.`][t]]]})),...[["github","Workshop parts ledger","Seals, belts, bearings and four pencils."],["linkedin","Service certificates","Inspection stamps and neatly folded carbon copies."],["etsy","Parcel for Sato","Household goods, wrapped in brown paper."],["wordpress","Airmail envelope","A letter from Nam Phuoc. The stamp has been carefully kept."]].map(([i,e,t],n)=>({id:i,title:e,kind:n===1?"paper":"parcel",place:"Wall delivery shelf · east lane",pos:[6.65,1.04+n%2*.65,10.4+Math.floor(n/2)*.85],color:10849122,note:"Found "+e+".",pages:[[e,t+`

14 September 1997`]]}))];function WM(i,e,t=1){const n=document.createElement("canvas");n.width=1024*t,n.height=1440*t;const s=n.getContext("2d");s.scale(t,t),s.fillStyle="#eee4cd",s.fillRect(0,0,1024,1440),s.strokeStyle="#a4916f",s.lineWidth=3,s.strokeRect(36,36,952,1368);let r=100;const a=(u,h,d)=>{s.font=h;for(const f of u.split(`
`)){let p="";for(const _ of f.split(" ")){const g=(p?p+" ":"")+_;s.measureText(g).width>840&&p?(s.fillText(p,90,r),r+=d,p=_):p=g}s.fillText(p,90,r),r+=d}};s.fillStyle="#29454a",a(i,"bold 46px Georgia",56),r+=35,s.fillStyle="#30372e";let o=34;function l(u){s.font=u+"px Georgia";let h=0;for(const d of e.split(`
`)){let f="";h++;for(const p of d.split(" ")){const _=(f?f+" ":"")+p;f&&s.measureText(_).width>840?(h++,f=p):f=_}}return h}for(;o>22&&r+l(o)*o*1.35>1310;)o-=2;a(e,o+"px Georgia",o*1.35),s.font="22px monospace",s.fillStyle="#6c705f",s.fillText("THE OFFICE OF NILS JOHANSSON",90,1370);const c=new ki(n);return c.colorSpace=Qe,c.anisotropy=4,c}function Et(i,e,t,n){const s=new He(new wt(...e),new $e({color:n,roughness:.78}));return s.position.set(...t),s.castShadow=!0,s.receiveShadow=!0,i.add(s),s}function Hh(i,e,t,n,s){const r=new He(new vr(e,t,8,24),new $e({color:s,roughness:.4,metalness:.4}));return r.position.set(...n),i.add(r),r}function XM(i,{pageScale:e=1}={}){const t=new dt;if(t.name="content-"+i.id,i.kind==="shop-good"){const l=vM(i.productId||i.id);return l.scale.setScalar(4.5),t.add(l),t.userData.reader={setPage(){},next(){},open(){},flip(){},update(){},get page(){return 1}},t}const n=new He(new Gt(.7,.98),new Ot({side:tn}));n.position.set(0,0,.065),t.add(n);let s=0,r=0;const a=l=>{s=Math.max(0,Math.min(i.pages.length-1,l));const c=n.material.map;n.material.map=WM(...i.pages[s],e),n.material.needsUpdate=!0,c?.dispose()};a(0);const o=new dt;if(o.position.x=-.37,t.add(o),i.kind==="book"||i.kind==="folio"){Et(t,[.78,1.07,.1],[0,0,0],i.color),Et(t,[.7,.98,.09],[0,0,.018],14537657);const l=Et(o,[.77,1.07,.022],[.385,0,.09],i.color);if(l.name="folding-cover",Et(o,[.055,1.07,.026],[.08,0,.11],i.kind==="folio"?3892616:11178072),i.id==="book"){const c=new He(new fr(.065,12,8),new $e({color:12689772}));c.scale.set(1.4,.65,.25),c.position.set(.39,.27,.114),o.add(c),Et(o,[.025,.1,.018],[.44,.33,.11],12689772),Et(o,[.13,.016,.018],[.49,.38,.11],12689772)}}else if(i.kind==="keychain"){n.visible=!1;const l=Et(t,[.68,.88,.08],[0,0,0],i.color);l.material.transparent=!0,l.material.opacity=.65,l.material.roughness=.25,Hh(t,.09,.014,[0,.32,.06],10927540),Hh(t,.16,.02,[0,.49,0],10332584),Et(t,[.69,.006,.087],[0,-.14,0],12440773)}else if(i.kind==="printed-model")n.visible=!1,t.add(bf(i.meshData,i.color));else if(i.kind==="calculator"){Et(t,[.8,1.14,.18],[0,0,-.09],i.color),n.scale.set(.8,.32,1),n.position.y=.34;for(let l=0;l<20;l++)Et(t,[.12,.1,.055],[-.27+l%4*.18,-.06-Math.floor(l/4)*.1,.035],l%4===3?10980699:12961713)}else if(i.kind==="model"){n.visible=!1,Et(t,[1.25,.1,1.5],[0,-.4,0],7626049),Et(t,[.22,.015,1.35],[0,-.335,0],5267040);for(let u=0;u<8;u++){const h=u%2?.35:-.35,d=-.52+Math.floor(u/2)*.32;Et(t,[.3,.22,.23],[h,-.21,d],u%2?10320733:7570810);const f=Et(t,[.34,.06,.28],[h,-.06,d],4279892);f.rotation.z=u%2?.08:-.08}Et(t,[.95,.012,.22],[0,-.33,-.61],5405574);const l=new He(new Mt(.79,.79,1,32,1,!0),new En({color:11849674,transparent:!0,opacity:.12,roughness:.08,depthWrite:!1,side:tn}));l.position.y=.1,t.add(l);const c=new He(new fr(.79,24,12,0,Math.PI*2,0,Math.PI/2),l.material);c.scale.y=.35,c.position.y=.6,t.add(c)}else i.kind==="parcel"?(Et(t,[.8,1.06,.3],[0,0,-.1],i.color),Et(t,[.025,1.08,.32],[.26,0,-.1],14800053),Et(t,[.81,.025,.32],[0,-.32,-.1],14800053),n.scale.set(.75,.7,1)):Et(t,[.71,.99,.008],[0,0,.055],i.color);return t.userData.reader={setPage:a,next:l=>{a(s+l),r=.22},open:()=>o.rotation.y=-Math.PI*.92,flip:()=>{i.kind==="folio"?(a(1-s),r=.22):i.kind==="book"?o.rotation.y=o.rotation.y?0:-Math.PI*.92:t.rotation.y+=Math.PI},update:l=>{r=Math.max(0,r-l),n.rotation.y=Math.sin(r/.22*Math.PI)*.65},get page(){return s+1}},t}const Cs={frontrow:{...Object.fromEntries(["book","book2","book3","book4","book5","book6"].map((i,e)=>[i,{pos:[-2.3+e*.31,1.6,-.86],upright:!0}])),bligh:{pos:[0,.95,-.91]},discipline:{pos:[.36,.95,-.91]},vietnam:{pos:[.72,.95,-.91]},wordpress:{pos:[1.09,.95,-.91]},journal:{pos:[-1.75,.95,.7]}},form3d:{keychain:{pos:[-1.97,.96,-.87]},model:{pos:[-.54,.99,-.87],scale:.3,upright:!0},stepwise:{pos:[.93,.96,-.99]},github:{pos:[1.23,.96,-1.1],scale:.18},etsy:{pos:[1.97,.96,-.91],scale:.18}},office:{cv:{pos:[1.95,1.145,-2.64],scale:.32},linkedin:{pos:[-.12,.97,-2.7],scale:.28}}},Vh=[-.46,-.23,0,.23,.46],jM=Object.fromEntries(Object.entries(Cs.form3d).map(([i,e],t)=>[i,{...e,pos:[fi.form3d.x+Vh[t%Vh.length],.49+(e.pos[1]-.9),fi.form3d.z]}]));Object.freeze(Cs);const wf=Object.freeze({...Object.fromEntries(["book","book2","book3","book4","book5","book6"].map((i,e)=>[i,{pos:[-3.84,1.6,-1.4+e*.18],upright:!0}])),bligh:{pos:[-1.65,.96,-3.12]},discipline:{pos:[-1.65,.97,-2.92]},vietnam:{pos:[-2.35,.96,2.12]},wordpress:{pos:[-2,.96,2.12]},journal:{pos:[-2.7,.96,2.12]},keychain:{pos:[3.7,.96,-.48]},model:{pos:[3.7,1,0],scale:.3,upright:!0},stepwise:{pos:[1.5,.97,-3.02]},github:{pos:[3.7,.96,.65],scale:.18},etsy:{pos:[3.7,.96,1.3],scale:.18}}),Tf=Sf.map(i=>{const e=Object.keys(Cs).find(t=>Cs[t][i.id]);return{...i,get siteId(){return e},get place(){return this.siteId==="frontrow"?"Front-Row Books · Main Street":this.siteId==="form3d"?"Dock Electrical & Repair Workshop · western quay":"Johansson Harbour Office · quay"}}});function qM({site:i,room:e,register:t,onInspect:n,onAction:s}){const r=i.bookshop?Object.fromEntries(Object.entries(wf).filter(([o])=>Object.hasOwn(Cs.frontrow,o))):i.industrialWorkshop?jM:Cs[i.id]||{},a=new Map;for(const[o,l]of Object.entries(r)){const c=Sf.find(d=>d.id===o);if(!c)continue;const u={...c,place:i.title,pos:l.pos},h=XM(u,{pageScale:.5});h.position.set(...l.pos),h.rotation.x=l.upright?0:-Math.PI/2+.12,h.scale.setScalar(l.scale??.24),e.add(h),h.userData.npcInteraction=!1,t(h,o==="stepwise"&&s?"Use StepWise calculator":"Lift "+u.title,()=>o==="stepwise"&&s?s("stepwise"):n(u),!0),a.set(o,h)}return{items:Tf,objects:a}}const V1=Object.freeze(Object.defineProperty({__proto__:null,BUSINESS_CONTENT_CATALOGUE:Tf,COMBINED_CONTENT:wf,buildBusinessContent:qM},Symbol.toStringTag,{value:"Module"}));export{Oc as $,cl as A,Jt as B,Le as C,_y as D,In as E,vc as F,dt as G,dy as H,vM as I,Rc as J,Ql as K,Ac as L,Ot as M,Ft as N,yc as O,qt as P,Sn as Q,p1 as R,o1 as S,Tt as T,vt as U,L as V,a1 as W,Kh as X,Df as Y,Xa as Z,wn as _,Qe as a,ti as a$,$n as a0,Vb as a1,Ea as a2,Gb as a3,Cc as a4,Pc as a5,jl as a6,s1 as a7,ft as a8,Ri as a9,Nf as aA,A1 as aB,lf as aC,I1 as aD,yv as aE,Gd as aF,U1 as aG,ff as aH,pf as aI,k1 as aJ,Sr as aK,b1 as aL,wM as aM,z1 as aN,FM as aO,XM as aP,Sf as aQ,xi as aR,nf as aS,sf as aT,xp as aU,sM as aV,Jl as aW,ze as aX,vp as aY,ty as aZ,Wa as a_,Fh as aa,i1 as ab,Uf as ac,jh as ad,xr as ae,br as af,Wd as ag,u1 as ah,_r as ai,Mn as aj,r1 as ak,Wt as al,xt as am,ml as an,xM as ao,wv as ap,qd as aq,Ds as ar,y1 as as,zc as at,Ua as au,qa as av,gf as aw,Vc as ax,Lt as ay,Gh as az,Cn as b,KM as b$,Kt as b0,je as b1,Ni as b2,bd as b3,Li as b4,c1 as b5,Iy as b6,Qn as b7,fs as b8,g1 as b9,Na as bA,l1 as bB,Ob as bC,Xd as bD,T1 as bE,E1 as bF,of as bG,rf as bH,af as bI,Wh as bJ,Nv as bK,cf as bL,Bd as bM,Mv as bN,Ld as bO,Xy as bP,S1 as bQ,Id as bR,Sc as bS,En as bT,ZM as bU,Cf as bV,Ja as bW,P1 as bX,R1 as bY,C1 as bZ,jb as b_,uy as ba,mi as bb,Zh as bc,rc as bd,d1 as be,n1 as bf,QM as bg,Zx as bh,Cp as bi,JM as bj,t1 as bk,qM as bl,qb as bm,Yb as bn,OM as bo,Rd as bp,mv as bq,nn as br,Tf as bs,$M as bt,e1 as bu,x1 as bv,fn as bw,Fd as bx,f1 as by,D1 as bz,Yf as c,w1 as c0,M1 as c1,Bb as c2,kb as c3,gi as c4,Pn as c5,jd as c6,kd as c7,ma as c8,If as c9,Xh as ca,Ed as cb,Pd as cc,_v as cd,Mc as ce,md as cf,_1 as cg,py as ch,Es as ci,m1 as cj,Kb as ck,Yo as cl,N1 as cm,rM as cn,fM as co,B1 as cp,O1 as cq,F1 as cr,Dv as cs,h1 as ct,Bf as cu,YM as cv,v1 as cw,L1 as cx,H1 as cy,V1 as cz,_i as d,et as e,He as f,Gt as g,xd as h,Fe as i,At as j,at as k,Ln as l,Nc as m,$e as n,Mt as o,wt as p,Vt as q,ki as r,fr as s,Zt as t,Ha as u,ir as v,tn as w,ie as x,vr as y,Ve as z};
