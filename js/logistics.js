"use strict";
// ───────── Logistics: storage nodes, cargo ships, platforms, station, drones ─────────
// Every place that can hold goods is a node. Ships only ever talk to nodes, so a new kind of place needs one entry in nodeList().
let fleet=[],plats=[],station=null,sand=false,pickS=null;
const SHIP_COST={steel:30,alloy:15,motor:8,circuit:20},PLAT_COST={steel:30,alloy:20,motor:6,circuit:20},STATION_COST={alloy:60,steel:100,glass:50,motor:20,processor:20},MOD_COST={alloy:10,circuit:10,motor:4};
const CARGO=200,FLEET_MAX=24,PLAT_MAX=16,MOD_MAX=8,PLAT_CAP=600,LOADT=12,LEGV=380;
const STP=[1050,420,-1250],STR=30;
const NAMES={up:'Upgrades',platform:'Mining platform',station:'Space station',warpdrive:'Warp drive',deepwarp:'Deep warp drive',rule:'Smart rules',s_up:'Shuttle upgrades',s_miss:'Shuttle missiles',j_pack:'Jetpack'};
const wEnts=id=>cur&&cur.id==id?ents:(worlds[id]||{ents:[]}).ents,wStore=id=>cur&&cur.id==id?store:(worlds[id]||{store:{}}).store,wHub=id=>cur&&cur.id==id?hub:(worlds[id]||{}).hub;
const padsOn=id=>wEnts(id).filter(e=>e.g=='pad');
const rockPos=i=>{const r=rockDef(i);return[r.x,r.y,r.z]};
function nodeList(){const L=[];for(const w of worlds)if(w&&wHub(w.id)){const p=padsOn(w.id),on=p.some(e=>e.net);L.push({k:'p'+w.id,n:PL[w.id].n,planet:w.id,ok:on,why:p.length?'its cargo pad has no power':'it has no cargo pad',store:wStore(w.id),p:farP(w.id),r:PL[w.id].space.r})}
 if(station)L.push({k:'st',n:'Station',ok:!(station.down>0),why:'it is being repaired',store:station.store,p:STP,r:STR});
 plats.forEach(q=>L.push({k:'f'+q.r,n:platName(q),ok:true,plat:q,store:q.store,p:rockPos(q.r),r:rockDef(q.r).full}));return L}
const platName=q=>`${KINDS[rockDef(q.r).k][0].split(' ')[0]} platform ${plats.indexOf(q)+1}`;
const node=k=>nodeList().find(n=>n.k==k);
const takeFrom=(n,i,m,keep)=>{const h=Math.floor(n.store[i]||0)-(n.planet!=null?keep:0),q=Math.max(0,Math.min(h,m));if(q){n.store[i]-=q;if(n.store[i]<=0)delete n.store[i]}return q};
const addTo=(n,i,m)=>{n.store[i]=(n.store[i]||0)+m};
const legTime=f=>{const a=f.pa,b=f.pb;return 12+Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])/LEGV};
// leg 0: at A, 1: A to B, 2: at B, 3: B to A
function stepShip(f,dt,N){const A=N[f.a],Z=N[f.b];f.msg='';
 if(f.leg==1||f.leg==3){f.t+=dt;if(f.t<f.d)return;f.leg=f.leg==1?2:0;f.t=0;f.w=0;f.un=true;return}
 if(f.hold){f.msg='Parked';return}
 if(!A||!Z){f.msg=!f.a||!f.b?'Needs a route':'A stop on this route is gone';return}
 if(A==Z){f.msg='Pick two different stops';return}
 for(const n of[A,Z])if(!n.ok){f.msg=`Waiting: ${n.n}, ${n.why}`;return}
 const here=f.leg?Z:A,want=f.leg?f.back:f.out;
 if(f.un){for(const i in f.load)addTo(here,i,f.load[i]);moved3+=sum(f.load);f.trips=(f.trips||0)+(sum(f.load)>0?1:0);f.load={};f.un=false}
 if(!f.out&&!f.back){f.msg='Choose something to carry';return}
 f.t+=dt;f.w+=dt;const room=CARGO-sum(f.load);
 if(want&&room>0){let m=Math.min(room,(f.q=(f.q||0)+dt*40)|0);if(m>0){f.q-=m;const c=want=='*'?Object.keys(here.store):[want];for(const i of c){if(m<=0)break;const g=takeFrom(here,i,m,f.keep);if(g){f.load[i]=(f.load[i]||0)+g;m-=g}}}}
 const got=sum(f.load),full=got>=CARGO;f.msg=want?(full?'Leaving':`Loading at ${here.n}`):'Leaving';
 if(f.w>4&&(!want||full||(f.w>LOADT&&(got>0||f.leg==2)))||(f.w>LOADT&&!f.leg&&f.back)){f.pa=[...here.p];const T=f.leg?A:Z;f.pb=[...T.p];f.d=legTime(f);f.leg=f.leg?3:1;f.t=0;f.q=0}}
let moved3=0;
function simLogistics(dt){if(fleet.length){const N={};for(const n of nodeList())N[n.k]=n;for(const f of fleet)stepShip(f,dt,N)}
 for(const q of plats){if(sum(q.store)>=PLAT_CAP)continue;q.t=(q.t||0)+dt*(.5+.5*q.l);while(q.t>=1){q.t--;let u=Math.random(),it=null;const y=KINDS[rockDef(q.r).k][2];for(const i in y){it=i;u-=y[i];if(u<0)break}q.store[it]=(q.store[it]||0)+1;prod(it)}}
 if(station&&!(station.down>0))for(const m of station.mods){const r=m.rec&&R[m.rec];m.act=0;if(!r)continue;if(!m.run){if((station.store[outI(m.rec)]||0)>=600)continue;let ok=true;for(const i in r[2])if((station.store[i]||0)<r[2][i])ok=false;if(!ok)continue;for(const i in r[2]){station.store[i]-=r[2][i];cons(i,r[2][i])}m.run=true;m.pr=0}
  m.act=1;m.pr+=dt*1.5*lvl('build')/r[1];if(m.pr>=1){m.pr=0;m.run=false;{const o=outI(m.rec);station.store[o]=(station.store[o]||0)+r[0];prod(o,r[0])}}}}

// drones: a port with a destination sends, any other port receives
const portTo=e=>{const t=e.link&&at(e.link[0],e.link[1]);return t&&t.g=='port'&&t!==e?t:null};
const DRONE=25,PORTCAP=200;
function stepPort(e,dt){if(!e.link&&!e.dr)return;const v=use(e,e.b.kw)*dt;if(!v)return;const t=portTo(e);
 if(!e.dr){if(!t){e.link=null;return}const k=Object.keys(e.inv).filter(k=>e.inv[k]>0).sort((a,b)=>e.inv[b]-e.inv[a])[0];if(!k){e.wt=0;return}e.wt=(e.wt||0)+v;if(e.inv[k]<DRONE&&e.wt<5)return;const n=Math.min(DRONE,e.inv[k]);e.inv[k]-=n;if(!e.inv[k])delete e.inv[k];e.dr={i:k,n,t:0,x:t.x+1,y:t.y+1};e.wt=0;return}
 const r=e.dr,d=Math.max(4,Math.hypot(r.x-e.x-1,r.y-e.y-1));r.t=Math.min(r.back?2:1,r.t+v*12*lvl('arm')/d);
 if(!r.back&&r.t>=1){const q=at(r.x-1,r.y-1);if(!q||q.g!='port'){r.back=1;return}if(sum(q.inv)+r.n<=PORTCAP+DRONE){q.inv[r.i]=(q.inv[r.i]||0)+r.n;r.n=0;r.back=1}}
 else if(r.back&&r.t>=2){if(r.n)e.inv[r.i]=(e.inv[r.i]||0)+r.n;e.dr=null}}
function dronePos(e){const r=e.dr;if(!r)return null;const u=r.back?2-r.t:r.t,s=u*u*(3-2*u);return[e.x+1+(r.x-e.x-1)*s,e.y+1+(r.y-e.y-1)*s,1.2+Math.min(1,Math.sin(Math.PI*u)*2.2)*5]}

// ── panel ──
const itemBtn=(k,on,a)=>`<button data-a="${a}" class="${on?'on':''}" title="${I[k][0]}" aria-label="${I[k][0]}">${img(k)}</button>`;
const what=k=>!k?'Nothing':k=='*'?'Anything':img(k)+' '+I[k][0];
function shipWhere(f){const n=k=>(node(k)||{n:'?'}).n;return f.leg==1?`Flying to ${n(f.b)}, ${Math.ceil(f.d-f.t)} s`:f.leg==3?`Flying to ${n(f.a)}, ${Math.ceil(f.d-f.t)} s`:f.msg}
const costNow=c=>mode=='space'?Object.entries(c).map(([k,n])=>`<span class="${(hold3[k]||0)<n?'miss':''}">${img(k)}${n}</span>`).join(''):costs(c);
const hasHold=c=>sand||Object.keys(c).every(k=>(hold3[k]||0)>=c[k]),payHold=c=>{if(!sand)for(const k in c){hold3[k]-=c[k];if(hold3[k]<=0)delete hold3[k]}};
function fleetPanel(head){
 if(pickS){const f=fleet[pickS.i];if(!f){pickS=null;return head('Freight')}const F=pickS.f,back=`<div class="btns"><button data-a="pk:x">Back</button></div>`;
  if(F=='a'||F=='b')return head(F=='a'?'Start of the route':'End of the route')+back+nodeList().map(n=>`<div class="row"><div><b>${n.n}</b><small>${n.ok?fmt(sum(n.store))+' items stored':n.why}</small></div><button data-a="pk:${n.k}" class="${f[F]==n.k?'on':''}">${f[F]==n.k?'Chosen':'Choose'}</button></div>`).join('')+(nodeList().length<2?'<p>Ships need two stops. Build an outpost with a cargo pad, a platform or the station.</p>':'');
  const n=node(F=='out'?f.a:f.b);return head(F=='out'?'Carry out':'Bring back')+back+`<div class="btns"><button data-a="pk:none" class="${f[F]?'':'on'}">Nothing</button><button data-a="pk:*" class="${f[F]=='*'?'on':''}">Anything</button></div><div class="grid">`+Object.keys(I).filter(k=>!FL.has(k)&&(made[k]||(n&&n.store[k]))).map(k=>itemBtn(k,f[F]==k,'pk:'+k)).join('')+'</div>'}
 let h=head('Freight')+(unlocked.has('pad')?'':`<p>Cargo ships unlock with the “${MS[6][0]}” contract.</p>`);
 if(unlocked.has('pad')){h+=`<h3>Cargo ships</h3><p>${fmt(moved3)} items delivered. Each ship carries ${CARGO} at a time.</p>`;
  h+=fleet.map((f,i)=>`<div class="ship"><div class="row"><div><b>${f.n}</b><small>${shipWhere(f)}</small></div><button data-a="fl:hold:${i}">${f.hold?'Start':'Park'}</button></div>
   <div class="rt"><button data-a="fl:pick:${i}:a">From ${(node(f.a)||{n:'...'}).n}</button><button data-a="fl:pick:${i}:out">${what(f.out)}</button><button data-a="fl:pick:${i}:b">To ${(node(f.b)||{n:'...'}).n}</button><button data-a="fl:pick:${i}:back">Back: ${what(f.back)}</button></div>
   <div class="row"><div><small>Keep on the planet</small></div>${[0,100,500].map(k=>`<button data-a="fl:keep:${i}:${k}" class="${f.keep==k?'on':''}">${k}</button>`).join('')}<button data-a="fl:sell:${i}">Scrap</button></div></div>`).join('');
  const pad=mode=='ground'&&hub&&ents.some(e=>e.g=='pad');h+=`<div class="row"><div><b>New cargo ship</b><small>${costs(SHIP_COST)}</small></div><button class="go" data-a="fl:buy" ${pad&&(sand||has(SHIP_COST))&&fleet.length<FLEET_MAX?'':'disabled'}>Build</button></div>${pad?'':'<p>Stand on a planet with a cargo pad to build ships.</p>'}`}
 if(unlocked.has('platform')||plats.length){h+=`<h3>Asteroid platforms</h3>`+plats.map((q,i)=>{const c={alloy:10*q.l,motor:4*q.l,circuit:10*q.l};return`<div class="row"><div><b>${platName(q)}</b><small>${Object.keys(q.store).map(k=>img(k)+fmt(q.store[k])).join(' ')||'Empty'}. ${Math.round(60*(.5+.5*q.l))} a minute${sum(q.store)>=PLAT_CAP?', full':''}</small>${q.l<4&&mode=='space'?`<small>${costNow(c)}</small>`:''}</div>${q.l<4&&mode=='space'?`<button data-a="fl:lvl:${i}" ${hasHold(c)?'':'disabled'}>Upgrade</button>`:''}</div>`}).join('')+(plats.length?'':'<p>None yet.</p>')+`<p>In the belt, aim at an asteroid and press <kbd>B</kbd> to anchor one. Materials come from the shuttle’s hold.</p><div class="row"><small>${costNow(PLAT_COST)}</small></div>`}
 if(unlocked.has('station')||station){h+='<h3>Space station</h3>';h+=station?`<p>${station.mods.length} of ${MOD_MAX} factory modules, ${fmt(sum(station.store))} items stored.</p><div class="btns"><button data-a="tab:station">Open station</button></div>`:`<p>A freight hub and zero-gravity factory in orbit near Terra. Load the materials and take off to build it.</p><div class="row"><small>${costNow(STATION_COST)}</small><button class="go" data-a="fl:station" ${mode=='space'&&hasHold(STATION_COST)?'':'disabled'}>Build</button></div>`}
 return h}
let modS=null;
const docked=()=>mode=='space'&&!sysN&&station&&F.p&&Math.hypot(STP[0]-F.p.x,STP[1]-F.p.y,STP[2]-F.p.z)<130;
function stationPanel(head){if(!station)return head('Station');const near=docked();
 if(modS!=null&&station.mods[modS])return head('Choose a recipe')+`<div class="btns"><button data-a="md:x">Back</button></div><p>Orbital recipes can only be made up here.</p><div class="grid">`+Object.keys(R).filter(k=>(R[k][3]=='a'||R[k][3]=='o')&&unlocked.has(k)).map(k=>itemBtn(k,station.mods[modS].rec==k,'md:set:'+k)).join('')+'</div>';
 let h=head('Space station')+`<h3>Factory modules</h3>`+station.mods.map((m,i)=>{const r=m.rec&&R[m.rec];return`<div class="row">${r?img(m.rec):''}<div><b>${r?I[m.rec][0]:'No recipe'}</b><small>${r?Object.entries(r[2]).map(([k,n])=>`<span class="${(station.store[k]||0)<n&&!m.run?'miss':''}">${img(k)}${n}</span>`).join(' '):''}</small><div class="bar"><i style="width:${Math.round((m.pr||0)*20)*5}%"></i></div></div><button data-a="md:pick:${i}">Recipe</button></div>`}).join('');
 if(station.mods.length<MOD_MAX)h+=`<div class="row"><div><b>Add a module</b><small>${Object.entries(MOD_COST).map(([k,n])=>`<span class="${(station.store[k]||0)+(near?hold3[k]||0:0)<n?'miss':''}">${img(k)}${n}</span>`).join('')}</small></div><button class="go" data-a="md:add" ${modOk()?'':'disabled'}>Build</button></div>`;
 h+=`<h3>Station storage</h3><p>${near?'Click to move into the shuttle.':'Dock the shuttle to move goods by hand. Cargo ships do it for you.'}</p>`+(near?cells(station.store,'mv:t:h')+`<h3>Shuttle hold</h3><p>Click to move into the station.</p>`+cells(hold3,'mv:h:t'):list(station.store));return h}
const list=o=>Object.keys(o).filter(k=>o[k]>=1).map(k=>`<div class="row">${img(k)}<div>${I[k][0]}</div><b>${fmt(o[k])}</b></div>`).join('')||'<p>Empty.</p>';
const modOk=()=>sand||Object.keys(MOD_COST).every(k=>(station.store[k]||0)+(docked()?hold3[k]||0:0)>=MOD_COST[k]);
let platS=null;
function platPanel(head){const q=plats[platS];if(!q)return head('Platform');return head(platName(q))+`<p>Digs ${Math.round(60*(.5+.5*q.l))} a minute on its own, up to ${PLAT_CAP} stored. Send a cargo ship to empty it, or collect by hand.</p>`+cells(q.store,'mv:f:h')+`<div class="btns"><button class="go" data-a="fl:grab">Collect all</button><button data-a="tab:fleet">Freight and upgrades</button><button data-a="fl:drop">Remove platform</button></div>`}
function portPanel(e){const L=ents.filter(o=>o.g=='port'),nm=o=>'Port '+(L.indexOf(o)+1),t=portTo(e);
 return`<p>This is ${nm(e)}. ${t?`Its drone delivers to ${nm(t)}, ${Math.round(Math.hypot(t.x-e.x,t.y-e.y))} m away.`:'It receives deliveries. An inserter can take items out.'}</p>`+list(e.inv)+`<h3>Send to</h3><div class="btns"><button data-a="lk:" class="${t?'':'on'}">Nowhere, receive only</button>${L.filter(o=>o!==e).map(o=>`<button data-a="lk:${o.x}:${o.y}" class="${t===o?'on':''}">${nm(o)}, ${Math.round(Math.hypot(o.x-e.x,o.y-e.y))} m</button>`).join('')}</div>${L.length<2?'<p>Build a second port to give this drone somewhere to go.</p>':''}`}
const SN=['Mule','Heron','Bison','Pelican','Ox','Magpie','Camel','Albatross','Badger','Stork','Yak','Kestrel'];
const LOG_ACT={
 fl(a,i,x){const f=fleet[+i];if(a=='buy'){if(fleet.length>=FLEET_MAX||!(sand||has(SHIP_COST)))return;if(!sand)pay(SHIP_COST);const k=fleet.length,O=nodeList().find(n=>n.k!='p'+pid);let n=SN[k%12]+(k>11?' '+(1+k/12|0):'');while(fleet.some(s=>s.n==n))n+=' II';fleet.push({n,a:'p'+pid,b:O?O.k:'',out:'',back:'',keep:100,leg:0,t:0,w:0,load:{},un:false,msg:'Needs a route'});toast(`${n} is ready. Set its route.`);beep(520,.2,'triangle',.07)}
  else if(a=='pick')pickS={i:+i,f:x};else if(a=='keep')f.keep=+x;else if(a=='hold')f.hold=!f.hold;
  else if(a=='sell'){if(f.sure){fleet.splice(+i,1);const s=hub?store:inv;for(const k in f.load)s[k]=(s[k]||0)+f.load[k];if(!sand)for(const k in SHIP_COST)s[k]=(s[k]||0)+SHIP_COST[k];toast(f.n+' was scrapped and its parts returned')}else{f.sure=1;setTimeout(()=>f.sure=0,4000);toast('Press Scrap again to confirm')}}
  else if(a=='lvl'){const q=plats[+i],c={alloy:10*q.l,motor:4*q.l,circuit:10*q.l};if(q.l<4&&hasHold(c)){payHold(c);q.l++;beep(600,.2,'triangle',.07)}}
  else if(a=='station'){if(!hasHold(STATION_COST)||station||mode!='space')return;payHold(STATION_COST);station={store:{},mods:[{rec:null,pr:0}]};toast('Station built. It is on your destinations list.');closeSide();aimAt(PL.length+1);save()}
  else if(a=='grab'){const q=plats[platS];for(const k in q.store){const n=Math.min(q.store[k],HOLD-sum(hold3));if(n>0){hold3[k]=(hold3[k]||0)+n;q.store[k]-=n;if(!q.store[k])delete q.store[k]}}beep(420,.05,'triangle',.05)}
  else if(a=='drop'){const q=plats[platS];for(const k of[q.store,sand?{}:PLAT_COST])for(const j in k)hold3[j]=(hold3[j]||0)+k[j];plats.splice(platS,1);closeSide()}},
 pk(v){const f=fleet[pickS.i];if(v!='x'){if(f.leg==1||f.leg==3||sum(f.load)){if(pickS.f=='a'||pickS.f=='b'){warn('Wait until the ship is parked and empty to change its stops');return}}f[pickS.f]=v=='none'?'':v;f.w=0}pickS=null},
 md(a,x){if(a=='add'){if(!modOk())return;if(!sand)for(const k in MOD_COST){let n=MOD_COST[k];const s=Math.min(n,station.store[k]||0);if(s)station.store[k]-=s;if(n>s)hold3[k]-=n-s}station.mods.push({rec:null,pr:0})}else if(a=='pick')modS=+x;else if(a=='set'){const m=station.mods[modS];if(m.run&&m.rec)for(const k in R[m.rec][2])station.store[k]=(station.store[k]||0)+R[m.rec][2][k];Object.assign(m,{rec:x,run:false,pr:0});modS=null}else modS=null},
 lk(x,y){sel.link=x===''?null:[+x,+y]},anchor:()=>flightKey('b')};
function anchor(){if(!unlocked.has('platform'))return warn(`Platforms unlock with the “${MS[7][0]}” contract`);if(!hitR||hitR.h>200)return warn('Aim at an asteroid within 200 m');const i=rocks.indexOf(hitR);if(plats.some(q=>q.r==i))return warn('This asteroid already has a platform');if(plats.length>=PLAT_MAX)return warn('You are running the most platforms you can');if(hitR.full<7)return warn('This asteroid is too small. Pick a bigger one.');
 if(!hasHold(PLAT_COST)){const k=Object.keys(PLAT_COST).find(k=>(hold3[k]||0)<PLAT_COST[k]);return warn(`Need ${PLAT_COST[k]-(hold3[k]||0)} more ${I[k][0].toLowerCase()} in the hold`)}
 payHold(PLAT_COST);const L=Math.hypot(F.p.x-hitR.x,F.p.y-hitR.y,F.p.z-hitR.z);plats.push({r:i,l:1,t:0,store:{},d:[F.p.x-hitR.x,F.p.y-hitR.y,F.p.z-hitR.z].map(v=>+(v/L).toFixed(4))});hitR.left=hitR.max;toast(platName(plats[plats.length-1])+' is digging. Send a cargo ship to collect.');beep(240,.3,'triangle',.08);save()}
const nearNode=()=>{if(mode!='space'||sysN)return null;if(docked())return'st';let b=null,bd=75;plats.forEach((q,i)=>{const r=rocks[q.r],d=Math.hypot(r.x-F.p.x,r.y-F.p.y,r.z-F.p.z)-r.s;if(d<bd){bd=d;b=i}});return b};
// saving
let uid='';const packLog=()=>({fs:1,uid,bare,fleet:fleet.map(({sure,...f})=>f),plats,station,sand,moved3});
function loadLog(o){bare=!!o.bare;uid=String(o.uid||'').replace(/\W/g,'').slice(0,12)||Math.random().toString(36).slice(2,12);sand=!!o.sand;moved3=+o.moved3||0;pickS=modS=platS=null;const it=k=>k=='*'||I[k]?k:'';
 fleet=(o.fleet||[]).slice(0,FLEET_MAX).map(f=>({n:String(f.n).replace(/[^\w ]/g,'').slice(0,24)||'Mule',a:/^(p\d|st|f\d+)$/.test(f.a)?f.a:'',b:/^(p\d|st|f\d+)$/.test(f.b)?f.b:'',out:it(f.out),back:it(f.back),keep:+f.keep||0,leg:[0,1,2,3].includes(f.leg)?f.leg:0,t:+f.t||0,w:+f.w||0,d:+f.d||30,load:nums(f.load,I),un:!!f.un,msg:'',hold:!!f.hold,trips:+f.trips||0,pa:f.pa||[0,0,0],pb:f.pb||[0,0,0]}));
 if(!o.fs)for(const f of fleet)if(f.leg&1)f.t=f.d;
 plats=(o.plats||[]).filter(q=>q.r>=0&&q.r<330).slice(0,PLAT_MAX).map(q=>({r:q.r|0,l:clamp(q.l|0,1,4),t:0,store:nums(q.store,I),d:Array.isArray(q.d)&&q.d.length==3&&q.d.every(Number.isFinite)?q.d:[0,1,0]}));
 station=o.station?{hp:o.station.hp,down:+o.station.down||0,store:nums(o.station.store,I),mods:(o.station.mods||[]).slice(0,MOD_MAX).map(m=>({rec:R[m.rec]?m.rec:null,pr:+m.pr||0,run:!!m.run}))}:null}
