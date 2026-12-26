"use strict";
// ───────── Simulation ─────────
function insertAt(a,i,p){let k=0;while(k<a.length&&a[k].p>=p)k++;if(k>0&&a[k-1].p-p<GAP-1e-6)return false;if(k<a.length&&p-a[k].p<GAP-1e-6)return false;a.splice(k,0,{i,p,t:tick});return true}
function beltPut(b,i,dir,lane,carry){const rel=(dir-b.d+4)%4;
 if(b.g=='under'&&(b.m||rel))return false;if(rel==2)return false;
 if(!rel||b.curve==dir){const a=b.l[lane],L=a[a.length-1];if(L&&L.p<GAP-1e-6)return false;a.push({i,p:Math.max(0,Math.min(carry,L?L.p-GAP:b.len)),t:tick});return true}
 return insertAt(b.l[rel==1?0:1],i,.5)}
const need=(e,i)=>{const r=e.rec&&R[e.rec];return r?r[2][i]||0:0};
function accepts(e,i){if(!e)return false;switch(e.g){
 case'hub':case'belt':return true;case'ship':return !NET.guest&&ms>=SHIP_MS&&sum(hold3)<HOLD;
 case'port':return !!e.link&&sum(e.inv)<PORTCAP;
 case'chest':{let n=0;for(const k in e.inv)n+=e.inv[k];return n<400}
 case'gen':return i=='coal'&&e.c<10;
 case'furn':{if(i=='coal')return !e.b.kw&&e.c<5;const r=SMELT[i];if(!r||!(unlocked.has(r)))return false;
  if(e.rec!=r){if(e.run||e.on||Object.values(e.inv).some(n=>n))return false;return true}return(e.inv[i]||0)<R[r][2][i]*2+2}
 case'tstop':return !!e.link&&sum(e.inv)<TCAP;case'fusion':return i=='fuscell'&&(e.inv.fuscell||0)<5;case'terra':return i=='biomass'&&(e.inv.biomass||0)<40;
 case'turret':return i==e.b.ammo&&(e.inv[i]||0)<30;
 case'reactor':return i=='fuelrod'&&(e.inv.fuelrod||0)<5;
 case'chem':case'asm':{const n=need(e,i);return n>0&&(e.inv[i]||0)<n*2+Math.min(n,2)}}
 return false}
function put(e,i,n=1){if(e.g=='hub'){store[i]=(store[i]||0)+n;return}if(e.g=='ship'){hold3[i]=(hold3[i]||0)+n;return}if((e.g=='gen'||e.g=='furn')&&i=='coal'){e.c+=n;return}if(e.g=='furn')e.rec=SMELT[i];e.inv[i]=(e.inv[i]||0)+n}
function pass(t,i,dir,lane,carry){if(!t)return false;
 if(t.g=='belt'||t.g=='under')return beltPut(t,i,dir,lane,carry);
 if(t.g=='split'){if(dir!=t.d||t.q[lane].length>1)return false;t.q[lane].push(i);return true}
 if(accepts(t,i)){put(t,i);return true}return false}
function stepBelt(b,dt){const v=b.b.sp*dt,n=b.nx;
 for(let l=0;l<2;l++){const a=b.l[l];if(!a.length)continue;let lim=n?1e9:b.len-(b.len>=1?.12:0);
  if(n&&n.l&&!n.m){const rel=(b.d-n.d+4)%4;if(rel==2)lim=b.len-.12;else if(!rel||n.curve==b.d){const q=n.l[l],L=q[q.length-1];if(L&&L.p<GAP)lim=b.len+L.p-GAP}}
  for(let k=0;k<a.length;k++){const it=a[k];if(it.t==tick){lim=it.p-GAP;continue}
   let p=Math.min(it.p+v,Math.max(it.p,lim));
   if(k==0&&p>=b.len-1e-9&&n){if(pass(n,it.i,b.d,l,p-b.len)){a.shift();k--;lim=b.len+Math.max(0,p-b.len)-GAP;continue}p=Math.min(p,b.len)}
   it.p=p;lim=p-GAP}}}
function stepSplit(e){for(let l=0;l<2;l++){const i=e.q[l][0];if(!i)continue;const ds=e.flt?(i==e.flt?[e.d]:[(e.d+3)%4,(e.d+1)%4]):[e.d,(e.d+3)%4,(e.d+1)%4];
 for(let k=0;k<ds.length;k++){const d=ds[(e.rr+k)%ds.length];if(pass(at(e.x+DX[d],e.y+DY[d]),i,d,l,0)){e.q[l].shift();e.rr=(e.rr+k+1)%ds.length;break}}}}
function use(e,kw){if(!e.net)return 0;e.net.dem+=kw;return e.net.ratio}
function pick(e){const s=e.src,d=e.dst;if(!s||!d)return null;const ok=i=>(!e.flt||e.flt==i)&&accepts(d,i);
 if(s.g=='belt'){for(let l=0;l<2;l++){const a=s.l[l];for(let k=0;k<a.length;k++)if(a[k].p>.08&&ok(a[k].i))return a.splice(k,1)[0].i}return null}
 if((s.g=='port'||s.g=='tstop')&&s.link)return null;if(s.g=='chest'||s.g=='port'||s.g=='tstop'){for(const i in s.inv)if(s.inv[i]>0&&ok(i)){if(!--s.inv[i])delete s.inv[i];return i}return null}
 if(s.g=='ship'){if(NET.guest||d.g=='ship')return null;for(const i in hold3)if(hold3[i]>=1&&ok(i)){hold3[i]--;return i}return null}
 if(s.g=='hub')return e.flt&&d.g!='hub'&&store[e.flt]>0&&ok(e.flt)?(store[e.flt]--,e.flt):null;
 if(s.on>0&&ok(s.out)){s.on--;return s.out}return null}
function stepIns(e,dt){const idle=!e.h&&e.a==0;
 if(idle){if(!e.net)return;if((tick+((e.ph*4)|0))%4)return;const i=pick(e);if(!i)return;e.h=i}
 const v=use(e,e.b.kw)*dt*2*lvl('arm');
 if(e.h){e.a=Math.min(1,e.a+v);if(e.a>=1){const d=e.dst;if(!d)return;
   if(d.g=='belt'){const rel=(e.d-d.d+4)%4;if(insertAt(d.l[rel==3?0:1],e.h,.5))e.h=null}else if(accepts(d,e.h)){put(d,e.h);e.h=null}}}
 else e.a=Math.max(0,e.a-v)}
function stepMaker(e,dt){e.act=0;
 if(!e.run){const r=e.rec&&R[e.rec];if(!r||e.on>=10+r[0]*2||(e.on&&e.out!=outI(e.rec)))return;for(const i in r[2])if((e.inv[i]||0)<r[2][i])return;
  if(e.g=='furn'&&!e.b.kw&&e.f<=0&&!e.c)return;for(const i in r[2]){e.inv[i]-=r[2][i];cons(i,r[2][i])}e.run=true}
 let v=e.b.v*dt*(e.clk||1)*lvl(e.g=='furn'?'smelt':'build');
 if(e.b.kw)v*=use(e,e.b.kw*Math.pow(e.clk,1.6));else{if(e.f<=0){if(!e.c)return;e.c--;cons('coal');e.f=22}e.f-=dt*e.clk}
 if(!v)return;e.act=1;e.spin=(e.spin||0)+v;e.pr+=v/R[e.rec][1];
 if(e.pr>=1){e.pr=0;e.run=false;e.out=outI(e.rec);e.on+=R[e.rec][0];prod(e.out,R[e.rec][0])}}
function stepDrill(e,dt){e.act=0;if(!e.ore)return;
 if(e.pr>=1){if(pass(e.nx,e.ore,e.d,(e.alt=e.alt?0:1),0)){prod(e.ore);mineDrill(e);e.pr-=1}else return}
 const v=dt*.14*e.n*e.clk*lvl('mine')*use(e,e.b.kw*Math.pow(e.clk,1.6));if(v){e.act=1;e.spin=(e.spin||0)+dt*e.clk*2;e.pr+=v}}
let sb=0;
function sim(dt){tick++;time+=dt;
 if((sb+=dt)>5){sb=0;stats.unshift(newStat());stats.length=Math.min(stats.length,13)}
 stepWorld(dt);
 if(queue.length){const q=queue[0];qp+=dt/R[q][1];if(qp>=1){qp=0;queue.shift();const o=outI(q);inv[o]=(inv[o]||0)+R[q][0];prod(o,R[q][0])}}
 // factories on other planets keep running while you are away
 for(const w of worlds)if(w&&w!==cur&&w.ents.length>1){const c=cur;stash(c);enter(w);const s=stat3;stepWorld(dt);stat3=s;stash(w);enter(c)}
 simLogistics(dt);stepPirates(dt);terraWatch();shipFuel(dt)}
function stepWorld(dt){if(dirty)rebuild();const sunUp=daylight(pid)*PL[pid].solar;
 for(const n of nets){n.ls=n.sup+n.base;n.ld=n.dem;n.ratio=n.dem?Math.min(1,n.ls/n.dem):1;n.sup=n.sup||0;const ch=battery(n,dt);if(n.dem)n.ratio=Math.min(1,n.ls/n.dem);n.load=n.sup?clamp((n.dem+ch-n.base)/n.sup,0,1):0;n.sup=n.dem=0}
 for(const e of ents){if(e.rule&&RULED.has(e.g)&&ruleOff(e)){e.act=0;continue}switch(e.g){
  case'tstop':stepStop(e,dt);break;case'elev':stepElev(e,dt);break;case'fusion':stepFusion(e,dt);break;case'terra':stepTerra(e,dt);break;case'robo':e.pw=use(e,lost.length?e.b.kw:20);break;case'bench':stepBench(e,dt);break;
  case'belt':stepBelt(e,dt);break;case'under':if(!e.m)stepBelt(e,dt);break;case'split':stepSplit(e);break;case'ins':stepIns(e,dt);break;
  case'furn':case'asm':stepMaker(e,dt);break;case'drill':stepDrill(e,dt);break;
  case'pump':case'well':case'chem':case'gasgen':case'turbine':case'reactor':stepFluid(e,dt);break;
  case'turret':case'shield':case'repair':case'lamp':stepDefence(e,dt);break;
  case'port':stepPort(e,dt);break;case'pad':use(e,e.b.kw);break;
  case'solar':if(e.net)e.net.sup+=e.b.out*sunUp;break;
  case'gen':e.act=0;if(e.net){if(e.f<=0&&e.c>0){e.c--;cons('coal');e.f=1}if(e.f>0){e.net.sup+=e.b.out;e.f-=dt*.2*e.net.load;e.act=e.net.load;e.spin=(e.spin||0)+dt*(.3+e.net.load*2)}}}}}
