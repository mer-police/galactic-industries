"use strict";
// ───────── Save, load, new game ─────────
// A world is one planet's factory. The current one lives in the globals; the rest are parked here.
let worlds=[],cur=null;
function stash(w){Object.assign(w,{id:pid,seed,ore,water,patches,grid,ents,store,nets,wires,dirty,hub,stat3})}
function enter(w){cur=w;pid=w.id;seed=w.seed;ore=w.ore;water=w.water;patches=w.patches;grid=w.grid;ents=w.ents;store=w.store;nets=w.nets;wires=w.wires;dirty=w.dirty;hub=w.hub;stat3=w.stat3}
function makeWorld(id,s){if(cur)stash(cur);const w={id,seed:s,ore:new Uint8Array(N*N),water:new Uint8Array(N*N),patches:[],grid:new Array(N*N).fill(null),ents:[],store:{},nets:[],wires:[],dirty:true,hub:null,stat3:true};worlds[id]=w;enter(w);genWorld();stash(w);return w}
function visit(id){if(cur)stash(cur);if(worlds[id]){enter(worlds[id]);chunks.clear();mbase=null;terr3=stat3=true}else makeWorld(id,worlds[0].seed*10+id);undo=[];parts=[];p3=[];floats=[];dirty=true;enterCombat()}
const packWorld=w=>(syncShared(w.ents),{id:w.id,seed:w.seed,store:w.store,sites:w.sites,terra:w.terra,used:packUsed(w),seen:packSeen(w),exl:w.exl,bio:w.bio,veh:(w.veh||[]).map(v=>({t:v.t,x:+v.x.toFixed(2),z:+v.z.toFixed(2),yaw:+v.yaw.toFixed(2),hp:Math.round(v.hp)})),ents:w.ents.map(e=>pack(e))});
const serial=()=>{stash(cur);return{v:2,n:N,pid,worlds:worlds.filter(Boolean).map(packWorld),inv,hold:hold3,fuel,suit,flown,space:mode=='space',air:mode=='air',ms,tech,queue,time,won,step,made,mute,...packLog(),...packFight(),pl:[P.x,P.z,P.y,P.yaw,P.pitch].map(v=>+v.toFixed(3))}};
const okEnt=e=>B[e.t]&&e.x>=0&&e.y>=0&&e.x+B[e.t].s<=N&&e.y+B[e.t].s<=N&&[0,1,2,3].includes(e.d);
const valid=o=>!!(o&&o.v==2&&Array.isArray(o.worlds)&&o.worlds.length&&o.worlds.every(w=>PL[w.id]&&Array.isArray(w.ents)&&w.ents.every(okEnt))&&o.worlds.some(w=>w.id==0&&w.ents.some(e=>e.t=='hub')));
const nums=(o,ok)=>{const r={};for(const k in o||{})if(ok[k]&&Number.isFinite(+o[k])&&+o[k]>0)r[k]=+o[k];return r};
function clear(){worlds=[];cur=null;sel=null;tool=null;undo=[];parts=[];p3=[];floats=[];foes=[];PJ=[];lost=[];stats=[newStat()];sb=0;mode='ground';laser=false;chunks.clear()}
// older saves used a 144-tile or a 256-tile map: move everything so it sits in the same place on the big one
function grow(o){const A=!o.n,D=A?OFF:O2,s=e=>{e.x+=D;e.y+=D;if(e.link)e.link=[e.link[0]+D,e.link[1]+D];if(e.dr){e.dr.x+=D;e.dr.y+=D}};for(const w of o.worlds){w.ents.forEach(s);w.old=1;if(A)delete w.sites;else{(w.sites||[]).forEach(q=>{q.x+=D;q.y+=D});(w.veh||[]).forEach(q=>{q.x+=D;q.z+=D})}}(o.lost||[]).forEach(e=>{s(e);if(A)e.p=o.pid|0});if(Array.isArray(o.pl)){o.pl[0]+=D;o.pl[1]+=D}if(A){o.inv=o.inv||{};o.inv.ammo=(+o.inv.ammo||0)+80}o.n=N}
function loadWorld(w){makeWorld(w.id,+w.seed||7);loadFar(w);store=nums(w.store,I);cur.terra=clamp(+w.terra||0,0,100);cur.bio=w.bio&31;cur.veh=(w.veh||[]).filter(v=>VH[v.t]&&v.x>1&&v.z>1&&v.x<N-1&&v.z<N-1).slice(0,12).map(v=>({...v,sp:0}));if(Array.isArray(w.sites))cur.sites=CV.clean(w.sites.filter(s=>(s.k=='hive'||s.k=='ruin'||s.k=='lair'||FAR[s.k])&&s.x>2&&s.y>2&&s.x<N-3&&s.y<N-3).slice(0,200));
  for(const e of w.ents){if(e.rule&&!I[e.rule.i])delete e.rule;if(e.up&&!I[e.up])delete e.up;if(e.dn&&!I[e.dn])delete e.dn;if(e.tr)e.tr={load:nums(e.tr.load,I),t:+e.tr.t||0,back:e.tr.back?1:0,w:0};if(e.rec&&!R[e.rec])delete e.rec;if(e.flt&&!I[e.flt])delete e.flt;if(e.h&&!I[e.h])delete e.h;if(e.out&&!I[e.out]){delete e.out;delete e.on}if(e.inv)e.inv=nums(e.inv,I);if(e.q)e.q=e.q.map(a=>a.filter(i=>I[i]));const b=B[e.t];let free=true;for(let j=0;j<b.s;j++)for(let i=0;i<b.s;i++)if(at(e.x+i,e.y+j))free=false;if(free)addEnt(unpack(e))}rebuild();stash(cur)}
function load(o){if(o.n!=N){o=JSON.parse(JSON.stringify(o));grow(o)}clear();loadLog(o);
 for(const w of o.worlds.sort((a,b)=>a.id-b.id))loadWorld(w);
 loadLog(o);loadFight(o);inv=nums(o.inv,I);hold3=nums(o.hold,I);fuel=clamp(+o.fuel||0,0,100);suit=clamp(+o.suit||100,1,100);flown=!!o.flown;made=nums(o.made,I);tech=nums(o.tech,UP);ms=clamp(o.ms|0,0,MS.length);queue=(o.queue||[]).filter(k=>R[k]);qp=0;time=t0=+o.time||0;won=!!o.won;step=o.step|0;mute=!!o.mute;recalcUnlock();spawn();
 visit(worlds[o.pid]?o.pid:0);if(Array.isArray(o.pl)&&o.pl.length==5&&o.pl.every(Number.isFinite)){[P.x,P.z,P.y,P.yaw,P.pitch]=o.pl;P.x=clamp(P.x,1,N-1);P.z=clamp(P.z,1,N-1);P.eye=P.y+1.62}
 cx=P.x;cy=P.z;rebuild();if(!worlds.some(w=>(w===cur?ents:w.ents).some(e=>e.g=='ship'))){if(o.space&&ok3&&ms>=SHIP_MS)startSpace();else{parkShip();const s=o.air&&myShip();if(s)Object.assign(P,{x:s.x-1.3,z:s.y+2.5,y:0,vy:0,yaw:Math.PI/2+.5,pitch:0})}}}
function spawn(){Object.assign(P,{x:H-2.5,z:H+6.5,y:0,vy:0,yaw:.62,pitch:-.2,eye:1.62,walk:0})}
function fresh(s,sandbox,o={}){clear();loadLog({sand:sandbox,bare:o.bare});perks={run:0,skin:0,dig:0,aim:0,lung:0};loadFight({sand:sandbox});makeWorld(0,s);spawn();store={iron_plate:140,copper_plate:40,stone:50,coal:60,gear:24,wire:40,ammo:80};inv={};hold3={};fuel=100;suit=100;flown=false;made={};tech={};ms=0;queue=[];qp=0;time=t0=0;won=false;step=o.tut===false?TIPS.length:0;moved=looked=false;
 Z=innerWidth<620?24:innerWidth<1000?32:42;cx=H-4;cy=H-1;addEnt(mk('hub',H,H,0));
 if(o.bare)Object.assign(store,{iron_plate:240,copper_plate:80,stone:100,coal:120,gear:70,wire:80});
 else{const b=(t,x,y,d)=>addEnt(mk(t,H+x,H+y,d));for(let x=-17;x<=-6;x++)b('belt',x,1,1);for(let y=-9;y<=0;y++)b('belt',-12,y,2);
 b('drill',-17,2,0);b('drill',-15,2,0);b('drill',-14,-9,1);for(const x of[-10,-7]){b('furn',x,-2,0).c=3;b('ins',x,0,0);b('ins',x,-3,0)}
 for(let x=-10;x<=0;x++)b('belt',x,-4,1);for(let y=-4;y<=-1;y++)b('belt',1,y,2);b('pole',-8,-1,0);b('pole',-13,0,0);b('pole',-11,-6,0)}parkShip();
 if(sandbox){ms=SHIP_MS;step=TIPS.findIndex(t=>t[1]=='Take off');for(const k in I)if(!FL.has(k)&&!['fuelrod','waste','uran_ore','resin','lith','lumen_ore','lumen','composite','hicell','biomass','alien_core','fuscell','exo_ore','exotic','relic','rocket','shell','ammo','cell','ice','titan_ore','sulfur','tung_ore','nickel','platinum','titan_plate','tungsten','alloy','coolant','quantum','hull','core','guide'].includes(k))store[k]=3000;Object.assign(hold3,{iron_plate:400,copper_plate:200,gear:300,circuit:200,steel:200,glass:100,wire:300,coal:200,brick:100,stone:100,motor:40,cell:60,rocket:20});for(const k of['titan_plate','alloy'])store[k]=500;store.fuelrod=30;Object.assign(store,{ammo:400,shell:100,cell:100,rocket:30,alien_core:20,biomass:200,fuscell:20})}
 recalcUnlock();rebuild();for(let i=0;i<60*25;i++)sim(1/60);time=t0=0;stats=[newStat()];sb=0;fuel=100;enterCombat()}
function save(){if(!started)return;if(NET.guest)return saveProfile();try{localStorage.setItem(slotKey(runSlot),JSON.stringify(Object.assign(serial(),{at:Date.now()})))}catch{}}
setInterval(save,15000);addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>document.hidden&&save());
window.claude?.hot?.snapshot?.(()=>Object.assign(serial(),{slot:runSlot,play:!menuOn}));
