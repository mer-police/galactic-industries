"use strict";
// ───────── Playing together ─────────
// One player hosts and runs the factory. Friends run a copy for smooth drawing, send what they change,
// and take the host's word for everything shared. Whoever is on a planet (the host first) runs its aliens.
const GAME_URL='https://mer-police.github.io/galactic-industries/',NVER=3,NPRE='galactic-ind-',MAXP=8;
const NET={on:false,guest:false,id:0,name:'',want:'',code:'',peer:null,con:null,links:new Map(),pl:new Map(),next:1,busy:'',err:'',host:''};
let NETOPT={},HT=null,recd=null,applying=false,nid=1;
let hitQ=new Map(),hurtQ=new Map(),deadQ=[],fxQ={tr:[],pj:[]},pendK=new Map(),sigW=new Map(),tA=0,tB=0,tF=0,nF=0,nB=0,vehS='',lostS=-1;
const NCOL=['#ffd257','#58d6e0','#ff8f6b','#a7e36b','#d6a2ff','#7db1ff','#ffb3d1','#e9fbff'];
const okName=n=>String(n||'').replace(/[^\p{L}\p{N} _-]/gu,'').trim().slice(0,16)||'Player';
try{NET.name=localStorage.getItem('galactic-industries-name')||''}catch{}
const rd=(v,n=100)=>Math.round(v*n)/n,fin=v=>Number.isFinite(+v)?+v:0,J_=JSON.stringify;
const others=()=>[...NET.pl.values()].filter(p=>p.id!=NET.id&&p.s);
const here=()=>others().filter(p=>p.s.pid==pid&&p.s.m<2);
function boss_(){if(!NET.on)return NET.id;const L=here().map(p=>p.id);if(mode!='space')L.push(NET.id);return Math.min(...L)}
const puppet=()=>NET.on&&boss_()!=NET.id;
// ── sending ──
function put1(c,m){try{if(c&&c.open)c.send(J_(m))}catch{}}
const toHost=m=>put1(NET.con,m),toAll=m=>{for(const c of NET.links.values())put1(c,m)};
// to one player, or to everyone else on a planet
function sendTo(m){m.t0=NET.id;if(NET.guest)toHost({t:'to',m});else relay(m)}
function relay(m){if(m.id!=null){if(m.id==0)got(m);else put1(NET.links.get(m.id),m);return}for(const p of NET.pl.values())if(p.id!=m.t0&&p.s&&p.s.pid==m.pid){if(p.id==0){if(!NET.guest)got(m)}else put1(NET.links.get(p.id),m)}}
// ── buildings on the wire ──
const SK=['m','rec','flt','inv','out','on','c','clk','link','en','heat','scr','hp','sh','rule','up','dn'];
function slim(e){const o={t:e.t,x:e.x,y:e.y,d:e.d};for(const k of SK){const v=e[k];if(v!=null&&v!==false&&v!==0)o[k]=typeof v=='number'?rd(v,k=='clk'?100:1):v}return o}
const sig=e=>e.l?e.t+e.d+(e.m||'')+Math.round(e.hp||0):J_(slim(e));
function cleanEnt(o){if(!o||typeof o!='object'||!okEnt(o)||!Number.isInteger(o.x)||!Number.isInteger(o.y))return null;const r={t:o.t,x:o.x,y:o.y,d:o.d};
 for(const k of['rec'])if(R[o[k]])r[k]=o[k];for(const k of['flt','out','up','dn','h'])if(I[o[k]])r[k]=o[k];for(const k of['m','on','c','f','pr','clk','en','heat','scr','hp','sh','fv','rd','a'])if(o[k]!=null&&Number.isFinite(+o[k]))r[k]=+o[k];
 if(o.ff&&FL.has(o.ff))r.ff=o.ff;if(o.inv)r.inv=nums(o.inv,I);if(Array.isArray(o.link)&&o.link.length==2)r.link=o.link.map(v=>v|0);if(o.rule&&I[o.rule.i])r.rule={i:o.rule.i,op:o.rule.op=='<'?'<':'>',n:fin(o.rule.n)};
 if(Array.isArray(o.q))r.q=o.q.slice(0,2).map(a=>Array.isArray(a)?a.filter(i=>I[i]).slice(0,20):[]);if(Array.isArray(o.l))r.l=o.l.slice(0,2).map(a=>Array.isArray(a)?a.filter(i=>Array.isArray(i)&&I[i[0]]).map(i=>[i[0],fin(i[1])]).slice(0,40):[]);if(o.run)r.run=true;return r}
function patchEnt(e,o){if(e.d!=o.d){e.d=o.d;dirty=true}if((e.rec||null)!=(o.rec||null)&&e.g!='furn'){e.run=false;e.pr=0;dirty=true}if(J_(e.link||0)!=J_(o.link||0))dirty=true;
 for(const k of SK){let v=o[k];if(v==null){if(k=='inv')v=e.inv?{}:null;else if(k=='on'||k=='c')v=e[k]==null?null:0;else if(k=='clk')v=e.clk?1:null;else if(k=='m'||k=='en'||k=='rec'&&e.g=='furn')continue;else v=null}if(v==null){if(e[k]!=null)e[k]=null}else e[k]=v}if(!e.rule)e.off=null}
const tl=(x,y)=>{const e=at(x,y);return e&&e.x==x&&e.y==y?e:null};
function applyEnts(set,del){const was=applying;applying=true;for(const k of del||[]){const e=tl(k[0]|0,k[1]|0);if(e&&e.g!='hub')dropEnt(e)}
 for(const q of set||[]){const o=cleanEnt(q);if(!o)continue;const e=tl(o.x,o.y);if(e&&e.t==o.t){patchEnt(e,o);touch(e);continue}const s=B[o.t].s,L=new Set();for(let j=0;j<s;j++)for(let i=0;i<s;i++){const g=at(o.x+i,o.y+j);if(g)L.add(g)}if([...L].some(g=>g.g=='hub')||B[o.t].g=='hub'&&hub)continue;for(const g of L)dropEnt(g);addEnt(unpack(o))}applying=was}
// every change to the grid is noted here
const touch=e=>{if(!NET.on||NET.guest)return;let s=pendK.get(pid);if(!s)pendK.set(pid,s=new Set());s.add(e.x+','+e.y)};
{const a=addEnt,d=dropEnt;addEnt=function(e){a(e);touch(e);if(recd)recd.keys.add(e.x+','+e.y);return e};dropEnt=function(e){d(e);touch(e);if(recd)recd.keys.add(e.x+','+e.y)}}
const inWorld=(id,f)=>{const w=worlds[id];if(!w)return;if(w===cur)return f();const c=cur;stash(c);enter(w);try{f()}finally{stash(w);enter(c)}};
function needWorld(id){if(worlds[id]||!PL[id])return;const c=cur;stash(c);const w=makeWorld(id,worlds[0].seed*10+id);makeSites();stash(w);enter(c);chunks.clear();mbase=null;terr3=stat3=true}
// ── a friend's own actions: run them here at once, then tell the host exactly what changed ──
const globs=()=>({ms,tech:J_(tech),log:J_(packLog()),lost:J_(lost.length?[lost.length,lost[lost.length-1]]:0),warp:warpD|0,sites:J_((cur.sites||[]).map(s=>s.done?1:0))});
function act(f,full,a,self){if(!NET.guest||recd||applying||!cur)return f.apply(self,a);const r=recd={keys:new Set(),st:{...store},pid,full,sg:full?new Map(ents.map(e=>[e,sig(e)])):null,g:full?globs():null};try{return f.apply(self,a)}finally{recd=null;sendAct(r)}}
function sendAct(r){if(r.pid!=pid)return;if(r.full)for(const e of ents){const s=r.sg.get(e);if(s!==undefined&&s!=sig(e))r.keys.add(e.x+','+e.y)}const m={t:'act',pid,set:[],del:[],sd:{},g:{}};for(const k of r.keys){const[x,y]=k.split(',').map(Number),e=tl(x,y);e?m.set.push(pack(e)):m.del.push([x,y])}
 for(const k of new Set([...Object.keys(store),...Object.keys(r.st)])){const d=(store[k]||0)-(r.st[k]||0);if(d)m.sd[k]=d}
 if(r.full){const g=globs(),w=r.g;if(g.ms!=w.ms)m.g.ms=g.ms;if(g.tech!=w.tech)m.g.tech=tech;if(g.log!=w.log)m.g.log=packLog();if(g.lost!=w.lost)m.g.lost=lost;if(g.warp!=w.warp)m.g.warp=g.warp;if(g.sites!=w.sites)m.g.sites=(cur.sites||[]).map(s=>s.done?1:0)}
 if(m.set.length||m.del.length||Object.keys(m.sd).length||Object.keys(m.g).length)toHost(m)}
function setLog(o){const k=[pickS,modS,platS];loadLog({...o,sand});[pickS,modS,platS]=k;if(platS!=null&&!plats[platS])platS=null}
function hostAct(m,p){const g=m.g||{};if(!worlds[m.pid])return;if(g.ms!=null){if(g.ms!=ms+1)return;ms++;recalcUnlock();toast(`${p.name} shipped a contract`);beep(784,.3,'triangle',.08)}
 inWorld(m.pid,()=>{applyEnts((m.set||[]).slice(0,4000),(m.del||[]).slice(0,4000));for(const k in m.sd||{})if(I[k]&&Number.isFinite(m.sd[k]))store[k]=Math.max(0,(store[k]||0)+m.sd[k]);if(Array.isArray(g.sites)&&cur.sites)g.sites.forEach((d,i)=>{const s=cur.sites[i];if(d&&s&&!s.done){s.done=1;if((s.k=='ruin'||s.k=='wreck')&&m.pid==pid&&mode!='space')guards(s)}})});
 if(g.tech){const t=nums(g.tech,UP);for(const k in t)tech[k]=Math.max(tech[k]||0,Math.min(99,t[k]|0))}if(g.log)setLog(g.log);if(g.warp)warpD=clamp(g.warp|0,warpD|0,2);if(Array.isArray(g.lost))lost=g.lost.filter(okEnt).slice(-200);tB=0}
const guards=s=>{for(let i=0;i<4+pid;i++){const a=i/5*TAU,f=addFoe(i%4==3?'spitter':'crawler',clamp(s.x+Math.cos(a)*11,2,N-2),clamp(s.y+Math.sin(a)*11,2,N-2));f.guard=s;f.run=99;f.pp=true}};
const wrapF=(f,full)=>function(...a){return act(f,full,a,this)};
place=wrapF(place);remove=wrapF(remove);doUndo=wrapF(doUndo);payAmmo=wrapF(payAmmo);rebuildLost=wrapF(rebuildLost,1);rotate=wrapF(rotate,1);loot=wrapF(loot,1);anchor=wrapF(anchor,1);board=wrapF(board);touchDown=wrapF(touchDown);summon=wrapF(summon);{const s=stepSummon,w=wrapF(s);stepSummon=dt=>{if(SUM)w(dt)}}
{const ui_=new Set(['spd','cat','tool','view','tab','close','fold','closewin','hot','dockmenu','mute','copysave','mm','menu','go','nav','cam','miss','jump']);for(const k in ACT)if(!ui_.has(k)&&k!='load')ACT[k]=wrapF(ACT[k],1);const l=ACT.load;ACT.load=()=>NET.on?warn('Leave the shared world before loading a code'):l()}
{const f=setSpeed;setSpeed=s=>NET.guest?warn('Only the host can change the speed'):f(s)}
// ── aliens ──
{const sf=stepFoe,hp_=hurtP,hf=hitFoe,ht=hurt,st=stepTurret,sr=stepRaid,rb=stepRobots,pi=stepPirates,af=addFoe,vi=visit;
 addFoe=function(...a){const f=af(...a);f.nid=NET.id*1e6+nid++;return f};
 stepFoe=function(f,dt){if(!NET.on)return sf(f,dt);if(puppet())return follow(f,dt);const lay=y=>(y<-1.2)==!!f.cv;let b=null,bd=mode=='space'||menuOn?1e9:Math.hypot(P.x-f.x,P.z-f.z)+(lay(P.y)?0:4e3);for(const p of here()){if(!lay(p.s.y))continue;const q=Math.hypot(p.s.x-f.x,p.s.z-f.z);if(q<bd){bd=q;b=p}}if(!b)return sf(f,dt);const o=[P.x,P.y,P.z];P.x=b.s.x;P.y=b.s.y;P.z=b.s.z;HT=b.id;try{sf(f,dt)}finally{HT=null;[P.x,P.y,P.z]=o}};
 hurtP=function(d){if(HT!=null){hurtQ.set(HT,(hurtQ.get(HT)||0)+d);return}hp_(d)};
 hurt=function(e,d){if(!NET.guest)ht(e,d)};
 hitFoe=function(f,d,mine,col){if(NET.on&&puppet()){if(!mine||f.gone)return;f.fl=.07;hitM=.12;hitQ.set(f.nid,(hitQ.get(f.nid)||0)+d*gunDmg()*aimK());return}hf(f,d,mine,col);if(NET.on&&f.gone&&!f.dq){f.dq=1;deadQ.push(f.nid)}};
 stepTurret=function(e,dt){const n=PJ.length;st(e,dt);if(NET.on&&puppet())for(let i=n;i<PJ.length;i++)PJ[i].dmg=0};
 stepRaid=dt=>{if(!NET.guest)sr(dt)};stepRobots=dt=>{if(!NET.guest)rb(dt)};stepPirates=dt=>{if(!NET.guest)pi(dt)};
 visit=function(id){vi(id);if(NET.guest&&!applying){foes=[];toHost({t:'visit',pid:id})}}}
function follow(f,dt){f.fl=(f.fl||0)-dt;f.bite=(f.bite||0);if(f.tx==null)return;const k=Math.min(1,dt*9),ox=f.x,oz=f.z;f.x+=(f.tx-f.x)*k;f.y+=(f.ty-f.y)*k;f.z+=(f.tz-f.z)*k;f.yaw+=Math.atan2(Math.sin(f.tw-f.yaw),Math.cos(f.tw-f.yaw))*k;f.mv=Math.hypot(f.x-ox,f.z-oz)/(dt||1);f.ph+=f.mv*dt}
function sendFoes(){nF++;const L=here();if(!L.length)return;const all=nF%6==1,o=[];for(const f of foes){if(f.gone)continue;if(!all&&!f.raid&&!f.awake&&!L.some(p=>Math.hypot(p.s.x-f.x,p.s.z-f.z)<100))continue;o.push([f.nid,f.k,rd(f.x),rd(f.y),rd(f.z),rd(f.yaw),Math.ceil(f.hp),Math.ceil(f.max),(f.raid?1:0)|(f.awake?2:0)|(f.bite>0?4:0)|(f.cv?8:0)])}
 sendTo({t:'foes',pid,all,l:o,dead:deadQ,si:all?(cur.sites||[]).map(s=>[s.done?1:0,Math.ceil(s.hp||0)]):0});deadQ=[]}
function gotFoes(m){if(m.pid!=pid||!puppet()||!Array.isArray(m.l))return;const M=new Map(foes.map(f=>[f.nid,f])),seen=new Set();for(const id of m.dead||[]){const f=M.get(id);if(f){splat(f);f.gone=1;const v=farV(f.x,f.z);noise_(.18,700,.12*v)}}
 for(const q of m.l){const[id,k,x,y,z,w,hp,mx,fl]=q;if(!FK[k]&&k!='boss'||![x,y,z,w,hp,mx].every(Number.isFinite))continue;let f=M.get(id);if(!f){const s=(cur.sites||[]).find(s=>s.k==(k=='hive'?'hive':'lair')&&Math.hypot(s.x-x,s.y-z)<90);if(k=='boss'){if(!s)continue;f=bossFoe(s)}else{f=addFoe(k,x,z);if(fl&8){f.cv=((cur.sites||[]).filter(s=>s.k=='shrine').map(s=>[Math.hypot(s.x-x,s.y-z),s]).sort((a,b)=>a[0]-b[0])[0]||[])[1];f.mini=FK[k].mini;f.y=y}if(k=='hive')f.site=(cur.sites||[]).find(s=>s.k=='hive'&&Math.hypot(s.x+.5-x,s.y+.5-z)<2)}f.nid=id;f.x=x;f.y=y;f.z=z;f.yaw=w}
  f.tx=x;f.ty=y;f.tz=z;f.tw=w;f.hp=hp;f.max=mx;f.raid=!!(fl&1);f.bite=fl&4?.2:0;if(f.mini){const a=!!(fl&2);if(a&&!f.awake&&P.y<-1&&Math.hypot(f.x-P.x,f.z-P.z)<45)banner(f.d.n,'');f.awake=a}if(k=='boss'){f.awake=!!(fl&2);f.d.calm=f.awake?0:1}seen.add(id)}
 if(m.all){foes=foes.filter(f=>seen.has(f.nid));if(Array.isArray(m.si)&&cur.sites)m.si.forEach((v,i)=>{const s=cur.sites[i];if(s&&Array.isArray(v)){if(v[0])s.done=1;if(s.k=='hive')s.hp=fin(v[1])}})}}
// ── shots others can see ──
const seen_=f=>function(...a){const n=TR.length,p=PJ.length,r=f.apply(this,a);if(NET.on&&NET.pl.size>1){for(const t of TR.slice(n,n+5))if(fxQ.tr.length<30)fxQ.tr.push([...t.a,...t.b].map(v=>rd(v,10)).concat(t.w,t.c));for(const q of PJ.slice(p))if(!q.foe)fxQ.pj.push([q.k,...[q.x,q.y,q.z,q.vx,q.vy,q.vz].map(v=>rd(v,10)),q.g||0,rd(q.l),q.aoe||1])}return r};
shoot=seen_(shoot);carFire=seen_(carFire);airFire=seen_(airFire);airMissile=seen_(airMissile);
function gotFx(m){if(m.pid!=pid||mode=='space')return;for(const q of(m.tr||[]).slice(0,30)){if(!q.slice(0,7).every(Number.isFinite))continue;TR.push({a:q.slice(0,3),b:q.slice(3,6),l:.09,m:.09,w:Math.min(.2,q[6]),c:'yrb'.includes(q[7])?q[7]:'y'})}if((m.tr||[]).length)noise_(.08,2400,.1*farV(m.tr[0][0],m.tr[0][2]));
 for(const q of(m.pj||[]).slice(0,40)){if(!['rocket','gren','void','acid','rock','spore'].includes(q[0])||!q.slice(1,10).every(Number.isFinite))continue;const a=['acid','rock','spore'].includes(q[0]);PJ.push({k:q[0],x:q[1],y:q[2],z:q[3],vx:q[4],vy:q[5],vz:q[6],g:q[7],l:Math.min(8,q[8]),aoe:clamp(q[9],.5,8),dmg:a?clamp(fin(q[10]),0,60):0,foe:a?1:0,far:1,seek:q[0]=='spore'?1:0})}gotHaz(m.hz)}
// ── who is where ──
function myState(){const sp=mode=='space',a=mode=='air',o=sp||a?F.p:P,q=sp?F.q:a?shipQ():null,vi=car?vehs().indexOf(car):-1;return{x:rd(o.x),y:rd(o.y),z:rd(o.z),w:rd(P.yaw),p:rd(P.pitch),m:sp?2:a?1:0,pid,sys:sysN,v:vi,vw:car?rd(car.yaw):0,vh:car?Math.ceil(car.hp):0,q:q?[q.x,q.y,q.z,q.w].map(v=>rd(v,1000)):0,g:gunSel?1:0,hp:Math.ceil(hpP)}}
const okState=s=>s&&typeof s=='object'&&['x','y','z','w','p','m','pid','sys','v','vw','vh','g','hp'].every(k=>Number.isFinite(s[k]))&&PL[s.pid]&&(!s.q||Array.isArray(s.q)&&s.q.length==4&&s.q.every(Number.isFinite));
function setPl(id,name,s){let p=NET.pl.get(id);if(!p)NET.pl.set(id,p={id,name:okName(name),c:NCOL[id%NCOL.length]});if(!okState(s))return;const o=p.s;p.s=s;if(!p.d||!o||o.m!=s.m||o.pid!=s.pid||Math.hypot(p.d.x-s.x,p.d.z-s.z)>(s.m==2?900:40))p.d={x:s.x,y:s.y,z:s.z,w:s.w,ph:0,mv:0}}
function smooth(dt){for(const p of others()){const d=p.d,s=p.s,k=Math.min(1,dt*(s.m==2?7:11)),ox=d.x,oz=d.z;d.x+=(s.x-d.x)*k;d.y+=(s.y-d.y)*k;d.z+=(s.z-d.z)*k;d.w+=Math.atan2(Math.sin(s.w-d.w),Math.cos(s.w-d.w))*k;d.mv+=(Math.hypot(d.x-ox,d.z-oz)/(dt||1)-d.mv)*Math.min(1,dt*10);d.ph+=d.mv*dt;if(s.m==0&&s.pid==pid&&s.v>=0){const v=vehs()[s.v];if(v&&v!==car){v.x=d.x;v.z=d.z;v.yaw+=Math.atan2(Math.sin(s.vw-v.yaw),Math.cos(s.vw-v.yaw))*k;v.hp=s.vh;v.drv=performance.now()}}}}
const driven=v=>v.drv&&performance.now()-v.drv<600;
const packVeh=()=>vehs().map(v=>({t:v.t,x:rd(v.x),z:rd(v.z),yaw:rd(v.yaw),hp:Math.round(v.hp)})),vehSig=()=>pid+vehs().map(v=>v.t).join();
function setVeh(L){if(!Array.isArray(L))return;const i=car?vehs().indexOf(car):-1,o=vehs();cur.veh=L.filter(v=>v&&VH[v.t]&&Number.isFinite(v.x)&&Number.isFinite(v.z)).slice(0,20).map((v,k)=>o[k]&&o[k].t==v.t?o[k]:{t:v.t,x:v.x,z:v.z,yaw:fin(v.yaw),hp:fin(v.hp),sp:0});if(car&&!vehs().includes(car)){const v=vehs()[i];if(v)car=v;else{car=null;firing=false}}}
// ── the clock ──
function netTick(dt){if(!NET.on)return;const now=performance.now();smooth(dt);
 if(now-tA>100){tA=now;const s=myState();
  if(NET.guest)toHost({t:'st',s});else{setPl(0,NET.name,s);toAll({t:'pl',l:[...NET.pl.values()].filter(p=>p.s).map(p=>[p.id,p.name,p.s])});flush_()}
  if(NET.guest&&dugQ.size){toHost({t:'dig',pid,d:[...dugQ]});dugQ=new Map()}if(!NET.guest&&goneQ.length){toAll({t:'gone',l:goneQ});goneQ=[]}
  if(hitQ.size){sendTo({t:'hits',pid,id:boss_(),h:[...hitQ].map(h=>[h[0],rd(h[1])])});hitQ=new Map()}
  for(const[id,d]of hurtQ)sendTo({t:'hurt',id,d:rd(d)});hurtQ=new Map();
  if(!puppet())for(const q of PJ)if(q.foe&&!q.far&&!q.sn){q.sn=1;fxQ.pj.push([q.k,...[q.x,q.y,q.z,q.vx,q.vy,q.vz].map(v=>rd(v,10)),q.g,rd(q.l),q.aoe,q.dmg])}
  if(fxQ.tr.length||fxQ.pj.length||fxQ.hz&&fxQ.hz.length){if(here().length)sendTo({t:'fx',pid,...fxQ});fxQ={tr:[],pj:[],hz:[]}}
  const v=vehSig();if(v!=vehS){if(vehS&&vehS.split(/[a-z]/)[0]==v.split(/[a-z]/)[0]&&here().length+NET.links.size||NET.guest&&vehS)NET.guest?toHost({t:'veh',pid,l:packVeh()}):toAll({t:'veh',pid,l:packVeh()});vehS=v}}
 if(now-tF>150&&mode!='space'){tF=now;if(!puppet())sendFoes()}
 if(!NET.guest&&now-tB>500){tB=now;nB++;const more=nB%5==0;for(const[id,c]of NET.links){const p=NET.pl.get(id);if(!p||!p.s)continue;const w=worlds[p.s.pid],st=w===cur?store:w&&w.store,m={t:'state',pid:p.s.pid,store:st||{},ms,tech,time:rd(time),speed,warp:warpD|0,won,terra:w&&w.terra||0,rh:pid,raid:{on:raid.on,left:raid.left,tot:raid.tot||0,t:rd(raid.t),n:raid.n,from:raid.from&&raid.from[0]?[rd(raid.from[0].x),rd(raid.from[0].z)]:0}};
  if(more){m.log=packLog();m.made=made;if(lostS!=lost.length||nB%20==0)m.lost=lost.slice(-200);if(w)m.veh=(w.veh||[]).map(v=>({t:v.t,x:rd(v.x),z:rd(v.z),yaw:rd(v.yaw),hp:Math.round(v.hp)}))}put1(c,m)}if(more)lostS=lost.length}}
// changed buildings: new and removed ones at once, the rest in slices
function flush_(){const P_=new Set([...NET.pl.values()].filter(p=>p.id&&p.s).map(p=>p.s.pid));for(const id of P_){const w=worlds[id];if(!w)continue;const G=w===cur?grid:w.grid,E=w===cur?ents:w.ents,set=[],del=[];let S=sigW.get(id);if(!S)sigW.set(id,S={i:0,m:new WeakMap()});
  for(const k of pendK.get(id)||[]){const[x,y]=k.split(',').map(Number),e=G[y*N+x];if(e&&e.x==x&&e.y==y){set.push(pack(e));S.m.set(e,sig(e))}else del.push([x,y])}
  for(let n=Math.min(300,E.length);n--;){S.i=(S.i+1)%E.length;const e=E[S.i],s=sig(e);if(S.m.get(e)!==s){S.m.set(e,s);set.push(slim(e))}}
  if(set.length||del.length)for(const p of NET.pl.values())if(p.id&&p.s&&p.s.pid==id)put1(NET.links.get(p.id),{t:'ents',pid:id,set,del})}pendK.clear()}
// ── receiving ──
function got(m){switch(m.t){
 case'pl':{const L=new Set();for(const q of m.l||[]){L.add(q[0]);if(q[0]!=NET.id){if(!NET.pl.has(q[0])&&started&&NET.ready)toast(`${okName(q[1])} is here`);setPl(q[0]|0,q[1],q[2])}else if(!NET.pl.has(q[0]))NET.pl.set(q[0],{id:q[0],name:NET.name})}for(const[id,p]of NET.pl)if(!L.has(id)){NET.pl.delete(id);toast(`${p.name} left`);redraw()}if(NET.np!=L.size){NET.np=L.size;redraw()}break}
 case'ents':if(m.pid==pid)applyEnts(m.set,m.del);break;
 case'veh':if(m.pid==pid){setVeh(m.l);vehS=vehSig()}break;
 case'state':{const n=clamp(m.ms|0,0,MS.length);if(n!=ms){if(n>ms)toast('Contract shipped: '+MS[n-1][0]);ms=n;recalcUnlock()}tech=nums(m.tech,UP);if(Math.abs(time-fin(m.time))>.4)time=fin(m.time);speed=[0,1,2,4].includes(m.speed)?m.speed:1;warpD=clamp(m.warp|0,0,2);won=!!m.won;
  if(m.pid==pid){const s=nums(m.store,I);for(const k in store)if(!s[k])delete store[k];Object.assign(store,s);if(cur)cur.terra=clamp(fin(m.terra),0,100);if(m.veh&&m.veh.map(v=>v&&v.t).join()!=vehs().map(v=>v.t).join()){setVeh(m.veh);vehS=vehSig()}}
  const r=m.raid||{},on=!!r.on&&m.rh==pid;if(on&&!raid.on)toast(`Raid! ${r.tot|0} aliens are coming.`);if(!on&&raid.on)toast('The raid is over.');Object.assign(raid,{on,left:r.left|0,tot:r.tot|0,t:m.rh==pid?fin(r.t):999,n:r.n|0,from:m.rh==pid&&Array.isArray(r.from)?[{x:fin(r.from[0]),z:fin(r.from[1])}]:null});
  if(m.log&&!recd)setLog(m.log);if(m.made)made=nums(m.made,new Proxy({},{get:(_,k)=>I[k]||['kills','raids','ruins','ships','minis'].includes(k)}));if(Array.isArray(m.lost))lost=m.lost.filter(okEnt);break}
 case'w':if(m.w&&m.w.id==pid&&okW(m.w)){applying=true;try{loadWorld(m.w)}finally{applying=false}undo=[];dirty=true;chunks.clear();mbase=null;terr3=stat3=true;decD=true;makeSites();foes=[];if(!puppet())enterCombat();vehS=''}break;
 case'gone':for(const q of m.l||[])if(q[0]==pid&&ore[q[1]|0]){deplete(q[1]|0)}break;
 case'cave':if(cur&&m.pid==pid)CV.heard(m,cur);break;
 case'foes':gotFoes(m);break;case'fx':gotFx(m);break;
 case'hits':if(m.pid==pid&&!puppet())for(const h of(m.h||[]).slice(0,300)){const f=foes.find(f=>f.nid==h[0]);if(!f||f.gone||!Number.isFinite(h[1]))continue;const r=inv.relic||0;netHit=true;try{hitFoe(f,clamp(h[1],0,5000)/gunDmg(),0)}finally{netHit=false}f.pp=true;hitM=0;if((inv.relic||0)>r){inv.relic=r;if(!r)delete inv.relic;sendTo({t:'give',id:m.t0,k:'relic',n:1})}}break;
 case'hurt':hurtP(clamp(fin(m.d),0,200));break;
 case'give':if(I[m.k])inv[m.k]=(inv[m.k]||0)+clamp(m.n|0,0,50);break;
 case'bye':leaveNet(m.why=='full'?'That world is full.':m.why=='ver'?'The host is on a different version. Both of you should reload the page.':'The host closed the world.')}}
const okW=w=>w&&PL[w.id]&&Array.isArray(w.ents)&&w.ents.every(okEnt);
function hostGot(id,c,raw){let m;try{m=JSON.parse(raw)}catch{return}if(!m||typeof m!='object')return;c.seen=Date.now();let p=NET.pl.get(id);
 if(m.t=='hi'){if(p)return;if(m.v!=NVER||NET.pl.size>=MAXP){put1(c,{t:'bye',why:m.v!=NVER?'ver':'full'});setTimeout(()=>c.close(),500);return}p={id,name:okName(m.name),c:NCOL[id%NCOL.length]};NET.pl.set(id,p);NET.links.set(id,c);const o=serial();for(const k of['inv','hold','fuel','suit','hb','mags','arms','queue','sup','perks','hpP','pl','space','air','mute'])delete o[k];put1(c,{t:'world',id,host:NET.name,save:o,at:mode=='space'?0:[P.x,P.z]});toast(`${p.name} joined`);beep(660,.2,'triangle',.08);redraw();return}
 if(!p)return;try{switch(m.t){case'st':setPl(id,p.name,m.s);break;case'act':hostAct(m,p);break;case'cave':if(worlds[m.pid]){CV.heard(m,worlds[m.pid]);toAll(m)}break;case'dig':if(worlds[m.pid])inWorld(m.pid,()=>{for(const q of(m.d||[]).slice(0,60))mineAt(clamp(q[0]|0,0,N*N-1),clamp(q[1]|0,1,20))});break;case'visit':if(PL[m.pid]){needWorld(m.pid);inWorld(m.pid,()=>{makeSites();CV.sites()});stash(cur);put1(c,{t:'w',w:packWorld(worlds[m.pid])})}break;case'veh':if(worlds[m.pid])inWorld(m.pid,()=>setVeh(m.l));toAll({t:'veh',pid:m.pid,l:m.l});vehS=vehSig();break;case'to':if(m.m&&['foes','fx','hits','hurt','give'].includes(m.m.t)){m.m.t0=id;if(m.m.t=='foes'&&Array.isArray(m.m.si)&&worlds[m.m.pid]&&m.m.pid!=pid)(worlds[m.m.pid].sites||[]).forEach((s,i)=>{const v=m.m.si[i];if(v){if(v[0])s.done=1;if(s.k=='hive')s.hp=fin(v[1])}});relay(m.m)}}}catch(e){console.warn('Skipped a message',e)}}
function dropPl(id){const p=NET.pl.get(id);NET.pl.delete(id);const c=NET.links.get(id);NET.links.delete(id);try{c&&c.close()}catch{}if(p){toast(`${p.name} left`);redraw()}}
// ── connecting ──
const netErr=e=>({'peer-unavailable':'No open world has that code. Check it with your friend.','browser-incompatible':'This browser cannot connect to other players.','network':'Could not reach the meeting server. Check your connection.','server-error':'The meeting server is not answering. Try again in a minute.'})[e&&e.type]||'Could not connect. Try again.';
const mkCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v%32]).join('');
function hostNet(){NET.err='';NET.busy='Opening your world';redraw();const code=mkCode(),pr=NET.peer=new Peer(NPRE+code,NETOPT);
 pr.on('open',()=>{if(NET.on)return;NET.busy='';NET.on=true;NET.guest=false;NET.id=0;NET.code=code;NET.next=1;NET.pl.clear();NET.pl.set(0,{id:0,name:NET.name});started=true;save();for(const f of foes)if(!f.nid)f.nid=nid++;redraw()});
 pr.on('connection',c=>{const id=NET.next++;c.seen=Date.now();c.on('data',d=>hostGot(id,c,d));c.on('close',()=>NET.links.get(id)===c&&dropPl(id));c.on('error',()=>{})});
 pr.on('disconnected',()=>{if(NET.on&&!pr.destroyed)setTimeout(()=>{try{pr.disconnected&&!pr.destroyed&&pr.reconnect()}catch{}},3000)});
 pr.on('error',e=>{if(NET.on)return;NET.busy='';NET.err=netErr(e);try{pr.destroy()}catch{}redraw()})}
function stopHost(){toAll({t:'bye'});const p=NET.peer;setTimeout(()=>{try{p.destroy()}catch{}},400);NET.on=false;NET.links.clear();NET.pl.clear();NET.code='';for(const v of vehs())v.drv=0;redraw()}
function joinNet(code){NET.err='';NET.busy='Looking for that world';redraw();const pr=NET.peer=new Peer(NETOPT),fail=t=>{if(NET.on)return;clearTimeout(to);NET.busy='';NET.err=t;try{pr.destroy()}catch{}redraw()},to=setTimeout(()=>fail('No answer from that world. The host needs to keep the game open, and some networks block direct connections.'),25000);
 pr.on('error',e=>fail(netErr(e)));pr.on('open',()=>{const c=NET.con=pr.connect(NPRE+code,{reliable:true});c.on('open',()=>{NET.busy='Loading the world';redraw();c.seen=Date.now();put1(c,{t:'hi',v:NVER,name:NET.name})});
  c.on('data',d=>{c.seen=Date.now();let m;try{m=JSON.parse(d)}catch{return}if(!m)return;if(m.t=='world'&&!NET.on){clearTimeout(to);NET.code=code;enterNet(m);return}if(m.t=='bye'&&!NET.on)return fail(m.why=='full'?'That world is full.':'The host is on a different version. Both of you should reload the page.');if(NET.on&&NET.ready)try{got(m)}catch(e){console.warn('Skipped a message',e)}});c.on('close',()=>NET.on?leaveNet('You lost the connection to the host.'):fail('The host closed the connection.'))})}
const PROF='galactic-industries-friends',profs=()=>{try{return JSON.parse(localStorage.getItem(PROF))||{}}catch{return{}}};
function saveProfile(){if(!NET.ready)return;const a=profs();a[uid]={inv,hold:hold3,fuel,suit,hb,mags,arms:[...arms],sup,perks,at:Date.now()};const k=Object.keys(a).sort((x,y)=>a[y].at-a[x].at);for(const q of k.slice(12))delete a[q];try{localStorage.setItem(PROF,J_(a))}catch{}}
function enterNet(m){const o=m.save;if(!valid(o)){NET.busy='';NET.err='That world could not be read.';redraw();return}NET.on=NET.guest=true;NET.id=m.id|0;NET.host=okName(m.host);NET.pl.clear();fade(' ');setTimeout(()=>{applying=true;try{const pr=profs()[String(o.uid)]||{inv:{ammo:60},fuel:100};for(const k of['inv','hold','fuel','suit','hb','mags','arms','sup','perks'])if(pr[k]!=null)o[k]=pr[k];if(!m.at)o.pid=0;const s=o.worlds.some(w=>w.ents.some(e=>e.t=='ship'));load(o);if(!s)for(const e of ents.filter(e=>e.g=='ship'))dropEnt(e);if(m.at){const a=Math.random()*TAU;P.x=clamp(fin(m.at[0])+Math.cos(a)*2,1,N-1);P.z=clamp(fin(m.at[1])+Math.sin(a)*2,1,N-1)}foes=[];pirT=1e9}catch(e){applying=false;NET.on=NET.guest=false;leaveNet('That world could not be opened.');return}applying=false;NET.busy='';NET.ready=true;closeMenu();try{history.replaceState(null,'','#join='+NET.code)}catch{}toast(`You joined ${NET.host}'s world`);setTimeout(()=>fade(),80)},480)}
function leaveNet(t){saveProfile();NET.ready=false;NET.on=false;try{sessionStorage.setItem('gi-note',t||'')}catch{}try{NET.peer.destroy()}catch{}unlock();fade(t||'Leaving');setTimeout(()=>{try{history.replaceState(null,'',location.pathname+location.search)}catch{}location.reload()},t?1500:300)}
// keeps the world alive while the host looks at another tab, and notices lost players
let hidL=0;setInterval(()=>{if(!NET.on)return;const now=Date.now();if(NET.guest){toHost({t:'ping'});if(NET.con&&now-NET.con.seen>25000)leaveNet('You lost the connection to the host.')}else{toAll({t:'ping'});for(const[id,c]of NET.links)if(now-c.seen>25000)dropPl(id)}},2000);
setInterval(()=>{const n=performance.now();if(NET.on&&!NET.guest&&document.hidden&&n-last>400){const dt=Math.min(1.2,(n-Math.max(hidL,last))/1000);hidL=n;for(let i=0;i<dt*60*speed;i++)sim(1/60);if(mode!='space')for(let i=0;i<dt*20;i++)stepCombat(.05*speed,.05);netTick(dt)}},250);
addEventListener('pagehide',()=>{try{NET.peer&&NET.peer.destroy()}catch{}});
// ── menu ──
const netOK=()=>typeof Peer!='undefined'&&!window.claude&&!/claude/.test(location.hostname),joinURL=()=>(location.protocol.startsWith('http')?location.origin+location.pathname:GAME_URL)+'#join='+NET.code;
const redraw=()=>{if(menuOn&&view=='mp')drawMenu(false)};
function mpHTML(){const back='<button data-a="mm:main" class="back">Back</button>',L=[...NET.pl.values()].map(p=>`<div class="slot"><div><b>${p.name}</b><small>${p.id==0?'Host':'Friend'}${p.id==NET.id?', you':p.s?', '+(p.s.m==2?SYSN[p.s.sys]||'In space':PL[p.s.pid].n):''}</small></div></div>`).join('');
 if(!netOK())return`<h2>Play with friends</h2><p>Sharing a world works on the website version of the game.</p><p><a href="${GAME_URL}" target="_blank" rel="noopener">${GAME_URL.slice(8)}</a></p><p>To bring this factory along, choose Copy save code in the game, then load that code there.</p>`+back;
 if(NET.on&&NET.guest)return`<h2>${NET.host}'s world</h2>${L}<p>Your backpack, guns and shuttle hold are kept in this browser for next time.</p><button class="go" data-a="mm:go">Back to the game</button><button data-a="mp:leave">Leave this world</button>`+back;
 if(NET.on)return`<h2>Your world is open</h2><p>Send friends this link. They can also type the code <b class="code">${NET.code}</b></p><input id="mplink" readonly aria-label="Invite link" value="${joinURL()}"><button class="go" data-a="mp:copy">Copy invite link</button><h3>Players, ${NET.pl.size} of ${MAXP}</h3>${L}<p>Keep this game open while friends play. They leave when you close it.</p><button data-a="mm:go">Back to the game</button><button data-a="mp:stop">Close to friends</button>`+back;
 const d=NET.busy?'disabled':'';return`<h2>Play with friends</h2><label class="opt"><span>Your name</span><input id="mpname" maxlength="16" autocomplete="off" placeholder="Player" value="${okName(NET.name)=='Player'?'':okName(NET.name)}"></label>${NET.busy?`<p>${NET.busy}...</p>`:''}${NET.err?`<p class="bad">${NET.err}</p>`:''}<h3>Join a friend</h3><label class="opt"><span>Code</span><input id="mpcode" maxlength="80" autocomplete="off" spellcheck="false" placeholder="ABC123" value="${String(NET.want).replace(/[^\w]/g,'')}"></label><button class="${NET.want?'go':''}" data-a="mp:join" ${d}>Join world</button><h3>Host your world</h3><p>Friends build, fight and fly in the factory you have loaded. Only join people you know, since players connect to each other directly.</p><button class="${NET.want?'':'go'}" data-a="mp:host" ${d}>Open my world to friends</button>`+back}
{const f=menuHTML;menuHTML=function(){if(view=='mp')return mpHTML();let h=f();if(view=='main'){if(NET.on)h=h.replace(/<button class="big[^"]*" data-a="mm:(new|sand|load)">.*?<\/button>/g,'');h=h.replace('<button class="big" data-a="mm:opts">',`<button class="big" data-a="mm:mp">${NET.on?'Friends, '+NET.pl.size+' playing':'Play with friends'}</button>$&`)}return h}}
const keepName=()=>{const a=$('mpname'),c=$('mpcode');if(a){NET.name=okName(a.value);try{localStorage.setItem('galactic-industries-name',NET.name)}catch{}}if(c){const v=c.value.trim();NET.want=(v.split('join=')[1]||v).replace(/[^a-z0-9]/gi,'').toUpperCase().slice(0,6)}};
ACT.mp=a=>{keepName();if(a=='host')hostNet();else if(a=='join'){if(NET.want.length!=6){NET.err='Codes have six letters and numbers.';return redraw()}joinNet(NET.want)}else if(a=='stop')stopHost();else if(a=='leave')leaveNet();else if(a=='copy'){const t=joinURL(),b=document.querySelector('[data-a="mp:copy"]');navigator.clipboard.writeText(t).then(()=>{b.textContent='Copied'},()=>{$('mplink').focus();$('mplink').select();b.textContent='Press Ctrl C to copy'})}};
$('mainmenu').addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.id=='mpcode'){e.preventDefault();ACT.mp('join')}});
{const m=/join=([A-Z0-9]{6})/i.exec(location.hash);if(m){NET.want=m[1].toUpperCase();view='mp'}let n='';try{n=sessionStorage.getItem('gi-note')||'';sessionStorage.removeItem('gi-note')}catch{}if(n)setTimeout(()=>toast(n),2500)}
// ── drawing friends ──
const bodyG=c=>build([rb(.52,.62,.34,.1,0,.82,0,c),rb(.4,.5,.22,.07,0,.88,.27,'#7d8ba3'),ball(.25,0,1.62,0,CR),rb(.36,.22,.16,.07,0,1.52,-.16,'#1d3a44'),bx(.54,.08,.36,0,.84,0,PU),bx(.1,.06,.03,0,1.25,-.18,'#ffd257')]),
 limbL=c=>build([rb(.2,.78,.22,.07,0,-.76,0,c),rb(.23,.14,.32,.05,0,-.84,-.04,PU)]),limbA=c=>build([rb(.16,.6,.18,.06,0,-.56,0,c),ball(.1,0,-.6,0,PU)]);
NCOL.forEach((c,i)=>{MODEL['fr'+i]=()=>bodyG(c);MODEL['fl'+i]=()=>limbL(c);MODEL['fa'+i]=()=>limbA(c)});MODEL.fgun=()=>build([bx(.09,.13,.62,0,0,-.2,'#7d8ba3'),bx(.07,.2,.1,0,-.16,.02,PU)]);
const nM=[];function drawFriends(m,dt){if(!NET.on)return;const T4=nM.length?nM:(nM.push(new THREE.Matrix4(),new THREE.Matrix4(),new THREE.Vector3(),new THREE.Quaternion(),new THREE.Vector3(1,1,1),new THREE.Euler()),nM),[a,b,v,q,one,eu]=T4;
 for(const p of here()){const d=p.d,s=p.s,i=p.id%NCOL.length;if(s.m==1){v.set(d.x,d.y,d.z);if(s.q)q.set(...s.q).normalize();a.compose(v,q,one);dp('shipF').mat4(a);for(const x of[-.62,.62]){v.set(x,1.05,2.25);b.makeScale(1.1,1.1,1+Math.random()*.4).setPosition(v);dp('jetf',{geo:'flame',mat:plumeM('ion')}).mat4(b.premultiply(a))}continue}
  if(s.v>=0)continue;const sw=Math.sin(d.ph*2.4)*clamp(d.mv/5,0,.9),bob=calm?0:Math.abs(Math.cos(d.ph*2.4))*.05*clamp(d.mv/5,0,1);a.makeRotationY(d.w).setPosition(d.x,d.y+bob,d.z);dp('fr'+i).mat4(a);const part=(k,x,y,r,z=0)=>{b.makeRotationX(r).setPosition(x,y,z);dp(k).mat4(b.premultiply(a))};part('fl'+i,-.14,.84,sw);part('fl'+i,.14,.84,-sw);part('fa'+i,-.36,1.36,-sw*.8);if(s.g){part('fa'+i,.34,1.36,1.35+s.p);b.makeRotationX(s.p).setPosition(.34,1.36+Math.sin(s.p)*.6,-.68);dp('fgun').mat4(b.premultiply(a))}else part('fa'+i,.36,1.36,sw*.8);
  if(d.y>1.2&&!calm&&Math.random()<dt*20)p3.push({x:d.x,y:d.y,z:d.z,vx:0,vy:-2,vz:0,l:.4,m:.4,r:.12,k:'dust'})}}
{const f=drawMega;drawMega=function(m,dt){f(m,dt);drawFriends(m,dt)};const w=drawWar;let P2=null;drawWar=function(){w();if(!NET.on)return;P2=P2||new Pool(geo('shipF'),matFor('ship'),{sc:sp0,recv:false});P2.n=0;const a=new THREE.Matrix4(),b=new THREE.Matrix4().makeTranslation(0,-1.1,0),q=new THREE.Quaternion(),o=new THREE.Vector3(1,1,1);for(const p of others())if(p.s.m==2&&p.s.sys==sysN){if(p.s.q)q.set(...p.s.q).normalize();P2.mat4(a.compose(new THREE.Vector3(p.d.x,p.d.y,p.d.z),q,o).multiply(b))}P2.end()}}
const tags=new Map();let tagV=null;function drawTags(){const S=new Set();if(NET.on&&!menuOn&&fp&&cam3&&!WT){tagV=tagV||new THREE.Vector3();const sp=mode=='space',c=sp?S0.cam:cam3,O=sp?F.p:P;for(const p of others()){if(sp?p.s.m!=2||p.s.sys!=sysN:p.s.m==2||p.s.pid!=pid)continue;const d=p.d;tagV.set(d.x,d.y+(sp?5:p.s.m==1?4:p.s.v>=0?3.2:2.25),d.z).project(c);if(tagV.z>1||Math.abs(tagV.x)>.98)continue;let t=tags.get(p.id);if(!t){t=document.createElement('div');t.innerHTML='<b></b><small></small>';t.firstChild.style.color=p.c;$('tags').append(t);tags.set(p.id,t)}S.add(p.id);const q=Math.hypot(d.x-O.x,d.z-O.z),tx=q>18?fmt(Math.round(q))+' m':'';if(t.firstChild.textContent!=p.name)t.firstChild.textContent=p.name;if(t.lastChild.textContent!=tx)t.lastChild.textContent=tx;t.style.transform=`translate(${(tagV.x+1)/2*innerWidth}px,${clamp((1-tagV.y)/2*innerHeight,80,innerHeight-120)}px) translate(-50%,-100%)`}}for(const[id,t]of tags)if(!S.has(id)){t.remove();tags.delete(id)}}
