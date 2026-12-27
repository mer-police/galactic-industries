"use strict";
// ───────── Jumping between star systems: turn, build up speed, punch through, ride the tunnel, drop out at the far end ─────────
// WT holds a jump while it runs: n the system you are going to, ph which part you are in, t the time in that part, mo the momentum built up
const JT={turn:1.4,push:3.3,punch:.36,tube:3.2,out:1.7},C_=299792458,JTINT=['#ffc27a','#58a6ff','#ff7a3c','#ff8ae0'];
const outE=(u,k)=>1-Math.pow(1-clamp(u,0,1),k),mixN=(a,b,u)=>a+(b-a)*u;
let JL=null,JTU=null,JV=null;
// every star as a thin quad between where it is and where it was, so it can be drawn out into a line. Extra lines close by give a sense of speed
function jumpLines(){const G=S0.stars.geometry.attributes,n=G.position.count,m=420,P=new Float32Array((n+m)*3),C=new Float32Array((n+m)*3),Z=new Float32Array((n+m)*2);
 for(let i=0;i<n;i++){for(let k=0;k<3;k++){P[i*3+k]=G.position.array[i*3+k]/30000;C[i*3+k]=G.color.array[i*3+k]}Z[i*2]=G.z.array[i]}
 for(let i=0;i<m;i++){const j=n+i,w=Math.random();P.set([Math.random()*TAU,Math.random(),Math.random()],j*3);C.set([.55+w*.4,.75+w*.2,1.15],j*3);Z.set([1.1+Math.random()*1.3,1],j*2)}
 const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,-1,0,1,-1,0,1,1,0,0,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('iP',new THREE.InstancedBufferAttribute(P,3));g.setAttribute('iC',new THREE.InstancedBufferAttribute(C,3));g.setAttribute('iZ',new THREE.InstancedBufferAttribute(Z,2));g.instanceCount=n+m;
 const o=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
  uniforms:{uF:{value:new THREE.Vector3(0,0,-1)},uX:{value:new THREE.Vector3(1,0,0)},uY:{value:new THREE.Vector3(0,1,0)},uL:{value:0},uG:{value:1},uB:{value:0},uA:{value:0},uO:{value:0},uW:{value:3},uN:{value:220},uQ:{value:new THREE.Vector2(9,60)},uR:{value:new THREE.Vector2(800,450)},uS:{value:1}},
  vertexShader:`attribute vec3 iP,iC;attribute vec2 iZ;uniform vec3 uF,uX,uY;uniform float uL,uG,uB,uA,uO,uW,uN,uS;uniform vec2 uR,uQ;varying vec2 q;varying vec3 c;varying float h,w;
  void main(){vec3 a,b;float g,n;if(iZ.y<.5){a=iP;b=iP-uF*uL*(.7+.6*fract(iP.x*91.7+iP.z*37.1));g=uG;n=.012;}else{float z=fract(iP.z-uO)*(uN+30.)-30.;a=(uX*cos(iP.x)+uY*sin(iP.x))*mix(uQ.x,uQ.y,iP.y*iP.y)+uF*z;b=a-uF*uW;g=uA*smoothstep(uN,uN*.55,z);n=.3;}
   vec3 A=(viewMatrix*vec4(a,0.)).xyz,B=(viewMatrix*vec4(b,0.)).xyz;gl_Position=vec4(2.,2.,2.,1.);q=vec2(0.);c=vec3(0.);h=0.;w=1.;
   if(A.z>-n||g<.002)return;if(B.z>-n)B=mix(A,B,(-n-A.z)/(B.z-A.z));
   vec4 P=projectionMatrix*vec4(A,1.),Q=projectionMatrix*vec4(B,1.);vec2 s=P.xy/P.w*uR,e=Q.xy/Q.w*uR,d=e-s;h=length(d);d=h>.001?d/h:vec2(1.,0.);w=max(iZ.x*uS*.5,.8);
   vec2 o=mix(s-d*w,e+d*w,position.x)+vec2(-d.y,d.x)*w*position.y;q=vec2(mix(-w,h+w,position.x),position.y*w);c=iC*g*mix(vec3(1.),vec3(.62,.86,1.5),uB*step(iZ.y,.5));gl_Position=vec4(o/uR,.99999,1.);}`,
  fragmentShader:`varying vec2 q;varying vec3 c;varying float h,w;void main(){float t=clamp(q.x,0.,h),d=length(vec2(q.x-t,q.y))/w,u=t/max(h,1.);gl_FragColor=vec4(c*smoothstep(1.,.16,d)*mix(1.,1.-u*.72,smoothstep(3.,30.,h)),1.);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
  }`}));o.frustumCulled=false;o.renderOrder=-7;o.visible=false;return o}
// the tunnel: mottled light rushing past, brightest far ahead, slowly bending
function jumpTube(){const g=new THREE.CylinderGeometry(6,6,420,72,90,true).rotateX(Math.PI/2).translate(0,0,-190),o=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{t:{value:0},b:{value:new THREE.Vector2()},c:{value:new THREE.Color('#7fb8ff')},m:{value:0},g:{value:1}},
  vertexShader:'uniform vec2 b;varying vec3 p;void main(){p=position;float z=max(0.,-position.z);vec3 q=position;q.xy+=b*z*z*.00042;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}',
  fragmentShader:`uniform float t,m,g;uniform vec3 c;varying vec3 p;${NOISE3}
  void main(){float d=max(0.,-p.z),a=atan(p.y,p.x),s=log(1.+d*.09)*3.1,w=a+.55*sin(s*.5-t*1.1)+t*.22;vec2 e=vec2(cos(w),sin(w));
   float q1=n31(vec3(e*2.1,s*1.1-t*3.2)),q2=n31(vec3(e*4.6+q1*1.4,s*2.2-t*4.6)+3.),q3=n31(vec3(e*10.,s*3.1-t*6.4)+9.),l=q1*.5+q2*.34+q3*.16;
   float r1=n31(vec3(e*17.,s*.9-t*5.2)+20.),r2=n31(vec3(e*44.,s*.8-t*7.6)+40.),st=pow(r1,4.)*1.5+pow(r2,8.)*7.;
   vec3 lo=mix(vec3(.003,.016,.09),c*.035,m),md=mix(vec3(.025,.19,1.05),c*1.1,m),hi=mix(vec3(.5,.82,1.35),c*1.1+vec3(.34),m*.9);
   float v=smoothstep(.3,.78,l);vec3 k=mix(lo,md,v)*(.4+1.1*v)+hi*(pow(v,4.)*.5+st*(.25+v)*.85);
   float far=smoothstep(40.,330.,d);k=mix(k,hi*(1.1+.9*l),far*far*.92)*(1.+far*1.5);k*=mix(.5,1.,smoothstep(0.,14.,d));gl_FragColor=vec4(k*g,1.);
   #include <tonemapping_fragment>
   #include <encodings_fragment>
  }`}));o.frustumCulled=false;o.renderOrder=-10;o.visible=false;return o}
// one blue light, always there so nothing has to be prepared when the jump starts
{const f=initSpace;initSpace=function(){f();S0.bq=S0.bq||new THREE.Quaternion();S0.bz=S0.bz||new THREE.Vector3(0,0,1);S0.jl=new THREE.DirectionalLight(lin('#6fb0ff'),0);S0.jl.position.set(0,0,-1);sp0.add(S0.jl,S0.jl.target);JL=jumpLines();JTU=jumpTube();sp0.add(JL,JTU);JV={d:new THREE.Vector3(),e:new THREE.Vector3(),p:new THREE.Vector3(),q:new THREE.Quaternion(),o:new THREE.Vector3(),z:new THREE.Vector3(0,0,1),x:new THREE.Vector3(),y:new THREE.Vector3(),a:new THREE.Vector3()}}}
{const f=warmSpace;warmSpace=function(){const w=ok3&&(!sp0||!S0.hot);f();if(!w)return;JL.visible=JTU.visible=true;JL.material.uniforms.uA.value=.01;present(sp0,S0.cam);JL.visible=JTU.visible=false}}
// is there open space this way? planets, stations and rocks all count
function wayClear(p,d,len,sys){const a=JV.a,hit=(x,y,z,r)=>{a.set(x,y,z).sub(p);const c=a.dot(d);if(c<-r||c>len)return a.length()<r;return a.addScaledVector(d,-c).length()<r};for(let i=0;i<PL.length;i++)if((PL[i].sys||0)==sys){const q=PL[i].space;if(hit(...q.p,q.r*1.35+40))return false}if(sys)return true;if(station&&hit(...STP,STR+30))return false;return!rocks.some(r=>r.left>0&&hit(r.x,r.y,r.z,r.s+14))}
// the open way that is nearest to where the nose points already
function jumpWay(){const f=fwd(new THREE.Vector3());if(wayClear(F.p,f,7500,sysN))return f;let b=null,s=-2;const d=new THREE.Vector3();for(let i=0;i<500;i++){const y=1-(i+.5)/250,r=Math.sqrt(1-y*y),t=i*2.39996;d.set(Math.cos(t)*r,y,Math.sin(t)*r);const k=d.dot(f);if(k>s&&wayClear(F.p,d,7500,sysN)){s=k;b=d.clone()}}return b||f}
jump=function(n){n=+n;if(mode!='space'||WT||landing||!SYSN[n]||n==sysN)return;if(!warpD)return warn('The shuttle needs a warp drive');if(fuel<30)return warn('A jump needs 30% fuel. Wait for the solar cells.');
 fuel-=30;closeSide();laser=false;document.body.classList.add('jump');SF=[];SB=[];war.on=false;dest=null;F.turn=null;F.pu=0;SV.x=SV.y=AV.x=AV.y=0;WT={n,ph:'turn',t:0,mo:0,v:F.v,v0:Math.max(F.v,40),d:jumpWay(),hid:[],fv:S0.cam.fov,back:0,up:new THREE.Vector3(0,1,0).applyQuaternion(F.q),fl:0,todo:null};lock();jumpS('start');ui()};
// where you come out: in front of the first world of that system, with nothing in between
function comeOut(n){const t=PL.findIndex(p=>(p.sys||0)==n),q=PL[t].space,e=new THREE.Vector3(2.6,1.1,3.2).normalize(),c=new THREE.Vector3(...q.p),ax=new THREE.Vector3(0,1,0),g=new THREE.Vector3();for(let i=0;i<24;i++){g.copy(e).applyAxisAngle(ax,(i%2?-1:1)*Math.ceil(i/2)*.27);const s=c.clone().addScaledVector(g,q.r*4.27);if(wayClear(s,g,9500,n))break}return{t,c,e:g,r:q.r*4.27}}
const jmpNext=p=>{WT.ph=p;WT.t=0};
function stepJump(dt){const w=WT,T=JT[w.ph],soft=calm||!opts.shk;w.t+=dt;const u=clamp(w.t/T,0,1);w.fl=Math.max(0,w.fl-dt*(w.ph=='out'?2.6:3.4));w.sh=0;
 if(w.ph=='turn'){S0.M.lookAt(S0.a.set(0,0,0),w.d,w.up);S0.Q.setFromRotationMatrix(S0.M);const a=F.q.angleTo(S0.Q);F.q.rotateTowards(S0.Q,Math.max(a*dt*3.2,dt*.35)*(.3+u*1.6));w.mo=u*.12;w.v=mixN(w.v0,190,easeS(u));F.p.addScaledVector(fwd(S0.f),w.v*dt);w.fov=66;w.L=0;w.a=0;w.sh=u*.05;if(u>=1){F.q.copy(S0.Q);jmpNext('push')}}
 else if(w.ph=='push'){const k=Math.pow(u,2.3);w.mo=.12+.88*Math.pow(u,1.25);w.v=190*Math.pow(C_*.9/190,Math.pow(u,1.7));F.p.addScaledVector(fwd(S0.f),(190+2500*k)*dt);w.L=.035*u+1.05*Math.pow(u,3.6);w.a=.55*Math.pow(u,1.4);w.fov=66+(soft?10:34)*u*u;w.back=mixN(0,5,easeS(u));w.sh=.04+.32*u*u;if(u>=1){jmpNext('punch');jumpS('punch')}}
 else if(w.ph=='punch'){w.mo=1;w.v=C_;F.p.addScaledVector(fwd(S0.f),mixN(2600,9000,u)*dt);w.L=1.1+9*u*u;w.a=.55+.45*u;w.fov=(soft?76:100)+(soft?8:38)*u*u;w.back=5+(cockpit?0:900)*Math.pow(u,3.2);w.sh=.6;w.fl=Math.max(w.fl,Math.pow(u,2.6)*(soft?.6:1));
  if(u>=1){sysN=w.n;w.arr=comeOut(w.n);w.todo=[()=>skyTint(),...S0.pl.map((p,i)=>()=>{const m=p.children[0];if((PL[i].sys||0)==sysN&&!m.material.map){m.material.map=planetTex(PL[i],i);m.material.needsUpdate=true}})];w.hid=sp0.children.filter(o=>o.visible&&!o.isLight&&o!==S0.cam&&o!==S0.ship&&o!==JL&&o!==JTU);jmpNext('tube')}}
 else if(w.ph=='tube'){for(const o of w.hid)o.visible=false;if(w.todo.length&&w.t>.18)w.todo.shift()();w.L=0;w.a=.9;w.fov=mixN(soft?84:132,soft?78:92,outE(w.t/.9,3))+(u>.86?(soft?4:26)*Math.pow((u-.86)/.14,2):0);w.back=-mixN(cockpit?0:9,0,outE(w.t/1.3,3));w.ahead=cockpit?0:90*Math.exp(-w.t*3.4);w.sh=.12+.1*Math.sin(w.t*2.3)**2;if(u>.92)w.fl=Math.max(w.fl,Math.pow((u-.92)/.08,2)*(soft?.6:.95));if(u>=1&&!w.todo.length){jmpNext('out');jumpS('out');const a=w.arr;S0.M.lookAt(S0.a.copy(a.e).multiplyScalar(a.r),S0.b.set(0,0,0),S0.c.set(0,1,0));F.q.setFromRotationMatrix(S0.M);w.back=w.ahead=0;for(const o of w.hid)o.visible=true;w.hid=[];banner(SYSN[w.n],PL.filter(p=>(p.sys||0)==w.n).map(p=>p.n).join(', '))}}
 if(w.ph=='out'){const k=clamp(w.t/JT.out,0,1),e=Math.pow(1-k,5);w.mo=e;w.v=130*Math.pow(C_/130,Math.pow(1-k,2.6));F.p.copy(w.arr.c).addScaledVector(w.arr.e,w.arr.r+9000*e);w.L=1.5*Math.pow(1-k,4.5);w.a=.8*Math.pow(1-k,2.5);w.fov=66+(soft?10:56)*Math.pow(1-k,3.2);w.back=-4.6*Math.pow(1-k,2)*(cockpit?0:1);w.sh=.75*Math.exp(-w.t*3.6);
  if(k>=1){const s=w.n;WT=null;JL.visible=JTU.visible=false;S0.stars.visible=true;S0.jl.intensity=0;S0.ship.scale.set(1,1,1);if(pit[1])pit[1].scale.set(1,1,1);S0.ship.position.copy(F.p);F.v=130;F.bank=F.roll=F.hand=0;S0.snap=true;$('jfl').style.opacity=0;document.body.classList.remove('jump');save();return}}
 F.v=Math.min(w.v,9e8);shake=soft?0:w.sh}
function drawJump(dt){if(!menuOn)stepJump(dt);if(!WT){drawSpace(dt);return}const w=WT,c=S0.cam,V=JV,tube=w.ph=='tube',t=performance.now()/1000;drawPit(dt);
 const asp=innerWidth/innerHeight;c.aspect=asp;c.fov+=((cockpit?w.fov+6:w.fov)-c.fov)*(w.ph=='turn'?Math.min(1,dt*3):1);c.fov=Math.min(c.fov,150);c.updateProjectionMatrix();
 // the view widens with speed, but the cockpit around you keeps its size
 if(cockpit&&pit[1]){const f=q=>Math.tan(q*Math.PI/360),k=f(c.fov)/f(w.ph=='out'?mixN(w.fv,c.fov,easeS(w.t/JT.out)):w.fv);pit[1].scale.set(k,k,1)}
 // the ship leans and drifts in the tunnel, and races ahead of you as it punches through
 const sw=tube&&!calm?1:0,qx=Math.sin(w.t*1.9)*.55*sw,qy=Math.cos(w.t*1.45)*.32*sw,bk=(F.bank||0)*(w.ph=='turn'?1-clamp(w.t/JT.turn,0,1):0)+Math.sin(w.t*1.9+.8)*.16*sw,G=S0.ship;fwd(V.d);
 G.visible=!cockpit;V.p.copy(F.p).addScaledVector(V.d,w.ahead||0);G.quaternion.copy(F.q).multiply(S0.bq.setFromAxisAngle(S0.bz,bk));V.o.set(qx,qy,0).applyQuaternion(F.q);G.position.copy(V.p).add(V.o);const st=w.ph=='punch'?1+9*Math.pow(w.t/JT.punch,2):w.ph=='tube'?1+1.5*Math.exp(-w.t*5):1;G.scale.set(1,1,st);
 const pw=w.ph=='turn'?.7+w.mo*3:w.ph=='push'?1.1+w.mo*2.6:w.ph=='out'?.6:2.4;S0.fl.forEach(m=>m.scale.set(1+w.mo*.25,1+w.mo*.25,pw*(.9+Math.random()*.2)));
 {const z=Math.tan(33*Math.PI/180)/Math.tan(c.fov*Math.PI/360);V.o.set(0,cockpit?.62:2.5*mixN(1,z,.85),cockpit?-.75:(12.8+(w.back||0))*z).applyQuaternion(F.q)}c.position.copy(F.p).add(V.o);c.quaternion.copy(F.q);if(sw)c.quaternion.multiply(V.q.setFromAxisAngle(V.z,Math.sin(w.t*1.1)*.07));if(shake>0&&!calm){const k=shake*(cockpit?.12:.5);c.position.addScaledVector(V.x.set(1,0,0).applyQuaternion(F.q),(Math.random()-.5)*k).addScaledVector(V.y.set(0,1,0).applyQuaternion(F.q),(Math.random()-.5)*k)}c.updateMatrixWorld();
 spaceLook();hU.t.value=t;const U=JL.material.uniforms;JL.visible=true;S0.stars.visible=false;JL.position.copy(c.position);U.uF.value.copy(V.d);U.uX.value.set(1,0,0).applyQuaternion(F.q);U.uY.value.set(0,1,0).applyQuaternion(F.q);const sz=rn.getDrawingBufferSize(V.sz||(V.sz=ppV()));U.uR.value.set(sz.x/2,sz.y/2);U.uS.value=pr3*1.35;
 U.uL.value=w.L;U.uG.value=tube?0:mixN(1,.62,clamp(w.L,0,1));U.uB.value=clamp(w.L*1.3,0,1);U.uA.value=w.a*(tube?1.5:.9);U.uW.value=tube?16:3+60*w.mo*w.mo;U.uO.value=(U.uO.value+dt*(tube?2.6:.25+2.8*w.mo*w.mo))%1e3;U.uQ.value.set(tube?2.2:11,tube?5.4:70);
 JTU.visible=tube;if(tube){const T=JTU.material.uniforms;JTU.position.copy(c.position);JTU.quaternion.copy(c.quaternion);T.t.value=w.t+3;T.b.value.set(Math.sin(w.t*.9)*.85,Math.cos(w.t*.7+1)*.6);T.c.value.copy(lin(JTINT[w.n]));T.m.value=easeS((w.t/JT.tube-.45)/.5);T.g.value=1+.12*Math.sin(w.t*17)*Math.sin(w.t*7.3)}
 // blue light from ahead, on the hull and in the cockpit
 S0.jl.position.copy(V.d).multiplyScalar(10);S0.jl.position.add(V.y.set(0,3,0).applyQuaternion(F.q));const li=tube?2.1+.5*Math.sin(t*23)*Math.sin(t*7.1):w.ph=='push'?1.3*w.mo*w.mo:w.ph=='punch'?2.4:w.ph=='out'?1.6*Math.exp(-w.t*3):0;S0.jl.intensity=li;if(cockpit)S0.lt.intensity=.35+li*.45;
 if(!tube)spaceThings();S0.sun.position.set(100,900,2200).setLength(24000).add(c.position);S0.sun.material.color.set(SUNS[sysN]);S0.pl.forEach((p,i)=>{p.visible=!tube&&(PL[i].sys||0)==sysN;p.children[0].rotation.y=time*.006*(i+1)});beamL.visible=S0.spark.visible=false;if(S0.str)S0.str.visible=false;
 $('jfl').style.opacity=w.fl.toFixed(3);mm.forEach(d=>{d.style.display='none';d._on=0});present(sp0,c);jumpS('step')}
{const f=drawSpace;drawSpace=function(dt){if(WT)return drawJump(dt);f(dt)}}
// what the pilot reads
const jSpd=v=>v<1e4?`${Math.round(v)} m/s`:v<C_*.985?`${Math.round(v/1000).toLocaleString('en-US')} km/s`:'Light speed';
const jSay=()=>({turn:'Turning to the '+SYSN[WT.n],push:'Building up speed',punch:'',tube:'On the way to the '+SYSN[WT.n],out:''})[WT.ph];
function jumpScr(T){const s=jSpd(WT.v),q=s.split(' ');T(q[0],20,72,q[0].length>6?56:76,WT.mo>.98?'#ffd257':'#8df0ff');T(q.slice(1).join(' '),22,97,21,'#5fb0bc');T(WT.ph=='tube'?'JUMP':Math.round(WT.mo*100)+'%',492,72,62,'#e9fbff','right');T(SYSN[WT.n],492,97,21,'#5fb0bc','right')}
{const f=flightHint;flightHint=function(){if(!WT)return f();html($('gauge'),`<span>${jSpd(WT.v)}</span><span>Jump drive<span class="bar"><i style="width:${(WT.mo*100).toFixed(0)}%;background:#8fb8ff"></i></span></span><span>Fuel ${Math.floor(fuel)}%<span class="bar"><i style="width:${fuel}%"></i></span></span>`);return jSay()}}
// ── sound: it climbs with the ship, cracks, rumbles through the tunnel and lands with a thud ──
let JS=null;function jumpS(k){if(!ac||mute||!opts.vol){if(JS)jsEnd();return}const t=ac.currentTime,V=opts.vol*2;
 if(k=='start'){noise_(.01,400,.001);const out=ac.createGain(),lp=ac.createBiquadFilter(),bp=ac.createBiquadFilter(),ng=ac.createGain(),o1=ac.createOscillator(),o2=ac.createOscillator(),g1=ac.createGain(),g2=ac.createGain(),n=ac.createBufferSource();out.gain.value=0;lp.type='lowpass';lp.frequency.value=140;lp.Q.value=1.2;bp.type='bandpass';bp.frequency.value=280;bp.Q.value=.7;o1.type='sawtooth';o1.frequency.value=36;o2.type='sine';o2.frequency.value=72;g1.gain.value=.5;g2.gain.value=0;ng.gain.value=.25;n.buffer=ac.nb;n.loop=true;o1.connect(g1).connect(lp).connect(out);o2.connect(g2).connect(out);n.connect(bp).connect(ng).connect(out);out.connect(auOut());o1.start();o2.start();n.start();JS={out,lp,bp,ng,o1,o2,g1,g2,n};return}
 if(k=='step'){if(!JS||!WT)return;const m=WT.mo,p=WT.ph,S=(q,v,d=.05)=>q.setTargetAtTime(v,t,d);
  if(p=='turn'||p=='push'){S(JS.out.gain,V*(.05+.23*m*m));S(JS.o1.frequency,36+150*m*m);S(JS.lp.frequency,140+1500*m*m);S(JS.o2.frequency,72*Math.pow(9,m));S(JS.g2.gain,.1*m);S(JS.bp.frequency,280*Math.pow(14,m));S(JS.ng.gain,.25+1.1*m*m)}
  else if(p=='tube'){S(JS.out.gain,V*.13,.12);S(JS.o1.frequency,47+3*Math.sin(WT.t*3),.1);S(JS.lp.frequency,230,.1);S(JS.g2.gain,.02);S(JS.bp.frequency,420+260*Math.sin(WT.t*2.1),.15);S(JS.ng.gain,1+.3*Math.sin(WT.t*5.3),.1)}
  else if(p=='out'){S(JS.out.gain,V*.09*Math.exp(-WT.t*3),.06);S(JS.bp.frequency,300+2400*Math.exp(-WT.t*4),.05);S(JS.o1.frequency,36,.1);if(WT.t>1.3)jsEnd()}return}
 if(k=='punch'){beep(130,1.5,'sine',.3);beep(62,1.9,'sine',.24,.05);noise_(.16,8000,.2);noise_(1.5,2600,.24,.03);if(AU.hall){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=ac.nb;g.gain.setValueAtTime(.2*V,t);g.gain.exponentialRampToValueAtTime(.0001,t+.25);s.connect(g).connect(AU.hall);s.start(t);s.stop(t+.3)}}
 else if(k=='out'){noise_(.7,3800,.2);beep(88,.8,'sine',.3);beep(44,1.1,'sine',.2,.03)}}
function jsEnd(){const q=JS;JS=null;if(!q)return;const t=ac.currentTime;q.out.gain.setTargetAtTime(0,t,.08);for(const o of[q.o1,q.o2,q.n])o.stop(t+.6)}
