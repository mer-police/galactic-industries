"use strict";
// ───────── First person: 3D world (three.js) ─────────
// 1 tile = 1 metre. Tile x → world x, tile y → world z. Direction 0 (north) is −z.
let hemi,lampL,skyM,mode='ground',fp=true,ok3=false,terr3=true,stat3=true,rn,scene,cam3,sun,sky,water3,terrain,outer,wire3,grid3,gun,beam,selBox,shadowOn=true,pr3=1;
const P={x:H-2,z:H+7.5,y:0,vy:0,yaw:.5,pitch:-.2,eye:1.6,walk:0,bob:0,air:0};
let locked=false,everLocked=false,lockFail=false,aim=null,pend=null,bend=false,corner=null,look=null,stick=null,p3=[],jet=false;
const TALL={belt:.28,under:.75,split:.62,ins:.5,drill:2.2,furn:1.8,asm:2.45,pole:3.4,gen:1.9,solar:1.2,chest:.85,hub:2.6,ship:2.1};
const tall=e=>TALLT[e.t]||(e.t=='pylon'?7:TALL[e.g]);
const RY=d=>-d*Math.PI/2;
const lin=h=>new THREE.Color(h).convertSRGBToLinear();
// geometry kit: every model is one merged mesh with painted vertices
function build(parts){const p=[],n=[],c=[];for(const q of parts){const o=q.g.index?q.g.toNonIndexed():q.g;o.applyMatrix4(q.m);const a=o.attributes.position.array,b=o.attributes.normal.array,k=lin(q.c),gl_=GLOW[q.c]||1;
  for(let i=0;i<a.length;i+=3){p.push(a[i],a[i+1],a[i+2]);n.push(b[i],b[i+1],b[i+2]);const s=q.flat?1:.55+.45*clamp(a[i+1]/1.1,0,1);c.push(k.r*s*gl_,k.g*s*gl_,k.b*s*gl_)}}
 const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(p,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));o.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return o}
const M4=(x,y,z,rx=0,ry=0,rz=0)=>new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z);
const bx=(w,h,d,x,y,z,c,rx,ry,rz)=>({g:new THREE.BoxGeometry(w,h,d),m:M4(x,y,z,rx,ry,rz),c}); // centred
const cy3=(a,b,h,s,x,y,z,c,rx,ry,rz)=>({g:new THREE.CylinderGeometry(a,b,h,s),m:M4(x,y,z,rx,ry,rz),c});
const ball=(r,x,y,z,c,sy=1)=>({g:new THREE.SphereGeometry(r,14,10),m:M4(x,y,z).scale(new THREE.Vector3(1,sy,1)),c});
function rb(w,h,d,r,x,y,z,c){ // rounded, bevelled block standing on y
 const b=.05,W=w/2-b,D=d/2-b,s=new THREE.Shape();s.moveTo(-W+r,-D);s.lineTo(W-r,-D);s.quadraticCurveTo(W,-D,W,-D+r);s.lineTo(W,D-r);s.quadraticCurveTo(W,D,W-r,D);s.lineTo(-W+r,D);s.quadraticCurveTo(-W,D,-W,D-r);s.lineTo(-W,-D+r);s.quadraticCurveTo(-W,-D,-W+r,-D);
 return{g:new THREE.ExtrudeGeometry(s,{depth:h-2*b,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:3}),m:new THREE.Matrix4().makeRotationX(-Math.PI/2).setPosition(x,y+b,z),c}}
const four=f=>[0,1,2,3].flatMap(k=>f(k).map(q=>{q.m.premultiply(new THREE.Matrix4().makeRotationY(k*Math.PI/2));return q}));
function gearG(r,h,c,x=0,y=0,z=0,n=8){const s=new THREE.Shape();for(let i=0;i<n*4;i++){const a=i/(n*4)*TAU,q=i%4<2?r:r*.76;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}const o=new THREE.Path();o.absarc(0,0,r*.3,0,TAU);s.holes.push(o);
 return{g:new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:6}),m:M4(x,y,z,-Math.PI/2),c}}
const PU='#35263c',TE='#14747a',CO='#d9472b',YE='#e2b13c',ST='#dfe5ea',DK='#2c2030';
const arc=(right,r0,r1,f)=>{for(let k=0;k<8;k++){const a=k/8*Math.PI/2,b=(k+1)/8*Math.PI/2;f(a,b)}};
function curveTop(right){const p=[],u=[],n=[],s=right?1:-1,pt=(r,t)=>[s*(.5-Math.sin(t)*r),.28,-.5+Math.cos(t)*r];
 arc(right,0,0,(a,b)=>{const q=[[.07,a],[.93,a],[.93,b],[.07,b]].map(([r,t])=>[...pt(r,t),r,t/(Math.PI/2)]);const T=right?[0,1,2,0,2,3]:[0,2,1,0,3,2];
  const e1=[q[T[1]][0]-q[T[0]][0],q[T[1]][2]-q[T[0]][2]],e2=[q[T[2]][0]-q[T[0]][0],q[T[2]][2]-q[T[0]][2]];if(e1[1]*e2[0]-e1[0]*e2[1]<0){T.reverse()}
  for(const i of T){p.push(q[i][0],q[i][1],q[i][2]);u.push(q[i][3],q[i][4]);n.push(0,1,0)}});
 const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(p,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));return o}
function rails(shape,col){if(!shape)return build([bx(.86,.24,1,0,.13,0,DK),bx(.07,.34,1,-.465,.17,0,col),bx(.07,.34,1,.465,.17,0,col)]);
 const s=shape==1?1:-1,L=[bx(.1,.34,.1,s*.46,.17,-.46,col)];for(let k=0;k<6;k++){const t=(k+.5)/6*Math.PI/2;L.push(bx(.07,.34,.27,s*(.5-Math.sin(t)*.965),.17,-.5+Math.cos(t)*.965,col,0,s*(Math.PI/2-t)))}return build(L)}
function asmG(k){const L=[rb(2.92,.36,2.92,.2,0,0,0,PU),rb(2.9,.34,2.9,.25,0,2.1,0,CR),rb(2.2,.16,2.2,.3,0,2.42,0,k),cy3(.75,.85,.42,20,0,.56,0,CRD),
  cy3(.09,.09,.9,8,.0,1.75,0,ST),cy3(.3,.2,.2,12,0,1.42,0,k),cy3(.32,.32,.24,14,.7,2.66,.7,DK),bx(.7,.12,.5,-.6,2.62,.5,CRD)];
 return build(L.concat(four(()=>[rb(.42,1.9,.42,.08,1.2,.28,1.2,CR),bx(2,.26,.12,0,1.98,1.42,k),bx(.8,.42,.16,0,.42,1.42,YE),bx(.62,.28,.18,0,.42,1.43,DK)])))}
const MODEL={
 drill:()=>build([rb(1.94,.3,1.94,.15,0,0,0,PU),rb(1.86,.62,1.86,.25,0,1.3,0,CR),cy3(.56,.62,.34,18,0,2.05,0,TE),cy3(.2,.2,.2,10,0,2.3,0,YE),bx(1.2,.1,.05,0,1.6,.94,CO),bx(.56,.44,.62,-.5,.56,-.82,TE),bx(.4,.28,.64,-.5,.55,-.83,DK),cy3(.05,.05,1,6,-.84,2.2,.6,CRD)].concat(four(()=>[rb(.3,1.2,.3,.06,.78,.2,.78,CRD)]))),
 furn:()=>{const L=[rb(1.94,.22,1.94,.1,0,0,0,'#5a2a2a'),rb(1.82,1.4,1.82,.16,0,.2,0,'#b4523c'),rb(1.5,.3,1.5,.2,0,1.55,0,'#8d3d30'),cy3(.24,.32,1.3,12,.45,2.2,-.45,'#7a3a34'),cy3(.3,.3,.14,12,.45,2.85,-.45,DK)];
  return build(L.concat(four(k=>[bx(1.04,.86,.1,0,.68,.92,'#4a2027'),bx(.8,.62,.1,0,.64,.945,'#170b0e'),bx(.5,.12,.04,-.55,1.3,.92,'#d0705a'),bx(.4,.12,.04,.5,1.42,.92,'#d0705a'),bx(.3,.12,.04,-.74,.75,.92,'#c96450'),bx(.28,.12,.04,.76,.5,.92,'#c96450')])))},
 arc:()=>build([rb(1.94,.5,1.94,.2,0,0,0,PU),rb(1.86,.5,1.86,.3,0,.45,0,CR),cy3(.76,.84,.8,22,0,1.3,0,TE),cy3(.84,.84,.12,22,0,1.72,0,CR),cy3(.08,.08,1.1,8,.35,2,0,ST),cy3(.08,.08,1.1,8,-.18,2,.3,ST),cy3(.08,.08,1.1,8,-.18,2,-.3,ST),bx(1,.14,.9,0,2.5,0,YE)]),
 asm:()=>asmG(CO),asm2:()=>asmG(TE),
 gen:()=>build([rb(1.94,.4,1.94,.12,0,0,0,PU),cy3(.56,.56,1.8,20,0,1,-.36,YE,0,0,Math.PI/2),...[-.6,0,.6].map(x=>cy3(.59,.59,.1,20,x,1,-.36,'#a67a1e',0,0,Math.PI/2)),cy3(.2,.26,1.6,12,.6,2.1,-.36,'#54405d'),cy3(.26,.26,.12,12,.6,2.9,-.36,DK),bx(.3,1,.24,-.45,.85,.5,'#54405d'),rb(.8,.7,.6,.08,.5,.38,.55,CR),bx(.5,.3,.05,.5,.75,.87,DK)]),
 solar:()=>build([cy3(.16,.24,.8,10,0,.4,0,CRD),rb(1,.12,1,.1,0,0,0,PU),bx(2.86,.1,2.86,0,1,0,ST,.22)].concat([0,1,2,3].flatMap(i=>[0,1,2].map(j=>bx(.62,.04,.84,-1.02+i*.68,1.07-(j-1)*.2,-.0+(j-1)*.9,(i+j)%2?'#23418a':'#2d52a6',.22))))),
 pole:()=>build([rb(.36,.14,.36,.05,0,0,0,CRD),cy3(.07,.1,3.3,8,0,1.65,0,'#8a5a45'),bx(1,.1,.1,0,3.1,0,'#8a5a45'),bx(.7,.08,.08,.2,2.86,0,'#7a4e3c',0,0,.6),cy3(.07,.09,.16,8,-.42,3.24,0,'#5fd0d2'),cy3(.07,.09,.16,8,.42,3.24,0,'#5fd0d2')]),
 pylon:()=>build([bx(2.6,.1,.12,0,6.3,0,'#7d8ba3'),bx(1.8,.1,.12,0,5.5,0,'#7d8ba3'),cy3(.05,.1,1,6,0,6.8,0,'#7d8ba3'),...[-1.2,1.2].map(x=>cy3(.08,.1,.24,8,x,6.1,0,'#5fd0d2'))].concat(four(()=>[cy3(.06,.08,6.6,6,.45,3.25,.45,'#66748c',-.13,0,.13),bx(1.45,.06,.06,0,1.3,.72,'#7d8ba3'),bx(1.9,.05,.05,0,2.2,.6,'#7d8ba3',0,0,1),bx(1.6,.05,.05,0,3.8,.4,'#7d8ba3',0,0,-1.1)]))),
 chest:()=>build([rb(.86,.8,.86,.05,0,0,0,'#d99a55'),bx(.9,.08,.9,0,.2,0,'#8a5230'),bx(.9,.08,.9,0,.62,0,'#8a5230')].concat(four(()=>[bx(.18,.18,.04,0,.46,.45,PU)]))),
 split:()=>build([rb(.96,.6,.96,.08,0,0,0,TE),...[[0,-.26,0],[-.26,.04,1],[.26,.04,-1]].map(([x,z,r])=>cy3(.0,.15,.06,3,x,.63,z,CR,0,r*Math.PI/2+Math.PI)),cy3(.1,.1,.06,10,0,.63,.1,CR)].concat(four(()=>[bx(.72,.3,.04,0,.36,.475,DK)]))),
 under0:()=>build([rb(.98,.72,.5,.08,0,0,-.25,TE),bx(.74,.36,.06,0,.36,0,DK),cy3(0,.16,.06,3,0,.75,-.25,CR,0,Math.PI)]),
 under1:()=>build([rb(.98,.72,.5,.08,0,0,.25,TE),bx(.74,.36,.06,0,.36,0,DK),cy3(0,.16,.06,3,0,.75,.25,CR,0,Math.PI)]),
 ins:()=>build([cy3(.3,.36,.24,14,0,.12,0,PU),cy3(.22,.26,.26,14,0,.36,0,YE)]),lins:()=>build([cy3(.3,.36,.24,14,0,.12,0,PU),cy3(.22,.26,.26,14,0,.36,0,CO)]),
 hub:()=>build([cy3(1.9,2.05,.4,8,0,.2,0,PU,0,Math.PI/8),cy3(1.45,1.86,1.2,8,0,1,0,CR,0,Math.PI/8),cy3(1.5,1.5,.14,8,0,1.62,0,CO,0,Math.PI/8),cy3(.95,1.3,.6,16,0,1.95,0,CO),ball(.78,0,2.2,0,TE,.75),cy3(.04,.05,2.6,6,.9,3,.5,ST),ball(.1,.9,4.3,.5,YE),cy3(.4,.1,.16,14,-.8,2.7,.4,ST,.5,0,.4),cy3(.04,.04,.8,6,-.8,2.3,.4,ST)].concat(four(()=>[bx(1.5,.9,.5,0,.5,1.72,PU),bx(1.2,.5,.52,0,.45,1.74,'#120a14'),...[-.6,-.2,.2,.6].map((x,i)=>bx(.4,.14,.06,x,.9,1.97,i%2?PU:'#ffd257')),bx(.14,.14,1.2,1.35,.5,1.35,CRD,.5,Math.PI/4)]))),
 outpost:()=>build([rb(3.7,.35,3.7,.4,0,0,0,PU),rb(3.3,1.3,3.3,.5,0,.3,0,CR),cy3(1.1,1.35,.5,18,0,1.8,0,TE),ball(1,0,2.05,0,'#2aa0a2',.7),cy3(.05,.06,2.4,6,1.2,2.8,1.2,ST),ball(.1,1.2,4,1.2,YE),bx(3.34,.16,3.34,0,1.2,0,CO)].concat(four(()=>[bx(1.5,.9,.3,0,.5,1.7,PU),bx(1.2,.5,.32,0,.45,1.72,'#120a14')]))),
 ship:()=>shipG(1),shipraw:()=>shipG(0),flame:()=>build([{g:new THREE.ConeGeometry(.3,1,10),m:M4(0,0,.5,Math.PI/2),c:'#ffffff',flat:1}]),
 // moving parts
 bit:()=>build([cy3(.12,.12,1.3,8,0,.9,0,ST),{g:new THREE.ConeGeometry(.4,.8,6),m:M4(0,.5,0,Math.PI),c:'#a9b6c2'},...[0,1,2].map(i=>bx(.86,.07,.16,0,.55+i*.22,0,i%2?ST:YE,.3,i*1.05))]),
 cog:()=>build([gearG(.62,.2,'#a9b9c6',0,0,0,10)]),wheel:()=>build([{g:new THREE.TorusGeometry(.4,.07,8,20),m:M4(0,0,0),c:ST},bx(.76,.08,.06,0,0,0,ST),bx(.08,.76,.06,0,0,0,ST),cy3(.1,.1,.2,8,0,0,0,CO,Math.PI/2)]),
 arm1:()=>armG(YE),arm2:()=>armG(CO),
 arrow:()=>{const g=build([{g:new THREE.ConeGeometry(.2,.4,4),m:M4(0,0,-.2,-Math.PI/2),c:'#fff4e2',flat:1},bx(.1,.1,.4,0,0,.15,'#fff4e2')]);return g},
 leaf:()=>build([0,1,2,3,4,5].map(i=>({g:new THREE.ConeGeometry(.09,.62,4),m:new THREE.Matrix4().makeRotationY(i*1.05).multiply(M4(0,.2,.2,1.05)),c:i%2?'#5d7d4e':'#86a55c',flat:1})).concat([ball(.09,0,.16,0,'#f3c9a0')])),
 rock:()=>{const g=new THREE.IcosahedronGeometry(1,0);return build([{g,m:M4(0,.3,0),c:'#fff',flat:1}])},puff:()=>build([{g:new THREE.IcosahedronGeometry(1,1),m:M4(0,0,0),c:'#fff',flat:1}])};
const armG=k=>build([bx(1,.1,.13,.5,.06,0,k),bx(.8,.05,.05,.45,.14,0,PU),cy3(.12,.12,.16,10,0,.06,0,CR),cy3(.07,.07,.16,8,.98,.06,0,PU),bx(.04,.2,.05,.98,-.08,.12,PU),bx(.04,.2,.05,.98,-.08,-.12,PU)].map(q=>(q.flat=1,q)));
function itemG(i){const k=I[i][1],d=shade2(k,-.35),l=shade2(k,.35),f=q=>q.map(o=>(o.flat=1,o));switch(I[i][2]){
 case'ore':return build(f([{g:new THREE.IcosahedronGeometry(.13,0),m:M4(0,.09,0,.4,.3),c:k},{g:new THREE.IcosahedronGeometry(.07,0),m:M4(.08,.06,.07),c:l}]));
 case'gem':return build(f([cy3(0,.07,.26,5,0,.13,0,k),cy3(0,.05,.18,5,.08,.09,.03,l,0,0,-.4),cy3(0,.05,.16,5,-.07,.08,-.03,d,0,0,.4)]));
 case'plate':return build(f([bx(.3,.05,.24,0,.03,0,k),bx(.22,.02,.16,0,.06,0,l)]));case'pane':return build(f([bx(.28,.04,.28,0,.03,0,k),bx(.05,.02,.24,.02,.055,0,'#ffffff',0,.6)]));
 case'brick':return build(f([bx(.3,.13,.16,0,.07,0,k),bx(.22,.02,.09,0,.14,0,d)]));case'ingot':case'round':case'shell':case'cell':case'rocket':case'goo':case'core':case'rod':return build(f([cy3(.1,.17,.13,4,0,.07,0,k,0,Math.PI/4),bx(.1,.02,.1,0,.14,0,l)]));
 case'gear':return build(f([gearG(.16,.07,k,0,.01,0)]));case'coil':return build(f([0,1,2].map(j=>({g:new THREE.TorusGeometry(.1,.032,6,12),m:M4(0,.04+j*.05,0,Math.PI/2),c:j%2?d:k}))));
 case'chip':return build(f([bx(.26,.03,.2,0,.03,0,'#e8c46a'),bx(.2,.03,.26,0,.03,0,'#e8c46a'),bx(.2,.06,.2,0,.05,0,k),bx(.1,.03,.1,0,.09,0,d)]));
 case'motor':return build(f([cy3(.09,.09,.22,12,0,.1,0,k,0,0,Math.PI/2),cy3(.03,.03,.34,8,0,.1,0,ST,0,0,Math.PI/2),bx(.16,.03,.16,0,.02,0,d)]));
 default:return build(f([bx(.3,.05,.05,0,.03,.12,k),bx(.3,.05,.05,0,.03,-.12,k),bx(.05,.05,.28,.13,.03,0,k),bx(.05,.05,.28,-.13,.03,0,k),bx(.34,.04,.04,0,.04,0,d,0,.75)]))}}
function shade2(h,k){const c=new THREE.Color(h);c.lerp(new THREE.Color(k>0?'#ffffff':'#000000'),Math.abs(k));return'#'+c.getHexString()}

// instanced drawing: one pool per model
class Pool{constructor(geo,mat,o={}){this.geo=geo;this.mat=mat;this.o=o;this.cap=0;this.n=0;this.grow(o.cap||32)}
 grow(c){const old=this.mesh,m=new THREE.InstancedMesh(this.geo,this.mat,c);m.frustumCulled=false;m.castShadow=!!this.o.cast;m.receiveShadow=this.o.recv!==false;m.renderOrder=this.o.order||0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  if(old){m.instanceMatrix.array.set(old.instanceMatrix.array);(this.o.sc||scene).remove(old);old.dispose()}this.mesh=m;this.a=m.instanceMatrix.array;this.cap=c;(this.o.sc||scene).add(m)}
 add(x,y,z,yaw=0,sx=1,sy=sx,sz=sx){if(this.n>=this.cap)this.grow(this.cap*2);const a=this.a,i=this.n++*16,c=Math.cos(yaw),s=Math.sin(yaw);a[i]=c*sx;a[i+1]=0;a[i+2]=-s*sx;a[i+3]=0;a[i+4]=0;a[i+5]=sy;a[i+6]=0;a[i+7]=0;a[i+8]=s*sz;a[i+9]=0;a[i+10]=c*sz;a[i+11]=0;a[i+12]=x;a[i+13]=y;a[i+14]=z;a[i+15]=1}
 mat4(m){if(this.n>=this.cap)this.grow(this.cap*2);m.toArray(this.a,this.n++*16)}
 end(){this.mesh.count=this.n;this.mesh.visible=this.n>0;const b=this.mesh.instanceMatrix;b.updateRange.offset=0;b.updateRange.count=this.n*16;b.needsUpdate=true}}
let MAT,S3={},D3={},G3={},geoC={};
const geo=k=>geoC[k]||(geoC[k]=k.startsWith('it:')?itemG(k.slice(3)):k.startsWith('railb')||k.startsWith('railu')?rails(+k[k.length-1],BC[k.slice(4,-1)]):MODEL[k]());
const sp=k=>S3[k]||(S3[k]=k.startsWith('top')?new Pool(topG[+k[k.length-1]],MAT.belt[k.slice(3,-1)]):new Pool(geo(k),MAT.v,{cast:true}));
const dp=(k,o)=>D3[k]||(D3[k]=k.startsWith('ic:')?new Pool(geoC.quad,iconMat(k.slice(3)),{recv:false,order:4}):new Pool(geo(o&&o.geo||k),o&&o.mat||MAT.v,{cast:!k.startsWith('it:')&&!(o&&o.mat),recv:!(o&&o.mat),order:o&&o.order}));
const gp=(k,good)=>G3[k+good]||(G3[k+good]=new Pool(geo(k),good?MAT.good:MAT.bad,{recv:false,order:3}));
let topG;
function canvasTex(w,h,fn,rep){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
const iconMat=k=>new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,fog:false,map:canvasTex(128,128,c=>{c.scale(128,128);if(k=='p'||k=='!'){disc(c,.5,.5,.48,CO);if(k=='p')poly(c,[[.58,.14],[.26,.56],[.47,.56],[.42,.86],[.74,.44],[.53,.44]],'#fff');else{rr(c,.43,.2,.14,.38,.05,'#fff');disc(c,.5,.73,.08,'#fff')}}else{disc(c,.5,.5,.48,'#35263cdd');c.drawImage(itemSpr(k),.16,.16,.68,.68)}})});
function init3(){
 if(!window.THREE)throw Error('no three');
 rn=new THREE.WebGLRenderer({canvas:$('c3'),antialias:opts.q=='low',powerPreference:'high-performance'});rn.outputEncoding=THREE.sRGBEncoding;rn.shadowMap.enabled=true;rn.shadowMap.type=THREE.PCFSoftShadowMap;
 scene=new THREE.Scene();scene.fog=new THREE.Fog(lin('#eabf9c'),50,240);cam3=new THREE.PerspectiveCamera(72,1,.06,2600);cam3.rotation.order='YXZ';scene.add(cam3);
 scene.add(hemi=new THREE.HemisphereLight(lin('#fbe9da'),lin('#a5654e'),.78));lampL=new THREE.PointLight(lin('#ffe9c4'),0,22,1.4);cam3.add(lampL);sun=new THREE.DirectionalLight(lin('#ffedd0'),.95);sun.castShadow=true;sun.shadow.mapSize.set(...(opts.q=='high'?[4096,4096]:[2048,2048]));Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:1,far:140});sun.shadow.bias=-.0006;sun.shadow.normalBias=.035;sun.shadow.radius=2.2;scene.add(sun,sun.target);
 const V=THREE.MeshLambertMaterial;MAT={v:weather(std({vertexColors:true,roughness:.52,metalness:.22})),belt:{},good:new V({vertexColors:true,color:lin('#7ff0f0'),emissive:lin('#0f6a70'),transparent:true,opacity:.62,depthWrite:false}),bad:new V({vertexColors:true,color:lin('#ff7a60'),emissive:lin('#a02010'),transparent:true,opacity:.62,depthWrite:false}),
  fire:new THREE.MeshBasicMaterial({color:lin('#ff9a35').multiplyScalar(2.6)}),fire2:new THREE.MeshBasicMaterial({color:lin('#ffe48a').multiplyScalar(2.8)}),ion:new THREE.MeshBasicMaterial({color:lin('#a8fbff').multiplyScalar(2.6)}),lamp:new THREE.MeshBasicMaterial({color:lin('#8df0b0').multiplyScalar(2)}),
  smoke:new V({color:lin('#6a5660'),transparent:true,opacity:.34,depthWrite:false}),dust:new V({color:lin('#f0d0ac'),transparent:true,opacity:.5,depthWrite:false}),zone:new THREE.MeshBasicMaterial({color:lin('#38b9bf'),transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide}),mark:new THREE.MeshBasicMaterial({color:lin('#ffd257'),transparent:true,opacity:.55,depthWrite:false}),markB:new THREE.MeshBasicMaterial({color:lin('#38d0d6'),transparent:true,opacity:.55,depthWrite:false})};
 const chev=c=>{c.fillStyle='#4b3a4f';c.fillRect(0,0,128,128);for(let i=0;i<8;i++){c.fillStyle=i%2?'#463549':'#503f55';c.fillRect(0,i*16,128,16)}c.fillStyle='#5f4c64';c.fillRect(61,0,6,128);c.strokeStyle='#94809a';c.lineWidth=7;for(const y of[-22,42,106]){c.beginPath();c.moveTo(34,y+44);c.lineTo(64,y+26);c.lineTo(94,y+44);c.stroke()}};
 for(const t in BC)MAT.belt[t]=weather(std({map:canvasTex(256,256,c=>{c.scale(2,2);chev(c)},true),roughness:.7,metalness:.1}),.8);
 topG=[(()=>{const g=new THREE.PlaneGeometry(.86,1);g.rotateX(-Math.PI/2);g.translate(0,.28,0);return g})(),curveTop(true),curveTop(false)];
 geoC.quad=new THREE.PlaneGeometry(1,1);geoC.flat=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);geoC.box=new THREE.BoxGeometry(1,1,1);geoC.ring=new THREE.CylinderGeometry(.79,.79,.1,22,1,true);
 // sky
 sky=new THREE.Group();sky.add(new THREE.Mesh(new THREE.SphereGeometry(500,24,16),skyM=new THREE.ShaderMaterial({uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},c0:{value:new THREE.Color()},sd:{value:new THREE.Vector3(0,1,0)},nt:{value:0},tm:{value:0},cv:{value:.5},cl:{value:new THREE.Color()}},side:THREE.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SKYF})));
 const pl=new THREE.Sprite(new THREE.SpriteMaterial({fog:false,depthWrite:false,transparent:true,opacity:.85,map:canvasTex(512,512,c=>{c.translate(256,256);c.rotate(-.35);const ring=(a,b)=>{for(const[r,w,k]of[[236,14,'#f7dcc0'],[212,20,'#e0a98a'],[186,10,'#f7dcc0']]){c.beginPath();c.ellipse(0,0,r,r*.24,0,a,b);c.lineWidth=w*.55;c.strokeStyle=k;c.stroke()}};ring(Math.PI,TAU);const q=c.createLinearGradient(-90,-90,110,110);q.addColorStop(0,'#c98a7c');q.addColorStop(.55,'#e8b795');q.addColorStop(1,'#fbe3c4');c.beginPath();c.arc(0,0,128,0,TAU);c.fillStyle=q;c.fill();c.save();c.clip();c.globalAlpha=.35;for(const[y,h,k]of[[-80,18,'#a8615c'],[-30,30,'#d98f72'],[30,14,'#a8615c'],[66,26,'#d98f72']]){c.fillStyle=k;c.fillRect(-140,y,280,h)}c.restore();ring(0,Math.PI)})}));pl.position.set(-210,175,-330);pl.scale.set(210,210,1);sky.add(pl);sky.renderOrder=-5;sky.children.forEach(m=>m.renderOrder=-5);scene.add(sky);
 grid3=new THREE.GridHelper(24,24,lin('#5a2c2c'),lin('#5a2c2c'));grid3.material.transparent=true;grid3.material.opacity=.32;grid3.material.depthWrite=false;scene.add(grid3);
 selBox=new THREE.LineSegments(new THREE.EdgesGeometry(geoC.box),new THREE.LineBasicMaterial({color:lin('#fff4e2')}));scene.add(selBox);
 beam=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,400,8,1,true),new THREE.MeshBasicMaterial({color:lin('#fff3d6'),fog:false}));scene.add(beam);
 // hand tool
 gun=new THREE.Group();const gm=new THREE.Mesh(build([rb(.1,.12,.34,.02,0,-.02,0,CR),bx(.06,.16,.08,0,-.1,.1,PU),cy3(.03,.04,.2,10,0,.04,-.24,TE,Math.PI/2),cy3(.05,.05,.04,10,0,.04,-.34,YE,Math.PI/2),bx(.07,.05,.12,0,.12,.04,CO),bx(.02,.02,.24,.055,.06,0,YE)].map(q=>(q.flat=1,q))),MAT.v);gun.add(gm);cam3.add(gun);
 initPost();ok3=true;size3()}
function size3(){if(!rn)return;pr3=Math.min(devicePixelRatio||1,2)*(opts.q=='low'?.75:1);rn.setPixelRatio(pr3);rn.setSize(innerWidth,innerHeight,false);cam3.aspect=innerWidth/innerHeight;cam3.fov=menuOn?58:opts.fov+(innerWidth<innerHeight?10:0);cam3.updateProjectionMatrix()}
addEventListener('resize',size3);

const depth=(x,z)=>{const w=wet(x,z);return w>0&&!ore[clamp(z|0,0,N-1)*N+clamp(x|0,0,N-1)]?-Math.min(.95,w*7):0};
function buildTerrain(){terr3=false;for(const m of[terrain,outer,water3])if(m){scene.remove(m);m.geometry.dispose()}
 const S=N+1,p=new Float32Array(S*S*3),c=new Float32Array(S*S*3),u=new Float32Array(S*S*2),ix=[];clearDecor();
 const Y=PC(),A=Y.rgb.slice(0,6).map(c=>lin(`rgb(${c.map(Math.round)})`)),OC=ORE.map(o=>o?lin(I[o][1]).multiplyScalar(.8):null);const k=new THREE.Color();
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){const x=i,z=j,o=j*S+i,a=fbm((x-OFF)/13,(z-OFF)/13,1),b=fbm((x-OFF)/3.2,(z-OFF)/3.2,4),w=wet(x,z);p[o*3]=x;p[o*3+1]=depth(x,z);p[o*3+2]=z;u[o*2]=x/5;u[o*2+1]=z/5;
  k.copy(A[0]).lerp(A[1],clamp(a*1.7-.35,0,1)).lerp(A[2],clamp((b-.55)*2.4,0,.6)).lerp(A[3],clamp((.38-b)*2.6,0,.6));const oi=ore[Math.min(j,N-1)*N+Math.min(i,N-1)];if(oi)k.lerp(OC[oi],oi==10?.8:.38);if(w>-.05&&!oi)k.lerp(A[4],clamp((w+.05)*18,0,.85));if(w>.01&&!oi)k.lerp(A[5],clamp(w*9,0,.8));c[o*3]=k.r;c[o*3+1]=k.g;c[o*3+2]=k.b;
  if(i<S-1&&j<S-1)ix.push(o,o+S,o+1,o+1,o+S,o+S+1)}
 let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();
 if(!MAT.ground)MAT.ground=std({vertexColors:true,roughness:.94,metalness:0,normalMap:normalTex(512,5,7,10),normalScale:new THREE.Vector2(.75,.75),map:canvasTex(512,512,q=>{q.fillStyle='#f4f0ec';q.fillRect(0,0,512,512);const wrap=(x,y,r,f)=>{for(const X of[x-512,x,x+512])for(const Y of[y-512,y,y+512])if(X>-40&&Y>-40&&X<552&&Y<552){q.beginPath();q.ellipse(X,Y,r,r*.7,x,0,TAU);q.fillStyle=f;q.fill()}};
   for(let i=0;i<3200;i++)wrap(hash(i,1,300)*512,hash(i,2,300)*512,.8+hash(i,3,300)*2.6,i%2?'#d2c4bc77':'#ffffff88');for(let i=0;i<120;i++){const x=hash(i,4,300)*512,y=hash(i,5,300)*512,r=2+hash(i,6,300)*6;wrap(x+1.5,y+2,r,'#a08c8488');wrap(x,y,r,'#e2d6ce')}},true)});
 terrain=new THREE.Mesh(g,MAT.ground);terrain.receiveShadow=true;scene.add(terrain);
 // mesas around the map
 const R0=-120,Q=(N+240)/4,st=4,pp=[],cc=[],B3=PL[pid].mesa.map(lin);const hh=(x,z)=>{const d=Math.max(-x,x-N,-z,z-N);if(d<0)return -4;if(d==0)return -.02;const f=fbm(x/26,z/26,40),r=clamp((d-3)/26,0,1),q=f*62*r;const s=Math.floor(q/6)*6;return Math.max(0,r*2+(q>6?s*.8+q*.2:q*.35))};
 for(let j=0;j<Q;j++)for(let i=0;i<Q;i++){const x=R0+i*st,z=R0+j*st;if(x>=4&&x<N-4&&z>=4&&z<N-4)continue;const v=[[x,z],[x,z+st],[x+st,z],[x+st,z+st]].map(([a,b])=>[a,hh(a,b),b]);for(const t of[[0,1,2],[2,1,3]]){const h=(v[t[0]][1]+v[t[1]][1]+v[t[2]][1])/3,k=B3[h<1.2?1:(h/5|0)%4];for(const q of t){pp.push(...v[q]);cc.push(k.r,k.g,k.b)}}}
 g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cc,3));g.computeVertexNormals();outer=new THREE.Mesh(g,MAT.v);scene.add(outer);
 water3=new THREE.Mesh(waterG().translate(N/2,-.16,N/2),MAT.water||(MAT.water=std({transparent:true,roughness:.09,metalness:.12,normalMap:normalTex(256,4,3.2,6),normalScale:new THREE.Vector2(.5,.5)})));const L=Y.liquid;MAT.water.color.copy(lin(L.c));MAT.water.emissive.copy(lin(L.glow||'#000000'));MAT.water.opacity=L.o;scene.add(water3);
 MAT.water.metalness=L.glow?0:.12;MAT.water.emissiveIntensity=L.glow?1.6:1;scene.environment=envFor('p'+pid+Math.round(terraT()*4),Y.sky[2],Y.sky[0],Y.hemi[1]);for(const k of['leaf'])delete geoC[k];stat3=true}
const waterG=()=>{const g=new THREE.PlaneGeometry(N,N).rotateX(-Math.PI/2),a=g.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,a.getX(i)*N/9,a.getY(i)*N/9);return g};
const oreMat={};
function buildStatic(){stat3=false;for(const k in S3)S3[k].n=0;
 for(const e of ents){const x=e.x+e.s/2,z=e.y+e.s/2,r=RY(e.d);
  if(e.g=='belt'){const s=e.curve<0?0:(e.curve+1)%4==e.d?1:2;sp('top'+e.t+s).add(x,0,z,r);sp('rail'+e.t+s).add(x,0,z,r)}
  else if(e.g=='under'){sp('topunder0').add(x,0,z,r);sp('railunder0').add(x,0,z,r);sp('under'+(e.m?1:0)).add(x,0,z,r)}
  else if(staticPlant(e,x,z)||staticWall(e,x,z)||staticTrack(e,x,z)){}
  else sp(e.t=='ship'&&ms<SHIP_MS?'shipraw':e.t).add(x,0,z,DIRS.has(e.g)?r:e.g=='gate'&&(at(e.x,e.y-1)||{}).g=='fence'?Math.PI/2:0)}
 decD=true;
 for(const k in S3)S3[k].end();
 if(wire3){scene.remove(wire3);wire3.geometry.dispose()}const v=[],T=p=>p.g=='hub'?[p.x+2.9,4.2,p.y+2.5]:p.s>1?[p.x+1,6.1,p.y+1]:[p.x+.5,3.3,p.y+.5];
 for(const[a,b]of wires){const p=T(a),q=T(b),d=Math.hypot(p[0]-q[0],p[2]-q[2]);let l=p;for(let i=1;i<=10;i++){const t=i/10,n=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t-Math.sin(t*Math.PI)*d*.06,p[2]+(q[2]-p[2])*t];v.push(...l,...n);l=n}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));wire3=new THREE.LineSegments(g,MAT.wire||(MAT.wire=new THREE.LineBasicMaterial({color:lin('#2c2030')})));wire3.frustumCulled=false;scene.add(wire3)}
