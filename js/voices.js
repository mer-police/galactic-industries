"use strict";
// ───────── Voices: what the creatures sound like. Soft, close by only, and never more than a few at a time ─────────
// how each world bends a voice. p: pitch, w: wave, r: a metallic ring in Hz, q: how wet
const VW=[{p:.92,w:'sawtooth',r:0,q:1},{p:1.12,w:'triangle',r:0,q:.8},{p:.78,w:'sawtooth',r:0,q:1.1},{p:.95,w:'sawtooth',r:0,q:1},{p:1.05,w:'sine',r:0,q:1.6},{p:1.2,w:'triangle',r:46,q:1.2},{p:.82,w:'sawtooth',r:0,q:1.8},{p:1.3,w:'triangle',r:0,q:.7},{p:.9,w:'square',r:118,q:.6},{p:1.45,w:'sine',r:203,q:.7},{p:1,w:'sawtooth',r:0,q:1}];
const VO={on:0,next:3,hit:0,die:0,att:0,say:0};
// one voice: a tone or a breath, shaped by a filter, trembling a little, placed where the creature stands
// f: start pitch, f2: middle, f3: end. n: how much breath. lp: filter, lq: how sharp. am: tremble per second, ad: how deep
function vox(x,y,z,R,v,o){if(!ac||!AU.m||mute||!opts.vol||!(opts.cre>0)||VO.on>5)return false;const dx=x-P.x,dy=(y||0)-P.y,dz=z-P.z,d=Math.hypot(dx,dy*1.4,dz);if(d>R)return false;if(!AU.vox){AU.vox=ac.createGain();AU.vox.connect(AU.sfx)}
 const t=ac.currentTime+(o.at||0),l=o.d,near=(1-d/R)**1.7,g=ac.createGain(),lp=ac.createBiquadFilter(),V=v*1.25*near*opts.cre/.6*opts.vol*2,W=VW[pid]||VW[0],E=[];lp.type=o.bp?'bandpass':'lowpass';lp.Q.value=(o.lq||1.2)*(o.wild?1:W.q);const c0=(o.lp||900)*(1-.55*d/R);lp.frequency.setValueAtTime(c0*(o.l0||.7),t);lp.frequency.linearRampToValueAtTime(c0,t+l*.3);lp.frequency.exponentialRampToValueAtTime(Math.max(60,c0*(o.l1||.5)),t+l);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(V,t+Math.max(.008,l*(o.a||.15)));g.gain.setValueAtTime(V,t+l*(o.h||.4));g.gain.exponentialRampToValueAtTime(.0001,t+l);
 const k=(o.wild?1:W.p)*(.92+Math.random()*.16);if(o.f)for(const m of o.two?[1,o.two]:[1]){const s=ac.createOscillator();s.type=o.w||W.w;s.frequency.setValueAtTime(o.f*k*m,t);if(o.f2)s.frequency.linearRampToValueAtTime(o.f2*k*m,t+l*.35);s.frequency.exponentialRampToValueAtTime(Math.max(18,(o.f3||o.f*.8)*k*m),t+l);if(o.vb){const q=ac.createOscillator(),h=ac.createGain();q.frequency.value=o.vb;h.gain.value=o.f*(o.vd||.05)*k;q.connect(h).connect(s.frequency);E.push(q)}const e=ac.createGain();e.gain.value=(o.two?.6:1)*(1-(o.n||0)*.5);s.connect(e).connect(lp);E.push(s)}
 if(o.n){if(!ac.nb)noise_(.01,400,.0001);const s=ac.createBufferSource(),e=ac.createGain();s.buffer=ac.nb;s.loop=true;s.playbackRate.value=o.nr||1;e.gain.value=o.n;s.connect(e).connect(lp);E.push(s)}
 let out=lp;const am=o.am||!o.wild&&W.r;if(am){const q=ac.createOscillator(),h=ac.createGain(),m=ac.createGain();q.type=o.am?o.aw||'sine':'sine';q.frequency.value=am*(.9+Math.random()*.2);h.gain.value=o.ad||.45;m.gain.value=1-(o.ad||.45);q.connect(h).connect(m.gain);lp.connect(m);out=m;E.push(q)}
 out.connect(g);const p=ac.createStereoPanner?ac.createStereoPanner():null;if(p){const s=Math.sin(P.yaw),c=Math.cos(P.yaw);p.pan.value=clamp((dx*c-dz*s)/(d+3)*.85,-.85,.85);g.connect(p).connect(AU.vox)}else g.connect(AU.vox);
 VO.on++;for(const s of E){s.start(t);s.stop(t+l+.05)}setTimeout(()=>{VO.on--;try{g.disconnect();p&&p.disconnect()}catch{}},(l+(o.at||0))*1000+220);return true}
// a run of tiny clicks, like claws or wing cases
function clicks(x,y,z,R,v,n,f,gap){let ok=false;for(let i=0;i<n;i++)ok=vox(x,y,z,R,v*(.6+Math.random()*.4),{d:.035+Math.random()*.02,n:1,lp:f*(.8+Math.random()*.5),lq:5,bp:1,a:.1,h:.2,l1:.8,at:i*gap*(.75+Math.random()*.5)})||ok;return ok}
const rnd=(a,b)=>a+Math.random()*(b-a);
// what each kind says. ty: idle, seen (it has noticed you), bite, spit, hurt, die
const SAY={
 crawler(q,ty){const[x,y,z]=q;if(ty=='idle')return clicks(x,y,z,20,.14,3+Math.random()*3|0,2300,.055);if(ty=='seen')return clicks(x,y,z,26,.15,6,2700,.036);if(ty=='bite')return vox(x,y,z,24,.05,{d:.16,f:420,f3:210,n:.5,lp:1500,am:46});if(ty=='hurt')return vox(x,y,z,30,.035,{d:.12,f:760,f3:430,n:.25,lp:2200,am:60});return vox(x,y,z,34,.05,{d:.34,f:620,f2:480,f3:120,n:.4,lp:1700,am:38})},
 spitter(q,ty){const[x,y,z]=q;if(ty=='idle')return vox(x,y,z,20,.05,{d:.55,w:'sine',f:150,f2:205,f3:120,lp:620,am:15,ad:.6,vb:7,vd:.12});if(ty=='seen')return vox(x,y,z,26,.055,{d:.5,w:'sine',f:180,f2:270,f3:210,lp:800,am:22,ad:.6});if(ty=='spit'||ty=='bite')return vox(x,y,z,30,.06,{d:.24,w:'sine',f:330,f3:110,n:.7,lp:1300,l1:.2,a:.05});if(ty=='hurt')return vox(x,y,z,30,.04,{d:.18,w:'sine',f:420,f3:220,n:.2,lp:1200,am:34});return vox(x,y,z,34,.06,{d:.6,w:'sine',f:320,f2:180,f3:60,n:.45,lp:900,am:19,ad:.7})},
 flyer(q,ty){const[x,y,z]=q;if(ty=='idle')return vox(x,y,z,22,.04,{d:.32,f:820,f2:1050,f3:880,lp:2400,am:31,ad:.6});if(ty=='seen')return vox(x,y,z,28,.035,{d:.4,f:900,f2:1400,f3:1150,lp:2800,am:38,ad:.6});if(ty=='bite')return vox(x,y,z,26,.045,{d:.17,f:1300,f3:620,n:.2,lp:2600,am:52});if(ty=='hurt')return vox(x,y,z,30,.03,{d:.12,f:1500,f3:900,lp:3000});return vox(x,y,z,34,.045,{d:.5,f:1250,f2:900,f3:170,lp:2300,am:30,ad:.6})},
 bloater(q,ty){const[x,y,z]=q;if(ty=='idle'||ty=='seen')return vox(x,y,z,22,.06,{d:.95,n:1,lp:340,lq:2.4,a:.45,h:.55,l1:.45,nr:.5,f:74,f3:58,w:'sine'});if(ty=='hurt')return vox(x,y,z,28,.05,{d:.2,n:.8,lp:560,f:190,f3:120,w:'sine'});return vox(x,y,z,34,.06,{d:.45,n:.9,lp:700,f:160,f3:60,w:'sine'})},
 brute(q,ty){const[x,y,z]=q;if(ty=='idle')return vox(x,y,z,28,.075,{d:.95,f:66,f2:78,f3:54,two:1.51,n:.3,lp:330,lq:2,am:24,ad:.5,a:.25});if(ty=='seen')return vox(x,y,z,38,.09,{d:1.05,f:82,f2:118,f3:64,two:1.5,n:.35,lp:520,lq:2,am:27,ad:.5,a:.2});if(ty=='bite')return vox(x,y,z,30,.085,{d:.42,f:112,f3:62,two:1.5,n:.5,lp:620,am:33,a:.06});if(ty=='hurt')return vox(x,y,z,32,.06,{d:.32,f:128,f3:88,two:1.5,n:.35,lp:560,am:35});return vox(x,y,z,44,.095,{d:1.15,f:112,f2:84,f3:34,two:1.5,n:.4,lp:480,am:20,ad:.6})},
 titan(q,ty){const[x,y,z]=q;if(ty=='hurt')return vox(x,y,z,60,.07,{d:.6,f:74,f3:50,two:1.5,n:.35,lp:360,am:21});if(ty=='bite')return vox(x,y,z,60,.1,{d:.7,f:64,f3:36,two:1.5,n:.5,lp:420,am:22});return vox(x,y,z,80,ty=='die'?.12:.1,{d:ty=='die'?2.2:1.7,f:46,f2:ty=='die'?52:62,f3:ty=='die'?22:38,two:1.5,n:.4,lp:300,lq:1.8,am:17,ad:.5,a:.22})},
 hive(q,ty){const[x,y,z]=q;return ty=='idle'?vox(x,y,z,20,.05,{d:1.6,w:'sine',f:52,f2:61,f3:50,n:.25,nr:.4,lp:240,a:.4,h:.5}):ty=='die'?SAY.titan(q,'hurt'):false},
 lurker(q,ty){const[x,y,z]=q;if(ty=='idle')return vox(x,y,z,17,.1,{d:.6,n:1,lp:1700,lq:2.2,bp:1,a:.3,am:13,ad:.4});if(ty=='seen'||ty=='bite')return vox(x,y,z,24,.05,{d:.35,n:.8,f:310,f3:190,lp:1900,lq:2,am:28});return SAY.crawler(q,ty)},
 cbat(q,ty){const[x,y,z]=q;if(ty=='idle'||ty=='seen'){for(let i=0;i<3;i++)vox(x,y,z,18,.014,{d:.05,w:'sine',f:3600,f3:2900,lp:6000,at:i*.075});return true}return vox(x,y,z,24,.022,{d:.14,w:'sine',f:3100,f3:1500,lp:5200})},
 grub(q,ty){const[x,y,z]=q;return ty=='idle'?vox(x,y,z,10,.018,{d:.13,w:'sine',f:640,f2:820,f3:700,lp:1800}):vox(x,y,z,16,.025,{d:.15,w:'sine',f:900,f3:480,lp:2000})}};
for(const k of['m_brood','m_warden','m_stalk','m_spore','m_shriek'])SAY[k]=(q,ty)=>SAY[k=='m_shriek'||k=='m_stalk'?'brute':'titan'](q,ty);SAY.boss=(q,ty)=>SAY.titan(q,ty);
// animals. The ones at home sound the way you expect
const WSAY=[{strider(x,y,z){return vox(x,y,z,24,.08,{wild:1,d:.34,w:'sawtooth',f:290,f2:330,f3:240,n:.5,lp:780,lq:2.6,bp:1,a:.12})},
  grazer(x,y,z){return vox(x,y,z,34,.06,{wild:1,d:1.35,w:'sawtooth',f:112,f2:138,f3:88,two:1.005,lp:540,lq:2.4,a:.16,h:.6,l0:.45,l1:.6,vb:4.5,vd:.012})},
  ray(x,y,z){for(let i=0;i<3;i++)vox(x,y,z,46,.016,{wild:1,d:.2,w:'triangle',f:2650-i*160,f2:3000-i*150,f3:2100,lp:4600,at:i*.21});return true},
  sheep(x,y,z){return vox(x,y,z,28,.11,{wild:1,d:.75,w:'sawtooth',f:330,f2:345,f3:285,lp:1150,lq:3.2,bp:1,am:8.5,ad:.42,a:.08,h:.6})},rabbit(){return false}}];
const wildSay=f=>{const w=WSAY[pid]&&WSAY[pid][f.k];if(w)return w(f.x,f.y,f.z);if(!['strider','grazer','ray'].includes(f.k))return false;const b={strider:330,grazer:105,ray:760}[f.k];return vox(f.x,f.y,f.z,26,.026,{d:f.k=='grazer'?1.1:.55,w:'sine',f:b,f2:b*(1.15+Math.random()*.35),f3:b*.72,two:1.5,lp:b*5,a:.25,vb:5,vd:.03})};
const spot3=f=>[f.x,(f.y||0)+f.d.h,f.z],say=(f,ty)=>{const s=SAY[f.k];return !!s&&s(spot3(f),ty)!==false};
// twenty times a second: who is close, who has just seen you, and whose turn it is to speak
let voT=0;function stepVoices(dt){VO.hit-=dt;VO.die-=dt;VO.att-=dt;VO.say-=dt;VO.next-=dt;if((voT-=dt)>0)return;voT=.05;if(!ac||mute||menuOn||!opts.vol||!(opts.cre>0)||!speed||mode!='ground'&&mode!='air')return;
 const deep=P.y<-1.2;let pick=null,bw=0,n=0;for(const f of foes){if(f.gone||!!f.cv!=deep)continue;const dx=f.x-P.x,dz=f.z-P.z;if(Math.abs(dx)>60||Math.abs(dz)>60)continue;const d=Math.hypot(dx,dz);
  if(!f.d.calm||f.lair){if(f.bite>.05){if(!f.vB){f.vB=1;if(VO.att<=0&&say(f,'bite'))VO.att=.32}}else f.vB=0;
   const near=d<(f.d.r>1?30:17)&&(f.pp||f.guard||f.raid||f.cv||f.awake);if(near&&!f.vS&&(!f.lair||f.awake)){f.vS=1;if(VO.say<=0&&say(f,'seen')){VO.say=.9;f.vT=time+rnd(5,9)}}else if(d>48)f.vS=0;if(f.lair&&!f.awake)continue}
  const R_=f.k=='titan'||f.k=='boss'?60:f.d.r>1?28:20;if(d>R_)continue;n++;if((f.vT||0)>time)continue;const w=(1-d/R_)*Math.random()*(f.d.calm&&!f.lair?.45:1);if(w>bw){bw=w;pick=f}}
 // now and then, one of them says something. A crowd talks a little more often, never all at once
 if(VO.next<=0&&pick&&VO.on<2){VO.next=rnd(2.4,5.5)/(1+Math.min(1.4,n*.09));pick.vT=time+rnd(9,20);if(pick.d.calm&&!pick.lair&&!SAY[pick.k])wildSay(pick);else say(pick,'idle')}}
{const f=polish;polish=function(dt){f(dt);stepVoices(dt)}}
{const f=spit;spit=function(q,...a){f(q,...a);if(VO.att<=0&&say(q,'spit'))VO.att=.28}}
{const f=hitFoe;hitFoe=function(q,d,mine,col){const h=q.hp,g=q.gone;f(q,d,mine,col);if(g||q.gone||!(q.hp<h)||VO.hit>0)return;if(Math.random()<(q.d.r>1?.5:.35)){if(q.d.calm&&!q.lair&&!SAY[q.k])wildSay(q);else say(q,'hurt');VO.hit=q.d.r>1?.55:.3}}}
{const f=splat;splat=function(q){f(q);if(VO.die<=0){VO.die=.13;if(!q.d.calm||q.lair||SAY[q.k])say(q,'die')}}}
