"use strict";
// ───────── Input ─────────
let tool=null,dir=1,sel=null,drag=null,box=null,clip=null,hold=null,mineP=0;const ptr=new Map(),keys={};
const cell=s=>[Math.floor(MX()-(s-1)/2),Math.floor(MY()-(s-1)/2)];
const boxR=()=>[Math.min(box[0],box[2]),Math.min(box[1],box[3]),Math.max(box[0],box[2]),Math.max(box[1],box[3])];
const pasteAt=()=>[Math.floor(MX()-(clip.w-1)/2),Math.floor(MY()-(clip.h-1)/2)];
function setTool(t){if(mode!='ground'||car)return;gunSel=null;firing=ads=false;pend=corner=null;tool=tool==t?null:t;if(tool&&sel)closeSide();ui(1)}
function rotate(s=1){if(tool=='paste'&&clip){for(let k=0;k<(s+4)%4;k++){clip={w:clip.h,h:clip.w,e:clip.e.map(e=>({...e,x:clip.h-e.y-B[e.t].s,y:e.x,d:(e.d+1)%4}))}}}
 else if(!tool&&sel&&sel.g!='hub'){sel.d=(sel.d+s+4)%4;if(sel.g=='under')sel.m=tunnelMode(sel.x,sel.y,sel.d);dirty=true}else if(fp&&pend)bend=!bend;else dir=(dir+s+4)%4;beep(420,.03,'triangle',.04)}
function beltTo(x,y){ // extend a dragged belt to a cell
 let[lx,ly]=drag.last,n=0;while((lx!=x||ly!=y)&&n++<80){const dx=x-lx,dy=y-ly,d=Math.abs(dx)>=Math.abs(dy)?(dx>0?1:3):(dy>0?2:0);const p=at(lx,ly);
  if(p&&p.g=='belt'&&p.d!=d&&drag.mine.has(ly*N+lx)){p.d=d;dirty=true}
  lx+=DX[d];ly+=DY[d];dir=d;const w=at(lx,ly);if(w&&w.g=='belt'&&!drag.mine.has(ly*N+lx)&&w.t==tool&&!(lx==x&&ly==y&&w.d==(d+2)%4)&&w.d!=d){drag.last=[lx,ly];continue}
  if(place(tool,lx,ly,d,null,'cost'))drag.mine.add(ly*N+lx);drag.last=[lx,ly]}}
function pasteNow(){openGroup();const[ox,oy]=pasteAt();let n=0,f=0,b_=0;for(const c of clip.e){if(place(c.t,ox+c.x,oy+c.y,c.d,c,1))n++;else{f++;if(ents.some(e=>e.g=='robo')&&!why(c.t,ox+c.x,oy+c.y,c.d)){lose({...c,x:ox+c.x,y:oy+c.y});b_++}}}closeGroup();toast(b_?`Placed ${n}. Robots will build ${b_} more as materials arrive.`:f?`Placed ${n} of ${n+f}. The rest were blocked or too expensive.`:`Placed ${n} buildings`);beep(300,.08,'triangle',.07);}
function clipOf(S){const L=[...S],x0=Math.min(...L.map(o=>o.x)),y0=Math.min(...L.map(o=>o.y));clip={w:Math.max(...L.map(o=>o.x+o.s))-x0,h:Math.max(...L.map(o=>o.y+o.s))-y0,e:L.map(o=>{const p=pack(o,1);p.x-=x0;p.y-=y0;if(p.t=='under')p.m=o.m||0;return p})};tool='paste';toast(`Copied ${L.length} buildings. Click to paste, R to rotate.`);ui(1)}
function makeClip(a,b,c,q){const S=new Set();for(let y=b;y<=q;y++)for(let x=a;x<=c;x++){const o=at(x,y);if(o&&o.g!='hub'&&o.g!='ship')S.add(o)}if(S.size)clipOf(S);else warn('Nothing to copy there')}
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{cv.focus({preventScroll:true});cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);mouse={x:e.clientX,y:e.clientY,in:true};audio();
 if(ptr.size==2){closeGroup();drag={k:'pinch'};hold=box=null;return}if(ptr.size>2)return;
 const mx=Math.floor(wx(e.clientX)),my=Math.floor(wy(e.clientY));
 if(e.button==1||(e.button==0&&keys[' '])){drag={k:'pan',m:1};e.preventDefault();return}
 if(e.button==2){if(tool&&tool!='del'){tool=null;ui(1);drag={k:'none'};return}openGroup();drag={k:'erase'};remove(at(mx,my));return}
 if(tool=='del'||tool=='copy'){box=[mx,my,mx,my];drag={k:'box'};return}
 if(tool=='paste'){pasteNow();drag={k:'none'};return}
 if(B[tool]){openGroup();const b=B[tool],[x,y]=cell(b.s);drag={k:'build',last:[x,y],mine:new Set()};if(place(tool,x,y,dir))drag.mine.add(y*N+x);return}
 drag={k:'pan',sx:e.clientX,sy:e.clientY};const o=at(mx,my);if(!o&&mx>=0&&my>=0&&mx<N&&my<N&&ore[my*N+mx]&&ore[my*N+mx]!=10){hold={x:mx,y:my,o:ORE[ore[my*N+mx]]};mineP=0}});
cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);mouse.x=e.clientX;mouse.y=e.clientY;mouse.in=true;if(!drag||!p)return;
 if(drag.k=='pinch'&&ptr.size==2){const a=[...ptr.values()],d0=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]),m0=[(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2];p[0]=e.clientX;p[1]=e.clientY;const d1=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]),m1=[(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2];cx-=(m1[0]-m0[0])/Z;cy-=(m1[1]-m0[1])/Z;zoom(d1/d0,m1[0],m1[1]);moved=true;return}
 const dx=e.clientX-p[0],dy=e.clientY-p[1],mx=Math.floor(wx(e.clientX)),my=Math.floor(wy(e.clientY));
 if(drag.k=='pan'){if(!drag.m&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>7){drag.m=1;hold=null}if(drag.m){cx-=dx/Z;cy-=dy/Z;moved=true}}
 if(drag.k=='erase')remove(at(mx,my));
 if(drag.k=='box'){box[2]=mx;box[3]=my}
 if(drag.k=='build'){const b=B[tool];if(!b)return;const[x,y]=cell(b.s);if(b.g=='belt')beltTo(x,y);else if(LINE.has(b.g)){let[lx,ly]=drag.last,n=0;while((lx!=x||ly!=y)&&n++<80){if(Math.abs(x-lx)>=Math.abs(y-ly))lx+=Math.sign(x-lx);else ly+=Math.sign(y-ly);place(tool,lx,ly,0,null,why(tool,lx,ly,0)?1:'cost')}drag.last=[lx,ly]}else if(b.g!='under'&&b.g!='upipe'&&(x!=drag.last[0]||y!=drag.last[1])){const X=Math.abs(x-drag.last[0]),Y=Math.abs(y-drag.last[1]),st=b.g=='pole'?b.reach-(b.s>1?2:1):b.s;if(Math.max(X,Y)>=st&&!why(tool,x,y,dir)&&place(tool,x,y,dir,null,'cost'))drag.last=[x,y]}}
 p[0]=e.clientX;p[1]=e.clientY});
function up(e){if(!ptr.delete(e.pointerId))return;const d=drag;if(ptr.size)return;drag=null;
 if(d&&d.k=='pan'&&!d.m&&e.type=='pointerup'){const o=at(Math.floor(wx(e.clientX)),Math.floor(wy(e.clientY)));if(o)select(o);else if(!hold||mineP<.3)closeSide()}
 hold=null;
 if(d&&d.k=='box'&&box&&e.type=='pointerup'){const[a,b,c,q]=boxR(),S=new Set();for(let y=b;y<=q;y++)for(let x=a;x<=c;x++){const o=at(x,y);if(o&&o.g!='hub'&&o.g!='ship')S.add(o)}
  if(tool=='del'){openGroup();for(const o of S)remove(o,1);if(S.size)beep(160,.1,'triangle',.07)}
  else if(S.size)clipOf(S)}
 box=null;closeGroup();if(e.pointerType=='touch')mouse.in=false}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',()=>{if(!drag)mouse.in=false});
function zoom(f,x,y){const a=wx(x),b=wy(y);Z=clamp(Z*f,9,92);cx+=a-wx(x);cy+=b-wy(y)}
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-120,120)*.0018),e.clientX,e.clientY)},{passive:false});
addEventListener('keydown',e=>{if(menuOn&&$('loader'))return;if(menuOn&&e.target.tagName!='TEXTAREA'){menuKey(e);return}if(/TEXTAREA|INPUT/.test(e.target.tagName))return;const k=e.key.toLowerCase();
 if(k=='v'&&car&&mode=='ground'){if(!e.repeat)rideView();return}if((mode!='ground'||car)&&/^[rxcvqz]$/.test(k)&&(k!='v'||car))return;if((e.ctrlKey||e.metaKey)&&k=='z'){e.preventDefault();doUndo();return}if((e.ctrlKey||e.metaKey)&&k!='c')return;keys[k]=true;if(e.repeat)return;
 if(k=='r'){if(gunSel&&mode=='ground')reload();else rotate(e.shiftKey?-1:1)}else if(k=='x'||k=='delete')setTool('del');else if(k=='c'){e.preventDefault();setTool('copy')}else if(k=='v'&&clip&&mode=='ground')setTool('paste');
 else if(k=='q'){const o=mode!='ground'?null:fp?(aim&&aim.e):at(Math.floor(wx(mouse.x)),Math.floor(wy(mouse.y)));if(gunSel)hold_(null);else if(tool)setTool(tool);else if(o&&B[o.t].c&&unlocked.has(o.t)){tool=o.t;dir=o.d;ui(1)}}
 else if(k=='escape'&&!tool&&!tab&&!pend&&!corner)openMenu();else if(k=='escape'){if(pend||corner)pend=corner=null;else tool=null;closeSide();ui(1)}else if(mode!='ground'){flightKey(/^Digit/.test(e.code)?e.code[5]:k)}else if(k=='m')setView(!fp);else if(k=='tab'){e.preventDefault();locked?unlock():lock()}else if(k=='f'&&fp){const ru=nearRuin(),nv=nearVeh();if(car)exitVeh();else if(tab=='ent'&&locked)unlock();else if(ru)loot(ru);else if(nv)enterVeh(nv);else if(nearShip())board();else if(tab){closeSide();lock()}else{aim=findAim();if(aim&&aim.e)select(aim.e)}}else if(k=='p')setSpeed(speed?0:1);else if(k=='i')openTab('inv');else if(k=='j')summon();else if(k=='l')openTab('fleet');else if(k=='g')nextCat();else if(k=='k')openTab('arms');else if(k=='b')rebuildLost();else if(k=='n')ACT.dockmenu(),ui(1);else if(k=='e')openTab('craft');else if(k=='u')openTab('up');else if(k=='t')openTab('stats');else if(k=='h')openTab('help');
 else if(/^Digit\d$/.test(e.code))slotKeyed((+e.code[5]+9)%10);
 if(k==' '&&e.target.tagName!='BUTTON'||k.startsWith('arrow'))e.preventDefault()});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
const mini=$('mini'),mg=mini.getContext('2d');let mdown=false;
const mgo=e=>{if(fp)return;const r=mini.getBoundingClientRect();cx=clamp((e.clientX-r.left)/r.width*N,0,N);cy=clamp((e.clientY-r.top)/r.height*N,0,N);moved=true};
mini.addEventListener('pointerdown',e=>{mdown=true;mini.setPointerCapture(e.pointerId);mgo(e)});mini.addEventListener('pointermove',e=>mdown&&mgo(e));mini.addEventListener('pointerup',()=>mdown=false);
let mbase=null;
function drawMini(){if(!mbase){mbase=document.createElement('canvas');mbase.width=mbase.height=N;const q=mbase.getContext('2d');for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;const G=PC().rgb;q.fillStyle=ore[i]?I[ORE[ore[i]]][1]:`rgb(${water[i]?G[6]:G[1]})`;q.fillRect(x,y,1,1)}}
 mg.imageSmoothingEnabled=false;mg.drawImage(mbase,0,0,512,512);for(const e of ents){mg.fillStyle=e.g=='hub'||e.g=='ship'?'#d9472b':e.l?'#4b3a4f':'#fff4e2';mg.fillRect(e.x*2,e.y*2,e.s*2,e.s*2)}
 for(const f of foes){if(f.d.calm)continue;mg.fillStyle=f.k=='hive'?'#c98aff':'#ff3c28';const s=f.k=='hive'?12:6;mg.beginPath();mg.arc(f.x*2,f.z*2,s,0,7);mg.fill()}for(const s of cur&&cur.sites||[])if(s.k=='ruin'&&!s.done){mg.fillStyle='#7dfff0';mg.fillRect(s.x*2-6,s.y*2-6,12,12)}
 if(fp){mg.save();mg.translate(P.x*2,P.z*2);mg.rotate(-P.yaw);mg.scale(1.9,1.9);mg.beginPath();mg.moveTo(0,-15);mg.lineTo(10,11);mg.lineTo(0,5);mg.lineTo(-10,11);mg.closePath();mg.fillStyle='#ffd257';mg.fill();mg.lineWidth=2.5;mg.strokeStyle='#35263c';mg.stroke();mg.restore();return}
 mg.strokeStyle='#fff';mg.lineWidth=3;mg.strokeRect(wx(0)*2,wy(0)*2,W/Z*2,HH/Z*2)}

// ───────── Sound ─────────
let ac=null,mute=false;function audio(){if(!ac&&!mute)try{ac=new(window.AudioContext||webkitAudioContext)();auInit()}catch{}if(ac&&ac.state=='suspended'&&!mute)ac.resume().catch(()=>{})}
function beep(f,t,w='sine',v=.06,at_=0){if(!ac||mute||!opts.vol)return;v*=opts.vol*2;const o=ac.createOscillator(),q=ac.createGain(),n=ac.currentTime+at_;o.type=w;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(f*.7,n+t);q.gain.setValueAtTime(v,n);q.gain.exponentialRampToValueAtTime(.0001,n+t);o.connect(q).connect(auOut());o.start(n);o.stop(n+t)}
