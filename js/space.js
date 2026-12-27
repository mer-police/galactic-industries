"use strict";
// ───────── Space: flight, destinations and asteroid mining ─────────
let sp0=null,S0=null,dest=null,cockpit=opts.cock!==false&&innerWidth>innerHeight,beamL,rocks=[],hitR=null,laserT=0;
const F={p:null,q:null,v:0,th:0,roll:0,turn:null};
const KINDS=[['Iron asteroid','#a06a50',{iron_ore:.7,nickel:.3}],['Metal asteroid','#8e97a6',{nickel:.65,platinum:.35}],['Ice asteroid','#a8d8ea',{ice:.85,platinum:.15}]];
const places=()=>[...PL.map((p,i)=>({sy:p.sys||0,n:p.n,info:p.info,p:p.space.p,r:p.space.r,i,c:`rgb(${p.rgb[1]})`})).filter(q=>q.sy==sysN),...(sysN?[]:orbitals())];
const orbitals=()=>[{n:BELT.n,info:BELT.info,p:BELT.p,r:BELT.r,i:PL.length,c:'#c9b98f'},...(station?[{n:'Station',info:'Orbital factory and freight hub',p:STP,r:STR,i:PL.length+1,c:'#5fd0d2'}]:[]),...plats.map((q,j)=>({n:platName(q),info:`${fmt(sum(q.store))} items waiting`,p:rockPos(q.r),r:rockDef(q.r).full,i:PL.length+2+j,plat:1,c:KINDS[rockDef(q.r).k][1]}))];
const rockC={};
function rockDef(i){if(rockC[i])return rockC[i];const a=SR(i,11)*TAU,r=BELT.r*Math.sqrt(SR(i,12)),s=5+SR(i,14)**3*30;return rockC[i]={k:i%3,x:BELT.p[0]+Math.cos(a)*r*1.5,y:BELT.p[1]+(SR(i,13)-.5)*190,z:BELT.p[2]+Math.sin(a)*r,full:s}}
const SR=(i,k)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x)};
// each planet is painted once by the graphics card: seas, plains, peaks and ice, out of layered noise
let PTW=2048;const PTF=`varying vec2 vUv;uniform vec3 C[7];uniform float sd,px;
float fb(vec3 p,int n){float s=0.,a=.5;for(int i=0;i<8;i++){if(i>=n)break;s+=a*n31(p);p=p*2.03+vec3(7.1,3.7,5.3);a*=.5;}return s;}
float rg(vec3 p){float s=0.,a=.5;for(int i=0;i<5;i++){float v=1.-abs(n31(p)*2.-1.);s+=a*v*v;p=p*2.1+3.7;a*=.5;}return s;}
float S(float a,float b,float x){return smoothstep(a,b,x);}
void main(){float u=vUv.x*6.28318531,v=(1.-vUv.y)*3.14159265;vec3 d=vec3(cos(u)*sin(v),cos(v),sin(u)*sin(v)),q=d*1.8+sd,w=vec3(fb(q+3.1,3),fb(q*1.1+9.7,3),fb(q+17.3,3))-.47;
 float lat=abs(d.y),a=fb(q+w*1.7,8),b=fb(d*4.3+sd*1.7,6),r=rg(d*5.5+sd+w),sea=0.,h=0.,H=0.;vec3 k;
#if ID==0
 float T=.485,e=clamp((a-T)/.2,0.,1.),m=fb(d*2.6+31.+w,5),mt=S(.5,.78,r)*S(.12,.5,e),z=max(0.,T-a),fw=fwidth(a)*.8+.0004;vec3 o_=mix(mix(vec3(.17,.50,.56),vec3(.055,.28,.47),S(.0,.045,z)),vec3(.028,.12,.29),S(.03,.16,z));
 sea=1.-S(-fw,fw,a-T);k=mix(vec3(.12,.245,.115),vec3(.30,.41,.19),S(.4,.56,b));k=mix(k,vec3(.55,.52,.29),S(.55,.42,m)*S(.08,.24,lat)*(1.-S(.4,.6,lat))*.8);k=mix(k,vec3(.78,.64,.42),S(.52,.38,m)*S(.14,.27,lat)*(1.-S(.4,.52,lat)));k=mix(k,vec3(.44,.44,.34),S(.6,.8,lat+(b-.5)*.2));
 k=mix(k,vec3(.42,.38,.33),mt*.85);k=mix(k,vec3(.95,.97,1.),S(.66,.86,r)*S(.35,.75,e+lat*.45));k=mix(vec3(.78,.71,.54),k,S(.0,.012,a-T));k=mix(k,o_,sea);
 k=mix(k,vec3(.95,.975,1.),S(.80,.86,lat+(b-.5)*.26-sea*.035));h=a*2.+r*.5*e;H=e*.45+r*.6*e;
#else
 k=mix(C[2],C[1],clamp((a-.3)*3.,0.,1.));k=mix(k,C[3],clamp((b-.52)*3.,0.,1.));h=a*1.6+r*.4;float T=ID==4?.6:ID==10?.0:ID==2?.375:.4;H=clamp((a-max(T,.3))*1.5,0.,.55)+r*.42*S(.0,.07,a-T);
#if ID==1
 float cr=S(.62,.9,rg(d*3.4+sd*2.+w*.6));k=mix(k,C[5],cr*.75);k=mix(k,C[6],S(.78,.95,rg(d*3.4+sd*2.+w*.6))*.55);
#elif ID==2
 float lv=S(.7,.92,rg(d*3.8+sd*2.+w*.5))*S(.6,.35,a);k=mix(k,C[5],lv);k=mix(k,vec3(.10,.08,.09),S(.55,.7,b)*(1.-lv)*.6);
#elif ID==5
 k=mix(k,C[5],S(.74,.95,rg(d*4.6+sd*2.+w))*.75);
#elif ID==7
 k=mix(k,vec3(.63,.60,.57),S(.5,.75,r)*.7);k=mix(k,vec3(.86,.60,.72),S(.55,.7,b)*.5);
#elif ID==8
 vec2 c=vec2(vUv.x*72.,vUv.y*36.),ge=abs(fract(c)-.5);float cell=h31(vec3(floor(c),3.));k=mix(k,C[2]*.62,S(.43,.49,max(ge.x,ge.y))*S(.3,.6,b)*.8);k*=.86+.28*cell;k=mix(k,vec3(1.,.62,.28),step(.72,h31(vec3(floor(c*vec2(6.,6.)),7.)))*step(.62,cell)*S(.5,.62,b)*.8);
#elif ID==9
 vec3 fc=floor(d*9.+w*3.);float f_=h31(fc);k=mix(k,mix(C[3],C[5],h31(fc+5.)),.55*f_);k=mix(k,vec3(1.),S(.7,.95,r)*.35);
#elif ID==10
 float cn=S(.6,.88,rg(d*2.6+sd+w*1.4));k=mix(k,vec3(.42,.17,.12),cn*.72);k=mix(k,vec3(.86,.60,.40),S(.56,.72,b)*.4);k*=.93+.14*n31(vec3(d.x*60.,d.y*170.,d.z*60.));h-=cn*.35;H-=cn*.3;
#endif
 {float z=max(0.,T-a),fw=fwidth(a)*.8+.0004;sea=1.-S(-fw,fw,a-T);k=mix(k,mix(mix(C[4],C[5],S(.0,.012,z)),C[6],S(.02,.12,z)),sea);}
#if ID==1
 k=mix(k,vec3(.95,.98,1.),S(.58,.76,lat+(b-.5)*.5)*.8);
#elif ID==3||ID==4||ID==7||ID==10
 k=mix(k,ID==10?vec3(.93,.90,.88):vec3(.95,.98,1.),S(ID==10?.93:.88,ID==10?.965:.95,lat+(b-.5)*.24)*.9);
#endif
#endif
 float g=(dFdx(h)+dFdy(h))*px;k*=1.+clamp(g*15.,-.22,.2)*(1.-sea);k*=.95+.1*n31(d*150.);gl_FragColor=vec4(k,mix(.3+.7*clamp(H,0.,1.),0.,sea));}`;
function planetTex(p,id){const W=Math.min(PTW,opts.q=='low'?1024:4096),t=new THREE.WebGLRenderTarget(W,W/2,{minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,wrapS:THREE.RepeatWrapping,generateMipmaps:true,depthBuffer:false}),m=new THREE.ShaderMaterial({defines:{ID:id},extensions:{derivatives:true},depthTest:false,depthWrite:false,uniforms:{C:{value:p.rgb.map(c=>new THREE.Vector3(c[0]/255,c[1]/255,c[2]/255))},sd:{value:4.7+id*3.37},px:{value:W/2048}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:NOISE3+PTF}),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m),s=new THREE.Scene(),o=rn.getRenderTarget();q.frustumCulled=false;s.add(q);t.texture.encoding=THREE.sRGBEncoding;t.texture.anisotropy=8;rn.setRenderTarget(t);rn.render(s,new THREE.Camera());rn.setRenderTarget(o);q.geometry.dispose();m.dispose();return t.texture}
// drifting clouds painted onto each planet
const cloudT={value:0};
function cloudy(m,i){const cv=[.52,.5,.62,.48,.42,.56,.44,.46,.66,.55,.66][i]||.55;m.onBeforeCompile=s=>{s.uniforms.cT=cloudT;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLp=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vLp;uniform float cT;'+NOISE3).replace('#include <map_fragment>',`#include <map_fragment>
 vec3 cp=vLp*vec3(3.2,6.,3.2)+vec3(cT*.01,0.,${i}.);float cn=n31(cp+n31(cp*2.)*1.4)*.5+n31(cp*2.7)*.28+n31(cp*6.1)*.14+n31(cp*13.)*.08;diffuseColor.rgb*=.86+.28*n31(vLp*46.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95),smoothstep(${cv.toFixed(2)},${(cv+.18).toFixed(2)},cn)*.88);`)};m.customProgramCacheKey=()=>'cloud'+i;return m}
function initSpace(){sp0=new THREE.Scene();sp0.background=new THREE.Color('#05060f').convertSRGBToLinear();S0={cam:new THREE.PerspectiveCamera(68,1,.25,42000)};sp0.add(S0.cam);
 sp0.add(new THREE.AmbientLight(lin('#8d97c8'),.5));const L=new THREE.DirectionalLight(lin('#fff0d8'),1.15);L.position.set(100,900,2200);sp0.add(L);
 const n=3600,p=new Float32Array(n*3),c=new Float32Array(n*3);for(let i=0;i<n;i++){const u=SR(i,1)*TAU,band=i%3==0,v=band?(SR(i,2)-.5)*.35+(SR(i,5)-.5)*.2:Math.acos(2*SR(i,2)-1)-Math.PI/2,r=30000;p.set([Math.cos(u)*Math.cos(v)*r,(Math.sin(v)+(band?Math.sin(u)*.35:0))*r,Math.sin(u)*Math.cos(v)*r],i*3);const k=.25+SR(i,3)**3*.75,w=SR(i,4);c.set([k*(w>.7?1:.8),k*.86,k*(w<.35?1:.78)],i*3)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));S0.stars=new THREE.Points(g,new THREE.PointsMaterial({size:2.2,sizeAttenuation:false,vertexColors:true,depthWrite:false}));S0.stars.frustumCulled=false;sp0.add(S0.stars);
 const glow=(k0,k1)=>canvasTex(256,256,q=>{const d=q.createRadialGradient(128,128,4,128,128,128);d.addColorStop(0,k0);d.addColorStop(.16,k0);d.addColorStop(.3,k1);d.addColorStop(1,'#0000');q.fillStyle=d;q.fillRect(0,0,256,256)});
 S0.sun=new THREE.Sprite(new THREE.SpriteMaterial({map:glow('#fff8e4','#ffb35a66'),depthWrite:false,transparent:true,blending:THREE.AdditiveBlending}));S0.sun.scale.set(9000,9000,1);sp0.add(S0.sun);
 const G=new THREE.SphereGeometry(1,64,40);S0.pl=PL.map((q,i)=>{const o=new THREE.Group(),m=new THREE.Mesh(G,cloudy(std({roughness:.85,metalness:0,envMapIntensity:.2}),i));o.add(m);
  const at_=new THREE.Mesh(G,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.BackSide,blending:THREE.AdditiveBlending,uniforms:{c:{value:new THREE.Color(q.sky[1])}},vertexShader:'varying vec3 n,e;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);e=normalize(p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 c;varying vec3 n,e;void main(){float a=pow(clamp(dot(n,e),0.,1.)*1.9,3.);gl_FragColor=vec4(c*a,a);}'}));at_.scale.setScalar(1.13);o.add(at_);
  o.position.set(...q.space.p);o.scale.setScalar(q.space.r);sp0.add(o);return o});
 // asteroids: a few shapes, instanced, one pool per kind
 const shape=s=>{const q=new THREE.IcosahedronGeometry(1,2),a=q.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),k=1+.28*Math.sin(x*3.1+s)*Math.cos(y*2.7+s*2)+.16*Math.sin(z*5.3+s*3)-.1*Math.cos(x*7+y*6);a.setXYZ(i,x*k*(1+s*.08),y*k*.85,z*k)}q.computeVertexNormals();return q};
 S0.ast=KINDS.map((k,i)=>{const m=new THREE.InstancedMesh(shape(i+1),weather(std({color:lin(k[1]),roughness:i==2?.25:.8,metalness:i==1?.55:.1}),1),200);m.frustumCulled=false;sp0.add(m);return m});
 rocks=[];for(let i=0;i<330;i++){const D=rockDef(i),s=D.full;rocks.push({...D,s,left:Math.round(40+s*9),max:Math.round(40+s*9),e:[SR(i,15)*6,SR(i,16)*6,SR(i,17)*.12],acc:0,back:0})}
 S0.ship=new THREE.Group();S0.ship.add(new THREE.Mesh(geo('shipF'),matFor('ship')));S0.ship.children[0].position.y=-1.1;S0.fl=[-.62,.62].map(x=>{const m=new THREE.Mesh(geo('flame'),plumeM('ion'));m.position.set(x,-.05,2.2);S0.ship.add(m);return m});sp0.add(S0.ship);
 beamL=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,1,8,1,true).rotateX(Math.PI/2).translate(0,0,-.5),new THREE.MeshBasicMaterial({color:lin('#ff7a4d')}));beamL.visible=false;sp0.add(beamL);S0.spark=new THREE.Sprite(new THREE.SpriteMaterial({map:glow('#fff3d0','#ff7a4d99'),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));sp0.add(S0.spark);
 const dg=new THREE.BufferGeometry(),dp_=new Float32Array(260*3);for(let i=0;i<dp_.length;i++)dp_[i]=Math.random()*120;dg.setAttribute('position',new THREE.BufferAttribute(dp_,3));S0.dust=new THREE.Points(dg,new THREE.PointsMaterial({size:.35,color:lin('#b8c4e8'),transparent:true,opacity:.7}));S0.dust.frustumCulled=false;sp0.add(S0.dust);
 sp0.environment=envFor('space','#1a2040','#10142c','#0a0c1c');F.p=v3();F.q=new THREE.Quaternion();S0.a=v3();S0.b=v3();S0.c=v3();S0.f=v3();S0.Q=new THREE.Quaternion();S0.M=new THREE.Matrix4();S0.E=new THREE.Euler()}
function startSpace(){if(!sp0)initSpace();mode='space';flown=true;sysN=PL[pid].sys||0;const q=PL[pid].space;dest=null;F.pu=0;F.p.set(q.p[0]+q.r*.45,q.p[1]+q.r*.75,q.p[2]-q.r*1.2);const t=places().find(q=>q.i!=pid);F.q.setFromRotationMatrix(S0.M.lookAt(F.p,S0.a.set(...t.p),S0.b.set(0,1,0)));F.v=20;F.th=.25;F.bank=F.hand=F.roll=0;S0.snap=true;hold=null;ui()}
const fwd=o=>o.set(0,0,-1).applyQuaternion(F.q);
function aimAt(i){dest=places().find(q=>q.i==i)||null;if(dest)F.turn=dest}
function flightKey(k){if(mode!='space')return;if(k=='v'){cockpit=!cockpit;S0.snap=true}else if(k=='f'){const n=nearPl();const o=nearNode();if(n)landOn(n.i);else if(o=='st')openTab('station');else if(o!=null){platS=o;openTab('plat')}else warn('Fly closer to a planet, station or platform')}else if(k=='b')anchor();else if(k=='g')missile();else if(k=='l')openTab('fleet');else if(k=='h')openTab('help');else if(k=='t')openTab('stats');else if(k=='n')openTab('nav');else if(/^[1-9]$/.test(k)){const q=places()[+k-1];if(q)aimAt(q.i)}else if(k=='tab')locked?unlock():lock()}
const nearPl=()=>places().filter(q=>q.i<PL.length).find(q=>Math.hypot(q.p[0]-F.p.x,q.p[1]-F.p.y,q.p[2]-F.p.z)<q.r*2);
const distTo=q=>Math.max(0,Math.hypot(q.p[0]-F.p.x,q.p[1]-F.p.y,q.p[2]-F.p.z)-q.r);
function fly(dt){moveShip(dt);if(mode!='space')return;fwd(S0.f);
 if(station){S0.a.set(...STP);if(F.p.distanceTo(S0.a)<STR){F.p.sub(S0.a).setLength(STR+.2).add(S0.a);F.v=Math.min(F.v,45);F.p.addScaledVector(S0.b.set(0,1,0).applyQuaternion(F.q),dt*24)}}
 const far=F.p.length();if(far>19000)F.p.setLength(19000);
 // laser and rocks
 hitR=null;let best=260;for(const r of sysN?[]:rocks){if(r.left<=0){r.back-=dt;if(r.back<=0){r.left=r.max;r.s=.1}continue}const sz=r.full*(.45+.55*r.left/r.max);r.s+=(sz-r.s)*Math.min(1,dt*3);const dx=r.x-F.p.x,dy=r.y-F.p.y,dz=r.z-F.p.z,d2=dx*dx+dy*dy+dz*dz;if(d2>90000)continue;const d=Math.sqrt(d2);if(d<r.s+3){const m=(r.s+3-d)/(d||1);F.p.x-=dx*m;F.p.y-=dy*m;F.p.z-=dz*m;F.v*=.9}
  const t=dx*S0.f.x+dy*S0.f.y+dz*S0.f.z;if(t<0)continue;const off=d2-t*t,R2=(r.s*1.05)**2;if(off<R2){const h=t-Math.sqrt(R2-off);if(h<best){best=h;hitR=r;r.h=Math.max(2,h)}}}
 const on=laser&&hitR&&best<200&&!tab;S0.on=on;if(on){laserT+=dt*7;while(laserT>=1){laserT--;if(plats.some(q=>rocks[q.r]===hitR)){laser=false;warn('A platform is working this asteroid');break}if(sum(hold3)>=HOLD){laser=false;warn('The hold is full');break}const r=hitR;let u=Math.random(),it=null;for(const i in KINDS[r.k][2]){it=i;u-=KINDS[r.k][2][i];if(u<0)break}hold3[it]=(hold3[it]||0)+1;prod(it);r.left--;S0.got=S0.got||{};S0.got[it]=(S0.got[it]||0)+1;S0.gotT=2.5;if(Math.random()<.4)beep(170+Math.random()*60,.06,'sawtooth',.025);if(r.left<=0){r.back=240;beep(90,.3,'square',.05);break}}}
 if((S0.gotT=(S0.gotT||0)-dt)<0)S0.got=null}
// the station, platforms, cargo ships and asteroids of the system you are in
function spaceThings(){const n=[0,0,0],fixed=new Set(plats.map(q=>rocks[q.r]));drawOrbit();for(const r of sysN?[]:rocks){if(r.left<=0)continue;const st=r.e[2]*(fixed.has(r)?0:time);S0.M.makeRotationFromEuler(S0.E.set(r.e[0]+st,r.e[1]+st*.7,0)).scale(S0.b.set(r.s,r.s,r.s)).setPosition(r.x,r.y,r.z);S0.ast[r.k].setMatrixAt(n[r.k]++,S0.M)}S0.ast.forEach((m,i)=>{m.count=n[i];m.instanceMatrix.needsUpdate=true});}
function drawSpace(dt){if(!menuOn){fly(dt);if(speed)stepWar(dt)}drawWar();const c=S0.cam,asp=innerWidth/innerHeight;if(c.aspect!=asp){c.aspect=asp;c.updateProjectionMatrix()}const fv=(cockpit?74:66)+clamp(F.v/340,0,1)*10+clamp((F.v-340)/1600,0,1)*22;if(Math.abs(c.fov-fv)>.2){c.fov+=(fv-c.fov)*.15;c.updateProjectionMatrix()}
 const bq=S0.bq||(S0.bq=new THREE.Quaternion()),bz=S0.bz||(S0.bz=new THREE.Vector3(0,0,1));S0.ship.position.copy(F.p);S0.ship.quaternion.copy(F.q).multiply(bq.setFromAxisAngle(bz,F.bank||0));S0.ship.visible=!cockpit;S0.fl.forEach(m=>m.scale.set(1,1,.34+Math.min(1.5,F.v/150)+(F.pu>=1?.9:F.boost?.35:0)+Math.random()*.16));
 const cq=S0.cq||(S0.cq=new THREE.Quaternion());S0.Q.copy(F.q).multiply(bq.setFromAxisAngle(bz,(F.bank||0)*(cockpit?.4:.14)));if(S0.snap||cockpit)cq.copy(S0.Q);else cq.slerp(S0.Q,Math.min(1,dt*8));S0.snap=false;S0.a.set(0,cockpit?.62:2.5,cockpit?-.75:12.8+clamp(F.v/340,0,1)*2.6).applyQuaternion(cockpit?F.q:cq).add(F.p);c.position.copy(S0.a);c.quaternion.copy(cq);if(shake>0&&!calm){c.position.x+=(Math.random()-.5)*shake*.5;c.position.y+=(Math.random()-.5)*shake*.5}c.updateMatrixWorld();
 S0.stars.position.copy(c.position);hU.t.value=performance.now()/1000;cloudT.value=time;S0.sun.position.set(100,900,2200).setLength(24000).add(c.position);S0.sun.material.color.set(SUNS[sysN]);S0.pl.forEach((p,i)=>{p.visible=(PL[i].sys||0)==sysN;const m=p.children[0];if(p.visible&&!m.material.map){m.material.map=planetTex(PL[i],i);m.material.needsUpdate=true}m.rotation.y=time*.006*(i+1)});
 spaceThings();
 const p=S0.dust.geometry.attributes.position,o=[c.position.x-60,c.position.y-60,c.position.z-60];for(let i=0;i<p.array.length;i++){const j=i%3;let x=p.array[i]-o[j];if(x<0||x>120){x-=Math.floor(x/120)*120;p.array[i]=x+o[j]}}p.needsUpdate=true;
 beamL.visible=S0.spark.visible=!!S0.on;if(S0.on){S0.a.set(0,-.55,-2.4).applyQuaternion(F.q).add(F.p);fwd(S0.f);S0.b.copy(F.p).addScaledVector(S0.f,hitR.h);beamL.position.copy(S0.a);beamL.quaternion.setFromRotationMatrix(S0.M.lookAt(S0.a,S0.b,S0.c.set(0,1,0)));beamL.scale.set(.8+Math.random()*.6,.8+Math.random()*.6,S0.a.distanceTo(S0.b));S0.spark.position.copy(S0.b);S0.spark.scale.setScalar(5+Math.random()*4)}
 present(sp0,c);spaceMarks()}
function spaceMarks(){vB=vB||v3();if(mode!='space'){mm.forEach(d=>{d.style.display='none';d._on=0});return}
 const c=S0.cam,L=places().filter(q=>!q.plat||distTo(q)<500||dest&&dest.i==q.i).slice(0,10).map(q=>({t:`${q.n}, ${fmt(distTo(q))} m${dest&&dest.i==q.i||distTo(q)<3e3?eta(distTo(q)):''}`,p:q.p,up:q.r*(q.i<PL.length?1.15:0),c:q.c,big:dest&&dest.i==q.i}));L.unshift(...warMarks());if(hitR)L.push({t:`${KINDS[hitR.k][0]}, ${hitR.left} left`,p:[hitR.x,hitR.y,hitR.z],up:hitR.s,c:KINDS[hitR.k][1]});
 while(mm.length<18){const d=document.createElement('div');d.innerHTML='<i></i><b></b><span></span>';$('marks').append(d);mm.push(d)}
 const S=[],Q=[];L.forEach((q,i)=>{vB.set(0,q.up,0).applyQuaternion(c.quaternion).add(S0.b.set(...q.p)).project(c);if(vB.z>1||Math.abs(vB.x)>.98)return;Q.push({q,x:(vB.x+1)/2*innerWidth,y:clamp((1-vB.y)/2*innerHeight,84,innerHeight-110),pr:(q.big?-100:0)+i})});Q.sort((a,b)=>a.pr-b.pr);for(const o of Q){const w=o.q.t.length*7+34;if(S.some(s=>Math.abs(s.x-o.x)<(s.w+w)/2&&Math.abs(s.y-o.y)<28))continue;o.w=w;S.push(o)}
 mm.forEach((d,i)=>{const o=S[i];if(!o){if(d._on){d.style.display='none';d._on=0}return}if(!d._on){d.style.display='flex';d._on=1}d.style.opacity=1;d.style.transform=`translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px) translate(-50%,-100%)`;d._n=d._m=null;d.children[1].textContent=o.q.t;d.children[2].textContent='';d._c=null;d.firstChild.style.background=o.q.c;d.classList.toggle('tgt',!!o.q.big)})}
function flightHint(){if(mode!='space')return'';html($('gauge'),`<span>Speed ${Math.round(F.v)} m/s</span><span>Throttle<span class="bar"><i style="width:${F.th*100}%"></i></span></span><span>Fuel ${Math.floor(fuel)}%<span class="bar"><i style="width:${fuel}%"></i></span></span><span>Hull ${Math.ceil(shp)}<span class="bar"><i style="width:${100*shp/shMax()}%;background:#5fd36a"></i></span></span><span>Hold ${fmt(sum(hold3))}/${HOLD}</span><span>${img('cell')}${fmt(hold3.cell||0)}</span><span>${img('rocket')}${fmt(hold3.rocket||0)}</span>`+Object.keys(hold3).filter(k=>hold3[k]>=1&&['nickel','platinum','ice','iron_ore'].includes(k)).map(k=>`<span>${img(k)}${fmt(hold3[k])}</span>`).join(''));
 if(tab||landing)return'';const n=nearPl();if(S0.got)return Object.keys(S0.got).map(k=>`${img(k)} +${S0.got[k]}`).join(' ');if(n)return`${coarse?'Tap Land':'Press F'} to land on ${n.n}`;const o=nearNode();if(o=='st')return(coarse?'Tap Land':'Press F')+' to dock with the station';if(o!=null)return(coarse?'Tap Land':'Press F')+` to open ${platName(plats[o])}`;if(hitR)return hitR.h>200?'Move closer to mine':'Hold '+(coarse?'the screen':'click')+' to fire the mining laser'+(unlocked.has('platform')&&!coarse?', or press B to anchor a platform':'');if(!locked&&!coarse&&!lockFail)return'Click to take the controls';return''}
function navPanel(head){return head('Destinations')+`<p>${SYSN[sysN]}</p>`+places().map(q=>[q,q.i]).map(([q,i])=>`<div class="row"><i style="width:18px;height:18px;border-radius:50%;background:${q.c};flex:none"></i><div><b>${q.n}</b><small>${i<PL.length?PL[i].kind+'. ':''}${q.info}. ${mode=='space'?fmt(distTo(q))+' m away.':''}</small></div><button data-a="go:${i}">Turn to</button></div>`).join('')+SYSN.map((n,i)=>i==sysN?'':(i<2?warpD:warpD>1)?`<div class="row"><div><b>${n}</b><small>${PL.filter(p=>(p.sys||0)==i).map(p=>p.n).join(', ')}. A jump uses 30% fuel.</small></div><button class="go" data-a="jump:${i}" ${fuel<30||mode!='space'?'disabled':''}>Jump</button></div>`:'').join('')+(!warpD&&unlocked.has('warpdrive')||warpD==1&&unlocked.has('deepwarp')?'<p>Fit the next warp drive from the shuttle panel to reach more stars.</p>':'')}
