"use strict";
// ───────── Weapons, turrets, aliens and raids ─────────
// kind: hit = instant shot, proj = flying shell, flame = short cone, arc = chaining lightning. per = ammo items used per magazine shot.
const GUNS={
 pistol:{n:'Sidearm',ammo:'ammo',dmg:16,rate:4.5,mag:12,rl:1,spr:.008,rng:70,k:'hit',c:{},h:'Light, quick and easy to feed.'},
 smg:{n:'Submachine gun',ammo:'ammo',dmg:11,rate:13,mag:40,rl:1.4,spr:.03,rng:55,auto:1,k:'hit',c:{iron_plate:30,gear:15,circuit:4},h:'Cheap and very fast.'},
 shotgun:{n:'Shotgun',ammo:'shell',dmg:14,pel:9,rate:1.3,mag:6,rl:1.8,spr:.075,rng:26,k:'hit',c:{iron_plate:40,gear:20},h:'Devastating up close.'},
 rifle:{n:'Assault rifle',ammo:'ammo',dmg:27,rate:7.5,mag:30,rl:1.6,spr:.012,rng:90,auto:1,k:'hit',c:{steel:15,gear:20,circuit:8},h:'Accurate at any range.'},
 sniper:{n:'Marksman rifle',ammo:'ammo',per:2,dmg:190,rate:1,mag:5,rl:2,spr:.001,rng:160,zoom:18,prc:2,k:'hit',c:{steel:30,glass:10,gear:20,circuit:10},h:'Right-click for a long scope.'},
 launcher:{n:'Grenade launcher',ammo:'shell',per:2,dmg:110,aoe:4,rate:1.4,mag:6,rl:2.2,spr:.01,rng:60,k:'proj',sp:26,gv:16,pj:'gren',c:{steel:30,gear:20,motor:4},h:'Lobs shells over walls.'},
 flamer:{n:'Flamethrower',ammo:'coal',dmg:9,rate:14,mag:80,rl:2,rng:12,auto:1,k:'flame',perMag:.12,c:{steel:20,copper_plate:20,motor:4},h:'Burns coal and sets aliens alight.'},
 rocket:{n:'Rocket launcher',ammo:'rocket',dmg:260,aoe:5.5,rate:.9,mag:1,rl:1.3,spr:.004,rng:140,k:'proj',sp:42,gv:0,pj:'rocket',c:{steel:50,motor:8,circuit:15},h:'Big blast. Keep your distance.'},
 minigun:{n:'Minigun',ammo:'ammo',dmg:17,rate:24,mag:200,rl:3.2,spr:.028,rng:80,auto:1,spin:.7,k:'hit',c:{steel:80,motor:20,circuit:25,alloy:10},h:'Takes a moment to spin up.'},
 laser:{n:'Laser rifle',ammo:'cell',dmg:34,rate:9,mag:45,rl:1.5,spr:.002,rng:120,auto:1,prc:2,col:'r',k:'hit',c:{alloy:20,glass:20,circuit:30},h:'Perfectly straight and pierces.'},
 tesla:{n:'Arc gun',ammo:'cell',dmg:42,rate:4.5,mag:30,rl:1.8,rng:18,auto:1,k:'arc',ch:5,c:{alloy:20,wire:100,processor:6},h:'Lightning that jumps between aliens.'},
 rail:{n:'Railgun',ammo:'cell',per:4,dmg:480,rate:.8,mag:4,rl:2.4,spr:0,rng:220,zoom:32,prc:12,col:'b',k:'hit',c:{alloy:40,quantum:8,motor:15},h:'Goes through everything in a line.'},
 void:{n:'Void projector',ammo:'cell',per:6,dmg:420,aoe:7.5,rate:.7,mag:3,rl:2.6,spr:0,rng:90,k:'proj',sp:18,gv:0,pj:'void',c:{lumen:30,alien_core:10,quantum:15},h:'A slow orb that drags aliens in, then collapses.'}};
const TUR=new Set(['turret','fturret']),LINE=new Set(['pipe','fence','track']);
const WALK=new Set(['belt','under','split','ins','pipe','upipe','pole','lamp','mine','pad','track']);
// aliens
const FK={
 crawler:{n:'Crawler',hp:45,r:.55,h:.45,v:4.2,dmg:9,cd:.8,reach:1,cost:1,from:0,drop:1},
 spitter:{n:'Spitter',hp:70,r:.6,h:.7,v:2.8,dmg:16,cd:2,reach:11,shot:1,cost:2,from:1,drop:1},
 flyer:{n:'Skimmer',hp:55,r:.6,h:0,v:5.6,dmg:8,cd:.7,reach:1.6,fly:3.6,cost:2,from:2,drop:1},
 bloater:{n:'Bloater',hp:90,r:.75,h:.8,v:3.1,dmg:150,cd:.1,reach:1.1,boom:3.6,cost:3,from:3,drop:2},
 brute:{n:'Brute',hp:420,r:1.05,h:1.1,v:2.3,dmg:48,cd:1.3,reach:1.5,cost:7,from:4,drop:4},
 titan:{n:'Titan',hp:3200,r:2.2,h:2.4,v:1.7,dmg:150,cd:1.8,reach:3,cost:40,from:99,drop:25,core:4},
 strider:{n:'Strider',hp:40,r:.8,h:1.6,v:2.2,dmg:0,cd:1,reach:0,calm:1,drop:2},
 hive:{n:'Hive',hp:1400,r:2,h:1.4,v:0,dmg:0,cd:7,reach:0,drop:15,core:3}};
let foes=[],PJ=[],TR=[],gunSel=null,arms=new Set(['pistol']),mags={},firing=false,ads=false,cdw=0,rlT=0,spinW=0,kick=0,hpP=100,hurtT=9,hitM=0,hurtV=0;
let raid={t:330,n:0,on:false,q:[],lost:0,left:0},lost=[],hb=[],flow=null,flowT=0,flowBad=true,foeT=0;
const HB0=['g:pistol','belt','ins','drill','furn','pole','fence','t_gun',null,null],HBS=['g:rifle','g:minigun','g:shotgun','g:rocket','g:tesla','t_gun','t_laser','wall','belt','drill'];
const LV={off:0,easy:.6,normal:1,hard:1.7},gunDmg=()=>1+(tech.dmg||0)*.2;
const hpOf=e=>e.b.hp||{belt:40,under:60,split:60,ins:50,pipe:50,upipe:60,pole:80,chest:120,lamp:60}[e.g]||(e.g=='hub'?4000:90+e.s*e.s*50);
const hpNow=e=>e.hp==null?hpOf(e):e.hp;
const noise_=(d,f,v,at_=0)=>{if(!ac||mute||!opts.vol)return;if(!ac.nb){const b=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),q=b.getChannelData(0);for(let i=0;i<q.length;i++)q[i]=Math.random()*2-1;ac.nb=b}const s=ac.createBufferSource(),l=ac.createBiquadFilter(),g_=ac.createGain(),t=ac.currentTime+at_;s.buffer=ac.nb;l.type='lowpass';l.frequency.setValueAtTime(f,t);l.frequency.exponentialRampToValueAtTime(Math.max(60,f*.2),t+d);g_.gain.setValueAtTime(v*opts.vol*2,t);g_.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(l).connect(g_).connect(auOut());s.start(t,Math.random()*.5);s.stop(t+d)};
const farV=(x,z)=>clamp(1-Math.hypot(x-P.x,z-P.z)/55,0,1);

// ── sites: hives and ruins, placed once per planet and remembered ──
function makeSites(){if(!cur||cur.sites)return;const L=[],ok=(x,y,r)=>{if(x<6||y<6||x>N-7||y>N-7)return false;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const k=(y+j)*N+x+i;if(water[k]||grid[k])return false}return!L.some(s=>Math.hypot(s.x-x,s.y-y)<(s.k=='hive'?34:18))};
 const put_=(k,n,a,b)=>{for(let i=0;i<n;i++)for(let t=0;t<90;t++){const an=(i+hash(i,t,700+k.length)*.9)/n*TAU+hash(k.length,3,701)*6,d=a+hash(i,t,710+k.length)*(b-a),x=Math.round(H+2+Math.cos(an)*d),y=Math.round(H+2+Math.sin(an)*d);if(ok(x,y,3)){L.push(k=='hive'?{k,x,y,hp:FK.hive.hp}:{k,x,y});break}}};
 put_('hive',7,72,116);put_('ruin',6,30,112);put_('lair',1,84,116);cur.sites=L}
function enterCombat(){makeSites();foes=[];PJ=[];TR=[];raid.on=false;raid.q=[];flowBad=true;firing=ads=false;for(const s of cur.sites)if(s.k=='hive'&&s.hp>0)hiveFoe(s);
 if(!cur.sites.some(s=>s.k=='lair')){const k=cur.sites;cur.sites=null;makeSites();const l=cur.sites.filter(s=>s.k=='lair');cur.sites=k.concat(l)}for(const s of cur.sites)if(s.k=='lair'&&!s.done)bossFoe(s);car=null;BOTS=[];
 for(let i=0;i<110;i++)for(let t=0;t<20;t++){const nr=i%3==0,x=nr?H-110+Math.random()*220:10+Math.random()*(N-20),z=nr?H-110+Math.random()*220:10+Math.random()*(N-20);if(!water[(z|0)*N+(x|0)]&&!at(x|0,z|0)&&Math.hypot(x-H,z-H)>14){addFoe(i%5==0?'grazer':i%5==1?'ray':'strider',x,z);break}}}
const hiveFoe=s=>{const f=addFoe('hive',s.x+.5,s.y+.5);f.hp=s.hp;f.site=s;return f};
function addFoe(k,x,z,r){const d=FK[k],m=d.hp*(r?1+raid.n*.05:1),f={k,d,x,z,y:d.fly||0,hp:m,max:m,yaw:Math.random()*6,cd:Math.random()*d.cd,ph:Math.random()*9,tm:Math.random()*.5,raid:!!r,pp:Math.random()<.45};foes.push(f);return f}

// ── path finding: one shared distance field flowing out from the base ──
const solid=e=>!!e&&!WALK.has(e.g);
function buildFlow(){flowBad=false;flowT=2.5;const F_=flow||(flow=new Float64Array(N*N)),cost=new Float32Array(N*N);F_.fill(1e9);let x0=N,y0=N,x1=0,y1=0;for(const e of ents)if(e.g!='ship'){x0=Math.min(x0,e.x);y0=Math.min(y0,e.y);x1=Math.max(x1,e.x);y1=Math.max(y1,e.y)}x0=Math.max(0,Math.max(x0-125,(hub?hub.x:H)-210));y0=Math.max(0,Math.max(y0-125,(hub?hub.y:H)-210));x1=Math.min(N-1,Math.min(x1+125,(hub?hub.x:H)+210));y1=Math.min(N-1,Math.min(y1+125,(hub?hub.y:H)+210));const hp_=[],hv=[];
 const push=(i,v)=>{let k=hp_.length;hp_.push(i);hv.push(v);while(k){const p=(k-1)>>1;if(hv[p]<=v)break;hp_[k]=hp_[p];hv[k]=hv[p];k=p}hp_[k]=i;hv[k]=v};
 const pop=()=>{const i=hp_[0],v=hv[0],li=hp_.pop(),lv=hv.pop(),n=hp_.length;if(n){let k=0;for(;;){let c=2*k+1;if(c>=n)break;if(c+1<n&&hv[c+1]<hv[c])c++;if(hv[c]>=lv)break;hp_[k]=hp_[c];hv[k]=hv[c];k=c}hp_[k]=li;hv[k]=lv}return[i,v]};
 for(let Y=y0;Y<=y1;Y++)for(let X=x0;X<=x1;X++){const i=Y*N+X,e=grid[i];cost[i]=water[i]?1e9:e?e.g=='ship'?1e9:solid(e)?3+Math.min(40,hpNow(e)/40):1:1}
 for(const e of ents)if(solid(e)&&e.g!='fence'&&e.g!='gate'&&e.g!='ship'){const v=e.g=='hub'?0:TUR.has(e.g)?8:14;for(let j=0;j<e.s;j++)for(let i=0;i<e.s;i++){const k=(e.y+j)*N+e.x+i;if(v<F_[k]){F_[k]=v;push(k,v)}}}
 while(hp_.length){const[i,v]=pop();if(v>F_[i])continue;const x=i%N,y=i/N|0;for(let d=0;d<8;d++){const X=x+[0,1,0,-1,1,1,-1,-1][d],Y=y+[-1,0,1,0,-1,1,1,-1][d];if(X<x0||Y<y0||X>x1||Y>y1)continue;const k=Y*N+X;if(cost[k]>=1e9)continue;if(d>3&&(cost[y*N+X]>2||cost[Y*N+x]>2))continue;const q=v+cost[i]*(d>3?1.41:1);if(q<F_[k]-1e-4){F_[k]=q;push(k,q)}}}}
const boxD=(e,x,z)=>Math.hypot(Math.max(e.x-x,0,x-e.x-e.s),Math.max(e.y-z,0,z-e.y-e.s));
function nearEnt(x,z,r,pref){let b=null,bd=r;const seen=new Set();for(let j=Math.floor(z-r);j<=z+r;j++)for(let i=Math.floor(x-r);i<=x+r;i++){const e=at(i,j);if(!e||seen.has(e)||e.g=='ship'||e.g=='mine')continue;seen.add(e);if(!solid(e)&&!pref)continue;const d=boxD(e,x,z)+(pref&&!TUR.has(e.g)?3:0);if(d<bd+(pref?3:0)){bd=d;b=e}}return b}

// ── damage ──
function hurt(e,d){if(e.g=='ship')return;for(const s of ents)if(s.g=='shield'&&s.sh>0&&Math.hypot(s.x+1-e.x-e.s/2,s.y+1-e.y-e.s/2)<s.b.rad){s.sh-=d;s.hitT=.25;if(s.sh<=0){s.sh=0;s.down=8;toast('A shield generator went down')}return}
 e.hp=hpNow(e)-d;e.hitT=.15;if(e.hp>0)return;const x=e.x+e.s/2,z=e.y+e.s/2;
 if(e.g=='hub'){e.hp=hpOf(e)*.35;for(const k in store)store[k]=Math.floor(store[k]*.85);for(const f of foes)if(f.raid)f.gone=1;raid.q=[];toast('The Hub was overrun. The raiders carried off some of your stores.');beep(90,.8,'sawtooth',.07);return}
 lose(pack(e,1));raid.lost++;boom(x,.6,z,0,0,0,e.s);dropEnt(e);flowBad=true}
let netHit=false;const aimK=()=>1+.06*(perks.aim||0);
function hitFoe(f,d,mine,col){if(f.hp<=0||f.gone||f.cv&&!mine&&!netHit)return;f.hp-=d*gunDmg()*(mine?aimK():1);f.fl=.07;f.pp=f.pp||mine;f.run=6;if(f.site)f.site.hp=Math.max(0,f.hp);if(mine){hitM=.12;if(f.d.calm&&!f.lair)f.yaw=Math.atan2(P.x-f.x,P.z-f.z)}
 if(f.hp>0)return;f.gone=1;const n=f.d.drop,s=mine?inv:hub?store:inv;s.biomass=(s.biomass||0)+n;made.biomass=(made.biomass||0)+n;made.kills=(made.kills||0)+1;if(f.d.core){s.alien_core=(s.alien_core||0)+f.d.core;made.alien_core=(made.alien_core||0)+f.d.core;toast(`${f.d.n} destroyed. ${f.d.core} alien cores recovered.`)}
 if(f.lair){f.lair.done=1;inv.relic=(inv.relic||0)+1;made.relic=(made.relic||0)+1;toast(`You recovered the relic of ${PL[pid].n}.`);for(let i=0;i<5;i++)boom(f.x+(Math.random()-.5)*4,1+Math.random()*3,f.z+(Math.random()-.5)*4,0,0,0,5);save()}
 if(f.site){f.site.back=time+900;boom(f.x,1,f.z,0,0,0,4)}splat(f);const v=farV(f.x,f.z);noise_(.18,700,.12*v);beep(f.d.r>1?90:240,.12,'sawtooth',.03*v);if(f.d.boom)boom(f.x,.8,f.z,f.d.boom,60,0,2)}
// r radius, d damage to aliens, b damage to the base and player, s size of the flash
function boom(x,y,z,r,d,b,s=r*.6){if(!calm)for(let i=0;i<8+s*4;i++){const a=Math.random()*TAU,u=Math.random();p3.push({x,y:y+.2,z,vx:Math.cos(a)*s*2.4*u,vy:1+Math.random()*s*2,vz:Math.sin(a)*s*2.4*u,l:.35+Math.random()*.4,m:.75,r:.16+s*.13,k:i%3?'boom':'smoke'})}p3.push({x,y:y+.2,z,vx:0,vy:0,vz:0,l:.14,m:.14,r:.5+s*.6,k:'flash'});
 const v=farV(x,z);noise_(.5,900,.3*v);if(d)for(const f of foes){const q=Math.hypot(f.x-x,f.z-z,(f.y+f.d.h-y)*.6)-f.d.r;if(q<r)hitFoe(f,d*(1-.6*Math.max(0,q)/r),1)}
 if(b&&y>-1){const S=new Set();for(let j=Math.floor(z-r);j<=z+r;j++)for(let i=Math.floor(x-r);i<=x+r;i++){const e=at(i,j);if(e)S.add(e)}for(const e of S)hurt(e,b);if(Math.hypot(P.x-x,P.y+.8-y,P.z-z)<r)hurtP(b*.25)}}
function splat(f){if(calm)return;for(let i=0;i<6+f.d.r*5;i++){const a=Math.random()*TAU;p3.push({x:f.x,y:f.y+f.d.h,z:f.z,vx:Math.cos(a)*3*Math.random(),vy:1.5+Math.random()*2.5,vz:Math.sin(a)*3*Math.random(),l:.5,m:.5,r:.09+f.d.r*.09,k:'goo'})}}
function hurtP(d){if(menuOn)return;if(mode=='air'){if(A.st!='fly')return;shp-=d*.6;shT=0;hurtV=Math.min(1,hurtV+.25);if(shp<=0){shp=shMax()*.5;toast('Hull critical. The autopilot is setting you down.');startLanding()}return}if(car){car.hp-=d;hurtT=0;hurtV=Math.min(1,hurtV+.2);if(car.hp<=0){const v=car;exitVeh();cur.veh=vehs().filter(q=>q!==v);boom(v.x,1,v.z,0,0,0,4);toast(`Your ${VH[v.t].n.toLowerCase()} was destroyed`)}return}hpP-=d;hurtT=0;hurtV=Math.min(1,hurtV+.25+d/60);beep(160,.12,'square',.05);if(hpP>0)return;hpP=100;suit=Math.max(suit,60);const h=hub||myShip();if(h)Object.assign(P,{x:h.x+h.s/2,z:h.y+h.s+1.5,y:0,vy:0});gunSel=null;firing=false;toast('You were knocked out. The rescue drone brought you back.')}

// ── aliens thinking ──
function stepFoe(f,dt){if(f.lair)return stepBoss(f,dt);const d=f.d;f.fl=(f.fl||0)-dt;f.cd-=dt;if(f.burn>0){f.burn-=dt;f.hp-=22*dt*gunDmg();if(f.site)f.site.hp=Math.max(0,f.hp);if(f.hp<=0){hitFoe(Object.assign(f,{hp:.01}),1);return}if(Math.random()<dt*9&&!calm)p3.push({x:f.x,y:f.y+d.h,z:f.z,vx:0,vy:1.6,vz:0,l:.4,m:.4,r:.2*d.r+.1,k:'boom'})}
 const px=P.x-f.x,pz=P.z-f.z,pd=Math.hypot(px,pz);
 if(f.k=='hive'){if(pd<24&&f.cd<=0&&foes.reduce((n,q)=>n+(q.guard===f.site?1:0),0)<6){f.cd=4.5;const a=Math.random()*6,g_=addFoe(Math.random()<.3?'spitter':'crawler',f.x+Math.cos(a)*3,f.z+Math.sin(a)*3);g_.guard=f.site;g_.pp=true}return}
 let vx=0,vz=0,v=d.v*(f.slow>0?.4:1);f.slow=(f.slow||0)-dt;
 if(d.calm){if(d.fly)f.go=true;f.tm-=dt;f.run=(f.run||0)-dt;if(f.tm<=0){f.tm=2+Math.random()*4;f.go=Math.random()<.65;f.yaw+=(Math.random()-.5)*2}if(f.run>0){v*=2.6;f.go=true}if(f.go){vx=-Math.sin(f.yaw)*v;vz=-Math.cos(f.yaw)*v}}
 else if(f.guard){if(pd<30||f.run>0){vx=px/pd*v;vz=pz/pd*v}else{const hx=f.guard.x-f.x,hz=f.guard.y-f.z,h=Math.hypot(hx,hz);if(h>4){vx=hx/h*v*.5;vz=hz/h*v*.5}}if(d.shot&&pd<d.reach){vx=vz=0;if(f.cd<=0)spit(f,P.x,P.y+1,P.z)}else if(!d.shot&&pd<d.r+1&&P.y<2.2){vx=vz=0;if(f.cd<=0){f.cd=d.cd;hurtP(d.dmg)}}}
 else if(d.fly){let t=f.tg;if(!t||at(t.x,t.y)!==t){const L=ents.filter(e=>e.g!='ship'&&e.g!='fence');t=f.tg=L.length?L[Math.random()*L.length|0]:null}const chase=f.pp&&pd<16,tx=chase?px:t?t.x+t.s/2-f.x:0,tz=chase?pz:t?t.y+t.s/2-f.z:0,q=Math.hypot(tx,tz)||1;const want=q<4?(chase?P.y+1.5:t?Math.min(3,tall(t)||1)+.6:3):d.fly;f.y+=(want-f.y)*Math.min(1,dt*3);if(q>d.reach*.7){vx=tx/q*v;vz=tz/q*v}else if(f.cd<=0){f.cd=d.cd;chase?hurtP(d.dmg):t&&hurt(t,d.dmg)}f.yaw=Math.atan2(-tx,-tz)}
 else{f.tm-=dt;const chase=f.pp&&pd<13&&P.y<2.4;
  if(d.shot){if(f.tm<=0){f.tm=.7;f.tg=nearEnt(f.x,f.z,d.reach-1,1)}if(chase&&pd<d.reach){if(f.cd<=0)spit(f,P.x,P.y+1,P.z);f.yaw=Math.atan2(-px,-pz);return}const t=f.tg;if(t&&at(t.x,t.y)===t){const tx=t.x+t.s/2,tz=t.y+t.s/2;f.yaw=Math.atan2(f.x-tx,f.z-tz);if(f.cd<=0)spit(f,tx,.9,tz);return}}
  else{if(f.tm<=0||f.tg&&at(f.tg.x,f.tg.y)!==f.tg){f.tm=.35;f.tg=nearEnt(f.x,f.z,d.r+d.reach*.75)}if(chase&&pd<d.r+d.reach){f.yaw=Math.atan2(-px,-pz);if(f.cd<=0){f.cd=d.cd;f.bite=.2;if(d.boom){f.gone=1;boom(f.x,.8,f.z,d.boom,0,d.dmg);splat(f)}else hurtP(d.dmg*.8)}return}
   const t=f.tg;if(t){f.yaw=Math.atan2(f.x-t.x-t.s/2,f.z-t.y-t.s/2);if(f.cd<=0){f.cd=d.cd;f.bite=.2;if(d.boom){f.gone=1;boom(f.x,.8,f.z,d.boom,0,d.dmg);splat(f)}else{hurt(t,d.dmg);noise_(.08,1600,.05*farV(f.x,f.z))}}return}}
  if(chase){vx=px/pd*v;vz=pz/pd*v}else if(flow){const i=clamp(f.z|0,0,N-1)*N+clamp(f.x|0,0,N-1);let b=flow[i],bx_=0,bz=0;for(let q=0;q<8;q++){const ax=[0,1,0,-1,1,1,-1,-1][q],az=[-1,0,1,0,-1,1,1,-1][q],X=(f.x|0)+ax,Y=(f.z|0)+az;if(X<0||Y<0||X>=N||Y>=N)continue;if(q>3&&(solid(at(X,f.z|0))||solid(at(f.x|0,Y))))continue;const w=flow[Y*N+X]+(solid(at(X,Y))?1:0);if(w<b-1e-3){b=w;bx_=X+.5-f.x;bz=Y+.5-f.z}}const q=Math.hypot(bx_,bz)||1;vx=bx_/q*v;vz=bz/q*v}}
 if(!d.fly||f.guard)for(const o of foes){if(o===f||o.d.fly)continue;const x=f.x-o.x,z=f.z-o.z,m=(f.d.r+o.d.r)*.8;if(Math.abs(x)<m&&Math.abs(z)<m){const q=Math.hypot(x,z)||.1;if(q<m){vx+=x/q*2.2;vz+=z/q*2.2}}}
 const X=clamp(f.x+vx*dt,1,N-1),Z_=clamp(f.z+vz*dt,1,N-1),ok=(x,z)=>d.fly||!water[(z|0)*N+(x|0)]&&!solid(at(x|0,z|0));if(ok(X,f.z))f.x=X;else if(d.calm)f.yaw+=2;if(ok(f.x,Z_))f.z=Z_;
 if(!d.fly&&(Math.abs(vx)+Math.abs(vz)>.3)){const y=Math.atan2(-vx,-vz);let a=y-f.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));f.yaw+=a*Math.min(1,dt*9)}f.mv=Math.hypot(vx,vz);f.ph+=f.mv*dt}
function spit(f,x,y,z){f.cd=f.d.cd;const dx=x-f.x,dz=z-f.z,q=Math.hypot(dx,dz)||1,t=q/15,y0=f.y+f.d.h+.3;PJ.push({k:'acid',x:f.x,y:y0,z:f.z,vx:dx/t,vy:(y-y0)/t+6*t,vz:dz/t,g:12,l:3,dmg:f.d.dmg,aoe:1.1,foe:1});beep(300,.12,'sine',.04*farV(f.x,f.z))}

// ── turrets ──
function stepTurret(e,dt){const b=e.b;e.cd=(e.cd||0)-dt;e.hot=(e.hot||0)-dt;e.tm=(e.tm||0)-dt;const x=e.x+1,z=e.y+1;
 if(e.tm<=0||e.tg&&e.tg.gone){e.tm=.25;let bst=null,bd=b.rng;for(const f of foes){if(f.d.calm||f.gone||f.cv||f.d.fly&&b.gnd)continue;const q=Math.hypot(f.x-x,f.z-z)-f.d.r*.5;if(q<bd&&q>(b.min||0)){bd=q;bst=f}}e.tg=bst}
 const f=e.tg;if(!f)return;const want=Math.atan2(x-f.x,z-f.z);let a=want-(e.ya||0);a=Math.atan2(Math.sin(a),Math.cos(a));e.ya=(e.ya||0)+clamp(a,-dt*6,dt*6);if(Math.abs(a)>.3||e.cd>0)return;
 let pw=1;if(b.kw){e.hot=.5;pw=e.net?e.pw||0:0;if(pw<.05)return}if(b.ammo){if(!(e.rd>0)){if(!(e.inv[b.ammo]>0))return;e.inv[b.ammo]--;cons(b.ammo);e.rd=b.per}e.rd--}
 if(b.fl){if(fHas(e.fin,b.fl)<1)return;cons(b.fl,fTake(e.fin,b.fl,1))}
 e.cd=1/b.rate/pw;e.fire=.08;const y=b.my||1.5,fy=f.y+f.d.h,q=Math.hypot(f.x-x,f.z-z)||1,sx_=(f.x-x)/q,sz=(f.z-z)/q,m=[x+sx_*1.1,y,z+sz*1.1],v=farV(x,z);
 switch(b.k){
  case'hit':hitFoe(f,b.dmg);TR.push({a:m,b:[f.x,fy,f.z],l:.05,m:.05,w:.045,c:'y'});noise_(.07,2600,.07*v);break;
  case'scat':{for(const o of foes){const ox=o.x-x,oz=o.z-z,w=Math.hypot(ox,oz);if(!o.d.calm&&w<b.rng+1&&(ox*sx_+oz*sz)/(w||1)>.93)hitFoe(o,b.dmg*(1-.5*w/b.rng))}for(let i=0;i<6;i++){const u=(Math.random()-.5)*.5;TR.push({a:m,b:[x+(sx_-sz*u)*b.rng*.8,.6+Math.random(),z+(sz+sx_*u)*b.rng*.8],l:.06,m:.06,w:.035,c:'y'})}noise_(.16,1500,.14*v);break}
  case'mort':{const t=clamp(q/17,.7,1.9);PJ.push({k:'gren',x,y:2,z,vx:(f.x-x)/t,vz:(f.z-z)/t,vy:(fy-2)/t+8*t,g:16,l:4,dmg:b.dmg,aoe:b.aoe});noise_(.2,500,.18*v);break}
  case'miss':PJ.push({k:'rocket',x:m[0],y:2.2,z:m[2],vx:sx_*9,vy:7,vz:sz*9,g:0,l:5,dmg:b.dmg,aoe:b.aoe,tg:f,sp:27});noise_(.3,900,.12*v);break;
  case'flame':flames(m[0],y,m[2],sx_,(fy-y)/q,sz);for(const o of foes){const ox=o.x-x,oz=o.z-z,w=Math.hypot(ox,oz);if(!o.d.calm&&!o.d.fly&&w<b.rng+1&&(ox*sx_+oz*sz)/(w||1)>.88){hitFoe(o,b.dmg);o.burn=3}}if(Math.random()<.4)noise_(.12,600,.05*v);break;
  case'beam':hitFoe(f,b.dmg);TR.push({a:m,b:[f.x,fy,f.z],l:.09,m:.09,w:.07,c:'r'});beep(900,.05,'sawtooth',.012*v);break;
  case'arc':zap([x,2.5,z],f,b.dmg,b.ch);beep(1300,.07,'square',.02*v);break;
  case'rail':{const L=b.rng;for(const o of foes){const ox=o.x-x,oz=o.z-z,t=ox*sx_+oz*sz;if(t>0&&t<L&&Math.abs(ox*sz-oz*sx_)<o.d.r+.3)hitFoe(o,b.dmg)}TR.push({a:m,b:[x+sx_*L,fy,z+sz*L],l:.3,m:.3,w:.1,c:'b'});noise_(.3,3000,.16*v);break}
  case'void':PJ.push({k:'void',x:m[0],y:1.8,z:m[2],vx:sx_*13,vy:0,vz:sz*13,g:0,l:Math.max(.4,q/13),dmg:b.dmg,aoe:b.aoe});beep(80,.5,'sine',.08*v)}}
const flames=(x,y,z,dx,dy,dz)=>{if(calm)return;for(let i=0;i<3;i++){const s=13+Math.random()*4;p3.push({x,y,z,vx:(dx+(Math.random()-.5)*.25)*s,vy:(dy+(Math.random()-.5)*.2)*s,vz:(dz+(Math.random()-.5)*.25)*s,l:.6,m:.6,r:.34,k:'boom'})}};
function zap(a,f,d,n){let p=a;const done=new Set();while(f&&n--){done.add(f);const t=[f.x,f.y+f.d.h,f.z];let q=p;for(let i=1;i<=4;i++){const u=i/4,w=i<4?.45:0,r=[0,1,2].map(j=>p[j]+(t[j]-p[j])*u+(Math.random()-.5)*w*2);TR.push({a:q,b:r,l:.12,m:.12,w:.05,c:'b'});q=r}hitFoe(f,d);f.slow=.6;p=t;let nx=null,bd=6.5;for(const o of foes)if(!done.has(o)&&!o.gone&&!o.d.calm&&Math.abs(o.y-f.y)<6){const w=Math.hypot(o.x-f.x,o.z-f.z);if(w<bd){bd=w;nx=o}}f=nx;d*=.8}}

// every hub carries one light gun, enough for the first raid
function hubGun(e,dt){e.cd=(e.cd||0)-dt;if(e.cd>0)return;e.cd=.3;let b=null,bd=15;for(const f of foes)if(!f.d.calm&&!f.site&&!f.cv){const q=Math.hypot(f.x-e.x-2,f.z-e.y-2);if(q<bd){bd=q;b=f}}if(!b)return;hitFoe(b,13);TR.push({a:[e.x+2.9,4.2,e.y+2.5],b:[b.x,b.y+b.d.h,b.z],l:.05,m:.05,w:.04,c:'y'});noise_(.06,2600,.05*farV(e.x,e.y))}

// ── projectiles ──
function stepPJ(dt){for(const p of PJ){p.l-=dt;if(p.tg&&!p.tg.gone){const t=p.tg,dx=t.x-p.x,dy=t.y+t.d.h-p.y,dz=t.z-p.z,q=Math.hypot(dx,dy,dz)||1,k=Math.min(1,dt*5);p.vx+=(dx/q*p.sp-p.vx)*k;p.vy+=(dy/q*p.sp-p.vy)*k;p.vz+=(dz/q*p.sp-p.vz)*k}
  p.vy-=(p.g||0)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.seek&&p.l<6.3){const dx=P.x-p.x,dy=P.y+1-p.y,dz=P.z-p.z,q=Math.hypot(dx,dy,dz)||1,k=Math.min(1,dt*1.7);p.vx+=(dx/q*6.5-p.vx)*k;p.vy+=(dy/q*6.5-p.vy)*k;p.vz+=(dz/q*6.5-p.vz)*k}let hit=p.l<=0||CV.pjHit(p);
  if(p.foe){const e=p.y>-.5&&at(p.x|0,p.z|0);if(e&&e.g!='ship'&&p.y<(tall(e)||.5)){hurt(e,p.dmg);hit=true}else if(Math.hypot(p.x-P.x,p.y-P.y-1,p.z-P.z)<.8){hurtP(p.dmg);hit=true}if(hit){p.gone=1;for(let i=0;i<6&&!calm;i++)p3.push({x:p.x,y:p.y+.1,z:p.z,vx:(Math.random()-.5)*3,vy:2,vz:(Math.random()-.5)*3,l:.4,m:.4,r:.12,k:'goo'})}continue}
  if(p.k=='void'){if(!p.st&&foes.some(f=>!f.d.calm&&Math.hypot(f.x-p.x,f.y+f.d.h-p.y,f.z-p.z)<f.d.r+1.2)){p.st=1;p.l=.7;p.vx=p.vy=p.vz=0}for(const f of foes){const dx=p.x-f.x,dz=p.z-f.z,q=Math.hypot(dx,dz);if(q<p.aoe+3&&q>.5&&f.d.v&&f.k!='titan'&&!f.mini&&Math.abs(f.y-p.y)<6){f.x+=dx/q*dt*7;f.z+=dz/q*dt*7}}}
  if(!hit&&p.k!='void')for(const f of foes)if(!f.d.calm&&Math.hypot(f.x-p.x,f.y+f.d.h-p.y,f.z-p.z)<f.d.r+.35){hit=true;break}
  if(p.k=='rocket'&&!calm&&Math.random()<dt*50)p3.push({x:p.x,y:p.y,z:p.z,vx:0,vy:.4,vz:0,l:.7,m:.7,r:.16,k:'smoke'});
  if(hit){p.gone=1;boom(p.x,p.y<-.5?p.y:Math.max(.3,p.y),p.z,p.aoe,p.dmg,0,p.k=='void'?4:p.aoe*.55)}}PJ=PJ.filter(p=>!p.gone)}

// ── your weapon ──
let muzzleAt=null;const muzzle=()=>muzzleAt?muzzleAt():vA3.set(ads?0:.22,-.13,-.75).applyMatrix4(cam3.matrixWorld);let vA3,vB3;
// ammo comes from the Hub, then your backpack, then the shuttle if it is parked here
const reserve=w=>w.ammo?av(w.ammo)+(myShip()?hold3[w.ammo]||0:0):Infinity;
function payAmmo(k,n){const a=Math.min(n,Math.floor(av(k)));if(a>0)pay1(k,a);n-=a;if(n>0){hold3[k]-=n;if(hold3[k]<=0)delete hold3[k]}}
function reload(){const w=GUNS[gunSel];if(!w||rlT>0||(mags[gunSel]??0)>=w.mag)return;if(w.ammo&&reserve(w)<1){warn(`Out of ${I[w.ammo][0].toLowerCase()}. Craft some in the armory (K), or automate it with an assembler.`);return}rlT=w.rl;beep(500,.05,'square',.03);beep(700,.05,'square',.03,w.rl*.8)}
function fillMag(){const w=GUNS[gunSel];if(!w)return;const h=mags[gunSel]||0;if(!w.ammo){mags[gunSel]=w.mag;return}const per=w.perMag||w.per||1,want=w.mag-h,use_=Math.min(Math.ceil(want*per),Math.floor(reserve(w)));if(use_>0){payAmmo(w.ammo,use_);cons(w.ammo,use_);mags[gunSel]=Math.min(w.mag,h+Math.floor(use_/per))}}
function shoot(){const w=GUNS[gunSel];if((mags[gunSel]??0)<1){reload();return}mags[gunSel]--;cdw=1/w.rate;kick=Math.min(1,kick+(w.rate>8?.35:1));P.pitch=Math.min(1.5,P.pitch+(w.rate>8?.004:.014)*(ads?.5:1));
 vA3=vA3||v3();vB3=vB3||v3();const o=cam3.position,d0=v3();if(locked||!mouse.in)d0.set(0,0,.5);else d0.set(mouse.x/innerWidth*2-1,1-mouse.y/innerHeight*2,.5);d0.unproject(cam3).sub(o).normalize();const mz=muzzle().clone(),ma=[mz.x,mz.y,mz.z];
 if(w.k=='proj'){const s=w.sp;mz.set(ads?0:.22,-.13,-.75).applyMatrix4(cam3.matrixWorld);PJ.push({k:w.pj,x:mz.x,y:mz.y,z:mz.z,vx:d0.x*s,vy:d0.y*s+(w.gv?3:0),vz:d0.z*s,g:w.gv,l:w.rng/s,dmg:w.dmg,aoe:w.aoe});w.pj=='void'?beep(70,.6,'sine',.12):gunS(gunSel);return}
 if(w.k=='flame'){flames(mz.x,mz.y,mz.z,d0.x,d0.y,d0.z);for(const f of foes){const x=f.x-o.x,y=f.y+f.d.h-o.y,z=f.z-o.z,q=Math.hypot(x,y,z);if(q<w.rng&&(x*d0.x+y*d0.y+z*d0.z)/q>.86){hitFoe(f,w.dmg,1);f.burn=3}}if(Math.random()<.5)noise_(.15,700,.09);return}
 if(w.k=='arc'){let b=null,bs=.82;for(const f of foes){const x=f.x-o.x,y=f.y+f.d.h-o.y,z=f.z-o.z,q=Math.hypot(x,y,z),c=(x*d0.x+y*d0.y+z*d0.z)/q;if(q<w.rng&&c>bs){bs=c;b=f}}if(b)zap(ma,b,w.dmg,w.ch);else TR.push({a:ma,b:[o.x+d0.x*6+Math.random()-.5,o.y+d0.y*6,o.z+d0.z*6+Math.random()-.5],l:.08,m:.08,w:.04,c:'b'});beep(1200+Math.random()*300,.08,'square',.05);return}
 for(let i=0;i<(w.pel||1);i++){const s=w.spr*(ads?.35:1)*(1+Math.min(1,(P.sp||0)/8)),d=d0.clone();d.x+=(Math.random()-.5)*2*s;d.y+=(Math.random()-.5)*2*s;d.z+=(Math.random()-.5)*2*s;d.normalize();let far=CV.shotLen(o,d,w.rng);
  const L=[];for(const f of foes){const x=f.x-o.x,y=f.y+f.d.h-o.y,z=f.z-o.z,t=x*d.x+y*d.y+z*d.z;if(t<0||t>far+f.d.r)continue;const q=x*x+y*y+z*z-t*t;if(q<f.d.r*f.d.r*1.15)L.push([t,f])}L.sort((a,b)=>a[0]-b[0]);const n=w.prc||1;for(const[,f]of L.slice(0,n))hitFoe(f,w.dmg,1);if(L.length>=n)far=L[n-1][0];
  const e=[o.x+d.x*far,o.y+d.y*far,o.z+d.z*far];if(i<5&&(w.rate<14||Math.random()<.5))TR.push({a:ma,b:e,l:w.col=='b'?.35:.06,m:w.col=='b'?.35:.06,w:w.col=='b'?.07:w.col?.045:.022,c:w.col||'y'});if(!L.length&&far<w.rng&&!calm)for(let j=0;j<3;j++)p3.push({x:e[0],y:e[1]+.05,z:e[2],vx:(Math.random()-.5)*1.5,vy:1.2,vz:(Math.random()-.5)*1.5,l:.35,m:.35,r:.09,k:'dust'})}
 if(w.col){beep(w.col=='b'?1500:1000,w.col=='b'?.35:.07,'sawtooth',.05);noise_(.05,5200,.05);if(w.col=='b')gunS('rail')}else gunS(gunSel)}
function hold_(it){if(car)return;pend=corner=null;hold=null;firing=ads=false;rlT=0;spinW=0;if(!it){gunSel=null;tool=null}else if(it.startsWith('g:')){const g_=it.slice(2);tool=null;gunSel=gunSel==g_?null:g_;if(gunSel&&mags[gunSel]==null)mags[gunSel]=0;if(gunSel&&!mags[gunSel])fillMag()}else{gunSel=null;if(!unlocked.has(it)){warn(`${B[it].n} is not unlocked yet`);return}setTool(it)}ui(1)}
const heldItem=()=>gunSel?'g:'+gunSel:B[tool]?tool:null;
// Slots never hold the same thing twice. Moving an item swaps it with whatever was there.
function putSlot(i,h){const j=hb.indexOf(h);if(j>=0)hb[j]=hb[i];hb[i]=h;toast(`${hotName(h)} is in slot ${(i+1)%10}`);ui(1)}
function clearSlot(i){if(!hb[i])return;hb[i]=null;ui(1)}
let hoverG=null;document.addEventListener('pointerover',e=>{const b=e.pointerType=='mouse'&&e.target.closest&&e.target.closest('[data-a^="ar:eq:"]');hoverG=b?'g:'+b.dataset.a.slice(6):null});
function slotKeyed(i){const o=!locked&&(hover||hoverG);if(o&&(o.startsWith('g:')?GUNS[o.slice(2)]:B[o]))return putSlot(i,o);if(hb[i]){if(tab)closeSide();hold_(hb[i]);lock();return}const h=heldItem();if(h&&!hb.includes(h))putSlot(i,h);else warn('Empty slot. Point at a building in the build menu and press this number.')}
function tidySlots(d){const s=new Set();let dup=false;hb=hb.map(k=>{if(!k)return null;if(s.has(k)){dup=true;return null}s.add(k);return k});if(dup)d.forEach((k,i)=>{if(k&&!hb[i]&&!s.has(k)){hb[i]=k;s.add(k)}})}
// The ten buttons are made once and then only changed, so pictures never blink and clicks are never lost.
const hotB=[];function drawHot(){const el=$('hot');if(!hotB.length){for(let i=0;i<10;i++){const b=document.createElement('button');b.dataset.a='hot:'+i;b.innerHTML=`<i>${(i+1)%10}</i><img alt="" hidden><b hidden></b>`;b.addEventListener('contextmenu',e=>{e.preventDefault();clearSlot(i)});el.append(b);hotB.push(b)}const b=document.createElement('button');b.dataset.a='dockmenu';b.className='dm';el.append(b);hotB.push(b)}
 hb.forEach((k,i)=>{const b=hotB[i],w=k&&k.startsWith('g:')&&GUNS[k.slice(2)],on=!!k&&heldItem()==k,no=!!k&&!w&&!unlocked.has(k),n=w&&w.ammo?fmt(reserve(w)):'',s=[k,on,no,n].join();if(b._s===s)return;b._s=s;b.classList.toggle('on',on);b.classList.toggle('no',no);const nm=k?hotName(k):'Empty slot';b.title=k?nm+'. Right-click to empty':nm;b.setAttribute('aria-label',`Slot ${(i+1)%10}, ${nm}`);const m=b.children[1],q=b.children[2];if(b._k!==k){b._k=k;m.hidden=!k;if(k)m.src=hotURL(k)}q.hidden=!n;q.textContent=n});
 const t=opts.dock&&!gunSel?'Hide':'Build';if(hotB[10].textContent!=t)hotB[10].textContent=t}

// ── raids ──
const compass=(x,z)=>{const a=(Math.atan2(x,-z)/TAU*8+8.5|0)%8;return['north','north-east','east','south-east','south','south-west','west','north-west'][a]};
function pickHives(){const L=foes.filter(f=>f.site&&!f.gone);if(flow)L.sort((a,b)=>flow[(a.z|0)*N+(a.x|0)]-flow[(b.z|0)*N+(b.x|0)]);const R_=L.filter(f=>!flow||flow[(f.z|0)*N+(f.x|0)]<1e8);return R_.length?R_:[]}
function planRaid(){if(flowBad||!flow)buildFlow();const h=pickHives();if(!h.length)return false;raid.from=[h[Math.min(h.length-1,Math.random()*2|0)]];if(raid.n>4&&h.length>1)raid.from.push(h[Math.random()*h.length|0]);return true}
function startRaid(){if(!raid.from||raid.from.every(f=>f.gone))if(!planRaid()){raid.t=240;toast('No hives left to raid you. All quiet for now.');return}
 const lv=LV[opts.raid]||1,q=[];let b=(6+raid.n*3.4)*lv;if(raid.n&&raid.n%5==4){q.push('titan');b*=.7}const K=Object.keys(FK).filter(k=>FK[k].cost&&FK[k].from<=raid.n);while(b>=1&&q.length<110){const k=K[Math.random()*K.length|0];if(FK[k].cost<=b&&(FK[k].cost<4||Math.random()<.5)){q.push(k);b-=FK[k].cost}else if(Math.random()<.4){q.push('crawler');b--}}
 raid.q=q;raid.on=true;raid.tot=q.length;raid.lost=0;raid.age=0;raid.sp=0;toast(`Raid! ${q.length} aliens from the ${raidDir()}.`);[220,180,220,180].forEach((f,i)=>beep(f,.35,'sawtooth',.06,i*.4));flowBad=true}
const raidDir=()=>{const f=raid.from&&raid.from[0],h=hub;return f&&h?compass(f.x-h.x-2,f.z-h.y-2):'wilds'};
const raidOK=()=>hub&&(ms>=2||sand)&&opts.raid!='off'&&(mode=='ground'||mode=='air');
function stepRaid(dt){for(const s of cur.sites||[])if(s.k=='hive'&&s.hp<=0&&s.back&&time>s.back&&!nearEnt(s.x+.5,s.y+.5,8,1)){s.hp=FK.hive.hp;s.back=0;hiveFoe(s)}
 if(raid.on){raid.age+=dt;raid.sp-=dt;if(raid.q.length&&raid.sp<=0&&foes.reduce((n,f)=>n+(f.raid?1:0),0)<90){raid.sp=.45;const h=raid.from[raid.q.length%raid.from.length],a=Math.random()*6;addFoe(raid.q.shift(),clamp(h.x+Math.cos(a)*3.5,2,N-2),clamp(h.z+Math.sin(a)*3.5,2,N-2),1)}
  raid.left=raid.q.length+foes.reduce((n,f)=>n+(f.raid&&!f.gone?1:0),0);if(!raid.left||raid.age>420){for(const f of foes)if(f.raid)f.gone=1;raid.on=false;raid.n++;raid.t=430;raid.from=null;const c=1+(raid.n/4|0);give('alien_core',c);made.alien_core=(made.alien_core||0)+c;made.raids=(made.raids||0)+1;toast(`Raid over. ${raid.lost?raid.lost+' buildings lost'+(coarse?', rebuild them from the armory':', press B to rebuild'):'Nothing lost'}. ${c} alien core${c>1?'s':''} recovered.`);[523,659,784].forEach((f,i)=>beep(f,.2,'triangle',.08,i*.1));save()}return}
 if(!raidOK())return;const w=raid.t;raid.t-=dt;if(w>60&&raid.t<=60){if(planRaid()){toast(`Raid in one minute, from the ${raidDir()}. Load your turrets.`);beep(330,.5,'sawtooth',.05)}}if(raid.t<=0)startRaid()}
function rebuildLost(){const L=lostHere();if(!L.length)return warn('Nothing to rebuild');let n=0;lost=lost.filter(e=>!L.includes(e));openGroup();for(const e of L)if(at(e.x,e.y)||!place(e.t,e.x,e.y,e.d,e,1)){if(!at(e.x,e.y))lost.push(e)}else n++;closeGroup();toast(lost.length?`Rebuilt ${n}. ${lost.length} more need materials.`:`Rebuilt ${n} buildings`)}

function stepCombat(dt,real){if(!cur)return;hitM-=real;hurtV=Math.max(0,hurtV-real*1.4);kick=Math.max(0,kick-real*7);
 if(gunSel){const w=GUNS[gunSel];cdw-=real;if(rlT>0){rlT-=real;if(rlT<=0)fillMag()}else if(firing&&mode=='ground'&&(!tab||locked)){spinW=Math.min(1,spinW+real/(w.spin||.001));let n=0;while(cdw<=0&&spinW>=1&&n++<4&&rlT<=0){shoot();if(!w.auto){firing=false;break}cdw+=0}}else{spinW=Math.max(0,spinW-real*2);if(cdw<0)cdw=0}}
 for(const t of TR)t.l-=real;TR=TR.filter(t=>t.l>0);if(!dt)return;hurtT+=dt;if(hurtT>5/(1+.15*(perks.lung||0)))hpP=Math.min(100,hpP+dt*9);
 if(mode!='ground'&&mode!='air')return;flowT-=dt;if(foes.some(f=>f.raid)&&(flowBad||!flow)&&flowT<=0)buildFlow();
 for(const f of foes)if(!f.gone)stepFoe(f,dt);for(const e of ents)if(TUR.has(e.g))stepTurret(e,dt);else if(e.g=='hub')hubGun(e,dt);else if(e.g=='mine'&&foes.length&&!NET.guest){for(const f of foes)if(!f.d.fly&&!f.d.calm&&!f.gone&&!f.cv&&Math.hypot(f.x-e.x-.5,f.z-e.y-.5)<f.d.r+.5){const p=pack(e,1);dropEnt(e);lose(p);boom(p.x+.5,.3,p.y+.5,3.5,180,0);break}}
 stepPJ(dt);stepRobots(dt);if(car)carFire(dt);foes=foes.filter(f=>!f.gone);stepRaid(dt);foeT-=dt;if(foeT<=0){foeT=1;const calm_=!raid.on;for(const e of ents){if(e.hp!=null){const m=hpOf(e);if(calm_)e.hp+=m*.02;if(e.hp>=m)delete e.hp}}for(const r of ents)if(r.g=='repair'&&r.pw>.2)for(const e of ents)if(e.hp!=null&&boxD(e,r.x+1,r.y+1)<r.b.rad){e.hp=Math.min(hpOf(e),e.hp+30*r.pw);r.act=1;if(!calm)p3.push({x:e.x+e.s/2,y:tall(e)||.5,z:e.y+e.s/2,vx:0,vy:1,vz:0,l:.6,m:.6,r:.1,k:'heal'})}}}
// power use runs with the factory, so defences pull from the same grid
function stepDefence(e,dt){if(e.g=='turret'){if(e.b.kw)e.pw=use(e,e.hot>0?e.b.kw:8)}else if(e.g=='shield'){e.pw=use(e,e.sh>=e.b.cap?60:e.b.kw);e.hitT=(e.hitT||0)-dt;if(e.down>0)e.down-=dt;else e.sh=Math.min(e.b.cap,(e.sh||0)+45*dt*e.pw)}else e.pw=use(e,e.b.kw)}

// ── ruins ──
const LORE=['The carvings show machines like yours, drawn thousands of years ago.','A star map is cut into the floor. One system is circled twice.','The pillars hum when you stand between them.','Whoever built this left in a hurry, and took their weapons with them.','The hives are carved here too, as pets.','The last panel is blank, as if waiting for you.'];
const nearRuin=()=>CV.near()||mode=='ground'&&P.y>-1&&cur&&cur.sites&&cur.sites.find(s=>(s.k=='ruin'||FAR[s.k]&&s.k!='shrine')&&!s.done&&Math.hypot(s.x+.5-P.x,s.y+.5-P.z)<(s.k=='cache'?3:5.2));
function loot(s){s.done=1;const c=3+(PL[pid].sys?3:0);inv.alien_core=(inv.alien_core||0)+c;made.alien_core=(made.alien_core||0)+c;inv.circuit=(inv.circuit||0)+30;inv.biomass=(inv.biomass||0)+10;made.ruins=(made.ruins||0)+1;toast(LORE[(made.ruins-1)%LORE.length]);toast(`Found ${c} alien cores and 30 circuits. Something woke up.`);for(let i=0;i<4+pid;i++){const a=i/5*TAU,f=addFoe(i%4==3?'spitter':'crawler',clamp(s.x+Math.cos(a)*11,2,N-2),clamp(s.y+Math.sin(a)*11,2,N-2));f.guard=s;f.run=99;f.pp=true}[392,494,587,784].forEach((f,i)=>beep(f,.4,'sine',.08,i*.15))}

// ── panels ──
const gunCost=c=>Object.keys(c).length?costs(c):'<span>Free</span>';
function armPanel(head){let h=head('Armory')+`<div class="row"><div><b>Raids beaten: ${made.raids||0}</b><small>${!raidOK()?(opts.raid=='off'?'Raids are off in Options':'Raids begin after contract 2, on planets with a hub'):raid.on?raid.left+' aliens left':'Next in '+mmss(raid.t)}</small></div><button data-a="ar:raid" ${raidOK()&&!raid.on?'':'disabled'}>Start one now</button></div>`;
 if(lostHere().length)h+=`<div class="row"><div><b>${lostHere().length} destroyed buildings</b><small>Put back where they stood, at full cost</small></div><button class="go" data-a="ar:fix">Rebuild</button></div>`;
 h+=vehPanel();h+='<h3>Ammunition</h3><p>Used from your backpack first come, then the Hub. Assemblers can make it too.</p>'.replace('your backpack first come, then the Hub','the Hub or your backpack')+['ammo','shell','cell','rocket'].filter(k=>unlocked.has(k)).map(k=>`<div class="row">${img(k)}<div><b>${I[k][0]}, ${fmt(av(k))}</b><small>${costs(R[k][2])} makes ${R[k][0]}</small></div><button data-a="craft:${k}:1" ${has(R[k][2])?'':'disabled'}>1</button><button data-a="craft:${k}:5" ${has(R[k][2])?'':'disabled'}>5</button></div>`).join('');
 return h+'<h3>Weapons</h3>'+Object.keys(GUNS).map(k=>{const w=GUNS[k],own=arms.has(k),u=k=='pistol'||unlocked.has('g_'+k),i=hb.indexOf('g:'+k);return`<div class="row wp"><img src="${gunURL(k)}" alt=""><div><b>${w.n}</b><small>${w.h}</small><small>${own?(i>=0?`Slot ${(i+1)%10}. `:'')+(w.ammo?'Uses '+I[w.ammo][0].toLowerCase():'No ammo needed'):u?gunCost(w.c):'Contract '+(MS.findIndex(m=>m[2].includes('g_'+k))+1)}</small></div>${own?`<button data-a="ar:eq:${k}" class="${gunSel==k?'on':''}">${gunSel==k?'Held':'Hold'}</button>`:`<button class="go" data-a="ar:buy:${k}" ${u&&(sand||has(w.c))?'':'disabled'}>Build</button>`}</div>`}).join('')}
const mmss=t=>Math.floor(Math.max(0,t)/60)+':'+String(Math.floor(Math.max(0,t)%60)).padStart(2,'0');
function defPanel(e){let h=`<div class="row"><div>Condition<div class="bar"><i style="width:${100*hpNow(e)/hpOf(e)}%"></i></div></div><b>${Math.ceil(hpNow(e))}/${hpOf(e)}</b></div>`;if(e.b.ammo)h+=`<div class="row">${img(e.b.ammo)}<div>${I[e.b.ammo][0]}</div><b>${e.inv[e.b.ammo]||0}</b><button data-a="ar:load" ${av(e.b.ammo)>=1&&(e.inv[e.b.ammo]||0)<100?'':'disabled'}>Add 20</button></div>`;if(e.g=='shield')h+=`<div class="row"><div>Shield<div class="bar"><i style="width:${100*(e.sh||0)/e.b.cap}%;background:#38b9bf"></i></div></div><b>${Math.round(e.sh||0)}</b></div>`;return h}
function defStatus(e){const ms_=megaStatus(e);if(ms_)return ms_;if(TUR.has(e.g)){if(e.b.ammo&&!(e.inv[e.b.ammo]>0)&&!(e.rd>0))return[`Out of ${I[e.b.ammo][0].toLowerCase()}`,'!'];if(e.b.fl&&fHas(e.fin,e.b.fl)<1)return['Needs petroleum gas from a pipe','!'];return[e.tg&&!e.tg.gone?'Firing at '+(/^[aeiou]/i.test(e.tg.d.n)?'an ':'a ')+e.tg.d.n.toLowerCase():'Watching for aliens']}
 if(e.g=='shield')return[e.down>0?'Knocked out, restarting':`Holding ${Math.round(e.sh||0)} of ${e.b.cap}`];if(e.g=='repair')return['Repairs buildings within '+e.b.rad+' tiles'];if(e.g=='gate')return['Opens for you, not for aliens'];if(e.g=='fence'||e.g=='mine'||e.g=='lamp'||e.g=='tower')return[e.b.h];return null}
const ACT_X={ar(a,k){if(a=='raid'){raid.from=null;if(planRaid())startRaid();else warn('No hive on this planet can reach your base')}else if(a=='fix')rebuildLost();else if(a=='eq'){const s=gunSel==k;closeSide();hold_(s?null:'g:'+k);lock()}
  else if(a=='buy'){const w=GUNS[k];if(!sand){if(!has(w.c))return;pay(w.c)}arms.add(k);const i=hb.indexOf(null);if(i>=0)hb[i]='g:'+k;toast(`${w.n} built${i>=0?`, in slot ${(i+1)%10}`:'. Hold it, then press Shift and a number to give it a slot'}.`);beep(520,.2,'triangle',.08)}
  else if(a=='load'){const m=sel.b.ammo,n=Math.min(20,av(m),100-(sel.inv[m]||0));if(n>0){pay1(m,n);sel.inv[m]=(sel.inv[m]||0)+n}}},
 hot(i){slotKeyed(+i)},dockmenu(){if(gunSel){hold_(null);opts.dock=true}else opts.dock=!opts.dock;saveOpts()},jump:n=>jump(n),warpfit(){const c=warpD?DEEP_COST:WARP_COST;if(sand||has(c)){if(!sand)pay(c);warpD=warpD?2:1;toast('Warp drive fitted. Take off, then open Destinations.');beep(300,.6,'sine',.1)}}};
// ── saving ──
const packFight=()=>({arms:[...arms],mags,hb,raid:{t:+raid.t.toFixed(1),n:raid.n},lost:lost.slice(-200),perks,hpP:Math.round(hpP),warpD,sysN,...packWar()});
function loadFight(o){for(const k of['run','skin','dig','aim','lung'])perks[k]=clamp(((o.perks||{})[k])|0,0,30);arms=new Set(['pistol',...(o.arms||[]).filter(k=>GUNS[k])]);if(o.sand||sand)for(const k in GUNS)arms.add(k);mags={};for(const k in o.mags||{})if(GUNS[k])mags[k]=clamp(+o.mags[k]||0,0,GUNS[k].mag);const okI=k=>typeof k=='string'&&(k.startsWith('g:')?!!GUNS[k.slice(2)]:!!B[k]);hb=Array.isArray(o.hb)&&o.hb.length==10?o.hb.map(k=>okI(k)?k:null):[...(sand?HBS:HB0)];tidySlots(sand?HBS:HB0);
 const r=o.raid||{};raid={t:r.t>0?+r.t:330,n:r.n|0,on:false,q:[],lost:0,left:0};lost=(o.lost||[]).filter(okEnt);hpP=clamp(+o.hpP||100,1,100);warpD=sand?2:o.warpD===true?1:clamp(o.warpD|0,0,2);sysN=clamp(o.sysN|0,0,3);loadWar(o);gunSel=null;foes=[];PJ=[];TR=[]}

// ── second star system ──
let warpD=false,sysN=0;const WARP_COST={warp:10,core:5,alloy:40},DEEP_COST={warp:20,lumen:60,quantum:30},SYSN=['Ferros system','Halcyon system','Erebus system','Aurora system'],SUNS=['#ffffff','#9fc8ff','#ffa070','#ffd0f4'];
const farP=id=>{const p=PL[id].space.p;return PL[id].sys?[p[0],p[1],p[2]-60000*PL[id].sys]:p};
function jump(n){n=+n;if(mode!='space')return;if(!warpD)return warn('The shuttle needs a warp drive');if(fuel<30)return warn('A jump needs 30% fuel. Wait for the solar cells.');fuel-=30;closeSide();laser=false;fade('Jumping to the '+SYSN[n]);[110,165,220,330,440].forEach((f,i)=>beep(f,.9,'sine',.09,i*.12));setTimeout(()=>{sysN=n;SF=[];SB=[];war.on=false;war.t=Math.max(war.t,60);dest=null;F.turn=null;F.v=30;const t=PL.findIndex(p=>(p.sys||0)==sysN),q=PL[t].space;F.p.set(q.p[0]+q.r*3,q.p[1]+q.r*1.2,q.p[2]+q.r*3.4);F.q.setFromRotationMatrix(S0.M.lookAt(F.p,S0.a.set(...q.p),S0.b.set(0,1,0)));S0.snap=true;fade();toast('Welcome to the '+SYSN[sysN]+'.');save()},900)}
// hud
function fightHud(){const w=gunSel&&GUNS[gunSel];html($('raid'),menuOn?'':mode=='space'?warHud():mode!='ground'&&mode!='air'?'':raid.on?`<b>Raid ${raid.n+1}</b> ${raid.left} aliens left<div class="bar"><i style="width:${100*raid.left/(raid.tot||1)}%"></i></div>`:raidOK()&&raid.t<60?`<b>Raid in ${mmss(raid.t)}</b> from the ${raidDir()}`:'');$('raid').className=(mode=='space'?war.on:raid.on)?'on':'';
 const T_=foes.find(f=>f.awake)||foes.find(f=>f.k=='titan');if(mode!='space')html($('boss'),T_&&mode!='space'?`${T_.d.n}<div class="bar"><i style="width:${100*T_.hp/T_.max}%"></i></div>`:'');
 if(car&&mode=='ground'&&!menuOn)html($('ammo'),`<b>${Math.ceil(car.hp)}</b><span>/ ${VH[car.t].hp}</span><small>${VH[car.t].n}, ${fmt(reserve(VH[car.t].gun))} ${I[VH[car.t].gun.ammo][0].toLowerCase()}</small>`);else html($('ammo'),w&&mode=='ground'&&!menuOn?`<b>${rlT>0?'...':Math.floor(mags[gunSel]||0)}</b><span>${reserve(w)<1e9?'/ '+fmt(reserve(w)):'/ ∞'}</span><small>${w.n}${rlT>0?', reloading':''}</small>`:'');
 $('hurt').style.opacity=mode!='ground'?hurtV:mode=='ground'?Math.max(hurtV,hpP<35?.45-hpP/100:0):0;$('xh').classList.toggle('hit',hitM>0);$('xh').classList.toggle('gun',!!gunSel||!!car||mode!='ground');document.body.classList.toggle('armed',!!gunSel||!!car)}
