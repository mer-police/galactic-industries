"use strict";
// ───────── What lives in the caves: dwellers, five kinds of mini boss, and the dangers they leave on the ground ─────────
const MINI=['m_brood','m_warden','m_stalk','m_spore','m_shriek'];
Object.assign(FK,{
 lurker:{n:'Lurker',hp:60,r:.55,h:.5,v:5.4,dmg:11,cd:.9,reach:1.1,drop:1},
 cbat:{n:'Cave bat',hp:26,r:.42,h:0,v:6.4,dmg:6,cd:.8,reach:1.3,fly:2.2,drop:1},
 grub:{n:'Glow grub',hp:20,r:.35,h:.25,v:.5,dmg:0,cd:1,reach:0,calm:1,drop:1},
 m_brood:{n:'Brood Mother',hp:3200,r:1.7,h:1.7,v:3.6,dmg:20,cd:1,reach:2.6,drop:15,core:4,mini:1},
 m_warden:{n:'Stone Warden',hp:4400,r:1.5,h:2.1,v:2.5,dmg:28,cd:1,reach:3,drop:15,core:4,mini:1},
 m_stalk:{n:'Crystal Stalker',hp:2800,r:1.2,h:1.6,v:6.2,dmg:22,cd:1,reach:2.4,drop:15,core:4,mini:1},
 m_spore:{n:'Spore Matriarch',hp:3400,r:1.4,h:1.9,v:1.5,dmg:16,cd:1,reach:2.4,drop:15,core:4,mini:1},
 m_shriek:{n:'Gloom Shrieker',hp:2600,r:1.2,h:0,v:6,dmg:20,cd:1,reach:2.2,fly:4,drop:15,core:4,mini:1}});
for(const k in FK)if(FK[k].mini||['lurker','cbat','grub'].includes(k))FK[k].cave=1;
Object.assign(GAIT,{lurker:3.4,cbat:1,grub:3,m_brood:1.7,m_warden:1.5,m_stalk:1.6,m_spore:.8,m_shriek:1});
const miniK=()=>1+(PL[pid].sys||0)*.85+(pid%3)*.12;
// ── spawning ──
function caveFoes(){const L=CV.plans();for(const C of L){const s=C.s,q=i=>hash(s.x+i*13,s.y,970),mk_=(k,x,y,z)=>{const f=addFoe(k,x,z);f.y=y;f.cv=s;f.hx=x;f.hy=y;f.hz=z;const m=miniK();f.hp=f.max=Math.round(f.d.hp*(f.d.mini?m:1+(m-1)*.6));f.k_=m;return f};
 if(!s.bo){const f=mk_(MINI[C.t],C.hall.x,C.hall.f+.3,C.hall.z);f.mini=1;f.C=C}
 C.rooms.forEach((o,i)=>{if(o.k=='hall')return;const n=o.k=='nook'?1:2+Math.floor(q(i)*3);for(let j=0;j<n;j++){const a=q(i*9+j)*TAU,d=o.r*.5*q(i*9+j+4),b=q(i*7+j+2);mk_(b<.55?'lurker':b<.85?'cbat':'spitter',o.x+Math.cos(a)*d,o.f+(b<.85&&b>=.55?2.4:.4),o.z+Math.sin(a)*d)}if(q(i+31)<.6)for(let j=0;j<2;j++)mk_('grub',o.x+(q(i+j*3)-.5)*o.r,o.f+.4,o.z+(q(i+j*5)-.5)*o.r)})}}
{const f=enterCombat;enterCombat=function(){CV.sites();f();HAZ=[];caveFoes()}}
{const f=makeSites;makeSites=function(){f();CV.sites()}}
// ── dangers on the ground: seen by everyone, and each player is hurt only by what touches them ──
let HAZ=[];const NZ=()=>NET.on;
function haz(o){o.t=o.t||0;HAZ.push(o);if(NZ()&&!o.far){(fxQ.hz=fxQ.hz||[]).push([o.k,...[o.x,o.y,o.z,o.r,o.d||0,o.dmg||0,o.v||0,o.l||0].map(v=>rd(v,20)),o.c||0])}}
function gotHaz(L){for(const q of(L||[]).slice(0,40)){if(!['wave','burst','cloud','shriek','rock'].includes(q[0])||!q.slice(1,9).every(Number.isFinite))continue;haz({k:q[0],x:q[1],y:q[2],z:q[3],r:clamp(q[4],0,40),d:clamp(q[5],0,6),dmg:clamp(q[6],0,90),v:clamp(q[7],0,40),l:clamp(q[8],0,12),c:q[9]|0,far:1})}}
const hpv=(d,o)=>{const h=HT;HT=null;try{hurtP(d)}finally{HT=h}};
function stepHaz(dt){for(const o of HAZ){const a=o.t;o.t+=dt;const x=P.x-o.x,z=P.z-o.z,q=Math.hypot(x,z),y=P.y-o.y,me=mode=='ground'&&!car;
  if(o.k=='wave'){const r0=a*o.v,r1=o.t*o.v;o.now=r1;if(me&&!o.hit&&q<r1+.5&&q>r0-.6&&Math.abs(y)<1&&y<.75){o.hit=1;hpv(o.dmg);P.vy=3}if(r1>o.r)o.end=1}
  else if(o.k=='burst'){if(a<o.d&&o.t>=o.d){if(me&&q<o.r&&y>-1.5&&y<2.6)hpv(o.dmg);shakeAt(o.x,o.y,o.z,.35);noise_(.25,900,.2*nearV(o));o.pop=1}if(o.t>o.d+(o.c==1?.75:.35))o.end=1}
  else if(o.k=='rock'){o.py=o.y+Math.max(0,(1-o.t/o.d))*12;if(o.t>=o.d&&!o.pop){o.pop=1;if(me&&q<o.r&&y<2.4&&y>-1.5)hpv(o.dmg);shakeAt(o.x,o.y,o.z,.4);noise_(.3,700,.25*nearV(o));for(let i=0;i<8&&!calm;i++){const a=Math.random()*TAU;p3.push({x:o.x,y:o.y+.2,z:o.z,vx:Math.cos(a)*3,vy:2,vz:Math.sin(a)*3,l:.7,m:.7,r:.22,k:'smoke'})}}if(o.t>o.d+.25)o.end=1}
  else if(o.k=='cloud'){if(me&&q<o.r&&Math.abs(y)<3){CV.slow(.3);if((o.tk=(o.tk||0)-dt)<=0){o.tk=.5;hpv(o.dmg)}}if(!calm&&Math.random()<dt*9){const a=Math.random()*TAU,d=Math.sqrt(Math.random())*o.r;p3.push({x:o.x+Math.cos(a)*d,y:o.y+.2,z:o.z+Math.sin(a)*d,vx:0,vy:.5,vz:0,l:2.2,m:2.2,r:.55,k:'mist'})}if(o.t>o.l)o.end=1}
  else if(o.k=='shriek'){if(a<o.d&&o.t>=o.d){noise_(.9,3800,.35*nearV(o));beep(1700,.8,'sawtooth',.07*nearV(o));shakeAt(o.x,o.y,o.z,.6);const C=CV.C;if(me&&C&&Math.hypot(q,y)<o.r&&CV.los(C,[o.x,o.y,o.z],[P.x,P.y+1.3,P.z])){hpv(o.dmg);CV.slow(1.6)}}if(o.t>o.d+.5)o.end=1}}
 HAZ=HAZ.filter(o=>!o.end);if(HAZ.length>90)HAZ.splice(0,HAZ.length-90)}
const nearV=o=>clamp(1-Math.hypot(o.x-P.x,o.y-P.y,o.z-P.z)/45,0,1);
function shakeAt(x,y,z,v){const k=clamp(1-Math.hypot(x-P.x,y-P.y,z-P.z)/28,0,1);if(k)shake=Math.max(shake,v*k)}
function drawHaz(){if(!MAT.dngr){const R_=(c,o)=>new THREE.MeshBasicMaterial({color:lin(c).multiplyScalar(1.6),transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});MAT.dngr=R_('#ff4a2a',.34);MAT.dngr2=R_('#ff7a4a',.62);MAT.wav=R_('#ffb27a',.6);MAT.shr=R_('#a86ad8',.1);MAT.spr=R_('#b070e0',.75);geoC.hdisc=new THREE.CircleGeometry(1,40).rotateX(-Math.PI/2);geoC.hring=new THREE.RingGeometry(.93,1,48).rotateX(-Math.PI/2);geoC.hwave=new THREE.CylinderGeometry(1,1.03,1,48,1,true).translate(0,.5,0)}
 for(const o of HAZ){if(o.k=='wave'){const r=o.now||.1,f=1-r/o.r;dp('hz_w',{geo:'hwave',mat:MAT.wav,order:4}).add(o.x,o.y-.1,o.z,0,r,.75*(.3+f*.7),r)}
  else if(o.k=='burst'||o.k=='rock'){const u=Math.min(1,o.t/o.d);if(!o.pop){dp('hz_r',{geo:'hring',mat:MAT.dngr2,order:4}).add(o.x,o.y+.08,o.z,0,o.r,1,o.r);dp('hz_d',{geo:'hdisc',mat:MAT.dngr,order:4}).add(o.x,o.y+.06,o.z,0,o.r*u,1,o.r*u)}if(o.k=='rock'){if(!o.pop)dp('hz_b',{geo:'rock',mat:rockM()}).add(o.x,o.py,o.z,o.t*2,.75)}else if(o.pop&&o.c==1){const q=Math.min(1,(o.t-o.d)/.1)*Math.min(1,(o.d+.75-o.t)/.3)*(Math.hypot(o.x-P.x,o.z-P.z)<1.5?.35:1);dp('hz_c',{geo:'hzgem',mat:MAT.v}).add(o.x,o.y-.2,o.z,o.x*3,o.r*.62,q*1.5,o.r*.62)}else if(o.pop)dp('hz_f',{geo:'puff',mat:MAT.flash,order:4}).add(o.x,o.y+.4,o.z,0,o.r*.4)}
  else if(o.k=='shriek'){const u=o.t/o.d;if(u<1){for(let i=0;i<3;i++){const r=((1-u+i/3)%1)*o.r*.5+.4;dp('hz_s',{geo:'sph',mat:MAT.shr,order:4}).add(o.x,o.y,o.z,0,r)}}else dp('hz_s',{geo:'sph',mat:MAT.shr,order:4}).add(o.x,o.y,o.z,0,o.r*(o.t-o.d)/.5)}}}
let rkM=null;const rockM=()=>rkM||(rkM=weather(std({color:lin('#7a6a66'),roughness:.95})));MODEL.hzgem=()=>{const c=CV.acc()[0],L=[];for(let i=0;i<7;i++){const a=i*2.4,r=i?.55:0,h=i?.7+(i%3)*.3:1.7;L.push({g:new THREE.ConeGeometry(.17,h,5).translate(0,h/2,0),m:new THREE.Matrix4().makeRotationY(-a).multiply(M4(r,0,0,0,0,-(i?.4:0))),c,flat:1})}return build(L)};
{const f=buildTerrain;buildTerrain=function(){f();delete geoC.hzgem;if(D3.hz_c){scene.remove(D3.hz_c.mesh);delete D3.hz_c}for(const k in D3)if(k.startsWith('cvn_')){scene.remove(D3[k].mesh);delete D3[k];delete geoC[k]}}}
// ── moving through a cave ──
const fw=y=>[-Math.sin(y),-Math.cos(y)];
function mvCv(f,C,vx,vz,dt,vy=0){const d=f.d,r=d.r*.8,n=Math.max(1,Math.ceil(Math.hypot(vx,vz)*dt/.3));for(let i=0;i<n;i++){f.x+=vx*dt/n;f.z+=vz*dt/n;if(d.fly)f.y+=vy*dt/n;const h=d.fly?0:Math.max(.55,r*.75+.25);for(let k=0;k<2;k++){const q=CV.fld(C,f.x,f.y+h,f.z);if(q<=-r)break;const g=CV.grad(C,f.x,f.y+h,f.z);if(d.fly){const e=q+r;f.x-=g[0]*e;f.y-=g[1]*e;f.z-=g[2]*e}else{const m=Math.hypot(g[0],g[2]);if(m<.3)break;f.x-=g[0]/m*(q+r);f.z-=g[2]/m*(q+r)}}}
 if(!d.fly){const y=CV.cast(C,f.x,f.y+Math.max(.8,d.h*.6),f.z);if(y!=null){if(f.y>y+.05){f.fv=(f.fv||0)-16*dt;f.y=Math.max(y,f.y+f.fv*dt)}else{f.y+=(y-f.y)*Math.min(1,dt*14);f.fv=0}}else if(CV.fld(C,f.x,f.y+.8,f.z)>0){f.x+=(f.hx-f.x)*dt;f.z+=(f.hz-f.z)*dt;f.y=Math.max(f.y,f.hy)}}
 f.mv=Math.hypot(vx,vz);f.ph+=f.mv*dt}
const turnTo=(f,a,dt,k=7)=>{f.yaw+=Math.atan2(Math.sin(a-f.yaw),Math.cos(a-f.yaw))*Math.min(1,dt*k)};
// shortest way through the rooms, so nothing walks into a wall to reach you
function wayTo(C,f,x,y,z){const W=C.wp,nr=(a,b,c)=>{let m=0,d=1e9;W.forEach((w,i)=>{const q=Math.hypot(w.x-a,(w.y-b)*1.5,w.z-c);if(q<d){d=q;m=i}});return m},a=nr(f.x,f.y,f.z),b=nr(x,y,z);if(a==b)return null;const p=new Int16Array(W.length).fill(-1),Q=[b];p[b]=b;for(let i=0;i<Q.length;i++){if(Q[i]==a)break;for(const n of W[Q[i]].n)if(p[n]<0){p[n]=Q[i];Q.push(n)}}if(p[a]<0)return null;const w=W[a],n=W[p[a]];return Math.hypot(w.x-f.x,w.z-f.z)>w.r*.8&&w.r>5?w:n}
function burnCv(f,dt){f.fl=(f.fl||0)-dt;f.cd-=dt;f.slow=(f.slow||0)-dt;f.run=(f.run||0)-dt;if(f.burn>0){f.burn-=dt;f.hp-=20*dt*gunDmg();if(f.hp<=0){hitFoe(Object.assign(f,{hp:.01}),1);return true}if(Math.random()<dt*9&&!calm)p3.push({x:f.x,y:f.y+f.d.h,z:f.z,vx:0,vy:1.6,vz:0,l:.4,m:.4,r:.2*f.d.r+.1,k:'boom'})}return false}
function stepCv(f,dt){const C=[...CV.LIVE.values()].find(c=>c.s===f.cv);if(!C||!C.ready||!C.F){f.mv=0;return}if(burnCv(f,dt))return;const d=f.d,dx=P.x-f.x,dy=P.y-f.y,dz=P.z-f.z,D=Math.hypot(dx,dy,dz),deep=P.y<-1&&mode=='ground';if(D>75&&!f.mini){f.mv=0;return}
 if((f.lt=(f.lt||0)-dt)<=0){f.lt=.25+Math.random()*.1;f.see=deep&&D<34&&CV.los(C,[f.x,f.y+Math.max(.6,d.h),f.z],[P.x,P.y+1.2,P.z])}if(f.mini)return stepMini(f,C,dt,D,deep);
 let v=d.v*(f.slow>0?.4:1),vx=0,vz=0,vy=0;if(d.calm){f.tm-=dt;if(f.tm<=0){f.tm=2+Math.random()*4;f.go=Math.random()<.5;f.yaw+=(Math.random()-.5)*2}if(f.go||f.run>0){const q=fw(f.yaw);vx=q[0]*v*(f.run>0?3:1);vz=q[1]*v*(f.run>0?3:1)}mvCv(f,C,vx,vz,dt);return}
 if(f.see&&D<17||f.run>5.8)f.mad=8;else f.mad=(f.mad||0)-dt;if(!deep)f.mad=Math.min(f.mad,0);
 if(f.mad>0){const h=Math.hypot(dx,dz)||1;if(f.see||h<3){if(d.shot&&D<d.reach){turnTo(f,Math.atan2(-dx,-dz),dt);if(f.cd<=0&&f.see)spit(f,P.x,P.y+1,P.z)}
   else if(D<d.r+d.reach+(d.fly?.6:0)&&Math.abs(dy)<2.4){turnTo(f,Math.atan2(-dx,-dz),dt,10);if(f.cd<=0){f.cd=d.cd;f.bite=.2;hurtP(d.dmg*(1+(miniK()-1)*.5))}if(d.fly){const a=time*2.2+f.ph;vx=Math.cos(a)*v*.6;vz=Math.sin(a)*v*.6}}
   else{if(f.k=='lurker'&&h<7&&h>3&&f.cd<=0&&f.y<P.y+1.5){f.fv=5;f.y+=.1;f.lp=.45;f.cd=1.6}const k=f.lp>0?2.3:1;f.lp=(f.lp||0)-dt;vx=dx/h*v*k;vz=dz/h*v*k;if(d.fly){vy=clamp(P.y+1.5+Math.sin(time*3+f.ph)*.6-f.y,-1,1)*4;const a=Math.sin(time*2.6+f.ph*5)*.8,c=Math.cos(a),s=Math.sin(a);[vx,vz]=[vx*c-vz*s,vx*s+vz*c]}}}
  else{if((f.wt=(f.wt||0)-dt)<=0){f.wt=.5;f.way=wayTo(C,f,P.x,P.y,P.z)}const w=f.way||{x:P.x,y:P.y,z:P.z},a=w.x-f.x,b=w.z-f.z,q=Math.hypot(a,b)||1;vx=a/q*v;vz=b/q*v;if(d.fly)vy=clamp((w.y+2)-f.y,-1,1)*3}}
 else{const a=f.hx-f.x,b=f.hz-f.z,q=Math.hypot(a,b);if(q>7){if((f.wt=(f.wt||0)-dt)<=0){f.wt=.8;f.way=wayTo(C,f,f.hx,f.hy,f.hz)}const w=f.way||{x:f.hx,y:f.hy,z:f.hz},A_=w.x-f.x,B_=w.z-f.z,Q=Math.hypot(A_,B_)||1;vx=A_/Q*v*.6;vz=B_/Q*v*.6;if(d.fly)vy=clamp(w.y+2-f.y,-1,1)*2}else{f.tm-=dt;if(f.tm<=0){f.tm=1.5+Math.random()*3;f.go=Math.random()<.5||d.fly;f.wy=Math.random()*TAU}if(f.go){const w=fw(f.wy||0);vx=w[0]*v*.35;vz=w[1]*v*.35}if(d.fly)vy=clamp(f.hy-f.y+Math.sin(time+f.ph),-1,1)}if(f.hp<f.max)f.hp=Math.min(f.max,f.hp+dt*6)}
 for(const o of foes)if(o!==f&&o.cv===f.cv){const x=f.x-o.x,z=f.z-o.z,m=(d.r+o.d.r)*.85,q=Math.hypot(x,z);if(q<m&&Math.abs(f.y-o.y)<2){vx+=x/(q||.1)*2.4;vz+=z/(q||.1)*2.4}}
 mvCv(f,C,vx,vz,dt,vy);if(Math.hypot(vx,vz)>.3)turnTo(f,Math.atan2(-vx,-vz),dt,9)}
// ── mini bosses: every attack shows itself before it lands ──
const flr=(C,x,y,z)=>{const q=CV.cast(C,x,y+2.5,z,-1,14);return q==null?y:q};
function rockPJ(f,tx,ty,tz,sp,dmg,k='rock'){const dx=tx-f.x,dz=tz-f.z,q=Math.hypot(dx,dz)||1,t=Math.max(.45,q/sp),y0=f.y+f.d.h+1.2;PJ.push({k,x:f.x,y:y0,z:f.z,vx:dx/t,vy:(ty-y0)/t+6*t,vz:dz/t,g:12,l:4,dmg,aoe:1.5,foe:1})}
function stepMini(f,C,dt,D,deep){const d=f.d,h=C.hall,dx=P.x-f.x,dz=P.z-f.z,q=Math.hypot(dx,dz)||1,inH=deep&&Math.hypot(P.x-h.x,P.z-h.z)<h.r+3&&P.y<h.f+9,kD=1+(f.k_-1)*.45,A_=f.st||(f.st={n:'idle',t:1});
 if(!f.awake){if(inH&&(f.see||D<13)||f.run>5.5&&deep){f.awake=true;f.gt=0;f.cd=1.4;banner(d.n,'');roar(f,1);HAZ.length=0}else{const a=f.hx-f.x,b=f.hz-f.z,m=Math.hypot(a,b);f.hp=Math.min(f.max,f.hp+dt*f.max*.02);mvCv(f,C,m>1.5?a/m*2:0,m>1.5?b/m*2:0,dt,d.fly?clamp(h.f+4-f.y,-1,1)*2:0);if(m>1.5)turnTo(f,Math.atan2(-a,-b),dt)}return}
 if(!deep||Math.hypot(P.x-h.x,P.z-h.z)>h.r+16){if((f.gt+=dt)>5){f.awake=false;f.st={n:'idle',t:1};f.run=0;toast(`${d.n} loses interest`);return}}else f.gt=0;
 const rage=f.hp<f.max*.45,sp=d.v*(rage?1.25:1)*(f.slow>0?.7:1);let vx=0,vz=0,vy=0;A_.t-=dt;const face=k=>turnTo(f,Math.atan2(-dx,-dz),dt,k),to=(n,t,o)=>{f.st=Object.assign({n,t},o)},clampH=(x,z,m=2)=>{const a=x-h.x,b=z-h.z,l=Math.hypot(a,b),r=h.r-m;return l>r?[h.x+a/l*r,h.z+b/l*r]:[x,z]};
 switch(A_.n){
 case'idle':{face(4);const keep=f.k=='m_shriek'?9:f.k=='m_spore'?8:f.k=='m_stalk'?6:d.r+1.4,s=(f.cs=(f.cs||1)*(Math.random()<dt*.35?-1:1));let a=dx/q,b=dz/q;if(q<keep*.75&&d.r+2<keep){a=-a;b=-b}else if(q<keep*1.25){a=0;b=0}vx=a*sp-dz/q*s*sp*(f.k=='m_warden'?.12:.5);vz=b*sp+dx/q*s*sp*(f.k=='m_warden'?.12:.5);if(d.fly)vy=clamp(h.f+4.2+Math.sin(time*1.6)-f.y,-1,1)*3;
  if(A_.t<=0){const L={m_brood:['spit','leap','spit','eggs'],m_warden:['slam','throw','quake','throw'],m_stalk:['dash','spikes','dash','rain'],m_spore:['cloud','sink','seeds','cloud'],m_shriek:['swoop','shriek','swoop','flock']}[f.k];f.at=((f.at||0)+1)%4;let n=L[f.at];if(q<d.r+d.reach&&!d.fly&&n!='slam'&&n!='sink'&&Math.random()<.6)n=f.k=='m_warden'?'slam':'bite';if(n=='eggs'&&foes.filter(o=>o.cv===f.cv&&!o.mini&&o.kid).length>5)n='leap';if(n=='flock'&&foes.filter(o=>o.cv===f.cv&&o.kid).length>5)n='shriek';
   const T={bite:.35,spit:.6,leap:.75,eggs:1,slam:.85,throw:.7,quake:1,dash:.6,spikes:.55,rain:.8,cloud:.6,sink:.6,seeds:.7,swoop:.7,shriek:.2,flock:.8}[n]*(rage?.82:1);to(n,T,{T});if(n=='dash'||n=='swoop'){const L_=n=='dash'?Math.min(22,q+6):q+3,e=clampH(f.x+dx/q*L_,f.z+dz/q*L_);A2(f,e);for(let i=1;i<6;i++){const x=f.x+(e[0]-f.x)*i/5,z=f.z+(e[1]-f.z)*i/5;haz({k:'burst',x,y:flr(C,x,h.f,z),z,r:1.5,d:T+i*.03,dmg:0,c:2})}}
   if(n=='leap'){const e=clampH(P.x,P.z);A2(f,e);haz({k:'burst',x:e[0],y:flr(C,e[0],h.f,e[1]),z:e[1],r:3.6,d:T+.55,dmg:d.dmg*1.3*kD})}if(n=='eggs'||n=='flock'||n=='quake'||n=='rain')roar(f,.6);if(n=='shriek'){haz({k:'shriek',x:f.x,y:f.y,z:f.z,r:30,d:1.9,dmg:d.dmg*1.6*kD});if(!f.tipd){f.tipd=1;toast('Get a pillar between you and the scream')}to('hold',2.3)}}break}
 case'bite':face(6);if(A_.t<=0){f.bite=.3;f.cd=0;if(q<d.r+d.reach+.4&&Math.abs(P.y-f.y)<2.6)hurtP(d.dmg*kD);noise_(.15,900,.15*nearV(f));to('idle',rage?.5:.9)}break;
 case'spit':face(5);f.bite=.15;if(A_.t<=0){const m=rage?5:3;for(let i=0;i<m;i++){const a=(i-(m-1)/2)*.22,c=Math.cos(a),s=Math.sin(a);rockPJ(f,f.x+dx*c-dz*s,P.y+.6,f.z+dx*s+dz*c,17,d.dmg*.7*kD,'acid')}beep(220,.25,'sine',.08*nearV(f));to('idle',rage?.8:1.4)}break;
 case'leap':if(A_.t<=0){f.x0=f.x;f.z0=f.z;f.y0=f.y;to('fly',.55,{T:.55})}else{face(6);f.fl=Math.max(f.fl,0)}break;
 case'fly':{const u=clamp(1-A_.t/A_.T,0,1);f.x=f.x0+(f.ex-f.x0)*u;f.z=f.z0+(f.ez-f.z0)*u;f.y=f.y0+(flr(C,f.ex,h.f,f.ez)-f.y0)*u+Math.sin(u*Math.PI)*3.4;f.mv=0;if(A_.t<=0){f.fv=0;dust(f,14);to('idle',rage?.7:1.2)}return}
 case'eggs':case'flock':f.bite=.2;if(A_.t<=0){const n=rage?4:3,k=A_.n=='eggs'?'lurker':'cbat';for(let i=0;i<n;i++){const a=i/n*TAU+Math.random(),e=clampH(f.x+Math.cos(a)*4,f.z+Math.sin(a)*4),o=addFoe(k,e[0],e[1]);Object.assign(o,{cv:f.cv,kid:1,mad:20,y:d.fly?f.y:flr(C,e[0],h.f,e[1]),hx:h.x,hy:h.f,hz:h.z,hp:o.d.hp*.6*f.k_,max:o.d.hp*.6*f.k_,k_:f.k_})}to('idle',1.6)}break;
 case'slam':f.bite=A_.t<.25?.2:0;face(1.5);if(A_.t<=0){const y=flr(C,f.x,f.y,f.z);haz({k:'wave',x:f.x,y,z:f.z,r:rage?19:15,v:11,dmg:d.dmg*kD});if(rage)haz({k:'wave',x:f.x,y,z:f.z,r:19,v:7,dmg:d.dmg*.8*kD});if(q<4&&Math.abs(P.y-f.y)<2.2)hurtP(d.dmg*.6*kD);dust(f,22);shakeAt(f.x,f.y,f.z,.7);noise_(.5,400,.4*nearV(f));if(!f.tipd){f.tipd=1;toast('Jump over the shockwaves')}to('idle',rage?.9:1.6)}break;
 case'throw':face(5);f.bite=.15;if(A_.t<=0){const m=rage?3:1;for(let i=0;i<m;i++)rockPJ(f,P.x+(i?(Math.random()-.5)*7:0),P.y+.5,P.z+(i?(Math.random()-.5)*7:0),19,d.dmg*1.1*kD);noise_(.2,500,.2*nearV(f));to('idle',rage?.7:1.2)}break;
 case'quake':case'rain':f.bite=.1;if(A_.t<=0){const n=rage?11:7;for(let i=0;i<n;i++){const a=Math.random()*TAU,r=i<2?Math.random()*1.5:Math.random()*9+1.5,e=clampH(P.x+Math.cos(a)*r,P.z+Math.sin(a)*r,1);haz({k:A_.n=='rain'?'burst':'rock',c:1,x:e[0],y:flr(C,e[0],h.f,e[1]),z:e[1],r:1.9,d:.95+i*.12,dmg:d.dmg*.9*kD})}to('idle',rage?1.4:2.2)}break;
 case'spikes':face(5);if(A_.t<=0){const m=rage?3:1;for(let j=0;j<m;j++){const a=(j-(m-1)/2)*.42,c=Math.cos(a),s=Math.sin(a),X=(dx*c-dz*s)/q,Z_=(dx*s+dz*c)/q;for(let i=1;i<9;i++){const x=f.x+X*i*2.1,z=f.z+Z_*i*2.1;if(Math.hypot(x-h.x,z-h.z)>h.r)break;haz({k:'burst',c:1,x,y:flr(C,x,h.f,z),z,r:1.35,d:.25+i*.11,dmg:d.dmg*.9*kD})}}to('idle',rage?.8:1.4)}break;
 case'dash':case'swoop':face(6);if(d.fly)vy=0;if(A_.t<=0){const L=Math.hypot(f.ex-f.x,f.ez-f.z);f.x0=f.x;f.z0=f.z;f.y0=f.y;f.hit=0;noise_(.3,1500,.2*nearV(f));to('rush',Math.max(.25,L/26),{T:Math.max(.25,L/26),fly:d.fly})}break;
 case'rush':{const u=clamp(1-A_.t/A_.T,0,1);const ox=f.x,oz=f.z;f.x=f.x0+(f.ex-f.x0)*u;f.z=f.z0+(f.ez-f.z0)*u;const y=flr(C,f.x,h.f,f.z);f.y=A_.fly?f.y0+(y+1.1-f.y0)*Math.sin(u*Math.PI):y;if(CV.fld(C,f.x,f.y+1.2,f.z)>-.3){f.x=ox;f.z=oz;A_.t=0}turnTo(f,Math.atan2(f.x0-f.ex,f.z0-f.ez),dt,14);f.mv=14;f.gp=(f.gp||0)+dt*20;if(!f.hit&&Math.hypot(P.x-f.x,P.z-f.z)<d.r+1.1&&Math.abs(P.y-f.y)<2.4){f.hit=1;hurtP(d.dmg*1.2*kD);shake=Math.max(shake,.4)}if(!calm)p3.push({x:f.x,y:f.y+.3,z:f.z,vx:0,vy:.6,vz:0,l:.5,m:.5,r:.35,k:'dust'});if(A_.t<=0){if(rage&&!f.again){f.again=1;to('idle',.15)}else{f.again=0;to('idle',A_.fly?1.5:1.1)}}return}
 case'cloud':face(2);f.bite=.1;if(A_.t<=0){const n=rage?5:3;for(let i=0;i<n;i++){const a=Math.random()*TAU,r=i?3+Math.random()*7:0,e=clampH(P.x+Math.cos(a)*r,P.z+Math.sin(a)*r);haz({k:'cloud',x:e[0],y:flr(C,e[0],h.f,e[1]),z:e[1],r:2.8,l:7,dmg:d.dmg*.32*kD})}noise_(.6,500,.18*nearV(f));to('idle',1.6)}break;
 case'seeds':face(4);f.bite=.1;if(A_.t<=0){const m=rage?9:6;for(let i=0;i<m;i++){const a=i/m*TAU;PJ.push({k:'spore',x:f.x+Math.cos(a),y:f.y+3,z:f.z+Math.sin(a),vx:Math.cos(a)*5,vy:3.5,vz:Math.sin(a)*5,g:0,l:7,dmg:d.dmg*.55*kD,aoe:1,foe:1,seek:1})}to('idle',2)}break;
 case'sink':f.y-=dt*4.5;f.mv=0;if(!calm&&Math.random()<dt*40)dust(f,2);if(A_.t<=0){const a=Math.random()*TAU,e=clampH(P.x+Math.cos(a)*6,P.z+Math.sin(a)*6,3);f.x=e[0];f.z=e[1];const y=flr(C,e[0],h.f,e[1]);f.y=y-3;haz({k:'burst',x:e[0],y,z:e[1],r:3,d:.9,dmg:d.dmg*1.3*kD});to('rise',1.05,{y})}return;
 case'rise':if(A_.t<.35)f.y+=(A_.y-f.y)*Math.min(1,dt*14);face(8);if(A_.t<=0){f.y=A_.y;to('idle',1)}return;
 case'hold':face(3);if(A_.t<=0)to('idle',1.1);break}
 mvCv(f,C,vx,vz,dt,vy);const e=Math.hypot(f.x-h.x,f.z-h.z);if(e>h.r+2){f.x+=(h.x-f.x)*dt;f.z+=(h.z-f.z)*dt}}
const A2=(f,e)=>{f.ex=e[0];f.ez=e[1]};
function dust(f,n){if(!calm)for(let i=0;i<n;i++){const a=Math.random()*TAU;p3.push({x:f.x,y:f.y+.2,z:f.z,vx:Math.cos(a)*5*Math.random(),vy:.8+Math.random(),vz:Math.sin(a)*5*Math.random(),l:.9,m:.9,r:.4,k:'dust'})}}
function roar(f,v){const k=nearV(f)*v;[[95,.9],[63,1.1],[140,.6]].forEach(([q,t],i)=>beep(q,t,'sawtooth',.09*k,i*.06));noise_(.9,700,.25*k);shakeAt(f.x,f.y,f.z,.45*v)}
{const f=stepFoe;stepFoe=function(o,dt){if(o.cv)return stepCv(o,dt);if(P.y<-1.2&&mode=='ground'){const x=P.x,y=P.y;P.x=-9999;P.y=0;try{f(o,dt)}finally{P.x=x;P.y=y}return}f(o,dt)}}
{const f=hitFoe;hitFoe=function(o,d,mine,col){f(o,d,mine,col);if(o.cv&&!o.gone)for(const q of foes)if(q.cv===o.cv&&q!==o&&Math.hypot(q.x-o.x,q.z-o.z)<9)q.mad=8;if(o.gone&&o.mini&&!o.fell){o.fell=1;miniDown(o)}}}
function miniDown(f){const s=f.cv;s.bo=1;f.awake=false;HAZ=[];for(const o of foes)if(o.cv===s&&o.kid)o.gone=1;made.minis=(made.minis||0)+1;const C=CV.plans().find(c=>c.s===s);if(C)CV.tell(C);roar(f,.8);banner(f.d.n+' defeated','The seal on the monolith is broken.');for(let i=0;i<4;i++)boom(f.x+(Math.random()-.5)*3,f.y+1+Math.random()*2,f.z+(Math.random()-.5)*3,0,0,0,3);[392,523,659,784].forEach((q,i)=>beep(q,.5,'triangle',.09,.5+i*.12));save()}
{const f=stepCombat;stepCombat=function(dt,real){f(dt,real);if(dt)stepHaz(dt)}}
// drawing and the rest of the frame
{const f=drawMega;drawMega=function(m,dt){f(m,dt);CV.draw(m,dt);drawHaz();for(const p of PJ)if(p.k=='rock')dp('hz_b',{geo:'rock',mat:rockM()}).add(p.x,p.y,p.z,time*7,.5);else if(p.k=='spore')dp('spr',{geo:'puff',mat:MAT.spr||MAT.orb,order:4}).add(p.x,p.y,p.z,time*3,.17+.03*Math.sin(time*9))}}
{const f=atmosphere;atmosphere=function(dt,x,z){f(dt,x,z);CV.light3(dt)}}
{const f=walk;walk=function(dt){if(P.y<-1&&!car)CV.ensure();const C=!car&&CV.at3(P.x,P.y,P.z);C?CV.walk3(dt,C):f(dt)}}
{const f=findAim;findAim=function(){return P.y<-1||CV.at3(P.x,P.y,P.z)&&!f()?null:f()}}
{const f=useAt;useAt=function(){if(mode=='ground'&&!car&&CV.C&&P.y<-1)return CV.use();f()}}
{const f=hudText;hudText=function(){if(fp&&!tab&&mode=='ground'&&!car){const t=CV.text();if(t!=null)return t}return f()}}
{const f=drawMini;drawMini=function(){if(fp&&mode=='ground'&&CV.mini_())return;f()}}
{const f=summon;summon=function(){if(P.y<-1)return warn('The shuttle cannot reach you down here');f()}}
{const f=panel;panel=function(){if(tab=='gift')return CV.giftPanel(t=>`<header><h2>${t}</h2><button data-a="close" aria-label="Close">Close</button></header>`);return f()}}
ACT.gift=k=>CV.take(k);
{const f=clear;clear=function(){f();HAZ=[];CV.reset()}}
// ── bodies ── (forward is −z)
// bodies that take their colour from the world are sculpted again on each one
