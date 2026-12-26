"use strict";
// ───────── Sprites ─────────
const cache=new Map();
function sprite(key,w,h,fn,res=64){let c=cache.get(key);if(!c){c=document.createElement('canvas');c.width=w*res;c.height=h*res;const g=c.getContext('2d');g.scale(res,res);g.lineJoin=g.lineCap='round';fn(g);cache.set(key,c)}return c}
const shade=(hex,k)=>{const n=parseInt(hex.slice(1),16),f=c=>clamp(Math.round(k>0?c+(255-c)*k:c*(1+k)),0,255);return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};
const rr=(c,x,y,w,h,r,f)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}};
const disc=(c,x,y,r,f)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=f;c.fill()};
const poly=(c,p,f)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fillStyle=f;c.fill()};
function gearPath(c,x,y,r,n,f){c.beginPath();for(let i=0;i<n*4;i++){const a=i/(n*4)*TAU,q=(i%4<2)?r:r*.76;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.fillStyle=f;c.fill()}
const ICON={
 ore(c,k){poly(c,[[.16,.6],[.24,.32],[.5,.18],[.78,.3],[.86,.6],[.66,.84],[.34,.84]],shade(k,-.3));poly(c,[[.2,.56],[.27,.33],[.5,.21],[.75,.32],[.8,.52],[.5,.62]],k);poly(c,[[.3,.38],[.5,.24],[.62,.34],[.44,.46]],shade(k,.4))},
 gem(c,k){poly(c,[[.22,.8],[.3,.3],[.44,.14],[.56,.32],[.6,.8]],shade(k,-.12));poly(c,[[.44,.14],[.56,.32],[.6,.8],[.44,.8]],k);poly(c,[[.54,.84],[.6,.5],[.72,.38],[.82,.52],[.82,.84]],shade(k,-.28));poly(c,[[.72,.38],[.82,.52],[.82,.84],[.72,.84]],shade(k,.4))},
 plate(c,k){poly(c,[[.1,.64],[.34,.3],[.92,.38],[.7,.78]],shade(k,-.42));poly(c,[[.1,.56],[.34,.22],[.92,.3],[.7,.7]],k);poly(c,[[.3,.38],[.4,.27],[.8,.33],[.76,.4]],shade(k,.45))},
 brick(c,k){rr(c,.1,.3,.8,.5,.06,shade(k,-.35));rr(c,.1,.22,.8,.44,.06,k);rr(c,.16,.27,.68,.09,.04,shade(k,.3));for(const x of[.26,.5,.74])disc(c,x,.5,.06,shade(k,-.35))},
 ingot(c,k){poly(c,[[.08,.78],[.22,.36],[.78,.36],[.92,.78]],shade(k,-.3));poly(c,[[.22,.52],[.3,.24],[.7,.24],[.78,.52]],k);poly(c,[[.32,.34],[.35,.27],[.66,.27],[.68,.34]],shade(k,.45))},
 pane(c,k){rr(c,.16,.14,.68,.74,.06,shade(k,-.4));rr(c,.22,.18,.56,.62,.04,k);poly(c,[[.3,.6],[.58,.22],[.7,.22],[.34,.7]],'#fffb')},
 gear(c,k){gearPath(c,.5,.55,.42,8,shade(k,-.45));gearPath(c,.5,.49,.42,8,k);disc(c,.5,.49,.16,shade(k,-.5))},
 coil(c,k){for(let i=0;i<4;i++){c.beginPath();c.ellipse(.5,.72-i*.14,.34,.17,0,0,TAU);c.lineWidth=.12;c.strokeStyle=i%2?shade(k,-.2):k;c.stroke()}},
 chip(c,k){for(let i=0;i<4;i++){rr(c,.2+i*.17,.1,.08,.8,.02,'#e8c46a');rr(c,.1,.2+i*.17,.8,.08,.02,'#e8c46a')}rr(c,.18,.18,.64,.66,.06,shade(k,-.35));rr(c,.18,.16,.64,.62,.06,k);rr(c,.34,.32,.32,.3,.04,shade(k,-.6));disc(c,.28,.26,.04,'#fff')},
 motor(c,k){rr(c,.12,.32,.62,.5,.12,shade(k,-.4));rr(c,.12,.24,.62,.48,.12,k);for(const x of[.28,.42,.56])rr(c,x,.28,.05,.4,.02,shade(k,-.4));rr(c,.72,.4,.18,.14,.03,'#dfe5ea');rr(c,.18,.28,.5,.07,.03,shade(k,.5))},
 frame(c,k){c.lineWidth=.13;c.strokeStyle=shade(k,-.4);c.strokeRect(.18,.24,.64,.6);c.strokeStyle=k;c.strokeRect(.18,.18,.64,.6);c.beginPath();c.moveTo(.2,.2);c.lineTo(.8,.76);c.moveTo(.8,.2);c.lineTo(.2,.76);c.lineWidth=.08;c.stroke()}};
const itemSpr=i=>sprite('i'+i,1,1,c=>{ICON[I[i][2]](c,I[i][1])},64);
const small=i=>sprite('s'+i,1,1,c=>{c.drawImage(itemSpr(i),0,0,1,1)},28);
const PAD=.4,CR='#f7e8cf',CRD='#c9ab8a',CRS='#8f6f5f';
function body(c,s,top,side,m=.06,r=.18){rr(c,m+.1,m+.16,s-2*m,s-2*m,r,'#3a1f2a55');rr(c,m,m,s-2*m,s-2*m,r,side);rr(c,m,m-.1,s-2*m,s-2*m-.06,r,top);c.save();c.clip();c.fillStyle='#ffffff66';c.fillRect(m,m-.1,s,.07);c.restore()}
const rot=(c,s,d,f)=>{c.save();c.translate(s/2,s/2);c.rotate(d*Math.PI/2);c.translate(-s/2,-s/2);f();c.restore()};
const SPR={
 drill(c,d){rot(c,2,d,()=>{rr(c,.2,-.22,.6,.6,.08,'#35263c');poly(c,[[.32,.12],[.5,-.1],[.68,.12]],'#ffd257')});body(c,2,CR,CRS);for(const p of[[.28,.18],[1.72,.18],[.28,1.6],[1.72,1.6]])disc(c,p[0],p[1],.08,CRD);disc(c,1,.93,.68,'#14747a');disc(c,1,.93,.56,'#2c2030')},
 furn(c){body(c,2,'#b4523c','#6b2b2a');for(let y=0;y<4;y++)for(let x=0;x<4;x++)rr(c,.14+x*.44+(y%2)*.1,.04+y*.42,.36,.33,.05,(x+y)%3?'#c5644b':'#a8472f');rr(c,.42,.86,1.16,.84,.3,'#4a2027');rr(c,.52,.95,.96,.7,.24,'#241318');rr(c,1.25,.1,.5,.5,.14,'#4a2027');disc(c,1.5,.35,.17,'#1c0f14')},
 arc(c){body(c,2,CR,CRS);rr(c,.2,.12,1.6,1.5,.4,'#14747a');disc(c,1,.88,.62,'#0c4c55');disc(c,1,.88,.5,'#241318');for(const a of[.8,2.4,4,5.6])disc(c,1+Math.cos(a)*.72,.88+Math.sin(a)*.66,.1,'#ffd257')},
 asm(c){asmSpr(c,'#d9472b')},asm2(c){asmSpr(c,'#14747a')},
 pole(c){c.fillStyle='#3a1f2a44';c.beginPath();c.ellipse(.62,.72,.36,.14,.4,0,TAU);c.fill();rr(c,.42,-.1,.16,.86,.05,'#7a4e3c');rr(c,.44,-.1,.05,.84,.02,'#b0785c');rr(c,.14,-.06,.72,.13,.05,'#8f5d47');for(const x of[.2,.8])disc(c,x,-.08,.075,'#5fd0d2')},
 pylon(c){c.fillStyle='#3a1f2a44';c.beginPath();c.ellipse(1.2,1.6,.9,.26,.2,0,TAU);c.fill();c.lineWidth=.12;c.strokeStyle='#54627a';c.beginPath();c.moveTo(.3,1.75);c.lineTo(.85,.0);c.lineTo(1.15,.0);c.lineTo(1.7,1.75);c.moveTo(.45,1.3);c.lineTo(1.4,.8);c.moveTo(1.55,1.3);c.lineTo(.6,.8);c.stroke();rr(c,.2,-.08,1.6,.16,.05,'#7d8ba3');for(const x of[.28,1,1.72])disc(c,x,-.1,.1,'#5fd0d2')},
 gen(c){body(c,2,'#54405d','#2c2030');rr(c,.2,.14,1.6,.62,.3,'#e2b13c');rr(c,.28,.2,1.44,.14,.07,'#fbe19a');for(const x of[.6,1,1.4])rr(c,x-.04,.14,.08,.62,.02,'#a67a1e');disc(c,.62,1.28,.42,'#2c2030');rr(c,1.2,1,.56,.56,.14,'#2c2030');disc(c,1.48,1.28,.17,'#120a14')},
 solar(c){body(c,3,'#dbe6ea','#6a7888');for(let y=0;y<3;y++)for(let x=0;x<4;x++){rr(c,.2+x*.66,.1+y*.88,.6,.8,.04,'#23418a');poly(c,[[.2+x*.66,.1+y*.88],[.5+x*.66,.1+y*.88],[.2+x*.66,.6+y*.88]],'#4f79cf')}},
 chest(c){body(c,1,'#d99a55','#7e4c2c',.08,.08);rr(c,.08,.3,.84,.07,0,'#a96a38');rr(c,.08,.58,.84,.07,0,'#a96a38');rr(c,.42,.32,.16,.22,.03,'#35263c')},
 split(c,d){rr(c,.08,.12,.9,.9,.14,'#3a1f2a55');rot(c,1,d,()=>{rr(c,.02,.02,.96,.96,.14,'#14747a');rr(c,.08,.08,.84,.8,.1,'#2aa0a2');const a=(x,y,r)=>{c.save();c.translate(x,y);c.rotate(r);poly(c,[[0,-.13],[.13,.08],[-.13,.08]],CR);c.restore()};a(.5,.2,0);a(.2,.52,-Math.PI/2);a(.8,.52,Math.PI/2);disc(c,.5,.54,.12,CR)})},
 hub(c){c.save();c.translate(2.14,2.2);oct(c,2,'#3a1f2a55');c.translate(-.14,-.2);oct(c,1.95,'#8f6f5f');c.translate(0,-.14);oct(c,1.92,CR);oct(c,1.6,'#e4cba9');c.restore();
  for(let i=0;i<4;i++)rot(c,4,i,()=>{rr(c,1.35,.02,1.3,.38,.08,'#35263c');for(let k=0;k<4;k++)poly(c,[[1.4+k*.32,.34],[1.56+k*.32,.08],[1.68+k*.32,.08],[1.52+k*.32,.34]],'#ffd257')});
  disc(c,2,1.86,1.14,'#d9472b');disc(c,2,1.82,1.04,'#ec6a4b');disc(c,2,1.84,.66,'#35263c');disc(c,2,1.8,.52,'#1d8f95');c.fillStyle='#ffffff55';c.beginPath();c.ellipse(1.82,1.62,.24,.13,-.6,0,TAU);c.fill()},
 ship(c){c.save();c.translate(.1,.2);c.globalAlpha=.3;shipTop(c,'#3a1f2a',1);c.restore();shipTop(c)},outpost(c){body(c,4,CR,CRS,.15,.5);for(let i=0;i<4;i++)rot(c,4,i,()=>rr(c,1.35,.06,1.3,.34,.08,PL_));disc(c,2,1.9,1.2,'#14747a');disc(c,2,1.84,1.05,'#2aa0a2');disc(c,2,1.84,.5,'#fff4e2')},
 ins(c){insSpr(c,'#e2b13c')},lins(c){insSpr(c,'#d9472b')},under(c,d,m){beltBase(c,d,-1,0,'#14747a');rot(c,1,d,()=>{if(m){rr(c,.02,.0,.96,.56,.1,'#0c4c55');rr(c,.02,0,.96,.42,.1,'#14747a');poly(c,[[.5,.08],[.66,.3],[.34,.3]],CR)}else{rr(c,.02,.44,.96,.56,.1,'#0c4c55');rr(c,.02,.5,.96,.5,.1,'#14747a');poly(c,[[.5,.62],[.66,.86],[.34,.86]],CR)}})}};
const PL_='#35263c';
function shipTop(c,k,flat){poly(c,[[2.5,.1],[3.1,1],[3.2,3],[4.9,4.3],[4.9,4.8],[3.1,4.5],[1.9,4.5],[.1,4.8],[.1,4.3],[1.8,3],[1.9,1]],k||'#f7e8cf');if(flat)return;poly(c,[[3.2,3],[4.9,4.3],[4.9,4.8],[3.4,4.5]],'#d9472b');poly(c,[[1.8,3],[.1,4.3],[.1,4.8],[1.6,4.5]],'#d9472b');poly(c,[[2.5,.7],[2.85,1.3],[2.8,2],[2.2,2],[2.15,1.3]],'#14747a')}
function oct(c,r,f){const p=[];for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;p.push([Math.cos(a)*r*1.06,Math.sin(a)*r*1.06])}poly(c,p,f)}
function insSpr(c,k){disc(c,.55,.6,.33,'#3a1f2a55');disc(c,.5,.52,.32,shade(k,-.45));disc(c,.5,.47,.31,k);disc(c,.5,.47,.17,'#35263c')}
function asmSpr(c,k){body(c,3,CR,CRS);rr(c,.18,.08,2.64,.34,.12,k);rr(c,.18,2.36,2.64,.3,.12,k);disc(c,1.5,1.38,.95,CRD);disc(c,1.5,1.36,.86,'#35263c');for(const p of[[.38,.64],[2.62,.64],[.38,2.14],[2.62,2.14]])disc(c,p[0],p[1],.09,CRD)}
// under tunnels, hood mode: m=0 entrance covers the far half
SPR.underHood=(c,d,m)=>rot(c,1,d,()=>{if(m){rr(c,.0,.46,1,.56,.1,'#0c4c55');rr(c,.0,.42,1,.5,.1,'#14747a');poly(c,[[.5,.5],[.68,.76],[.32,.76]],CR)}else{rr(c,.0,.02,1,.54,.1,'#0c4c55');rr(c,.0,-.02,1,.5,.1,'#14747a');poly(c,[[.5,.08],[.68,.34],[.32,.34]],CR)}});
const BC={belt:'#e2b13c',belt2:'#ec5b3f',belt3:'#38b9bf',under:'#38b9bf'};
function beltBase(c,d,curve,ph,col){
 if(curve<0){rot(c,1,d,()=>{c.fillStyle=col;c.fillRect(0,0,1,1);c.fillStyle='#4b3a4f';c.fillRect(.07,0,.86,1);c.fillStyle='#5d4a62';c.fillRect(.48,0,.04,1);c.save();c.beginPath();c.rect(.07,0,.86,1);c.clip();c.strokeStyle='#8a7490';c.lineWidth=.06;
   for(let k=-1;k<3;k++){const y=k*.5-ph*.5+.25;c.beginPath();c.moveTo(.3,y+.13);c.lineTo(.5,y);c.lineTo(.7,y+.13);c.stroke()}c.restore()});return}
 const right=(curve+1)%4==d; // entering direction = curve
 rot(c,1,curve,()=>{if(!right){c.translate(1,0);c.scale(-1,1)}const ring=(a,b,f)=>{c.beginPath();c.arc(1,1,b,Math.PI,Math.PI*1.5);c.arc(1,1,a,Math.PI*1.5,Math.PI,true);c.closePath();c.fillStyle=f;c.fill()};
  ring(0,1,col);ring(.07,.93,'#4b3a4f');ring(.48,.52,'#5d4a62');c.strokeStyle='#8a7490';c.lineWidth=.06;
  for(let k=0;k<2;k++){const a=Math.PI+(k*.5+ph*.5+.05)*Math.PI/2;c.save();c.translate(1+Math.cos(a)*.5,1+Math.sin(a)*.5);c.rotate(a-Math.PI);c.beginPath();c.moveTo(-.2,.1);c.lineTo(0,-.03);c.lineTo(.2,.1);c.stroke();c.restore()}})}
const beltSpr=(t,d,cv,f)=>sprite(`b${t}${d}${cv}${f}`,1,1,c=>beltBase(c,d,cv,f/8,BC[t]));
function machSpr(t,d,m=0){const s=B[t].s,q=DIRS.has(t)&&B[t].g!='ins'?d:0;return sprite('m'+t+q+m,s+PAD*2,s+PAD*2,c=>{c.translate(PAD,PAD);SPR[t](c,q,m)})}
const hoodSpr=(d,m)=>sprite('hood'+d+m,1.2,1.2,c=>{c.translate(.1,.1);SPR.underHood(c,d,m)});
const URL_={};
function iconURL(k){if(URL_[k])return URL_[k];if(I[k])return URL_[k]=itemSpr(k).toDataURL();
 const b=B[k],s=b.s,c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d'),z=96/(s+(s>1?.3:.24));g.scale(z,z);g.translate(s>1?.13:.12,s>1?.2:.16);
 if(b.g=='belt')g.drawImage(beltSpr(k,1,-1,0),0,0,1,1);else if(k=='under'){g.drawImage(beltSpr(k,1,-1,0),0,0,1,1);g.drawImage(hoodSpr(1,0),-.1,-.1,1.2,1.2)}
 else g.drawImage(machSpr(k,k=='drill'?1:0),-PAD,-PAD,s+PAD*2,s+PAD*2);
 if(b.g=='ins')arm(g,.5,.47,b.r==2?.5:.44,-.6,null,k);if(b.g=='drill')bit(g,1,.93,.4);if(b.g=='asm')gearPath(g,1.5,1.36,.6,9,'#a9b9c6');
 return URL_[k]=c.toDataURL()}
const img=k=>`<img class="i"${I[k]?` data-i="${k}"`:''} src="${iconURL(k)}" alt="${(I[k]||[B[k]&&B[k].n])[0]}">`;
