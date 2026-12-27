"use strict";
// ───────── Options, save slots, loading steps and the main menu ─────────
let menuOn=true,view='main',ask=null,camA=.6,runSlot=1,started=false;
const OPT='galactic-industries-options',SLOTS=[1,2,3],slotKey=n=>'galactic-industries-'+n;
try{const o=JSON.parse(localStorage.getItem(OPT));for(const k in opts)if(typeof o[k]==typeof opts[k])opts[k]=o[k]}catch{}
const saveOpts=()=>{try{localStorage.setItem(OPT,JSON.stringify(opts))}catch{}};
runSlot=SLOTS.includes(opts.slot)?opts.slot:1;
const readSlot=n=>{try{const o=JSON.parse(localStorage.getItem(slotKey(n)));return valid(o)?o:null}catch{return null}};
const hrs=t=>t<3600?Math.max(1,Math.round(t/60))+' min':Math.floor(t/3600)+' h '+Math.floor(t/60%60)+' min';
function about(o){const n=o.worlds.reduce((a,w)=>a+w.ents.length,0),m=clamp(o.ms|0,0,MS.length);return{t:o.sand?'Sandbox':m>=MS.length?'All contracts shipped':`Contract ${m+1} of ${MS.length}, ${MS[m][0]}`,d:`${o.space?'In space':PL[o.pid]?PL[o.pid].n:PL[0].n}, ${n-1} buildings, ${hrs(+o.time||0)} played`+(o.at?`. Saved ${new Date(+o.at).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}`:'')}}
const slotData=()=>SLOTS.map(n=>[n,readSlot(n)]);
function newest(L){const h=L.filter(s=>s[1]);return h.find(s=>s[0]==opts.slot)||h.sort((a,b)=>(b[1].at||0)-(a[1].at||0))[0]||null}
// ── options: three kinds of control, each changed in place so nothing jumps while you use it ──
const pct_=v=>+v?Math.round(v*100)+'%':'Off',OF={vol:pct_,mus:pct_,cre:pct_,sens:v=>(+v).toFixed(1)+'×',fov:v=>v+'°',ui:v=>Math.round(v*100)+'%'};
const fillR=(v,a,b)=>`--p:${((v-a)/(b-a)*100).toFixed(1)}%`;
const rng=(k,l,a,b,s)=>`<label class="opt"><span>${l}</span><input type="range" id="opt-${k}" data-o="${k}" min="${a}" max="${b}" step="${s}" value="${opts[k]}" style="${fillR(opts[k],a,b)}"><output id="out-${k}">${OF[k](opts[k])}</output></label>`;
const SEG={q:[['auto','Auto','Every effect. Gives up a little sharpness first if your computer struggles.'],['high','High','Every effect at full sharpness, always. Finer shadows after a reload.'],['low','Fast','A plain picture for slow computers.']],
 raid:[['off','Off','Aliens never attack your base.'],['easy','Easy','Small raids.'],['normal','Normal','Raids grow over time.'],['hard','Hard','Large raids. Build walls and turrets early.']]};
const seg=(k,l)=>`<div class="opt sg" role="group" aria-label="${l}"><span>${l}</span><div class="seg">${SEG[k].map(q=>`<button data-a="mm:${k}:${q[0]}" data-g="${k}" data-v="${q[0]}" aria-pressed="${opts[k]==q[0]}" class="${opts[k]==q[0]?'on':''}">${q[1]}</button>`).join('')}</div><small id="sd-${k}">${(SEG[k].find(q=>q[0]==opts[k])||SEG[k][0])[2]}</small></div>`;
const sw=(k,l,v=opts[k])=>`<button class="sw" role="switch" aria-checked="${!!v}" data-a="mm:flip:${k}" data-f="${k}"><span>${l}</span><i></i></button>`;
const OPT0={vol:.5,mus:.3,cre:.6,shk:true,num:true,inv:false,fps:false,sens:1,fov:72,ui:1,q:'auto',raid:'normal'};let inGame=false;
const optsHTML=()=>`<h2>Options</h2><div class="optg"><section><h3>Sound</h3>${rng('vol','Sound',0,1,.05)}${rng('mus','Music',0,1,.05)}${rng('cre','Creature sounds',0,1,.05)}</section><section><h3>Controls</h3>${rng('sens','Mouse speed',.3,2.5,.1)}${sw('inv','Invert up and down')}</section><section><h3>Picture</h3>${seg('q','Graphics')}${rng('fov','Field of view',60,95,1)}${document.fullscreenEnabled?sw('full','Full screen',!!document.fullscreenElement):''}${sw('shk','Camera motion')}${sw('fps','Speed counter')}</section><section><h3>Game</h3>${seg('raid','Alien raids')}${rng('ui','Interface size',.7,1.5,.05)}${sw('num','Damage numbers')}</section></div><div class="mrow"><button data-a="mm:${inGame?'go':'main'}" class="go">${inGame?'Back to the game':'Back'}</button><button data-a="mm:reset">${ask=='reset'?'Yes, reset them all':'Reset all options'}</button></div>`;
function syncOpts(){const el=$('mbox');for(const b of el.querySelectorAll('[data-g]')){const on=opts[b.dataset.g]==b.dataset.v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}for(const k in SEG){const d=$('sd-'+k);if(d)d.textContent=(SEG[k].find(q=>q[0]==opts[k])||SEG[k][0])[2]}for(const b of el.querySelectorAll('[data-f]'))b.setAttribute('aria-checked',b.dataset.f=='full'?!!document.fullscreenElement:!!opts[b.dataset.f]);
 for(const i of el.querySelectorAll('input[data-o]')){const k=i.dataset.o;if(document.activeElement!==i||+i.value!=opts[k])i.value=opts[k];i.style.setProperty('--p',((opts[k]-i.min)/(i.max-i.min)*100).toFixed(1)+'%');$('out-'+k).textContent=OF[k](opts[k])}}
document.addEventListener('fullscreenchange',()=>{if(menuOn&&view=='opts')syncOpts()});
// everything on screen grows with the window, times your own setting
let UIS=1;function uiScale(){const w=innerWidth,h=innerHeight,a=w<=620?1:clamp(Math.min(w/1600,h/860),1,2.6);UIS=w<=620?1:clamp(a*opts.ui,.7,Math.max(1,w/1000));document.documentElement.style.setProperty('--ui',UIS.toFixed(3));document.documentElement.style.setProperty('--mu',clamp(Math.min(w/1500,h/800),1,2.4).toFixed(3))}
uiScale();addEventListener('resize',uiScale);
function menuHTML(){const L=slotData(),back='<button data-a="mm:main" class="back">Back</button>';
 if(view=='new'||view=='sand'){const s=view=='sand';return`<h2>${s?'New sandbox':'New campaign'}</h2><p>${s?'Everything unlocked, free building and a stocked shuttle.':'Start with one iron line and work up to other worlds.'} Choose where to save it.</p>`+(s?'':newRow())+L.map(([n,o])=>{const a=o&&about(o);return`<div class="slot"><div><b>Slot ${n}</b><small>${a?a.t+'. '+a.d:'Empty'}</small></div><button data-a="mm:begin:${n}" class="${o&&ask!='b'+n?'':'go'}">${o?(ask=='b'+n?'Yes, replace it':'Replace'):'Start here'}</button></div>`}).join('')+back}
 if(view=='load')return'<h2>Load a factory</h2>'+L.map(([n,o])=>{if(!o)return`<div class="slot"><div><b>Slot ${n}</b><small>Empty</small></div></div>`;const a=about(o);return`<div class="slot"><div><b>${a.t}</b><small>${a.d}</small></div><button data-a="mm:del:${n}">${ask=='d'+n?'Yes, delete':'Delete'}</button><button class="go" data-a="mm:load:${n}">Load</button></div>`}).join('')+'<h3>From a save code</h3><textarea id="mcode" aria-label="Save code" placeholder="Paste a save code"></textarea><button data-a="mm:code">Load code into an empty slot</button>'+back;
 if(view=='opts')return optsHTML();
 if(view=='help')return'<h2>How to play</h2>'+(coarse?'<p>Walk with the left side of the screen and look with the right. Tap to build or open a machine.</p>':'<dl><dt><kbd>W A S D</kbd></dt><dd>Walk</dd><dt><kbd>Space</kbd></dt><dd>Jump, or fly with a jetpack</dd><dt><kbd>Click</kbd></dt><dd>Build, open a machine, or hold to dig</dd><dt><kbd>R</kbd></dt><dd>Rotate</dd><dt><kbd>F</kbd></dt><dd>Board the shuttle, land or dock</dd><dt><kbd>M</kbd></dt><dd>Top-down map</dd><dt><kbd>H</kbd></dt><dd>Every control, in the game</dd><dt><kbd>Esc</kbd></dt><dd>Free the mouse, then this menu</dd></dl>')+'<p>Dig ore, smelt it, build parts and send them to the Hub. Contracts unlock new machines, then a shuttle, then other worlds. Tips in the top corner guide your first steps.</p>'+back;
 const c=started?[runSlot,serial()]:newest(L),a=c&&about(c[1]);
 return(a?`<button class="go big" data-a="mm:go"><b>${started?'Resume':'Continue'}</b><small>${a.t}. ${a.d.split('. Saved')[0]}</small></button>`:'')+`<button class="big ${a?'':'go'}" data-a="mm:new">New campaign</button><button class="big" data-a="mm:sand">New sandbox</button>${L.some(s=>s[1])?'<button class="big" data-a="mm:load">Load a factory</button>':''}<button class="big" data-a="mm:opts">Options</button><button class="big" data-a="mm:help">How to play</button>`}
function drawMenu(focus){const el=$('mbox');el.innerHTML=menuHTML();el.dataset.v=view;$('mainmenu').className=view=='opts'?'wide':view=='main'?'':'mid';if(focus!==false){const b=el.querySelector('button.go')||el.querySelector('button');if(b)b.focus({preventScroll:true})}}
function openMenu(){if(menuOn||landing||WT)return;save();unlock();closeSide();tool=null;pend=corner=hold=null;laser=false;for(const k in keys)keys[k]=false;menuOn=true;view='main';inGame=false;ask=null;setMenu();drawMenu()}
function closeMenu(){menuOn=false;inGame=false;started=true;if(!NET.guest)claim();opts.slot=runSlot;saveOpts();setMenu();mouse.in=false;save();ui(1);lock()}
function setMenu(){const c=document.body.classList;c.toggle('menu',menuOn);c.toggle('map',menuOn?!ok3:!fp);if(cam3){size3()}if(!menuOn&&mode=='space'&&S0)S0.snap=true}
const run=(n,f)=>{fade(' ');setTimeout(()=>{try{f();runSlot=n;closeMenu()}catch(e){fresh(7);started=false;view='main';drawMenu();toast('That factory could not be opened')}setTimeout(()=>fade(),80)},480)};
Object.assign(ACT,{menu:()=>openMenu(),mopts(){openMenu();if(!menuOn)return;view='opts';inGame=true;drawMenu()},mm(a,n,v){
 if(a=='flip'){if(n=='full'){try{const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();if(p&&p.catch)p.catch(()=>toast('Full screen is not allowed here'))}catch{}return}opts[n]=!opts[n];saveOpts();return syncOpts()}
 if(a=='reset'){if(ask!='reset'){ask='reset';const b=$('mbox').querySelector('[data-a="mm:reset"]');if(b)b.textContent='Yes, reset them all';return}ask=null;Object.assign(opts,OPT0);saveOpts();uiScale();size3();quality();const b=$('mbox').querySelector('[data-a="mm:reset"]');if(b)b.textContent='Reset all options';return syncOpts()}
 if(a=='go'){if(started)return closeMenu();const c=newest(slotData());if(!c)return;return c[0]==runSlot&&c[1].at===memAt?closeMenu():run(c[0],()=>load(c[1]))}
 if(a=='raid'){opts.raid=n;saveOpts();return syncOpts()}
 if(a=='q'){opts.q=n;saveOpts();syncOpts();setTimeout(quality,30);return}
 if(a=='begin'){if(readSlot(n)&&ask!='b'+n){ask='b'+n;return drawMenu(false)}const s=view=='sand';return run(+n,()=>fresh(1+Math.floor(Math.random()*9999),s,s?{}:newO))}
 if(a=='load'&&n){const o=readSlot(n);if(o)run(+n,()=>load(o));return}
 if(a=='del'){if(ask!='d'+n){ask='d'+n;return drawMenu(false)}try{localStorage.removeItem(slotKey(n))}catch{}if(+n==runSlot)started=false;ask=null;return drawMenu(false)}
 if(a=='code'){let o=null;try{o=JSON.parse(atob($('mcode').value.trim()))}catch{}if(!valid(o))return toast('That save code could not be read. Copy the whole code and try again.');const e=SLOTS.find(s=>!readSlot(s)&&!(started&&s==runSlot));if(!e)return toast('All three slots are full. Delete one first.');return run(e,()=>load(o))}
 view=a;ask=null;drawMenu()}});
function quality(){if(!rn)return;decD=true;slow=0;ft=16;setLevel(0)}
$('mainmenu').addEventListener('input',e=>{const k=e.target.dataset.o;if(!k)return;const i=e.target;opts[k]=+i.value;i.style.setProperty('--p',((opts[k]-i.min)/(i.max-i.min)*100).toFixed(1)+'%');$('out-'+k).textContent=OF[k](opts[k]);if(k=='fov')size3()});
$('mainmenu').addEventListener('change',e=>{if(e.target.dataset.o){saveOpts();if(e.target.dataset.o=='ui')uiScale();if(e.target.dataset.o=='vol'){audio();mute=false;beep(520,.15,'triangle',.08)}}});
function menuKey(e){const k=e.key;if(k=='Escape'){if(view=='opts'&&inGame)closeMenu();else if(view!='main'){view='main';ask=null;drawMenu()}else if(started)closeMenu();return}
 if(k=='ArrowDown'||k=='ArrowUp'){if(e.target.type=='range')return;e.preventDefault();const L=[...$('mbox').querySelectorAll('button:not(:disabled),input')],i=L.indexOf(document.activeElement);L[(i+(k=='ArrowDown'?1:-1)+L.length)%L.length].focus()}}
// the view behind the menu: a slow flight around your own factory
function drawBack(dt){if(mode=='air'){draw3(dt);return}if(mode=='space'){drawSpace(dt);return}if(!ok3){draw(dt);return}
 const q={...P},t=hub||myShip()||{x:H,y:H,s:4},c=[t.x+t.s/2-(hub&&!pid?4:0),t.y+t.s/2];if(!calm)camA+=dt*.035;const w=innerWidth>900?.3:0,R=23;mouse.in=false;aim=null;
 Object.assign(P,{x:clamp(c[0]+Math.sin(camA)*R,1,N-1),z:clamp(c[1]+Math.cos(camA)*R,1,N-1),eye:9.5,y:8,yaw:camA+w,pitch:-.27,bob:0});draw3(dt);Object.assign(P,q)}
// startup, in steps so the bar can move
const wait=()=>new Promise(r=>setTimeout(r,30));
async function start(d){if($('ldmsg').dataset.bad)return;try{
 ld(70,'Starting the reactor');await wait();try{init3()}catch(e){fp=false;document.body.classList.add('map')}
 ld(78,'Shaping the terrain');await wait();const hot=valid(d)?d:null;if(hot&&SLOTS.includes(d.slot))runSlot=d.slot;let o=hot;if(!o){const c=newest(slotData());if(c){runSlot=c[0];o=c[1];memAt=o.at}}else{const c=readSlot(runSlot);memAt=c?c.at:null}resize();
 MG.init();try{o?load(o):fresh(7)}catch(e){fresh(7)}
 ld(82,'Waking the wildlife');await wait();hatch();ld(86,'Warming up machines');await wait();if(ok3)quality();setMenu();if(hot&&d.play&&!NET.want)closeMenu();else drawMenu(false);ui();drawBack(.016);
 if(ok3){let i=0;for(const _ of warm()){ld(Math.min(96,88+i++*1.2),'Polishing the chrome');drawBack(.016);await wait()}if(ms>=SHIP_MS&&myShip()){ld(97,'Fuelling the shuttle');await wait();warmSpace()}}
 if(ok3)for(const k of arms){ld(98,'Cleaning the guns');gunRig(k);await wait()}ld(100,'Ready');await wait();$('loader').classList.add('done');setTimeout(()=>{$('loader').remove();if(menuOn&&!coarse)drawMenu()},calm?50:900);requestAnimationFrame(frame)}catch(e){ldFail();throw e}}
