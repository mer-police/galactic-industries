"use strict";
// ───────── Day and night, weather, suit ─────────
let storm=0,suit=100,fallP=null;const FN=700;
function stormNow(){const t=time/70+pid*37,a=Math.floor(t),f=t-a,s=f*f*(3-2*f),v=hash(a,pid,900)*(1-s)+hash(a+1,pid,900)*s;return time<150?0:clamp((v-.62)*6,0,1)*(1-terraT()*.85)}
const mixC=(o,a,b,t)=>{o.set(a);o.lerp(new THREE.Color(b),t);return o};
function atmosphere(dt,sX,sZ){vS=vS||v3();const Y=PC(),h=sunH(pid),a=Math.floor(dayAt(pid)*1200)/1200*Math.PI*2,day=clamp(h*3+.35,0,1),dusk=clamp(1-Math.abs(h)*3.2,0,1);storm=stormNow();
 const up=h>-.03,dir=vS.set(Math.cos(a)*.85,Math.max(.12,Math.abs(Math.sin(a))),-.45).normalize();
 sun.position.set(sX+dir.x*75,dir.y*75,sZ+dir.z*75);sun.target.position.set(sX,0,sZ);sun.intensity=(up?1.25*clamp(h*5+.15,0,1):.24)*(1-storm*.6);sun.color.copy(lin(up?(dusk>.5?'#ffb679':'#ffedd0'):'#8fa8e8'));
 hemi.color.copy(lin(Y.hemi[0])).lerp(lin('#5a6ba8'),1-day);hemi.groundColor.copy(lin(Y.hemi[1])).lerp(lin('#2b2a44'),1-day);hemi.intensity=.34+.3*day;
 const U=skyM.uniforms,N0=['#2a2a48','#171c3a','#070a1c'],F=Y.fall.always>.3?'#e8eef2':Y.rgb&&`rgb(${Y.rgb[3].map(Math.round)})`;['a','b','c0'].forEach((k,i)=>{mixC(U[k].value,Y.sky[i],N0[i],1-day);if(i<2&&dusk>0)U[k].value.lerp(new THREE.Color('#e8825a'),dusk*(i?.25:.5));U[k].value.lerp(new THREE.Color(F).multiplyScalar(.25+.7*day),storm*(.85-i*.15))});
 if(AIR.t>.004&&P.y>-2){const q=AIR.t*(1-storm)*(.25+.75*day);U.a.value.lerp(AIR.d||(AIR.d=new THREE.Color()).copy(AIR.c),0);AIR.d.copy(AIR.c).multiplyScalar(.22+.78*day);U.a.value.lerp(AIR.d,q);U.b.value.lerp(AIR.d,q*.42)}
 U.tm.value=time%4000;U.cv.value=.5-storm*.3+(PL[pid].cloud||0);U.cl.value.set(Y.sky[0]).lerp(new THREE.Color('#ffffff'),.55*day).multiplyScalar(.16+.86*day);if(dusk>0)U.cl.value.lerp(new THREE.Color('#ff9a70'),dusk*.45);useEnv((.1+.5*day)*(1-storm*.4));if(MAT.water&&MAT.water.normalMap)MAT.water.normalMap.offset.set(time*.018%1,time*.011%1);
 U.sd.value.set(Math.cos(a)*.85,Math.sin(a),-.45).normalize();U.nt.value=(1-day)*(1-storm);
 scene.fog.color.copy(U.a.value).convertSRGBToLinear();{const w=opts.q=='low'?0:1;scene.fog.near=50+22*w-storm*(45+22*w);scene.fog.far=240+85*w-storm*(185+85*w)}
 lampL.intensity=(1-day)*1.1+storm*.15;sky.children[1].material.opacity=.85*(1-storm);
 // falling snow, dust or embers
 if(!fallP){const g=new THREE.BufferGeometry(),p=new Float32Array(FN*3);for(let i=0;i<FN*3;i++)p[i]=Math.random()*40;g.setAttribute('position',new THREE.BufferAttribute(p,3));fallP=new THREE.Points(g,new THREE.PointsMaterial({map:canvasTex(32,32,c=>{const g_=c.createRadialGradient(16,16,1,16,16,15);g_.addColorStop(0,'#fff');g_.addColorStop(1,'#fff0');c.fillStyle=g_;c.fillRect(0,0,32,32)}),size:.13,transparent:true,opacity:.8,depthWrite:false}));fallP.frustumCulled=false;scene.add(fallP)}
 const bf=storm<.2&&P.y>-2?AIR.f:null,k=bf?bf.k:Math.max(storm,Y.fall.always);fallP.visible=k>.03&&!calm;if(fallP.visible){fallP.material.color.copy(lin(bf?bf.c:Y.fall.c));fallP.geometry.setDrawRange(0,FN*k|0);const p=fallP.geometry.attributes.position,v=bf?bf.v:Y.fall.v,q=1+storm*2.2,c=cam3.position,o=[c.x-20,c.y-14,c.z-20];
  for(let i=0;i<FN*k*3;i++){const j=i%3;let x=p.array[i]+v[j]*q*(.7+(i%7)*.1)*dt-o[j];x-=Math.floor(x/40)*40;p.array[i]=x+o[j]}p.needsUpdate=true}}
let vS;
const hubNear=()=>ents.some(e=>(e.g=='hub'||e.g=='ship')&&Math.hypot(e.x+e.s/2-P.x,e.y+e.s/2-P.z)<9);
function suitStep(dt){if(!speed)return;const Y=PL[pid],tt=1-terraT();const d=hubNear()&&!hurtIn&&P.y>-1?-9:(Y.drain*(1-.75*CV.dk)+storm*Y.stormDrain*(1-CV.dk))*tt/(1+.15*(perks.lung||0))+hurtIn;const was=suit;suit=clamp(suit-d*dt,0,100);if(was>=30&&suit<30)toast('Suit charge is low. Get back to a Hub or the shuttle.');
 if(suit<=0){const h=ents.find(e=>e.g=='ship')||hub;suit=100;if(h){P.x=h.x-1;P.z=h.y+h.s/2;P.y=0;P.vy=0}toast('Your suit failed. The rescue drone brought you back.');beep(120,.4,'sawtooth',.06)}}
function plantG(Y){return build([0,1,2,3,4,5].map(i=>pid==1?{g:new THREE.ConeGeometry(.09,.7,4),m:M4(Math.sin(i*1.05)*.13,.26,Math.cos(i*1.05)*.13,Math.cos(i*1.05)*.35,0,-Math.sin(i*1.05)*.35),c:Y.leaf[i%2],flat:1}:{g:new THREE.ConeGeometry(.09,.62,4),m:new THREE.Matrix4().makeRotationY(i*1.05).multiply(M4(0,.2,.2,1.05)),c:Y.leaf[i%2],flat:1}))}
