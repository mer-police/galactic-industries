"use strict";
// ───────── Rendering ─────────
const cv=$('cv'),g=cv.getContext('2d');let W,HH,dpr,Z=42,cx=H-4,cy=H,chunks=new Map(),wires=[],parts=[],floats=[],mouse={x:0,y:0,in:false};
function resize(){dpr=Math.min(2,devicePixelRatio||1);W=innerWidth;HH=innerHeight;cv.width=W*dpr;cv.height=HH*dpr}
addEventListener('resize',resize);
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const CH=12;
function chunk(X,Y,res){const k=X+','+Y+','+res;let c=chunks.get(k);if(c){chunks.delete(k);chunks.set(k,c);return c}
 const S=4*CH,t=document.createElement('canvas');t.width=t.height=S+2;const q=t.getContext('2d'),im=q.createImageData(S+2,S+2);
 for(let j=0;j<S+2;j++)for(let i=0;i<S+2;i++){const x=X*CH+(i-.5)/4,y=Y*CH+(j-.5)/4,a=fbm((x-OFF)/13,(y-OFF)/13,1),b=fbm((x-OFF)/3.2,(y-OFF)/3.2,4),w=wet(x,y);
  const G=PC().rgb,Gb=mapPal()[bioAt(x,y)];let p=mix(Gb[0],Gb[1],clamp(a*1.7-.35,0,1));p=mix(p,Gb[2],clamp((b-.6)*2.2,0,.5));p=mix(p,Gb[3],clamp((.36-b)*2.4,0,.5));
  if(w>-.04)p=mix(p,G[4],clamp((w+.04)*22,0,.8));if(w>0)p=mix(G[5],G[6],clamp(w*9,0,1));
  const o=(j*(S+2)+i)*4;im.data[o]=p[0];im.data[o+1]=p[1];im.data[o+2]=p[2];im.data[o+3]=255}
 q.putImageData(im,0,0);c=document.createElement('canvas');c.width=c.height=CH*res;const d=c.getContext('2d');d.imageSmoothingQuality='high';d.drawImage(t,1,1,S,S,0,0,CH*res,CH*res);d.scale(res,res);d.translate(-X*CH,-Y*CH);
 for(let y=Y*CH-1;y<=Y*CH+CH;y++)for(let x=X*CH-1;x<=X*CH+CH;x++){if(x<0||y<0||x>=N||y>=N)continue;const o=ore[y*N+x],h=hash(x,y,60);if(water[y*N+x]==2){const h=cur.cl[y*N+x]/6;d.fillStyle=PL[pid].mesa[(h/5|0)%4];d.fillRect(x,y,1.02,1.02);d.fillStyle='#0002';if(water[(y+1)*N+x]!=2)d.fillRect(x,y+.6,1.02,.42);continue}if(water[y*N+x])continue;
  if(o==10){disc(d,x+.5,y+.55,.62,'#00000044');disc(d,x+.5,y+.5,.56,'#1f1626');d.fillStyle='#8a6a9a66';d.beginPath();d.ellipse(x+.36,y+.36,.2,.09,-.6,0,TAU);d.fill()}
  else if(o){const k=I[ORE[o]][1];for(let n=0;n<4;n++){const u=x+.27+(n%2)*.46+(hash(x,y,61+n)-.5)*.26,v=y+.27+(n>>1)*.46+(hash(x,y,66+n)-.5)*.26,r=.15+hash(x,y,71+n)*.13;
    d.save();d.translate(u,v);d.rotate(hash(x,y,75+n)*6);const s=[];for(let a=0;a<6;a++)s.push([Math.cos(a/6*TAU)*r*(.8+hash(x+a,y,80+n)*.4),Math.sin(a/6*TAU)*r]);d.translate(.03,.05);poly(d,s,'#4a222a66');d.translate(-.03,-.05);poly(d,s,shade(k,-.22));d.scale(.68,.68);poly(d,s,shade(k,.12));d.restore();}}
  else if(h<.05){const r=.1+h*3;disc(d,x+.55,y+.6,r,'#00000033');disc(d,x+.5,y+.5,r,PC().rock);disc(d,x+.46,y+.45,r*.6,'#ffffff33')}
  else if(h>.965){for(let n=0;n<6;n++){const a=n/6*TAU+h*50;d.save();d.translate(x+.5,y+.5);d.rotate(a);d.fillStyle=bioI(x,y)?`rgb(${mapPal()[bioI(x,y)][n%2?2:3].map(Math.round)})`:PC().leaf[n%2];d.beginPath();d.ellipse(.2,0,.22,.08,0,0,TAU);d.fill();d.restore()}disc(d,x+.5,y+.5,.08,'#f3c9a0')}
  else if(!pid&&h>.95&&h<.956){d.strokeStyle='#8a5148';d.lineWidth=.08;d.beginPath();d.ellipse(x+.5,y+.5,.9,.7,0,0,TAU);d.stroke();d.fillStyle='#8a514866';d.fill()}}
 chunks.set(k,c);if(chunks.size>170)chunks.delete(chunks.keys().next().value);return c}
const sx=x=>(x-cx)*Z+W/2,sy=y=>(y-cy)*Z+HH/2,wx=x=>(x-W/2)/Z+cx,wy=y=>(y-HH/2)/Z+cy;
function bit(c,x,y,a){c.save();c.translate(x,y);c.rotate(a);for(let i=0;i<3;i++){c.rotate(TAU/3);poly(c,[[-.1,0],[.05,-.48],[.2,-.4],[.12,0]],'#dfe5ea');poly(c,[[.12,0],[.2,-.4],[.05,-.2]],'#8c9aaa')}disc(c,0,0,.14,'#ffd257');c.restore()}
function arm(c,x,y,r,a,item,t){const ex=x+Math.cos(a)*r,ey=y+Math.sin(a)*r,col=t=='lins'?'#d9472b':'#e2b13c';c.lineCap='round';c.lineWidth=.17;c.strokeStyle='#3a1f2a66';c.beginPath();c.moveTo(x+.07,y+.12);c.lineTo(ex+.07,ey+.12);c.stroke();
 if(item)c.drawImage(small(item),ex-.22,ey-.22,.44,.44);c.lineWidth=.17;c.strokeStyle=shade(col,-.4);c.beginPath();c.moveTo(x,y);c.lineTo(ex,ey);c.stroke();c.lineWidth=.1;c.strokeStyle=col;c.stroke();disc(c,x,y,.1,CR);
 c.lineWidth=.07;c.strokeStyle='#35263c';for(const s of[-.7,.7]){c.beginPath();c.moveTo(ex,ey);c.lineTo(ex+Math.cos(a+s)*.17,ey+Math.sin(a+s)*.17);c.stroke()}}
const angle=d=>(d-1)*Math.PI/2;
function lanePos(b,l,p,o){const d=b.d,off=l?.22:-.22;
 if(b.curve>=0){const i=b.curve,right=(i+1)%4==d,r=right?.5-off:.5+off,t=p*Math.PI/2,px=b.x+.5-DX[i]*.5+DX[d]*.5,py=b.y+.5-DY[i]*.5+DY[d]*.5;o[0]=px-DX[d]*r*Math.cos(t)+DX[i]*r*Math.sin(t);o[1]=py-DY[d]*r*Math.cos(t)+DY[i]*r*Math.sin(t)}
 else{const r=(d+1)%4;o[0]=b.x+.5+DX[d]*(p-.5)+DX[r]*off;o[1]=b.y+.5+DY[d]*(p-.5)+DY[r]*off}}
const puff=(x,y,s)=>{if(fp){if(!calm)for(let i=0;i<5+s*2;i++){const a=Math.random()*TAU;p3.push({x:x+Math.cos(a)*s*.45,y:.15,z:y+Math.sin(a)*s*.45,vx:Math.cos(a)*1.2,vy:.7,vz:Math.sin(a)*1.2,l:.5,m:.5,r:.16,k:'dust'})}return}if(!calm)for(let i=0;i<4+s*2;i++){const a=Math.random()*TAU;parts.push({x:x+Math.cos(a)*s*.4,y:y+Math.sin(a)*s*.4,vx:Math.cos(a)*.9,vy:Math.sin(a)*.9,l:.4,m:.4,r:.12,k:'#e8c8a4'})}};
let fps=0;
function draw(dt){
 g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#7d4a45';g.fillRect(0,0,W,HH);
 g.setTransform(Z*dpr,0,0,Z*dpr,(W/2-cx*Z)*dpr,(HH/2-cy*Z)*dpr);
 const x0=wx(0)-1,y0=wy(0)-1,x1=wx(W)+1,y1=wy(HH)+1,res=Z<26?20:44;
 if(Z<9){if(!mbase)mapBase();g.imageSmoothingEnabled=false;g.drawImage(mbase,0,0,N,N);g.imageSmoothingEnabled=true}else for(let Y=Math.max(0,Math.floor(y0/CH));Y*CH<Math.min(N,y1);Y++)for(let X=Math.max(0,Math.floor(x0/CH));X*CH<Math.min(N,x1);X++)g.drawImage(chunk(X,Y,res),X*CH,Y*CH,CH+.02,CH+.02);
 if(tool){g.strokeStyle='#4a222a26';g.lineWidth=1/Z;g.beginPath();for(let x=Math.max(0,Math.ceil(x0));x<=Math.min(N,x1);x++){g.moveTo(x,Math.max(0,y0));g.lineTo(x,Math.min(N,y1))}for(let y=Math.max(0,Math.ceil(y0));y<=Math.min(N,y1);y++){g.moveTo(Math.max(0,x0),y);g.lineTo(Math.min(N,x1),y)}g.stroke()}
 const vis=[];for(const e of ents)if(e.x+e.s>x0-6&&e.x<x1+6&&e.y+e.s>y0-6&&e.y<y1+6)vis.push(e);vis.sort((a,b)=>a.y+a.s-b.y-b.s);
 for(const e of vis)if(e.g=='belt'||e.g=='under'){const f=Math.floor(time*e.b.sp*16)%8;g.drawImage(beltSpr(e.t,e.d,e.curve,f),e.x,e.y,1.01,1.01)}
 drawPipes2(vis);const o=[0,0],far=Z<17;
 for(const e of vis)if(e.l&&!e.m)for(let l=0;l<2;l++)for(const it of e.l[l]){if(e.g=='under'&&it.p>.8&&it.p<e.len-.8)continue;lanePos(e,l,it.p,o);if(far){g.fillStyle=I[it.i][1];g.fillRect(o[0]-.13,o[1]-.13,.26,.26)}else g.drawImage(small(it.i),o[0]-.21,o[1]-.23,.42,.42)}
 for(const e of vis){const x=e.x,y=e.y,s=e.s;if(e.g=='belt'||e.g=='pole'||e.g=='pipe'||e.g=='track')continue;
  if(e.g=='under'){g.drawImage(hoodSpr(e.d,e.m?1:0),x-.1,y-.1,1.2,1.2);continue}
  g.drawImage(machSpr(e.t,e.d),x-PAD,y-PAD,s+PAD*2,s+PAD*2);
  if(e.g=='drill')bit(g,x+1,y+.93,(e.spin||0)*3);
  if(e.g=='furn'){const k=e.act?.75+.25*Math.sin(time*9+e.ph*9):0;if(e.b.kw){if(k){disc(g,x+1,y+.88,.46,`rgba(120,235,240,${k*.5})`);disc(g,x+1,y+.88,.28,`rgba(235,255,255,${k})`)}}
   else if(k){rr(g,x+.52,y+.95,.96,.7,.24,`rgba(255,120,40,${k})`);rr(g,x+.68,y+1.2,.64,.42,.18,`rgba(255,225,120,${k})`);if(!calm&&Math.random()<dt*2.5*speed)parts.push({x:x+1.5,y:y+.3,vx:.25,vy:-.6,l:1.8,m:1.8,r:.16,k:'#4a3540'})}
   if(e.rec&&!far&&!e.act)g.drawImage(itemSpr(e.rec),x+.68,y+.98,.64,.64)}
  if(e.g=='asm'){g.save();g.translate(x+1.5,y+1.36);g.rotate((e.spin||0)*1.2);gearPath(g,0,0,.72,10,e.act?'#8593a0':'#5f5465');g.restore();if(e.rec){g.drawImage(itemSpr(e.rec),x+1,y+.86,1,1);if(e.pr){g.lineWidth=.11;g.strokeStyle='#ffd257';g.beginPath();g.arc(x+1.5,y+1.36,.86,-Math.PI/2,-Math.PI/2+e.pr*TAU);g.stroke()}}}
  if(e.g=='gen'){g.save();g.translate(x+.62,y+1.28);g.rotate((e.spin||0)*4);for(let i=0;i<4;i++){g.rotate(TAU/4);rr(g,-.05,-.36,.1,.36,.03,'#dfe5ea')}g.restore();if(e.act&&!calm&&Math.random()<dt*4*speed)parts.push({x:x+1.48,y:y+1.2,vx:.3,vy:-.8,l:2,m:2,r:.22,k:'#4a3540'})}
  if(e.g=='split'&&e.flt)g.drawImage(itemSpr(e.flt),x+.22,y+.22,.56,.56);
  if(e.g=='chem'&&e.rec)g.drawImage(itemSpr(e.rec),x+1,y+.9,1,1);if(e.g=='tank'&&e.fn&&e.fn.f)disc(g,x+1.5,y+1.36,.12+.48*Math.sqrt(e.fn.v/e.fn.cap),I[e.fn.f][1]);
  if(e.g=='chest'){const k=Object.keys(e.inv)[0];if(k&&!far)g.drawImage(itemSpr(k),x+.2,y+.12,.6,.6)}
  if(e.g=='hub'){const a=.5+.5*Math.sin(time*2.4);disc(g,x+2,y+1.8,.2,`rgba(255,240,190,${.4+a*.6})`);if(won){const t=g.createLinearGradient(x+1.7,0,x+2.3,0);t.addColorStop(0,'#fff0');t.addColorStop(.5,'#fff8e0dd');t.addColorStop(1,'#fff0');g.fillStyle=t;g.fillRect(x+1.7,y-60,.6,61.8);for(let i=0;i<5;i++)rr(g,x+1.8,y+1.2-((time*2+i*5)%25),.4,.6,.1,'#d9472b')}}}
 for(const e of vis)if(e.g=='ins')arm(g,e.x+.5,e.y+.47,e.b.r*.92,angle(e.d)+Math.PI*(1+e.a),e.h,e.t);
 for(const e of vis)if(e.g=='ins'&&e.flt&&!far)g.drawImage(itemSpr(e.flt),e.x+.32,e.y+.29,.36,.36);
 for(const e of ents)if(e.g=='port'){const p=dronePos(e);if(p){disc(g,p[0]+.2,p[1]+.5,.3,'#3a1f2a44');disc(g,p[0],p[1],.34,CR);disc(g,p[0],p[1],.16,TE_)}}
 drawFoes2();
 for(const e of vis)if(e.g=='pole')g.drawImage(machSpr(e.t,0),e.x-PAD,e.y-PAD,e.s+PAD*2,e.s+PAD*2);
 g.strokeStyle='#35263ccc';g.lineWidth=.045;const top=p=>p.g=='hub'?[p.x+2,p.y+1.2]:[p.x+p.s/2,p.y-.05];
 for(const[a,b]of wires){const p=top(a),q=top(b);if(Math.max(p[0],q[0])<x0||Math.min(p[0],q[0])>x1||Math.max(p[1],q[1])<y0||Math.min(p[1],q[1])>y1)continue;g.beginPath();g.moveTo(p[0],p[1]);g.quadraticCurveTo((p[0]+q[0])/2,(p[1]+q[1])/2+.7,q[0],q[1]);g.stroke()}
 parts=parts.filter(p=>(p.l-=dt)>0);for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;g.globalAlpha=p.l/p.m*.55;disc(g,p.x,p.y,p.r*(2-p.l/p.m),p.k)}g.globalAlpha=1;
 if((performance.now()/500|0)%2)for(const e of vis){const s=status(e);if(s&&s[1]){const x=e.x+e.s/2,y=e.y+e.s/2-.05;disc(g,x,y,.34,'#d9472b');g.fillStyle='#fff';if(s[1]=='p')poly(g,[[x+.07,y-.24],[x-.15,y+.05],[x-.01,y+.05],[x-.07,y+.24],[x+.15,y-.05],[x+.01,y-.05]],'#fff');else{rr(g,x-.05,y-.2,.1,.24,.03,'#fff');disc(g,x,y+.15,.06,'#fff')}}}
 if(sel&&!tool){g.strokeStyle='#fff4e2';g.lineWidth=.09;g.beginPath();g.roundRect(sel.x-.08,sel.y-.12,sel.s+.16,sel.s+.2,.2);g.stroke();if(sel.b.cov)cover(sel.x,sel.y,sel.b)}
 ghost();
 floats=floats.filter(f=>(f.l-=dt)>0);for(const f of floats){g.globalAlpha=Math.min(1,f.l*2);g.drawImage(itemSpr(f.i),f.x-.3,f.y-1.4+f.l,.6,.6)}g.globalAlpha=1;
 if(mineP>0&&hold){g.lineWidth=.12;g.strokeStyle='#fff4e2';g.beginPath();g.arc(hold.x+.5,hold.y+.5,.6,-Math.PI/2,-Math.PI/2+mineP*TAU);g.stroke()}}
function cover(x,y,b){g.fillStyle='#38b9bf33';g.strokeStyle='#38b9bf';g.lineWidth=.06;const c=b.cov;g.fillRect(x-c,y-c,b.s+2*c,b.s+2*c);g.strokeRect(x-c,y-c,b.s+2*c,b.s+2*c)}
function ghostOne(t,x,y,d,ok,m){const b=B[t];g.globalAlpha=.7;if(b.g=='belt')g.drawImage(beltSpr(t,d,-1,0),x,y,1,1);else if(b.g=='under')g.drawImage(hoodSpr(d,m||0),x-.1,y-.1,1.2,1.2);else g.drawImage(machSpr(t,d),x-PAD,y-PAD,b.s+PAD*2,b.s+PAD*2);
 if(b.g=='ins')arm(g,x+.5,y+.47,b.r*.92,angle(d),null,t);g.globalAlpha=.35;g.fillStyle=ok?'#38b9bf':'#d9472b';g.fillRect(x,y,b.s,b.s);g.globalAlpha=1}
function ghost(){if(!mouse.in&&!drag)return;const mx=wx(mouse.x),my=wy(mouse.y);
 if(box){const[a,b,c,d]=boxR();g.fillStyle=tool=='del'?'#d9472b55':'#38b9bf44';g.fillRect(a,b,c-a+1,d-b+1);return}
 if(tool=='del'||tool=='copy'){const e=at(Math.floor(mx),Math.floor(my));g.strokeStyle=tool=='del'?'#d9472b':'#38b9bf';g.lineWidth=.1;if(e&&e.g!='hub')g.strokeRect(e.x,e.y,e.s,e.s);else g.strokeRect(Math.floor(mx),Math.floor(my),1,1);return}
 if(tool=='paste'&&clip){const[ox,oy]=pasteAt();for(const e of clip.e)ghostOne(e.t,ox+e.x,oy+e.y,e.d,!why(e.t,ox+e.x,oy+e.y,e.d),e.m);return}
 if(!B[tool])return;const b=B[tool],[x,y]=cell(b.s);
 if(b.cov)cover(x,y,b);else if(b.kw)for(const p of ents)if((p.g=='pole'||p.g=='hub')&&Math.hypot(p.x-x,p.y-y)<16){g.fillStyle='#38b9bf22';const c=p.b.cov;g.fillRect(p.x-c,p.y-c,p.s+2*c,p.s+2*c)}
 const w=why(tool,x,y,dir);ghostOne(tool,x,y,dir,!w&&has(b.c),b.g=='under'?tunnelMode(x,y,dir):0);
 if(b.g=='ins'){const r=b.r;for(const s of[-1,1]){const X=x+DX[dir]*r*s,Y=y+DY[dir]*r*s;g.strokeStyle=s>0?'#38b9bf':'#ffd257';g.lineWidth=.07;g.strokeRect(X+.06,Y+.06,.88,.88)}}
 if(b.g=='drill'){const o=chute({x,y,d:dir});g.strokeStyle='#ffd257';g.lineWidth=.07;g.strokeRect(o[0]+.06,o[1]+.06,.88,.88)}}
const TE_='#14747a';
function status(e){if(e.g=='pad'&&e.net)return[hub?'Powered. Cargo ships can land here.':'Needs a hub on this planet'];if(e.g=='port'&&e.net){const t=portTo(e);return[t?(e.dr?`Carrying ${e.dr.n||'nothing'}${e.dr.n?' '+I[e.dr.i][0].toLowerCase():', heading home'}`:'Waiting for goods'):'Receiving. Click to choose where it sends.']}if(e.g=='ship')return[ms>=SHIP_MS?'Ready to fly':'Unfinished. Contract five completes it.'];if(e.g=='hub')return null; // [text, alert icon]
 if(e.b.kw&&!e.net)return['No power. Put a power pole within range.','p'];
 const fq=fluidStatus(e)||defStatus(e);if(fq)return fq;
 if(e.g=='gen')return e.net?(e.f>0||e.c?[`Running at ${Math.round((e.net.load||0)*100)}% load`]:['Out of coal','!']):['Not connected. Put a power pole within range.','p'];
 if(e.g=='solar')return e.net?[`Generating ${Math.round(220*daylight(pid)*PL[pid].solar)} kW`]:['Not connected. Put a power pole within range.','p'];
 if(e.g=='drill')return!e.ore?['The ore here is used up. Move this drill to a fresh patch.','!']:e.pr>=1?[e.nx?'Output is blocked':'Nothing to unload into. Put a belt at the chute.']:[`Digging ${(e.ore?I[e.ore][0]:'').toLowerCase()}, ${(60*.14*e.n*e.clk*lvl('mine')*(e.net?e.net.ratio:0)).toFixed(0)} a minute`];
 if(e.g=='asm'&&!e.rec)return['Pick a recipe','!'];
 if(e.g=='furn'&&!e.b.kw&&!e.c&&e.f<=0)return['Out of coal',e.rec?'!':0];
 if(e.g=='furn'||e.g=='asm'){if(e.act)return['Working'];if(e.on>=10)return['Output is full. Take items out with an inserter.'];return['Waiting for ingredients']}
 return null}
