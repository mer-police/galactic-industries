"use strict";
// ───────── World generation ─────────
let seed=7,pid=0,ore=new Uint8Array(N*N),water=new Uint8Array(N*N),patches=[];
const hash=(x,y,s=0)=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul((seed+s*101)|0,1274126177);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const noise=(x,y,s)=>{const a=Math.floor(x),b=Math.floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);
 const p=hash(a,b,s),q=hash(a+1,b,s),r=hash(a,b+1,s),t=hash(a+1,b+1,s);return p+(q-p)*u+(r-p)*v+(p-q-r+t)*u*v};
const fbm=(x,y,s)=>noise(x,y,s)*.6+noise(x*2.1,y*2.1,s+1)*.27+noise(x*4.3,y*4.3,s+2)*.13;
const wet=(x,y)=>fbm((x-OFF)/17,(y-OFF)/17,9)-.63+PL[pid].wet-Math.max(0,1-Math.hypot(x-H-2,y-H-2)/34)*.5-Math.max(0,1-Math.hypot(x-H-30,y-H+20)/18)*.6;
function genWorld(){terr3=true;mbase=null;
 ore.fill(0);water.fill(0);chunks.clear();
 patches=PL[pid].patches.map(p=>[p[0],p[1]+H,p[2]+H,p[3]]);
 for(let i=0,k=0;i<400&&k<22;i++){const x=OFF+6+hash(i,1,20)*(N0-12),y=OFF+6+hash(i,2,20)*(N0-12),r=4+hash(i,3,20)*4;
  if(Math.hypot(x-H,y-H)<30||patches.some(p=>Math.hypot(p[1]-x,p[2]-y)<p[3]+r+4))continue;patches.push([PL[pid].ores[Math.floor(hash(i,4,20)*PL[pid].ores.length)],x,y,r]);k++}
 for(let i=0,k=0;i<900&&k<44;i++){const x=O2+8+hash(i,1,24)*(N2-16),y=O2+8+hash(i,2,24)*(N2-16),r=5+hash(i,3,24)*5;if(x>OFF-4&&x<OFF+N0+4&&y>OFF-4&&y<OFF+N0+4||patches.some(p=>Math.hypot(p[1]-x,p[2]-y)<p[3]+r+6))continue;patches.push([PL[pid].ores[Math.floor(hash(i,4,24)*PL[pid].ores.length)],x,y,r]);k++}
 for(let y=O2;y<O2+N2;y++)for(let x=O2;x<O2+N2;x++){const i=y*N+x;
  for(const p of patches){const d=Math.hypot(x-p[1],y-p[2]);if(d<p[3]*1.3&&d<p[3]*(.72+.5*noise((x-OFF)/2.3,(y-OFF)/2.3,p[0]+30)))ore[i]=p[0]}
  if(!ore[i]&&!(Math.abs(x-H-9)<8&&Math.abs(y-H-9)<8)&&wet(x+.5,y+.5)>0)water[i]=1}
 // later additions go on free ground only, so older factories keep their ore
 for(const p of PL[pid].extra||[]){const X=p[1]+H,Y=p[2]+H;patches.push([p[0],X,Y,p[3]]);for(let y=Math.floor(Y-6);y<Y+7;y++)for(let x=Math.floor(X-6);x<X+7;x++){const i=y*N+x,d=Math.hypot(x-X,y-Y);if(!ore[i]&&d<p[3]*(.75+.4*noise((x-OFF)/2.3,(y-OFF)/2.3,p[0]+30))){ore[i]=p[0];water[i]=0}}}
 genFar();
}

// ───────── State ─────────
let grid=new Array(N*N).fill(null),ents=[],store={},ms=0,tech={},queue=[],qp=0,time=0,tick=0,dirty=true,nets=[],hub=null,won=false,step=0,moved=false,looked=false,speed=1,made={};
let stats=[],unlocked=new Set(BASE0);
const at=(x,y)=>x<0||y<0||x>=N||y>=N?null:grid[y*N+x];
const newStat=()=>({p:{},c:{}});
const prod=(i,n=1)=>{stats[0].p[i]=(stats[0].p[i]||0)+n;made[i]=(made[i]||0)+n},cons=(i,n=1)=>{stats[0].c[i]=(stats[0].c[i]||0)+n};
// Materials: a planet's Hub storage plus the backpack you carry. Spending empties the Hub first.
let inv={};const PACK=1500;let HOLD=3000;
const sum=o=>{let n=0;for(const k in o)n+=o[k];return n};
const give=(i,n=1)=>{const s=hub?store:inv;s[i]=(s[i]||0)+n};
const av=k=>(hub?store[k]||0:0)+(inv[k]||0);
const pay1=(k,n)=>{const a=hub?Math.min(store[k]||0,n):0;if(a)store[k]-=a;if(n>a)inv[k]=(inv[k]||0)-(n-a)};
const has=c=>Object.keys(c).every(k=>av(k)>=c[k]);
const pay=c=>{for(const k in c)pay1(k,c[k])};
const lvl=k=>1+(tech[k]||0)*(k=='arm'?.25:.2);
function recalcUnlock(){unlocked=new Set(BASE0);for(let i=0;i<(sand?MS.length:ms);i++)MS[i][2].forEach(u=>unlocked.add(u))}

function mk(t,x,y,d,extra){
 const b=B[t],e={t,x,y,d,b,g:b.g,s:b.s,ph:hash(x,y,5)};
 if(b.g=='belt'||b.g=='under'){e.l=[[],[]];e.len=1;e.curve=-1}
 if(b.g=='split'){e.q=[[],[]];e.rr=0}
 if(b.g=='ins'){e.a=0;e.h=null}
 if(['furn','asm','gen','chest','port','chem','reactor','turret','fturret','tstop','fusion','terra','bench'].includes(b.g)){e.inv={};e.on=0;e.out=null;e.pr=0;e.run=false;e.c=0;e.f=0}
 if(b.g=='drill'){e.pr=0}
 if(['drill','furn','asm','chem'].includes(b.g))e.clk=1;
 return Object.assign(e,extra||{})}
function setCells(e,v){for(let j=0;j<e.s;j++)for(let i=0;i<e.s;i++)grid[(e.y+j)*N+e.x+i]=v}
function addEnt(e){flowBad=true;if(e.g=='hub')hub=e;setCells(e,e);ents.push(e);dirty=true;return e}
function dropEnt(e){flowBad=true;setCells(e,null);const i=ents.indexOf(e);if(i>=0)ents.splice(i,1);dirty=true;if(sel===e)closeSide()}
function contents(e){const o={};const add=(i,n)=>{if(i&&n)o[i]=(o[i]||0)+n};if(e.dr)add(e.dr.i,e.dr.n);if(e.tr)for(const k in e.tr.load)add(k,e.tr.load[k]);
 if(e.l)e.l.forEach(a=>a.forEach(i=>add(i.i,1)));if(e.q)e.q.forEach(a=>a.forEach(i=>add(i,1)));if(e.h)add(e.h,1);
 if(e.inv)for(const k in e.inv)add(k,e.inv[k]);if(e.out)add(e.out,e.on);if(e.c)add('coal',e.c);return o}
const KEYS=['m','rec','flt','inv','out','on','c','f','pr','run','h','a','clk','q','link','dr','ff','fv','en','heat','scr','hp','sh','rd','tr','rule','up','dn'];
function pack(e,cfg){const o={t:e.t,x:e.x,y:e.y,d:e.d};for(const k of cfg?['m','rec','flt','clk','rule','up','dn']:KEYS)if(e[k]!=null&&e[k]!==false&&e[k]!==0)o[k]=typeof e[k]=='number'?+e[k].toFixed(3):e[k];
 if(cfg&&e.g=='furn')delete o.rec;if(!cfg&&e.l&&(e.l[0].length||e.l[1].length))o.l=e.l.map(a=>a.map(i=>[i.i,+i.p.toFixed(3)]));return JSON.parse(JSON.stringify(o))}
function unpack(o){const x={};for(const k of KEYS)if(o[k]!=null)x[k]=o[k];if(o.l)x.l=o.l.map(a=>a.filter(i=>I[i[0]]).map(i=>({i:i[0],p:i[1],t:0})));return mk(o.t,o.x,o.y,o.d,x)}

// ───────── Building ─────────
function why(t,x,y,d){const b=B[t];let old=null,anyOre=false,seep=0;
 for(let j=0;j<b.s;j++)for(let i=0;i<b.s;i++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=N||Y>=N)return'Off the map';
  if(water[Y*N+X])return water[Y*N+X]==2?'Cannot build on a cliff':water[Y*N+X]==3?'Cannot build on a cave mouth':'Cannot build on water';if(ore[Y*N+X]){if(ore[Y*N+X]==10)seep++;else anyOre=true}const g=at(X,Y);if(g){if(old&&old!==g)return'Something is in the way';old=g}}
 if(old){const swap=old.g==b.g||(['belt','under','split'].includes(old.g)&&['belt','under','split'].includes(b.g));
  if(!swap||old.x!=x||old.y!=y||old.s!=b.s)return'Something is in the way';if(old.t==t&&(old.d==d||['asm','furn','pole','chest','gen','solar','pipe','tank','pump','well','gasgen','accu','turbine','port','pad','turret','fturret','fence','gate','mine','lamp','tower','repair','shield','track','tstop','robo','elev','fusion','terra'].includes(b.g)))return'same'}
 if(cur&&cur.sites&&cur.sites.some(s=>(s.k!='hive'||s.hp>0)&&!(s.k=='cache'&&s.done)&&Math.abs(x+b.s/2-s.x-.5)<3.2+b.s/2&&Math.abs(y+b.s/2-s.y-.5)<3.2+b.s/2))return'An alien structure is in the way';
 if(b.g=='hub'&&hub)return'This planet already has a hub';if(b.g=='terra'&&!pid)return PL[0].n+' is alive already. Terraform another world';if(b.g=='drill'&&!anyOre)return seep?'Oil needs an oil well, not a drill':'Drills must sit on ore';if(b.g=='well'&&!seep)return'Oil wells must sit on an oil seep';
 if(b.g=='pump'){if(PL[pid].liquid.hurt)return'There is no water here, only lava';if(![0,1,2,3].some(k=>{const X=x+DX[k],Y=y+DY[k];return X>=0&&Y>=0&&X<N&&Y<N&&water[Y*N+X]==1}))return'Pumps must touch water'}
 return null}
let group=null,undo=[];
const openGroup=()=>{group=[]},closeGroup=()=>{if(group&&group.length){undo.push(group);if(undo.length>60)undo.shift()}group=null};
function tunnelMode(x,y,d){for(let k=1;k<=5;k++){const e=at(x-DX[d]*k,y-DY[d]*k);if(e&&e.g=='under'&&e.d==d)return e.m?0:1}return 0}
let lastWarn=0;
function warn(s){if(performance.now()-lastWarn>900){lastWarn=performance.now();toast(s);beep(140,.08,'square',.04)}}
function place(t,x,y,d,cfg,quiet){
 const w=why(t,x,y,d);if(w){if(!quiet&&w!='same')warn(w);return false}
 const b=B[t],old=at(x,y);if(t=='upipe'&&!cfg)d=upDir(x,y,d);
 if(!sand&&!has(b.c)&&!(old&&old.t==t)){if(!quiet||quiet=='cost'){const k=Object.keys(b.c).find(k=>av(k)<b.c[k]);warn(`Need ${b.c[k]-av(k)} more ${I[k][0].toLowerCase()} for ${b.n.toLowerCase()}`)}return false}
 let ex={},was=null;
 if(old){was=pack(old);if(old.g==b.g){for(const k of ['rec','flt','clk','inv','out','on','c','f','pr','run','l','q','ff','fv'])if(old[k]!=null)ex[k]=old[k]}else for(const[k,n]of Object.entries(contents(old)))give(k,n);
  if(old.g=='under'&&b.g=='under')ex.l=[[],[]];
  const keep=sel===old;if(!sand)for(const k in old.b.c)give(k,old.b.c[k]);dropEnt(old);if(keep)sel=null}
 if(!sand)pay(b.c);
 if(cfg)for(const k of ['rec','flt','clk','m','rule','up','dn'])if(cfg[k]!=null)ex[k]=cfg[k];
 if(b.g=='under'&&ex.m==null)ex.m=tunnelMode(x,y,d);
 const e=addEnt(mk(t,x,y,d,ex));if(group)group.push({add:[x,y],rem:was});
 if(!quiet||quiet=='cost')beep(280+b.s*-40,.05,'triangle',.07);puff(x+b.s/2,y+b.s/2,b.s);return e}
function remove(e,quiet){if(!e||e.g=='hub'||e.g=='ship')return;const p=pack(e);for(const[k,n]of Object.entries(contents(e)))give(k,n);if(!sand)for(const k in e.b.c)give(k,e.b.c[k]);
 dropEnt(e);if(group)group.push({rem:p});if(!quiet)beep(180,.06,'triangle',.06);puff(e.x+e.s/2,e.y+e.s/2,e.s)}
function doUndo(){const g=undo.pop();if(!g){warn('Nothing to undo');return}
 for(const a of g.reverse()){if(a.add)remove(at(a.add[0],a.add[1]),1);if(a.rem)place(a.rem.t,a.rem.x,a.rem.y,a.rem.d,a.rem,'cost')}}

// ───────── Topology: belts, tunnels, power networks ─────────
function feeds(n,dir){if(!n)return false;if(n.g=='belt')return n.d==dir;if(n.g=='under')return !!n.m&&n.d==dir;if(n.g=='split')return dir!=(n.d+2)%4;return false}
function rebuild(){dirty=false;topo++;stat3=true;syncShared(ents);buildFluids();
 for(const e of ents){
  if(e.g=='belt'){const d=e.d,b=feeds(at(e.x-DX[d],e.y-DY[d]),d),r=(d+1)%4,l=(d+3)%4,
    fl=feeds(at(e.x-DX[r],e.y-DY[r]),r),fr=feeds(at(e.x-DX[l],e.y-DY[l]),l);
   e.curve=!b&&fl!=fr?(fl?r:l):-1;e.nx=at(e.x+DX[d],e.y+DY[d])}
  if(e.g=='under'){e.pair=null;if(!e.m){let L=.5;e.nx=null;for(let k=1;k<=5;k++){const o=at(e.x+DX[e.d]*k,e.y+DY[e.d]*k);if(o&&o.g=='under'&&o.d==e.d){if(o.m){e.pair=o;L=k+1;e.nx=at(o.x+DX[e.d],o.y+DY[e.d])}break}}
    e.len=L;e.l=e.l.map(a=>a.filter(i=>i.p<=L||(give(i.i),false)))}}
  if(e.g=='ins'){const r=e.b.r;e.src=at(e.x-DX[e.d]*r,e.y-DY[e.d]*r);e.dst=at(e.x+DX[e.d]*r,e.y+DY[e.d]*r)}
  if(e.g=='drill'){const c={};for(let j=0;j<2;j++)for(let i=0;i<2;i++){const o=ore[(e.y+j)*N+e.x+i];if(o&&o!=10)c[o]=(c[o]||0)+1}
   const k=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];e.ore=ORE[k]||null;e.n=c[k]||0;const o=chute(e);e.nx=at(o[0],o[1])}}
 for(const e of ents)if(e.g=='under'&&!e.m&&e.pair)e.pair.pair=e;
 const P=ents.filter(e=>e.g=='pole'||e.g=='hub'),par=P.map((_,i)=>i),find=i=>par[i]==i?i:par[i]=find(par[i]),E=[];
 const C=e=>[e.x+e.s/2,e.y+e.s/2];
 const Q=24,sq=new Map(),qk=(x,y)=>(x/Q|0)+(y/Q|0)*64;P.forEach((p,i)=>{const c=C(p),k=qk(c[0],c[1]),L=sq.get(k);L?L.push(i):sq.set(k,[i])});
 const about=(x,y,r)=>{const o=[];for(let j=Math.max(0,(y-r)/Q|0);j<=((y+r)/Q|0);j++)for(let i=Math.max(0,(x-r)/Q|0);i<=((x+r)/Q|0);i++){const L=sq.get(i+j*64);if(L)for(const q of L)o.push(q)}return o};
 for(let i=0;i<P.length;i++){const a=C(P[i]),ri=P[i].b.reach;for(const j of about(a[0],a[1],Math.max(12,ri))){if(j>=i)continue;const b=C(P[j]),d=Math.hypot(a[0]-b[0],a[1]-b[1]);
  if(d<=(P[i].g=='hub'||P[j].g=='hub'?Math.max(12,Math.min(ri,P[j].b.reach)):Math.min(ri,P[j].b.reach)))E.push([d,i,j])}}
 const covM=Math.max(0,...P.map(p=>p.b.cov+p.s/2));
 E.sort((a,b)=>a[0]-b[0]);wires=[];for(const[,i,j]of E)if(find(i)!=find(j)){par[find(i)]=find(j);wires.push([P[i],P[j]])}
 const map={};nets=[];P.forEach((p,i)=>{const r=find(i);if(!map[r]){map[r]={sup:0,dem:0,base:0,ratio:1,load:0,ld:0,ls:0,bat:0,nb:0,flow:0};nets.push(map[r])}p.net=map[r];if(p.g=='hub')map[r].base+=500});
 for(const e of ents)if(e.b.kw||e.b.out&&e.g!='hub'||e.g=='accu'){const o=e.net;e.net=null;for(const k of about(e.x+e.s/2,e.y+e.s/2,covM+e.s).sort((a,b)=>a-b)){const p=P[k],c=p.b.cov;if(e.x<p.x+p.s+c&&e.x+e.s>p.x-c&&e.y<p.y+p.s+c&&e.y+e.s>p.y-c){e.net=p.net;break}}
  if(e.net&&o&&!e.net.seen){e.net.seen=1;e.net.ratio=o.ratio;e.net.dem=o.ld;e.net.sup=o.ls-e.net.base;e.net.load=o.load}
  if(e.g=='accu'&&e.net){e.net.nb++;e.net.bat+=e.en||0}}
}
const chute=e=>[[e.x,e.y-1],[e.x+2,e.y],[e.x+1,e.y+2],[e.x-1,e.y+1]][e.d];
