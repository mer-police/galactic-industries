"use strict";
// ───────── The shuttle: hold, fuel, boarding, take-off and landing ─────────
let hold3={},fuel=100,flown=false,laser=false,cineT=0,cineAt=null,built3=false;
function shipG(done){const c=done?CR:'#8a7a70',k=done?CO:'#5f5058',L=[ // nose points to −z
  {g:new THREE.CylinderGeometry(.62,.8,2.6,10),m:M4(0,1.15,.2,Math.PI/2),c},{g:new THREE.ConeGeometry(.62,1.5,10),m:M4(0,1.15,-1.85,-Math.PI/2),c},bx(1.5,.5,2.6,0,.8,.5,c),
  bx(1.9,.12,1.3,-1.5,.95,1,k,0,-.25,.08),bx(1.9,.12,1.3,1.5,.95,1,k,0,.25,-.08),bx(.12,1.2,.8,-.55,1.9,1.5,k,-.3,0,.2),bx(.12,1.2,.8,.55,1.9,1.5,k,-.3,0,-.2),
  cy3(.34,.42,1.1,12,-.62,1.05,1.7,PU,Math.PI/2),cy3(.34,.42,1.1,12,.62,1.05,1.7,PU,Math.PI/2),cy3(.07,.07,1.2,8,0,.62,-1.7,ST,Math.PI/2),
  bx(.12,.8,.12,-.6,.35,-.7,ST),bx(.12,.8,.12,.6,.35,-.7,ST),bx(.12,.8,.12,-.7,.35,1.3,ST),bx(.12,.8,.12,.7,.35,1.3,ST),...[[-.6,-.7],[.6,-.7],[-.7,1.3],[.7,1.3]].map(([x,z])=>cy3(.2,.24,.08,10,x,.04,z,PU))];
 if(done)L.push(ball(.52,0,1.5,-.75,TE,.75),bx(1.3,.08,.3,0,1.96,.6,CO),bx(.7,.7,.06,0,1,1.82,DK));else for(const x of[-1.3,1.3])L.push(bx(.08,2.6,.08,x,1.3,-1.4,YE),bx(.08,2.6,.08,x,1.3,1.6,YE),bx(.08,.08,3,x,2.5,.1,YE));
 return build(L.map(q=>(q.flat=1,q)))}
// what the shuttle really covers, measured from its middle: hull and engines, wings, and three legs. The rest is open air, with the ground showing
const LEGS=[[0,-1.75],[.98,.95],[-.98,.95]],shipOver=(x,z)=>{const a=Math.abs(x);return a<.95&&z>-2.9&&z<2.35?1:a<2.7&&z>-.45+(a-.55)*.68&&z<1.95?2:0};
function shipHit(e,x,y,z){x-=e.x+2.5;z-=e.y+2.5;const o=shipOver(x,z);if(o==1&&y>.6||o==2&&y>.72&&y<1.4)return true;return y<.95&&LEGS.some(l=>Math.hypot(l[0]-x,l[1]-z)<.2)}
function shipBuilt(){if(built3)return;built3=true;stat3=true}
function parkShip(){let best=null;for(let r=0;r<40&&!best;r++)for(let y=-r;y<=r&&!best;y++)for(let x=-r;x<=r&&!best;x++){if(Math.max(Math.abs(x),Math.abs(y))!=r)continue;const X=H+7+x,Y=H+7+y;let ok=X>1&&Y>1&&X+7<N&&Y+7<N;for(let j=0;ok&&j<5;j++)for(let i=0;i<5;i++)if(grid[(Y+j)*N+X+i]||water[(Y+j)*N+X+i]){ok=false;break}if(ok)best=[X,Y]}
 best=best||[H+7,H+7];built3=ms>=SHIP_MS;return addEnt(mk('ship',best[0],best[1],0))}
const myShip=()=>{let b=null,q=1e9;for(const e of ents)if(e.g=='ship'){const d=Math.hypot(e.x+2.5-P.x,e.y+2.5-P.z);if(d<q){q=d;b=e}}return b};
const nearShip=()=>{const s=mode=='ground'&&myShip();return !!s&&P.y>-1&&Math.max(Math.abs(s.x+2.5-P.x),Math.abs(s.y+2.5-P.z))<4.6};
function shipFuel(dt){if(fuel<30)fuel=Math.min(30,fuel+dt*.35)} // solar trickle, so you can never be stranded
const FUEL={coal:2,coolant:8};
function board(){if(car)exitVeh();if(ms<SHIP_MS)return warn('The shuttle needs its last parts. Contract five completes it.');if(!ok3)return warn('Flying needs 3D graphics, which this browser has turned off');if(fuel<10)return warn('Low fuel. Load coal, or wait for the solar cells to top it up.');
 const s=myShip();if(!s)return;closeSide();tool=null;pend=corner=null;if(!fp)setView(true);cineAt=[s.x+2.5,s.y+2.5];dropEnt(s);if(speed==0)speed=1;fuel-=10;mode='lift';cineT=0;flown=true;lock();ui()}
const LIFT=5;
const cineH=()=>{const t=clamp(cineT/LIFT,0,1),u=mode=='land'?1-t:t;return u*u*u*95};
function cine(){const h=cineH(),t=(mode=='land'?1-cineT/LIFT:cineT/LIFT)*1.1;cam3.position.set(cineAt[0]+Math.sin(.7+t)*13,2.4+h*.72,cineAt[1]+Math.cos(.7+t)*13);cam3.lookAt(cineAt[0],1.6+h,cineAt[1])}
function cineShip(m){const h=cineH();dp('ship').add(cineAt[0],h,cineAt[1],0);for(const x of[-.62,.62]){m.makeRotationX(Math.PI/2).scale(vA.set(1.3,1.3,1.6+Math.random()*.8)).setPosition(cineAt[0]+x,h+.75,cineAt[1]+1.2);dp('jetf',{geo:'flame',mat:MAT.fire2}).mat4(m)}
 if(h<14&&!calm)for(let i=0;i<3;i++){const a=Math.random()*TAU;p3.push({x:cineAt[0]+Math.cos(a),y:.2,z:cineAt[1]+Math.sin(a),vx:Math.cos(a)*7,vy:.8,vz:Math.sin(a)*7,l:1.1,m:1.1,r:.5,k:'dust'})}}
function cineStep(dt){vA=vA||v3();cineT+=dt;if(mode=='lift'){if(cineT>LIFT-.5)fade('Leaving '+PL[pid].n);if(cineT>=LIFT){startSpace();fade()}}
 else if(mode=='land'&&cineT>=LIFT){mode='ground';const s=addEnt(mk('ship',Math.round(cineAt[0]-2.5),Math.round(cineAt[1]-2.5),0));Object.assign(P,{x:s.x-1.2,z:s.y+3,y:0,vy:0,yaw:1.2,pitch:-.05,eye:1.62});built3=true;cx=P.x;cy=P.z;toast(`Welcome to ${PL[pid].n}. ${PL[pid].info}.`);save();ui()}}
function fade(t){const f=$('fade');f.classList.toggle('on',!!t);if(t)f.firstChild.textContent=t}
let landing=false;
function landOn(id){if(landing||mode!='space')return;landing=true;laser=false;fade('Landing on '+PL[id].n);setTimeout(()=>{visit(id);rebuild();const s=parkShip();cineAt=[s.x+2.5,s.y+2.5];dropEnt(s);P.x=cineAt[0];P.z=cineAt[1];mode='land';cineT=0;landing=false;buildTerrain();buildStatic();setTimeout(()=>fade(),60)},500)}

// panels
const cells=(o,a)=>{const L=Object.keys(I).filter(k=>o[k]>=1);return L.length?'<div class="cells">'+L.map(k=>`<button data-a="${a}:${k}" title="${I[k][0]}" aria-label="${I[k][0]}, ${Math.floor(o[k])}">${img(k)}${fmt(o[k])}</button>`).join('')+'</div>':'<p>Empty.</p>'};
let bulk=100;
function invPanel(head){const s=myShip()&&ms>=SHIP_MS,n=`<h3>Move at a time</h3><div class="btns">${[1,10,100,1e6].map(b=>`<button data-a="bulk:${b}" class="${bulk==b?'on':''}">${b==1e6?'All':b}</button>`).join('')}</div>`;
 return head('Backpack')+`<p>${fmt(sum(inv))} of ${PACK} carried. Click an item to put it in ${hub?'the Hub':s?'the shuttle':'storage'}.</p>`+cells(inv,hub?'mv:i:s':'mv:i:h')+n+(hub?`<h3>Hub storage on ${PL[pid].n}</h3><p>Click to take into your backpack.</p>`+cells(store,'mv:s:i'):'')+(s?`<h3>Shuttle hold</h3><p>${fmt(sum(hold3))} of ${HOLD}. Click to take into your backpack.</p>`+cells(hold3,'mv:h:i'):'')}
function shipPanel(head){if(ms<SHIP_MS)return head('Shuttle')+`<p>Bare hull, no engines. Ship the contract “${MS[SHIP_MS-1][0]}” to finish it.</p>`;
 return head('Shuttle')+`<div class="btns"><button class="go" data-a="board" ${fuel<10?'disabled':''}>Board and take off</button></div><div class="row"><div>Fuel<div class="bar"><i style="width:${fuel}%"></i></div></div><b>${Math.floor(fuel)}%</b></div><div class="btns">${Object.keys(FUEL).map(k=>`<button data-a="fuel:${k}" ${av(k)<1||fuel>99?'disabled':''}>${img(k)} Burn 5</button>`).join('')}</div><p>A take-off uses 10% and boosting or pulsing uses more. Solar cells refill it to 30%. Press <kbd>J</kbd> anywhere on this planet to call it to you.</p>${unlocked.has('warpdrive')&&!warpD||unlocked.has('deepwarp')&&warpD==1?`<div class="row"><div><b>${warpD?'Deep warp drive':'Warp drive'}</b><small>${costs(warpD?DEEP_COST:WARP_COST)}</small></div><button class="go" data-a="warpfit" ${sand||has(warpD?DEEP_COST:WARP_COST)?'':'disabled'}>Fit</button></div>`:warpD?'<p>Warp drive fitted. Jump from Destinations once you are in space.</p>':''}${upPanel()}
 ${hub?`<h3>Load from the Hub</h3>`+cells(store,'mv:s:h'):`<h3>Load from your backpack</h3>`+cells(inv,'mv:i:h')}<h3>Hold, ${fmt(sum(hold3))} of ${HOLD}</h3><p>Click to unload into ${hub?'the Hub':'your backpack'}.</p>`+cells(hold3,hub?'mv:h:s':'mv:h:i')+`<div class="btns">${[10,100,1e6].map(b=>`<button data-a="bulk:${b}" class="${bulk==b?'on':''}">Move ${b==1e6?'all':b}</button>`).join('')}</div>`}
const SHIP_ACT={bulk(b){bulk=+b},mv(a,b,k){const S={i:inv,s:store,h:hold3,t:station&&station.store,f:plats[platS]&&plats[platS].store},cap={i:PACK-sum(inv),s:1e9,t:1e9,h:HOLD-sum(hold3)}[b],n=Math.min(bulk,Math.floor(S[a][k]||0),cap);if(n<=0)return warn(b=='i'?'Your backpack is full':'The hold is full');S[a][k]-=n;if(S[a][k]<=0)delete S[a][k];S[b][k]=(S[b][k]||0)+n;beep(420,.04,'triangle',.05)},
 fuel(k){const n=Math.min(5,Math.floor(av(k)),Math.ceil((100-fuel)/FUEL[k]));if(n>0){pay1(k,n);fuel=Math.min(100,fuel+n*FUEL[k])}},board:()=>board(),land:()=>flightKey('f'),cam:()=>flightKey('v'),nav:()=>openTab('nav'),go(i){aimAt(+i);closeSide();lock()}};
