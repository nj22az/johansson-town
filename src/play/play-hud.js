/**
 * The island game loop's HUD: the objective chip with its compass arrow, the level badge, reward toasts, the level-up
 * and keepsake cards, and the stamp card / journal panel. Plain DOM, no three.js; styled by play-hud.css.
 *
 * It keeps to the quiet HUD's ruling (src/ui/quiet-hud.js, the owner, 20 October 2026: "this nice picture is almost
 * ruined by the ui"): two small translucent pieces at the top right, which dim with html.hud-idle and vanish with
 * html.hud-photo like the rest; the cards and toasts are short, leave on their own and never take focus or block play.
 *
 * Motion follows docs/ANIMATION-STANDARD.md, "The game's screens": 100–400 ms from a small fixed scale, ease out for
 * what arrives and ease in for what leaves, reduced motion respected, nothing makes the player wait. The durations
 * below are that scale (the CSS custom properties in play-hud.css carry the same numbers).
 *
 * Feeding it: call setObjective({text,distance,bearing}) every frame or at a few hertz (it only touches the DOM when
 * the rounded text or the arrow's angle actually change); setProgress(progressView(progress)) when points change;
 * showAward(result,{points,reason}) with what progress.award() returned; setStamps / setErrands / setAchievements when
 * those lists change (or just before openJournal()).
 */

/** The fixed timing scale (ms). ANIMATION-STANDARD "The game's screens"; timing-calibration's Fast/Normal/Slow. */
export const PLAY_MOTION=Object.freeze({
 fast:150,    // micro feedback: the progress bar's tick, button presses
 normal:250,  // toast and journal entrance (notifications-toasts: enter 200–300 ms; modals-dialogs: 250–350 ms)
 slow:350,    // a card's entrance, the progress bar filling
 exit:200,    // everything that leaves (toast exit 150–250 ms, modal exit 200 ms: "faster out")
 toastStay:3500, // notifications-toasts: auto-dismiss 3000–5000 ms
 cardStay:4500,  // a level-up or keepsake card: long enough to read its unlock, then it goes by itself
});

const ICONS={
 pin:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6-5.6-6-10.5A6 6 0 0 1 18 10.5C18 15.4 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="10.5" r="2.2" fill="currentColor"/></svg>',
 errand:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M4 8.5 12 13l8-4.5M12 13v7" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
 stamp:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 2"/><path d="m8.5 12.2 2.4 2.4 4.6-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 heart:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="currentColor"/></svg>',
 arrow:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 19 19l-7-3.6L5 19z" fill="currentColor"/></svg>',
 book:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5v13c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 6v13" stroke="currentColor" stroke-width="2"/></svg>',
 close:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
};

/** "here" within reach, "25 m", "140 m", "1.2 km", "" for no distance. Rounded so the chip does not flicker every frame. */
export function formatDistance(metres){
 const m=Number(metres);
 if(!Number.isFinite(m)||m<0)return '';
 if(m<4)return 'here';
 if(m<100)return `${Math.max(5,Math.round(m/5)*5)} m`;
 if(m<1000)return `${Math.round(m/10)*10} m`;
 return `${(Math.round(m/100)/10).toFixed(1)} km`;
}

const fmt=n=>Math.max(0,Math.floor(Number(n)||0)).toLocaleString('en-GB');

/**
 * Builds the play HUD under `root` (default the body). Options:
 * - onAcceptErrand(id): an errand's Accept button was pressed.
 * - onJournal(open): the journal opened or closed (the game can pause walking while it is open).
 * - journalKey: the KeyboardEvent.code that toggles the journal ('KeyJ'); null for none.
 * - currency: {name,glyph} shown in toasts (progress.js CURRENCY).
 * - schedule / cancel / reducedMotion: for tests (setTimeout, clearTimeout, matchMedia otherwise).
 */
/** Take a node out of the page (also where the DOM is a minimal stand-in without remove(), as in the node boot test). */
const detach=n=>{if(!n)return;if(typeof n.remove==="function")n.remove();else n.parentNode?.removeChild?.(n);};
export function createPlayHud({doc=globalThis.document,root=doc?.body,onAcceptErrand=()=>{},onSetAsideErrand=()=>{},onJournal=()=>{},
 journalKey='KeyJ',currency={name:'Kukuru',glyph:'♥'},schedule=(fn,ms)=>setTimeout(fn,ms),cancel=id=>clearTimeout(id),
 reducedMotion}={}){
 const el=(tag,cls,attrs={})=>{const e=doc.createElement(tag);if(cls)e.className=cls;for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e;};
 const text=(e,t)=>{if(e.textContent!==t)e.textContent=t;};
 const timers=new Set();
 const later=(fn,ms)=>{const id=schedule(()=>{timers.delete(id);fn();},ms);timers.add(id);return id;};
 const media=typeof globalThis.matchMedia==='function'?globalThis.matchMedia('(prefers-reduced-motion: reduce)'):null;
 const reduced=()=>reducedMotion!==undefined?!!reducedMotion:!!media?.matches;
 const exitMs=()=>reduced()?0:PLAY_MOTION.exit;

 const host=el('div','play-hud',{id:'playHud'});
 if(reduced())host.classList.add('play-reduced');

 // --- the strip: objective chip and level badge (top right) ---
 const strip=el('div','play-strip');
 const objective=el('div','play-objective',{id:'playObjective',role:'status','aria-live':'off'});
 objective.hidden=true;
 const objIcon=el('span','play-objective-icon',{'aria-hidden':'true'});objIcon.innerHTML=ICONS.pin;
 const objText=el('span','play-objective-text');
 const objDist=el('span','play-objective-distance');
 const compass=el('span','play-compass',{'aria-hidden':'true'});compass.innerHTML=ICONS.arrow;
 objective.append(objIcon,objText,objDist,compass);

 const badge=el('button','play-badge',{id:'playBadge',type:'button','aria-haspopup':'dialog','aria-controls':'playJournal','aria-expanded':'false'});
 const badgeLevel=el('span','play-badge-level');
 const badgeTitle=el('span','play-badge-title');
 const bar=el('span','play-bar',{'aria-hidden':'true'});const barFill=el('span','play-bar-fill');bar.append(barFill);
 badge.append(badgeLevel,badgeTitle,bar);
 strip.append(objective,badge);

 // --- toasts and cards ---
 const toasts=el('div','play-toasts',{id:'playToasts',role:'status','aria-live':'polite'});
 const cards=el('div','play-cards',{id:'playCards','aria-live':'polite'});

 // --- the journal ---
 const backdrop=el('div','play-journal-backdrop',{id:'playJournalBackdrop'});
 backdrop.hidden=true;
 const journal=el('section','play-journal',{id:'playJournal',role:'dialog','aria-modal':'true','aria-labelledby':'playJournalTitle'});
 const head=el('header','play-journal-head');
 const headText=el('div','play-journal-heading');
 const jTitle=el('h2','play-journal-title',{id:'playJournalTitle'});jTitle.textContent='Island journal';
 const jLevel=el('p','play-journal-level');
 const jBar=el('span','play-bar play-bar-wide',{role:'progressbar','aria-valuemin':'0','aria-valuemax':'100','aria-valuenow':'0','aria-label':'Progress to the next level'});
 const jBarFill=el('span','play-bar-fill');jBar.append(jBarFill);
 headText.append(jTitle,jLevel,jBar);
 const closeBtn=el('button','play-journal-close',{type:'button','aria-label':'Close journal'});closeBtn.innerHTML=ICONS.close;
 head.append(headText,closeBtn);

 const tabs=el('div','play-tabs',{role:'tablist','aria-label':'Journal pages'});
 const pages={};const tabButtons={};
 for(const [id,label] of [['stamps','Stamp card'],['errands','Errands'],['keepsakes','Keepsakes']]){
  const t=el('button','play-tab',{type:'button',role:'tab',id:`playTab-${id}`,'aria-controls':`playPage-${id}`,'aria-selected':'false',tabindex:'-1'});
  t.textContent=label;tabs.append(t);tabButtons[id]=t;
  const p=el('div','play-page',{role:'tabpanel',id:`playPage-${id}`,'aria-labelledby':`playTab-${id}`});p.hidden=true;pages[id]=p;
 }
 const body=el('div','play-journal-body');
 body.append(pages.stamps,pages.errands,pages.keepsakes);
 journal.append(head,tabs,body);
 backdrop.append(journal);

 host.append(strip,toasts,cards,backdrop);
 root?.append?.(host);

 // --- state ---
 let objKey='',angleKey=null,progKey='',open=false,page='stamps',returnFocus=null,destroyed=false;
 let stampKey='',errandKey='',keepKey='';
 const toastQueue=[],liveToasts=[],cardQueue=[];let liveCard=null;

 // ---------- objective ----------
 function setObjective({text:t='',distance,bearing,icon='pin'}={}){
  const label=String(t||'');
  const dist=formatDistance(distance);
  const key=`${icon}|${label}|${dist}`;
  if(key!==objKey){
   objKey=key;
   objective.hidden=!label;
   host.classList.toggle('has-objective',!!label);
   objIcon.innerHTML=ICONS[icon]||ICONS.pin;
   objective.dataset.icon=icon;
   text(objText,label);
   text(objDist,dist?`· ${dist}`:'');
   objDist.hidden=!dist;
   objective.setAttribute('aria-label',dist?`${label}, ${dist}`:label);
  }
  const b=Number(bearing);
  compass.hidden=!Number.isFinite(b)||dist==='here';
  if(Number.isFinite(b)){
   // Quantised to 2 degrees: the arrow turns smoothly enough and the style is not rewritten every frame.
   const deg=Math.round((b*180/Math.PI)/2)*2;
   if(deg!==angleKey){angleKey=deg;compass.style.transform=`rotate(${deg}deg)`;}
  }
 }
 function clearObjective(){setObjective({text:''});angleKey=null;}

 // ---------- level badge ----------
 function setProgress({level=1,title='',points=0,into=0,span=0}={}){
  const frac=span>0?Math.min(1,Math.max(0,into/span)):1;
  const key=`${level}|${title}|${points}|${Math.round(frac*1000)}`;
  if(key===progKey)return;progKey=key;
  text(badgeLevel,`Lv ${level}`);
  text(badgeTitle,title);
  const scale=`scaleX(${frac.toFixed(3)})`;
  barFill.style.transform=scale;jBarFill.style.transform=scale;
  const toNext=span>0?`${fmt(span-into)} ${currency.name} to level ${level+1}`:'Top level';
  badge.setAttribute('aria-label',`Level ${level}, ${title}. ${toNext}. Open the island journal`);
  text(jLevel,`Level ${level} · ${title} · ${fmt(points)} ${currency.name}`);
  jBar.setAttribute('aria-valuenow',String(Math.round(frac*100)));
  jBar.setAttribute('aria-valuetext',toNext);
 }

 // ---------- toasts ----------
 const MAX_TOASTS=3;
 function toast(opts){
  const o=typeof opts==='string'?{text:opts}:opts||{};
  const pts=Math.floor(Number(o.points)||0);
  const words=[pts>0?`+${fmt(pts)} ${currency.name}`:'',o.reason||o.text||''].filter(Boolean).join(' · ');
  if(!words)return;
  toastQueue.push({words,kind:o.kind||(pts>0?'reward':'note')});
  pumpToasts();
 }
 function pumpToasts(){
  while(!destroyed&&liveToasts.length<MAX_TOASTS&&toastQueue.length){
   const {words,kind}=toastQueue.shift();
   const t=el('div',`play-toast play-toast-${kind}`);
   const i=el('span','play-toast-icon',{'aria-hidden':'true'});i.innerHTML=kind==='reward'?ICONS.heart:ICONS.stamp;
   const w=el('span','play-toast-text');w.textContent=words;
   t.append(i,w);toasts.append(t);liveToasts.push(t);
   later(()=>leaveToast(t),PLAY_MOTION.toastStay);
  }
 }
 function leaveToast(t){
  t.classList.add('leaving');
  later(()=>{detach(t);const n=liveToasts.indexOf(t);if(n>=0)liveToasts.splice(n,1);pumpToasts();},exitMs());
 }

 // ---------- cards (level-up, keepsake) ----------
 function levelUp({from,to,title,unlocks=[]}={}){if(to)cardQueue.push({type:'level',from,to,title,unlocks});pumpCards();}
 function achievement({name,description='',reward=0}={}){if(name)cardQueue.push({type:'keepsake',name,description,reward});pumpCards();}
 function pumpCards(){
  if(destroyed||liveCard||!cardQueue.length)return;
  const c=cardQueue.shift();
  const card=el('section',`play-card play-card-${c.type}`,{role:'status'});
  const kicker=el('p','play-card-kicker');
  const h=el('h3','play-card-title');
  const p=el('p','play-card-text');
  if(c.type==='level'){
   kicker.textContent=`Level ${c.to}`;h.textContent=c.title||'';
   p.textContent='The island knows you a little better.';
   card.append(kicker,h,p);
   if(c.unlocks?.length){
    const ul=el('ul','play-card-unlocks');
    for(const u of c.unlocks){const li=el('li');const b=el('b');b.textContent=u.name||u.id;const s=el('span');s.textContent=u.description||'';li.append(b,s);ul.append(li);}
    card.append(ul);
   }
  }else{
   kicker.textContent=c.reward?`Keepsake · +${fmt(c.reward)} ${currency.name}`:'Keepsake';
   h.textContent=c.name;p.textContent=c.description;card.append(kicker,h,p);
  }
  const ok=el('button','play-card-ok',{type:'button','aria-label':'Dismiss'});ok.textContent='OK';
  card.append(ok);
  cards.append(card);
  const entry={card,timer:null,gone:false,leave:null};liveCard=entry;
  const leave=()=>{
   if(entry.gone)return;entry.gone=true;
   if(entry.timer!==null){cancel(entry.timer);timers.delete(entry.timer);}
   card.classList.add('leaving');
   later(()=>{detach(card);if(liveCard===entry)liveCard=null;pumpCards();},exitMs());
  };
  entry.leave=leave;
  entry.timer=later(leave,c.type==='level'?PLAY_MOTION.cardStay+1000:PLAY_MOTION.cardStay);
  card.addEventListener('click',leave);
 }
 /** Dismisses the card on screen (a controller button, say). */
 function dismissCard(){liveCard?.leave?.();}

 /** Everything progress.award() (or recordStat / visitDay) returned, shown at once. */
 function showAward(result,{points,reason}={}){
  if(!result)return;
  const pts=points??result.added;
  if(pts>0||reason)toast({points:pts,reason});
  for(const a of result.newAchievements||[])achievement(a);
  if(result.levelUp)levelUp(result.levelUp);
 }
 /** A generic game event: {type:'reward'|'toast'|'levelUp'|'achievement', ...}. Other modules can emit these. */
 function handle(ev){
  if(!ev||typeof ev!=='object')return;
  if(ev.type==='reward'||ev.type==='toast')toast(ev);
  else if(ev.type==='levelUp')levelUp(ev);
  else if(ev.type==='achievement')achievement(ev);
  else if(ev.type==='award')showAward(ev.result,ev);
 }

 // ---------- journal ----------
 function selectPage(id,focus=false){
  if(!pages[id])return;page=id;
  for(const [k,t] of Object.entries(tabButtons)){
   const on=k===id;t.setAttribute('aria-selected',on?'true':'false');t.setAttribute('tabindex',on?'0':'-1');
   t.classList.toggle('active',on);pages[k].hidden=!on;
  }
  if(focus)tabButtons[id].focus?.();
 }
 for(const [id,t] of Object.entries(tabButtons))t.addEventListener('click',()=>selectPage(id,true));

 function setStamps(list=[]){
  const items=Array.isArray(list)?list:[];
  const key=items.map(s=>`${s.id}:${s.collected?1:0}:${s.quarter}`).join(',');
  if(key===stampKey)return;stampKey=key;
  pages.stamps.textContent='';
  const got=items.filter(s=>s.collected).length;
  const sum=el('p','play-page-summary');sum.textContent=items.length?`${got} of ${items.length} stamps collected`:'No stamps yet. Look for stamp stands at the landmarks.';
  pages.stamps.append(sum);
  const quarters=new Map();
  for(const s of items){const q=String(s.quarter||'Island');if(!quarters.has(q))quarters.set(q,[]);quarters.get(q).push(s);}
  for(const [q,list] of quarters){
   const sec=el('section','play-quarter');
   const h=el('h3','play-quarter-title');const done=list.filter(s=>s.collected).length;
   h.textContent=`${q} · ${done}/${list.length}`;
   if(done===list.length)sec.classList.add('complete');
   const grid=el('ul','play-stamp-grid',{'aria-label':`${q} stamps`});
   for(const s of list){
    const li=el('li',`play-stamp${s.collected?' collected':''}`,{'aria-label':`${s.name}${s.collected?', collected':', not yet collected'}`});
    const face=el('span','play-stamp-face',{'aria-hidden':'true'});
    if(s.collected&&typeof s.drawFace==='function'){
     const size=64,ratio=Math.min(3,globalThis.devicePixelRatio||1);
     const c=el('canvas');c.width=size*ratio;c.height=size*ratio;
     const ctx=c.getContext?.('2d');
     if(ctx){try{ctx.scale?.(ratio,ratio);s.drawFace(ctx,size);}catch{/* a broken face leaves an empty ring, not a broken journal */}}
     face.append(c);
    }
    const name=el('span','play-stamp-name');name.textContent=s.name||'';
    li.append(face,name);grid.append(li);
   }
   sec.append(h,grid);pages.stamps.append(sec);
  }
 }

 const errandDetails=new Map();
 function setErrands(list=[]){
  const items=Array.isArray(list)?list:[];
  const state=e=>e.state||(e.done?'done':e.accepted?'active':'available');
  const key=items.map(e=>`${e.id}:${state(e)}:${e.title}:${e.points}`).join(',');
  const describe=e=>[e.detail||(e.from&&e.to?`${e.from} to ${e.to}`:''),e.points?`${fmt(e.points)} ${currency.name}`:'',e.briskLabel||(e.brisk?'brisk bonus':'')].filter(Boolean).join(' · ');
  // Keep the focused action mounted when only the stage or seconds change.
  if(key===errandKey){
   for(const e of items){
    const d=errandDetails.get(e.id),text=describe(e);
    if(d&&d.textContent!==text)d.textContent=text;
   }
   return;
  }
  errandKey=key;errandDetails.clear();
  pages.errands.textContent='';
  if(!items.length){const p=el('p','play-page-summary');p.textContent='No errands today. Check back tomorrow.';pages.errands.append(p);return;}
  const ul=el('ul','play-errands');
  for(const e of items){
   const st=state(e);
   const li=el('li',`play-errand play-errand-${st}`);
   const txt=el('div','play-errand-text');
   const b=el('b');b.textContent=e.title||'';
   const d=el('span');d.textContent=describe(e);errandDetails.set(e.id,d);
   txt.append(b,d);li.append(txt);
   if(st==='available'){
    const btn=el('button','play-accept',{type:'button','aria-label':`Accept: ${e.title||'errand'}`});btn.textContent='Accept';
    btn.addEventListener('click',()=>onAcceptErrand(e.id));li.append(btn);
   }else if(st==='active'){
    const s=el('span','play-errand-state');s.textContent='On your way';
    const btn=el('button','play-set-aside',{type:'button','aria-label':`Set aside: ${e.title||'errand'}`});btn.textContent='Set aside';
    btn.addEventListener('click',()=>onSetAsideErrand(e.id));li.append(s,btn);
   }else{
    const s=el('span','play-errand-state');s.textContent='Delivered';li.append(s);
   }
   ul.append(li);
  }
  pages.errands.append(ul);
 }

 function setAchievements(list=[]){
  const items=Array.isArray(list)?list:[];
  const key=items.map(a=>`${a.id}:${a.earned?1:0}`).join(',');
  if(key===keepKey)return;keepKey=key;
  pages.keepsakes.textContent='';
  const sum=el('p','play-page-summary');sum.textContent=`${items.filter(a=>a.earned).length} of ${items.length} keepsakes`;
  const ul=el('ul','play-keepsakes');
  for(const a of items){
   const li=el('li',`play-keepsake${a.earned?' earned':''}`,{'aria-label':`${a.name}, ${a.earned?'earned':'not yet'}. ${a.description||''}`});
   const i=el('span','play-keepsake-icon',{'aria-hidden':'true'});i.innerHTML=a.earned?ICONS.heart:ICONS.stamp;
   const t=el('div');const b=el('b');b.textContent=a.name||'';const s=el('span');s.textContent=a.description||'';t.append(b,s);
   li.append(i,t);ul.append(li);
  }
  pages.keepsakes.append(sum,ul);
 }

 /** The focusable controls in the open journal, in order (for Tab trapping and a controller's d-pad). */
 const focusables=()=>[closeBtn,tabButtons[page],...(pages[page].querySelectorAll?.('button')||[])].filter(b=>b&&!b.disabled);

 function openJournal(which){
  if(destroyed)return;
  if(which&&pages[which])selectPage(which);else selectPage(page);
  if(open)return;open=true;
  returnFocus=doc.activeElement||null;
  backdrop.hidden=false;host.classList.add('journal-open');
  badge.setAttribute('aria-expanded','true');
  doc.documentElement?.classList?.add('play-journal-open');
  tabButtons[page].focus?.();
  onJournal(true);
 }
 function closeJournal(){
  if(!open)return;open=false;
  host.classList.remove('journal-open');host.classList.add('journal-leaving');
  badge.setAttribute('aria-expanded','false');
  doc.documentElement?.classList?.remove('play-journal-open');
  later(()=>{if(!open){backdrop.hidden=true;host.classList.remove('journal-leaving');}},exitMs());
  if(returnFocus&&returnFocus!==doc.body)returnFocus.focus?.();
  returnFocus=null;
  onJournal(false);
 }
 const toggleJournal=which=>open?closeJournal():openJournal(which);

 /** Moves focus within the journal: dir +1 / -1 (a controller's d-pad, or Tab). */
 function moveFocus(dir=1){
  if(!open)return;
  const list=focusables();if(!list.length)return;
  const n=list.indexOf(doc.activeElement);
  list[(n+(dir<0?-1:1)+list.length)%list.length].focus?.();
 }
 /** A controller's shoulder buttons: the next or previous journal page. */
 function nextPage(dir=1){const ids=Object.keys(pages);selectPage(ids[(ids.indexOf(page)+(dir<0?-1:1)+ids.length)%ids.length],true);}

 badge.addEventListener('click',()=>toggleJournal());
 closeBtn.addEventListener('click',closeJournal);
 backdrop.addEventListener('click',e=>{if(e.target===backdrop)closeJournal();});

 const typing=t=>t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName||'')||t.isContentEditable);
 function onKey(e){
  if(destroyed)return;
  if(open){
   if(e.code==='Escape'||(journalKey&&e.code===journalKey)){e.preventDefault?.();e.stopPropagation?.();closeJournal();return;}
   if(e.code==='Tab'){e.preventDefault?.();e.stopPropagation?.();moveFocus(e.shiftKey?-1:1);return;}
   if((e.code==='ArrowLeft'||e.code==='ArrowRight')&&Object.values(tabButtons).includes(doc.activeElement)){e.preventDefault?.();nextPage(e.code==='ArrowLeft'?-1:1);return;}
   // The journal is open: keys stay with it, so the walk keys do not move the player behind it.
   if(/^(Key[WASDIJKL]|Arrow)/.test(e.code||''))e.stopPropagation?.();
   return;
  }
  if(journalKey&&e.code===journalKey&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!typing(e.target)){
   if(doc.documentElement?.classList?.contains?.('hud-photo'))return;
   openJournal();
  }
 }
 doc.addEventListener?.('keydown',onKey,{capture:true});
 const onMotion=()=>host.classList.toggle('play-reduced',reduced());
 media?.addEventListener?.('change',onMotion);

 selectPage('stamps');
 setStamps([]);setErrands([]);setAchievements([]);
 setProgress({level:1,title:'Newcomer',points:0,into:0,span:45});

 function destroy(){
  if(destroyed)return;
  if(open)closeJournal();
  destroyed=true;
  for(const id of timers)cancel(id);timers.clear();
  doc.removeEventListener?.('keydown',onKey,{capture:true});
  media?.removeEventListener?.('change',onMotion);
  doc.documentElement?.classList?.remove('play-journal-open');
  detach(host);
 }

 return {
  element:host,
  setObjective,clearObjective,setProgress,
  toast,levelUp,achievement,showAward,handle,dismissCard,
  setStamps,setErrands,setAchievements,
  /** The stamp card's cover (an unlock id from progress.js UNLOCKS, or null for the plain card). */
  setCover(id){if(id)journal.dataset.cover=String(id);else delete journal.dataset.cover;},
  openJournal,closeJournal,toggleJournal,moveFocus,nextPage,selectPage,
  get journalOpen(){return open;},
  get page(){return page;},
  destroy,
 };
}
