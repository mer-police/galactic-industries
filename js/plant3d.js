"use strict";
// ───────── Models and drawing for pipes, chemistry and nuclear ─────────
Object.assign(TALL,{pipe:.4,upipe:.62,tank:3.1,pump:1,well:2.6,chem:3,gasgen:2,accu:1.5,reactor:4.6,turbine:2});
const PG='#8fa3a8',flat3=L=>build(L.map(q=>(q.flat=1,q)));
Object.assign(MODEL,{
 pipe:()=>flat3([ball(.2,0,.22,0,PG),bx(.98,.24,.24,0,.22,0,PG),bx(.24,.24,.98,0,.22,0,PG)]),
 pnode:()=>flat3([{g:new THREE.SphereGeometry(.21,12,9),m:M4(0,.22,0),c:'#a9bcc0'}]),
 parm:()=>flat3([cy3(.145,.145,.5,12,0,.22,-.25,PG,Math.PI/2),cy3(.2,.2,.07,12,0,.22,-.46,'#5f7378',Math.PI/2)]),
 pflow:()=>flat3([cy3(.152,.152,.14,12,0,.22,-.24,'#ffffff',Math.PI/2)]),
 upipe:()=>build([rb(.7,.5,.62,.1,0,0,-.1,'#5f7378'),cy3(.19,.19,.5,12,0,.24,.26,PG,Math.PI/2),bx(.36,.04,.1,0,.52,-.2,'#ffd257'),bx(.1,.04,.3,0,.52,-.1,'#ffd257')]),
 tank:()=>build([rb(2.9,.25,2.9,.2,0,0,0,PU),cy3(1.3,1.3,2.3,24,0,1.4,0,CR),cy3(.3,1.3,.45,24,0,2.77,0,CRD),cy3(1.33,1.33,.12,24,0,.7,0,TE),cy3(1.33,1.33,.12,24,0,2.1,0,TE),cy3(.18,.18,.3,10,0,3,0,PG)].concat(four(()=>[bx(.36,1.7,.06,0,1.4,1.3,DK),bx(.4,.4,.5,0,.24,1.24,PG)]))),
 pump:()=>build([rb(.9,.3,.9,.1,0,0,0,PU),cy3(.3,.34,.5,14,0,.5,0,TE),cy3(.36,.36,.08,14,0,.78,0,YE),cy3(.1,.1,.2,8,0,.9,0,ST)].concat(four(()=>[cy3(.13,.13,.24,10,0,.22,.4,PG,Math.PI/2)]))),
 well:()=>build([rb(2.9,.22,2.9,.2,0,0,0,PU),bx(.16,2.1,.16,-.35,1.2,.3,CRD,0,0,-.16),bx(.16,2.1,.16,.35,1.2,.3,CRD,0,0,.16),bx(.5,.16,.3,0,2.2,.3,ST),rb(.9,.8,.9,.1,0,.2,1.05,CO),cy3(.26,.34,.6,12,0,.5,-1.15,PG),cy3(.05,.05,1.2,6,0,1.2,-1.15,ST)]),
 wbeam:()=>flat3([bx(.2,.26,2.7,0,0,-.1,YE),bx(.3,.62,.42,0,-.1,-1.4,YE),bx(.46,.5,.5,0,0,1.15,PU)]),
 chem:()=>build([rb(2.94,.3,2.94,.2,0,0,0,PU),cy3(.62,.62,2.2,18,-.7,1.4,-.55,CR),ball(.62,-.7,2.5,-.55,CR,.6),cy3(.64,.64,.14,18,-.7,1,-.55,TE),cy3(.46,.46,1.5,16,.75,1.05,-.7,CRD),ball(.46,.75,1.8,-.7,CRD,.6),cy3(.09,.09,1.5,8,.05,2.2,-.6,PG,0,0,Math.PI/2),ball(.56,.6,1.2,.65,TE),cy3(.3,.4,.4,12,.6,.5,.65,PG),rb(1.1,.8,.9,.1,-.75,.3,.8,CO),bx(.7,.3,.05,-.75,.75,1.27,DK),bx(.9,.05,.4,0,.32,-1.24,'#ffd257'),cy3(0,.22,.05,3,0,.36,-1.26,PU)]),
 gasgen:()=>build([rb(1.94,.3,1.94,.12,0,0,0,PU),rb(1.7,.9,1,.12,0,.28,.3,TE),cy3(.4,.4,1.5,16,0,1,-.45,CR,0,0,Math.PI/2),cy3(.14,.18,1.1,10,.6,1.7,.4,ST),cy3(.14,.18,1.1,10,.2,1.7,.4,ST),bx(.5,.3,.05,-.4,.8,.82,'#ffd257')]),
 accu:()=>build([rb(1.9,.22,1.9,.12,0,0,0,PU),...[-.48,.48].flatMap(x=>[-.48,.48].flatMap(z=>[cy3(.38,.38,1,16,x,.7,z,CR),cy3(.39,.39,.12,16,x,.95,z,YE),cy3(.14,.14,.14,10,x,1.26,z,ST)]))]),
 reactor:()=>build([rb(4.94,.3,4.94,.3,0,0,0,PU),cy3(1.9,2,2.3,28,0,1.4,.2,CR),ball(1.9,0,2.55,.2,CR,.85),cy3(1.95,1.95,.2,28,0,2.5,.2,YE),cy3(1.98,2.02,.16,28,0,.8,.2,CO),cy3(.22,.22,2.2,12,-1.9,1.4,-1.7,PG),cy3(.22,.22,2.2,12,1.9,1.4,-1.7,PG),cy3(.2,.2,3.8,12,0,2.4,-1.8,PG,0,0,Math.PI/2),rb(1.4,1,.8,.1,0,.28,-2,PU),bx(1.6,.05,.4,0,.32,-2.24,'#ffd257'),rb(1.2,1.1,.6,.08,0,.28,2.1,TE),bx(.8,.5,.05,0,.8,2.42,DK)]),
 turbine:()=>build([rb(2.94,.3,2.94,.15,0,0,0,PU),cy3(.8,.95,1.5,24,-.55,1.15,0,CR,0,0,Math.PI/2),cy3(.98,.98,.16,24,.25,1.15,0,TE,0,0,Math.PI/2),rb(1,1.3,1.5,.12,.9,.28,0,CO),bx(.4,.8,1.1,-.5,.5,0,CRD),bx(.05,.6,.8,1.42,1,0,DK)]),
 tfan:()=>flat3([0,1,2,3].map(i=>bx(.05,1.35,.18,0,0,0,ST,i*Math.PI/4)).concat([cy3(.2,.2,.14,12,0,0,0,YE,0,0,Math.PI/2)]))});
ICON.drop=(c,k)=>{const d=(o,f)=>{c.beginPath();c.moveTo(.5,.1+o);c.bezierCurveTo(.62,.34+o,.82,.46+o,.82,.62+o);c.arc(.5,.62+o,.32,0,Math.PI);c.bezierCurveTo(.18,.46+o,.38,.34+o,.5,.1+o);c.fillStyle=f;c.fill()};d(.03,shade(k,-.4));d(0,k);c.beginPath();c.ellipse(.38,.62,.06,.13,.4,0,TAU);c.fillStyle='#ffffff99';c.fill()};
ICON.rod=(c,k)=>{for(const x of[.24,.44,.64]){rr(c,x,.14,.13,.74,.05,shade(k,-.4));rr(c,x,.12,.13,.7,.05,k);rr(c,x+.03,.18,.03,.56,.01,'#ffffff88')}rr(c,.16,.1,.7,.1,.03,'#7d8ba3');rr(c,.16,.76,.7,.1,.03,'#7d8ba3')};
{const front=(c,s,d)=>rot(c,s,d,()=>{rr(c,s/2-.45,.0,.9,.24,.05,'#ffd257');poly(c,[[s/2,.02],[s/2+.18,.2],[s/2-.18,.2]],'#35263c')});
Object.assign(SPR,{
 pipe:c=>{rr(c,0,.34,1,.32,.04,'#5f7378');rr(c,.34,0,.32,1,.04,'#5f7378');rr(c,0,.38,1,.2,.04,PG);rr(c,.38,0,.2,1,.04,PG);disc(c,.5,.5,.24,'#a9bcc0')},
 upipe:(c,d)=>rot(c,1,d,()=>{rr(c,.36,.5,.28,.5,.03,PG);rr(c,.1,.08,.8,.56,.1,'#5f7378');poly(c,[[.5,.16],[.7,.46],[.3,.46]],'#ffd257')}),
 tank:c=>{body(c,3,'#54405d','#2c2030');disc(c,1.5,1.42,1.28,CRD);disc(c,1.5,1.36,1.18,CR);disc(c,1.5,1.36,.6,'#35263c')},
 pump:c=>{body(c,1,'#54405d','#2c2030',.06,.12);disc(c,.5,.44,.32,'#14747a');disc(c,.5,.44,.18,'#ffd257')},
 well:c=>{body(c,3,'#54405d','#2c2030');rr(c,1.32,.3,.36,2.1,.08,'#e2b13c');rr(c,1.2,.24,.6,.4,.08,'#c9962c');rr(c,1.05,1.9,.9,.6,.1,'#d9472b');disc(c,1.5,1.4,.2,CR)},
 chem:(c,d)=>{body(c,3,CR,CRS);disc(c,.95,.95,.55,'#14747a');disc(c,.95,.9,.4,'#2aa0a2');disc(c,2.05,.95,.42,CRD);disc(c,2.05,2,.5,'#d9472b');rr(c,.5,1.75,.95,.65,.1,'#35263c');front(c,3,d)},
 gasgen:c=>{body(c,2,'#14747a','#0a4549');rr(c,.25,.2,1.5,.6,.28,CR);disc(c,.7,1.3,.24,'#35263c');disc(c,1.3,1.3,.24,'#35263c')},
 accu:c=>{body(c,2,'#54405d','#2c2030');for(const x of[.58,1.42])for(const y of[.52,1.34]){disc(c,x,y,.36,'#e2b13c');disc(c,x,y,.27,CR);disc(c,x,y,.1,'#7d8ba3')}},
 reactor:(c,d)=>{body(c,5,'#54405d','#2c2030');disc(c,2.5,2.45,1.95,CRD);disc(c,2.5,2.35,1.85,CR);disc(c,2.5,2.35,1.2,'#e2b13c');disc(c,2.5,2.35,1.02,'#35263c');for(let i=0;i<3;i++){c.beginPath();c.moveTo(2.5,2.35);c.arc(2.5,2.35,.86,i*TAU/3-.5,i*TAU/3+.55);c.fillStyle='#ffd257';c.fill()}disc(c,2.5,2.35,.24,'#35263c');front(c,5,d)},
 turbine:c=>{body(c,3,CR,CRS);rr(c,.3,.8,1.5,1.2,.4,'#14747a');rr(c,1.7,.6,.95,1.6,.12,'#d9472b');for(let i=0;i<4;i++)rr(c,.5+i*.28,.9,.08,1,.03,CR)}})}
// flat map: pipes show what they carry
function drawPipes2(vis){for(const e of vis)if(e.g=='pipe'){const x=e.x+.5,y=e.y+.5,f=e.fn&&e.fn.f,A=e.cn||[];for(const[w,k]of[[.34,'#4f6166'],[.24,PG],[.1,f?I[f][1]:'#6d7f84']]){g.strokeStyle=k;g.lineWidth=w;g.lineCap='butt';g.beginPath();for(const d of A){g.moveTo(x,y);g.lineTo(x+DX[d]*.5,y+DY[d]*.5)}g.stroke();disc(g,x,y,w*.62,k)}}}
function staticPlant(e,x,z){if(e.g!='pipe')return false;sp('pnode').add(x,0,z,0,(e.cn||[]).length==2&&(e.cn[0]+2)%4==e.cn[1]?.7:1);for(const d of e.cn||[])sp('parm').add(x,0,z,RY(d));return true}
const flowM={};
const flowP=f=>dp('fl:'+f,{geo:'pflow',mat:flowM[f]||(flowM[f]=new THREE.MeshLambertMaterial({color:lin(I[f][1]),emissive:lin(shade2(I[f][1],-.55))}))});
const PLANT=new Set(['pipe','tank','pump','well','chem','gasgen','accu','reactor','turbine']);
function drawPlant(e,x,z,near,m,dt){MAT.steam=MAT.steam||new THREE.MeshLambertMaterial({color:lin('#f4f7f8'),transparent:true,opacity:.5,depthWrite:false});MAT.core=MAT.core||new THREE.MeshBasicMaterial({color:lin('#8dffb0').multiplyScalar(2.6)});
 const vent=(X,Y,Z,k,r,rate)=>{if(near&&!calm&&Math.random()<dt*rate*speed)p3.push({x:X,y:Y,z:Z,vx:.3,vy:1.4,vz:-.1,l:2.8,m:2.8,r,k})};
 switch(e.g){
 case'pipe':if(near&&e.fn&&e.fn.v>1)for(const d of e.cn||[])flowP(e.fn.f).add(x,0,z,RY(d));break;
 case'tank':if(e.fn&&e.fn.v>1){const h=1.6*e.fn.v/e.fn.cap;for(let i=0;i<4;i++)dp('lv:'+e.fn.f,{geo:'box',mat:(flowP(e.fn.f),flowM[e.fn.f])}).add(x+Math.sin(i*Math.PI/2)*1.335,.58+h/2,z+Math.cos(i*Math.PI/2)*1.335,i*Math.PI/2,.26,h,.04)}break;
 case'well':m.makeRotationX(Math.sin((e.spin||0)*1.6)*.24).setPosition(x,2.36,z+.3);dp('wbeam').mat4(m);break;
 case'chem':if(e.act&&e.rec)flowBall(e,x,z);if(e.act)vent(x-.7,2.95,z-.55,'steam',.14,1.2);break;
 case'gasgen':if(e.act){vent(x+.6,2.3,z+.4,'smoke',.13,2);vent(x+.2,2.3,z+.4,'smoke',.13,2)}break;
 case'accu':if(e.net&&e.net.nb){const q=e.net.bat/(e.net.nb*ACCU);for(const a of[-.48,.48])for(const b of[-.48,.48])dp('lamp',{geo:'box',mat:MAT.lamp}).add(x+a,.3+q*.4,z+b,0,.8,.06+q*.02,.8)}break;
 case'turbine':m.makeRotationX((e.spin||0)*3).setPosition(x-1.32,1.15,z);dp('tfan').mat4(m);if(e.act)vent(x+.9,1.7,z,'steam',.18,2.5);break;
 case'reactor':if(e.act||e.f>0){const p=.5+.5*Math.sin(time*3);dp('core',{geo:'ringR',mat:e.heat>40?MAT.fire:MAT.core}).add(x,2.9,z+.2,0,1,.8+p*.5,1)}if(e.act){vent(x-1.9,2.7,z-1.7,'steam',.34,5);vent(x+1.9,2.7,z-1.7,'steam',.34,5)}break}}
function flowBall(e,x,z){const f=FL.has(e.rec)?e.rec:Object.keys(R[e.rec][4]||{})[0];if(f){flowP(f);dp('bl:'+f,{geo:'glob',mat:flowM[f]}).add(x+.6,1.2+Math.sin(time*4+e.ph*9)*.03,z+.65,0,.6)}}
const init3base=init3;init3=function(){init3base();geoC.ringR=new THREE.CylinderGeometry(1.86,1.94,.2,30,1,true);geoC.torusP=new THREE.TorusGeometry(1.6,.3,10,40).rotateX(Math.PI/2);geoC.ringF=new THREE.RingGeometry(.985,1,72).rotateX(-Math.PI/2);geoC.glob=new THREE.SphereGeometry(1,14,10)};
