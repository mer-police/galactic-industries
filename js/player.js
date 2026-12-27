"use strict";
// ───────── Walking ─────────
const thin=e=>e.g=='pole'||e.g=='ins'||e.g=='lamp';
function feet(x,z,y){let top=0,block=false,belt=null;const r=.27;for(let j=Math.floor(z-r);j<=Math.floor(z+r);j++)for(let i=Math.floor(x-r);i<=Math.floor(x+r);i++){const e=at(i,j);if(!e)continue;if(e.g=='ins'||e.g=='gate')continue;if((e.g=='pole'||e.g=='lamp')&&Math.max(Math.abs(e.x+e.s/2-x),Math.abs(e.y+e.s/2-z))>(e.s>1?.9:.34))continue;
  const h=tall(e);if(h>y+.42)block=true;else{if(h>top)top=h;if(e.g=='belt')belt=e}}
 for(let j=Math.floor(z-r);j<=Math.floor(z+r);j++)for(let i=Math.floor(x-r);i<=Math.floor(x+r);i++){}
 // rock: you can walk up anything that is not too steep
 {const h=cliffH(x,z);if(h>.02){const d=Math.hypot(x-P.x,z-P.z);if(d>1e-4?h>y+.05&&(h-cliffH(P.x,P.z))/d>1.25||h>y+1.2:h>y+1.2)block=true;else if(h>top)top=h}}
 if(!top&&!block){const w=water[clamp(z|0,0,N-1)*N+clamp(x|0,0,N-1)]==1;if(w&&P.y<.3)hurtIn=PL[pid].liquid.hurt||0;if(w)top=Math.max(-.6,depth(x,z))}return{top,block,belt}}
let hurtIn=0;
function walk(dt){hurtIn=0;if(car){driveStep(dt);return}const k=(...a)=>a.some(q=>keys[q])?1:0;let f=k('w','arrowup')-k('s','arrowdown'),s=k('d','arrowright')-k('a','arrowleft');if(stick){f-=stick.dy;s+=stick.dx}
 const l=Math.hypot(f,s);if(l>1){f/=l;s/=l}const F=feet(P.x,P.z,P.y),wade=F.top<-.1,v=(k('shift')?10:5.8)*(1+.06*perks.run)*(1+talent('dune'))*(wade?worn()=='tide'?1+talent('tide'):.55:1),sn=Math.sin(P.yaw),cs=Math.cos(P.yaw);
 let vx=(-sn*f+cs*s)*v,vz=(-cs*f-sn*s)*v;const ground=P.y<=F.top+.02;if(ground&&F.belt&&speed){vx+=DX[F.belt.d]*F.belt.b.sp*speed*.8;vz+=DY[F.belt.d]*F.belt.b.sp*speed*.8}
 if(F.block){P.y+=6*dt;P.vy=0}else{const n=Math.ceil(Math.hypot(vx,vz)*dt/.2)||1;for(let i=0;i<n;i++){const X=clamp(P.x+vx*dt/n,.4,N-.4),Z=clamp(P.z+vz*dt/n,.4,N-.4);if(!feet(X,P.z,P.y).block)P.x=X;if(!feet(P.x,Z,P.y).block)P.z=Z}}
 const up=k(' ')||jet,lad=up&&climbs();if(up&&ground&&!P.air&&!lad){P.vy=5.7*Math.sqrt(1+talent('gale'));P.air=.01}let thr=false;if(up&&P.air){P.air+=dt;if(P.air>.28&&jetGo(dt)){thr=true;P.vy=Math.min(5.5,P.vy+30*dt)}}if(lad){thr=true;P.vy=3.4}
 if(P.y>30&&P.vy>0)P.vy=0;P.vy-=(thr?0:15)*dt;P.y+=P.vy*dt;const t=feet(P.x,P.z,P.y).top;if(P.y<=t){P.y=t;if(P.vy<0){P.vy=0;if(!up||P.air>.4)P.air=0}}
 const m=Math.hypot(P.x-P.lx||0,P.z-P.lz||0);P.lx=P.x;P.lz=P.z;if(l>.1){P.walk+=m;if(P.walk>4)moved=true;if(ground)P.bob+=m}
 P.eye+=((P.y+1.62)-P.eye)*Math.min(1,dt*(ground?14:40));
}

// ───────── Aiming and using ─────────
const v3=()=>new THREE.Vector3();let vA,vB;
function findAim(){vA=vA||v3();if(locked||!mouse.in)vA.set(0,0,.5);else vA.set(mouse.x/innerWidth*2-1,1-mouse.y/innerHeight*2,.5);vA.unproject(cam3).sub(cam3.position).normalize();
 const o=cam3.position;let free=null,last=null;for(let t=.3;t<34;t+=.06){const x=o.x+vA.x*t,y=o.y+vA.y*t,z=o.z+vA.z*t,X=Math.floor(x),Z=Math.floor(z);if(X<0||Z<0||X>=N||Z>=N){if(y<0)return null;continue}
  if(water[Z*N+X]==2&&y<cliffH(x,z))return{x,y:z,h:y,e:null,t,free:free||[x,z]};const e=grid[Z*N+X];if(e&&e.g=='ship'?y<2.2&&shipHit(e,x,y,z):e&&y<tall(e)&&(y<.02||!thin(e)||Math.hypot(e.x+e.s/2-x,e.y+e.s/2-z)<(e.s>1?.8:.32)))return{x,y:z,h:y,e,t,free:free||[x,z]};
  if(!e)free=[x,z];if(y<=0)return{x,y:z,h:0,e:null,t,free:[x,z]}}return null}
const famB=g=>g=='belt'||g=='under'||g=='split';
function aimXY(){if(!aim)return[-99,-99];const b=B[tool];if(b&&aim.e&&!(aim.e.g==b.g||famB(aim.e.g)&&famB(b.g)))return aim.free;if(b&&aim.e&&aim.e.s==b.s&&aim.e.g==b.g)return[aim.e.x+aim.e.s/2,aim.e.y+aim.e.s/2];return[aim.x,aim.y]}
const MX=()=>fp?aimXY()[0]:wx(mouse.x),MY=()=>fp?aimXY()[1]:wy(mouse.y);
function route(a,b){const L=[[a[0],a[1]]],dx=Math.sign(b[0]-a[0]),dy=Math.sign(b[1]-a[1]);let xf=Math.abs(b[0]-a[0])>=Math.abs(b[1]-a[1]);if(bend)xf=!xf;let[x,y]=a;const X=()=>{while(x!=b[0]){x+=dx;L.push([x,y])}},Y=()=>{while(y!=b[1]){y+=dy;L.push([x,y])}};if(xf){X();Y()}else{Y();X()}
 return L.slice(0,120).map((c,i,l)=>{const n=l[i+1],p=l[i-1],q=n?[n[0]-c[0],n[1]-c[1]]:p?[c[0]-p[0],c[1]-p[1]]:null;return[c[0],c[1],q?(q[0]?q[0]>0?1:3:q[1]>0?2:0):dir]})}
function lay(b){const L=route(pend,b);if(LINE.has(B[tool].g)){openGroup();for(const[x,y]of L)place(tool,x,y,0,null,why(tool,x,y,0)?1:'cost');closeGroup();pend=null;bend=false;return}openGroup();L.forEach(([x,y,d],i)=>{const e=at(x,y);if(e&&e.g=='belt'&&L.length>1){if(e.t!=tool){place(tool,x,y,(i==0&&!(e.nx&&e.nx.l))?d:e.d,null,'cost');return}if(i||(e.nx&&e.nx.l))return}
  place(tool,x,y,d,null,'cost')});closeGroup();dir=L[L.length-1][2];pend=null;bend=false}
function useAt(){if(mode!='ground')return;aim=findAim();if(tool=='del'){if(aim&&aim.e){openGroup();remove(aim.e);closeGroup()}return}
 if(!aim){if(tool)warn('Aim at the ground, a little closer');return}
 if(tool=='copy'){const c=[Math.floor(aim.x),Math.floor(aim.y)];if(!corner){corner=c;return}makeClip(Math.min(corner[0],c[0]),Math.min(corner[1],c[1]),Math.max(corner[0],c[0]),Math.max(corner[1],c[1]));corner=null;return}
 if(tool=='paste'){pasteNow();return}
 const b=B[tool];if(b){const c=cell(b.s);if(b.g=='belt'||LINE.has(b.g)){if(pend)lay(c);else{pend=c;beep(360,.04,'triangle',.05)}}else{openGroup();place(tool,c[0],c[1],dir);closeGroup()}return}
 const nv=coarse&&nearVeh();if(nv){enterVeh(nv);return}if(aim.e){if(aim.t<16){if(sel===aim.e&&locked)closeSide();else select(aim.e)}return}
 const mx=Math.floor(aim.x),my=Math.floor(aim.y);if(ore[my*N+mx]&&ore[my*N+mx]!=10){if(aim.t<7){hold={x:mx,y:my,o:ORE[ore[my*N+mx]]};mineP=0}else warn('Walk closer to dig by hand')}else if(tab)closeSide()}
const c3=$('c3');
function lock(){if(!fp||lockFail||locked||coarse||!ok3)return;try{const r=c3.requestPointerLock();if(r&&r.catch)r.catch(()=>lockErr())}catch{lockErr()}}
// Browsers refuse to take the mouse back for about a second after Esc, so try once more
let lockT=0;const lockErr=()=>{if(!everLocked)lockFail=true;else if(!lockT)lockT=setTimeout(()=>{if(!tab&&!menuOn)lock();setTimeout(()=>lockT=0,300)},1300);ui()};const unlock=()=>{if(document.pointerLockElement)document.exitPointerLock()};
document.addEventListener('pointerlockerror',lockErr);document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement==c3;if(locked)everLocked=true;look=hold=null;mineP=0;firing=ads=false;ui()});
c3.addEventListener('contextmenu',e=>e.preventDefault());
// a right click puts things away. It never removes a building: only delete mode does
const dropTool=()=>{if(mode!='ground')return;if(pend||corner)pend=corner=null;else if(tool){tool=null;ui(1)}};
c3.addEventListener('pointerdown',e=>{audio();if(document.activeElement&&document.activeElement!=document.body)document.activeElement.blur();if(!locked){mouse={x:e.clientX,y:e.clientY,in:true};try{c3.setPointerCapture(e.pointerId)}catch{}}
 if((gunSel||car)&&mode=='ground'&&e.pointerType=='mouse'){if(!locked)look={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY};return}
 if(e.button==2){dropTool();return}if(e.button)return;
 if(e.pointerType=='touch'&&!stick&&e.clientX<innerWidth*.42&&e.clientY>innerHeight*.4){stick={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};const s=$('stick').style;s.display='block';s.left=e.clientX-50+'px';s.top=e.clientY-50+'px';return}
 if(mode!='ground'){if(locked||coarse||lockFail)laser=true;if(!locked)look={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY};return}
 if(locked){const had=pend;useAt();look={lock:1,fresh:!had&&pend};return}
 look={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY};
 if((lockFail||coarse)&&!tool){aim=findAim();if(aim&&!aim.e&&aim.t<7){const i=Math.floor(aim.y)*N+Math.floor(aim.x);if(ore[i]&&ore[i]!=10){hold={x:Math.floor(aim.x),y:Math.floor(aim.y),o:ORE[ore[i]]};mineP=0}}}});
c3.addEventListener('pointermove',e=>{const turn=(x,y,k)=>{k*=opts.sens;if(opts.inv)y=-y;if(mode!='ground'){steer(x*k,y*k);return}P.yaw-=x*k;P.pitch=clamp(P.pitch-y*k,-1.5,car?.5:1.5)};
 if(locked){if(Math.abs(e.movementX)<350&&Math.abs(e.movementY)<350)turn(e.movementX,e.movementY,.0021);return}
 if(stick&&stick.id==e.pointerId){const x=clamp((e.clientX-stick.x)/45,-1,1),y=clamp((e.clientY-stick.y)/45,-1,1);stick.dx=x;stick.dy=y;$('stick').firstElementChild.style.transform=`translate(${x*30}px,${y*30}px)`;return}
 mouse={x:e.clientX,y:e.clientY,in:true};if(look&&look.id==e.pointerId){if(!look.m&&Math.hypot(e.clientX-look.sx,e.clientY-look.sy)>7){look.m=1;hold=null;mineP=0}if(look.m){const s_=mode=='ground'?-1:1;turn(s_*(e.clientX-look.x),s_*(e.clientY-look.y),.0042)}look.x=e.clientX;look.y=e.clientY}});
function up3(e){if(stick&&stick.id==e.pointerId){stick=null;$('stick').style.display='none';return}laser=false;const l=look;look=null;const mined=hold&&mineP>.25;hold=null;mineP=0;if(!l||e.type!='pointerup')return;
 if(l.lock){if(l.fresh&&pend){aim=findAim();const c=cell(1);if(aim&&(c[0]!=pend[0]||c[1]!=pend[1]))lay(c)}return}
 if(l.m||mined||((gunSel||car)&&lockFail&&!coarse)||car&&coarse)return;if(!lockFail&&!coarse&&e.pointerType=='mouse'){lock();return}useAt();hold=null}
c3.addEventListener('pointerup',up3);c3.addEventListener('pointercancel',up3);c3.addEventListener('pointerleave',()=>{if(!look)mouse.in=false});
let wheelA=0;c3.addEventListener('wheel',e=>{e.preventDefault();if(mode!='ground')return;wheelA+=e.deltaY;if(Math.abs(wheelA)<50)return;const s=Math.sign(wheelA);wheelA=0;const L=hb.filter(k=>k&&(k.startsWith('g:')||unlocked.has(k)));if(!L.length)return;const i=L.indexOf(heldItem()),k=L[(i+s+L.length*2)%L.length];if(k!=heldItem()){if(tab)closeSide();hold_(k)}},{passive:false});
function setView(f){if(f&&!ok3){toast('3D is not available in this browser');f=false}fp=f;pend=corner=hold=null;unlock();document.body.classList.toggle('map',!fp);if(!fp){cx=P.x;cy=P.z;mouse.in=false}ui(1)}
// guns use mouse events, since a second button does not start a new pointer
c3.addEventListener('mousedown',e=>{if(!(gunSel||car)||mode!='ground'||coarse)return;if(e.button==2)ads=true;else if(!e.button&&(locked||lockFail))firing=true});
addEventListener('mouseup',e=>{if(e.button==2)ads=false;else if(!e.button)firing=false});
const fb=$('fireb');fb.addEventListener('pointerdown',e=>{audio();firing=true;fb.setPointerCapture(e.pointerId)});for(const t of['pointerup','pointercancel'])fb.addEventListener(t,()=>firing=false);
const jb=$('jet');jb.addEventListener('pointerdown',e=>{jet=true;jb.setPointerCapture(e.pointerId)});for(const t of['pointerup','pointercancel'])jb.addEventListener(t,()=>jet=false);
