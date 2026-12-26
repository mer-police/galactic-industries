"use strict";
// ───────── Fluids, chemistry, batteries and nuclear power ─────────
// Connected pipes and tanks form one network holding one fluid. Machines touch networks through their sides;
// a machine that makes a fluid pushes it out of its front and draws from the other three sides.
const FCAP={pipe:100,upipe:200,tank:8000},isF=e=>!!e&&(e.g=='pipe'||e.g=='upipe'||e.g=='tank');
const FMACH=new Set(['pump','well','chem','gasgen','reactor','turbine','fturret','terra']);
const DIRS=new Set(['drill','split','ins','under','chem','reactor','upipe']);
const ACCU=20000,ROD=240,SCRAM=60;
let fnets=[];
const backOf=u=>at(u.x-DX[u.d],u.y-DY[u.d]);
function edge(e){const L=[];for(let i=0;i<e.s;i++)L.push([e.x+i,e.y-1,0],[e.x+e.s,e.y+i,1],[e.x+i,e.y+e.s,2],[e.x-1,e.y+i,3]);return L}
const joins=(n,e)=>isF(n)&&(n.g!='upipe'||backOf(n)===e);
function upDir(x,y,d){for(let k=1;k<=8;k++){const o=at(x-DX[d]*k,y-DY[d]*k);if(o&&o.g=='upipe')return o.d==d&&!o.pair?(d+2)%4:d}return d}
// write shared amounts back to each piece, so building, removing and saving never lose track of them
function syncShared(L){for(const e of L){if(e.fn){e.fv=e.fn.cap?e.fn.v*FCAP[e.g]/e.fn.cap:0;e.ff=e.fv>1e-6?e.fn.f:null}if(e.g=='accu'&&e.net&&e.net.nb)e.en=e.net.bat/e.net.nb}}
function buildFluids(){const F_=ents.filter(isF),id=new Map(F_.map((e,i)=>[e,i])),par=F_.map((_,i)=>i),find=i=>{while(par[i]!=i)i=par[i]=par[par[i]];return i},un=(a,b)=>{par[find(id.get(a))]=find(id.get(b))};
 for(const e of F_)if(e.g=='upipe'){e.pair=null;for(let k=1;k<=8;k++){const o=at(e.x+DX[e.d]*k,e.y+DY[e.d]*k);if(o&&o.g=='upipe'){if(o.d==(e.d+2)%4){e.pair=o;un(e,o)}break}}}
 for(const e of F_){e.cn=[];for(const[x,y,d]of edge(e)){if(e.g=='upipe'&&d!=(e.d+2)%4)continue;const n=at(x,y);if(!n)continue;if(joins(n,e)){un(e,n);e.cn.push(d)}else if(FMACH.has(n.g))e.cn.push(d)}}
 const M={};fnets=[];let lost=false;const by={};
 for(const e of F_){const r=find(id.get(e));let n=M[r];if(!n){n=M[r]={f:null,v:0,cap:0};by[r]={};fnets.push(n)}n.cap+=FCAP[e.g];if(e.ff&&e.fv>0&&FL.has(e.ff))by[r][e.ff]=(by[r][e.ff]||0)+e.fv;e.fn=n}
 for(const r in M){const b=by[r],k=Object.keys(b).sort((a,c)=>b[c]-b[a]);if(k.length){M[r].f=k[0];M[r].v=Math.min(M[r].cap,b[k[0]]);if(k.length>1&&b[k[1]]>1)lost=true}}
 if(lost&&typeof toast=='function'&&worlds.length&&mode=='ground')toast('Two fluids met in one pipe. The smaller amount was lost.');
 for(const e of ents)if(FMACH.has(e.g)){const a=new Set(),o=new Set();for(const[x,y,d]of edge(e)){const n=at(x,y);if(!joins(n,e))continue;((e.g=='chem'&&e.rec&&FL.has(e.rec)||e.g=='reactor')&&d==e.d?o:a).add(n.fn)}
  e.fin=[...a];e.fo=e.g=='pump'||e.g=='well'?[...a]:[...o];
  if(e.g=='well'){e.n=0;for(let j=0;j<3;j++)for(let i=0;i<3;i++)if(ore[(e.y+j)*N+e.x+i]==10)e.n++}}}
const fHas=(L,f)=>{let v=0;if(L)for(const n of L)if(n.f==f)v+=n.v;return v};
const fRoom=(L,f)=>{let v=0;if(L)for(const n of L)if(n.f==f||!n.f||n.v<=1e-6)v+=n.cap-n.v;return v};
function fTake(L,f,q){let g=0;for(const n of L)if(n.f==f&&g<q){const t=Math.min(n.v,q-g);n.v-=t;g+=t;if(n.v<=1e-6){n.v=0;n.f=null}}return g}
function fPut(L,f,q){let g=0;if(!L)return 0;for(const pass_ of[0,1])for(const n of L){if(g>=q)break;if(n.v<=1e-6){n.v=0;n.f=null}if(pass_?n.f:n.f!=f)continue;const t=Math.min(n.cap-n.v,q-g);if(t>0){n.f=f;n.v+=t;g+=t}}return g}
function stepFluid(e,dt){e.act=0;switch(e.g){
 case'pump':case'well':{const f=e.g=='pump'?'water':'crude',q=(e.g=='pump'?30:1.5*e.n*lvl('mine'))*dt;if(!q||fRoom(e.fo,f)<q)return;const g=fPut(e.fo,f,q*use(e,e.b.kw));if(g>0){prod(f,g);e.act=1;e.spin=(e.spin||0)+dt*2}return}
 case'chem':{const r=e.rec&&R[e.rec];if(!r)return;const fl=FL.has(e.rec),fi=r[4]||{};
  if(!e.run){if(!fl&&(e.on>=10+r[0]*2||(e.on&&e.out!=outI(e.rec))))return;for(const i in r[2])if((e.inv[i]||0)<r[2][i])return;for(const i in fi)if(fHas(e.fin,i)<fi[i])return;if(fl&&fRoom(e.fo,e.rec)<r[0])return;
   for(const i in r[2]){e.inv[i]-=r[2][i];cons(i,r[2][i])}for(const i in fi){fTake(e.fin,i,fi[i]);cons(i,fi[i])}e.run=true}
  if(e.pr<1){const v=dt*e.clk*lvl('build')*use(e,e.b.kw*Math.pow(e.clk,1.6));if(!v)return;e.act=1;e.spin=(e.spin||0)+v;e.pr+=v/r[1]}
  if(e.pr>=1){if(fl){if(fRoom(e.fo,e.rec)<r[0]){e.pr=1;return}fPut(e.fo,e.rec,r[0])}else{e.out=outI(e.rec);e.on+=r[0]}prod(outI(e.rec),r[0]);e.pr=0;e.run=false}return}
 case'gasgen':case'turbine':{const f=e.g=='gasgen'?'petgas':'steam',q=e.g=='gasgen'?10:20;if(!e.net||fHas(e.fin,f)<q*dt)return;e.net.sup+=e.b.out;const g=fTake(e.fin,f,q*dt*e.net.load);if(g)cons(f,g);e.act=Math.max(.02,e.net.load);e.spin=(e.spin||0)+dt*(.4+e.net.load*5);return}
 case'reactor':{e.heat=e.heat||0;if(e.scr>0){e.scr-=dt;e.heat=Math.max(0,e.heat-dt*2);return}
  if(!(e.f>0)){e.heat=Math.max(0,e.heat-dt*3);if(!(e.inv.fuelrod>0)||e.on>=5)return;e.inv.fuelrod--;cons('fuelrod');e.f=ROD}
  const q=60*dt,room=fRoom(e.fo,'steam');if(room<q&&e.fo&&e.fo.length){e.heat=Math.max(0,e.heat-dt*3);return} // steam is full, so it idles
  const got=fTake(e.fin,'water',q);if(got)cons('water',got);const made_=fPut(e.fo,'steam',got);if(made_)prod('steam',made_);
  e.heat=clamp(e.heat+dt*(got<q*.6?5:-4),0,100);e.act=1;e.spin=(e.spin||0)+dt;e.f-=dt;if(e.f<=0){e.f=0;e.out='waste';e.on++;prod('waste')}
  if(e.heat>=100){e.scr=SCRAM;toast('A reactor overheated and shut itself down. It needs more water.');beep(110,.6,'sawtooth',.06)}}}}
// batteries: charge from spare power, cover shortfalls
function battery(n,dt){if(!n.nb||!dt)return 0;const most=400*n.nb,spare=n.ls-n.dem;if(spare>0){const c=Math.min(spare,most,(n.nb*ACCU-n.bat)/dt);n.bat+=c*dt;n.flow=c;return c}
 const d=Math.min(-spare,most,n.bat/dt);n.bat-=d*dt;n.ls+=d;n.flow=-d;return 0}
const missing=(e,f)=>`Needs ${I[f][0].toLowerCase()}. ${e.fin&&e.fin.length?'The pipe is short of it.':'Connect a pipe'+(DIRS.has(e.g)?' to any side but the front.':'.')}`;
function fluidStatus(e){switch(e.g){
 case'pipe':case'upipe':case'tank':{const n=e.fn;if(!n)return null;if(e.g=='upipe'&&!e.pair)return['Place the other end up to 8 tiles ahead'];return[n.f?`${I[n.f][0]}, ${fmt(n.v)} of ${fmt(n.cap)} in this network`:`Empty. This network holds ${fmt(n.cap)}`]}
 case'pump':return e.fo&&e.fo.length?[e.act?'Pumping 30 water a second':'The pipe is full']:['Connect a pipe to any side'];
 case'well':return e.fo&&e.fo.length?[e.act?`Pumping ${(1.5*e.n*lvl('mine')).toFixed(1)} oil a second`:'The pipe is full']:['Connect a pipe to any side'];
 case'chem':{const r=e.rec&&R[e.rec];if(!r)return['Pick a recipe','!'];if(e.act)return['Working'];const fi=r[4]||{};if(FL.has(e.rec)&&!(e.fo&&e.fo.length))return['Connect a pipe to the front for the output'];if(e.pr>=1||FL.has(e.rec)&&fRoom(e.fo,e.rec)<r[0])return['The output pipe is full or holds another fluid'];if(e.on>=10)return['Output is full. Take items out with an inserter.'];if(!e.run)for(const f in fi)if(fHas(e.fin,f)<fi[f])return[missing(e,f)];return['Waiting for ingredients']}
 case'gasgen':case'turbine':{const f=e.g=='gasgen'?'petgas':'steam';return e.net?(e.act?[`Running at ${Math.round(e.net.load*100)}% load`]:[missing(e,f)]):['Not connected. Put a power pole within range.','p']}
 case'accu':return e.net?[`${Math.round(100*e.net.bat/(e.net.nb*ACCU))}% charged. ${e.net.flow>1?'Charging':e.net.flow<-1?'Discharging':'Holding'}`]:['Not connected. Put a power pole within range.','p'];
 case'reactor':if(e.scr>0)return[`Overheated. Restarting in ${Math.ceil(e.scr)} s`,'!'];if(e.on>=5)return['Full of spent fuel. Take it out with an inserter.','!'];if(!(e.f>0)&&!(e.inv.fuelrod>0))return['Needs fuel rods'];if(e.heat>25)return[`Running hot, ${Math.round(e.heat)}%. It needs more water.`,'!'];return[e.act?'Running, 60 steam a second':'Steam is full, so it is idling']}return null}
function fluidPanel(e){let h='';if(isF(e)&&e.fn){const n=e.fn;h+=`<div class="row">${n.f?img(n.f):''}<div><b>${n.f?I[n.f][0]:'Empty'}</b><div class="bar"><i style="width:${Math.round(100*n.v/n.cap)}%;background:${n.f?I[n.f][1]:'#ccc'}"></i></div></div><b>${fmt(n.v)}</b></div><div class="btns"><button data-a="flush" ${n.v>0?'':'disabled'}>Empty this network</button></div>`}
 if(e.g=='chem'){const r=e.rec&&R[e.rec];if(r){const fi=r[4]||{};h+=`<div class="row">${img(e.rec)}<div><b>${I[e.rec][0]}${r[0]>1?' ×'+r[0]:''}</b><small>${Object.entries({...r[2],...fi}).map(([k,n])=>img(k)+n).join(' ')} takes ${(r[1]/(e.clk*lvl('build'))).toFixed(1)} s</small><div class="bar"><i style="width:${Math.round(e.pr*20)*5}%"></i></div></div></div>`;for(const k in r[2])h+=`<div class="row">${img(k)}<div>${I[k][0]} waiting</div><b>${e.inv[k]||0}</b></div>`;for(const k in fi)h+=`<div class="row">${img(k)}<div>${I[k][0]} in the pipe</div><b>${fmt(fHas(e.fin,k))}</b></div>`;if(!FL.has(e.rec))h+=`<div class="row">${img(e.rec)}<div>Finished</div><b>${e.on}</b>${e.on?'<button data-a="take">Take</button>':''}</div>`}
  h+='<p>Fluids it makes leave from the front, marked in yellow. Rotate it to turn the front.</p>'}
 if(e.g=='reactor')h+=`<div class="row">${img('fuelrod')}<div>Fuel rods<small>${e.f>0?`${Math.ceil(e.f)} s left in the core`:'Core is empty'}</small></div><b>${e.inv.fuelrod||0}</b><button data-a="rod" ${av('fuelrod')>=1&&(e.inv.fuelrod||0)<5?'':'disabled'}>Add 1</button></div><div class="row">${img('waste')}<div>Spent fuel, 5 at most</div><b>${e.on}</b>${e.on?'<button data-a="take">Take</button>':''}</div><div class="row"><div>Heat<div class="bar"><i style="width:${e.heat||0}%;background:#d9472b"></i></div></div><b>${Math.round(e.heat||0)}%</b></div><p>Uses 60 water a second (two pumps) and feeds three turbines from its front.</p>`;
 return h}
const FLUID_ACT={flush(){const n=sel.fn;n.v=0;n.f=null},rod(){pay1('fuelrod',1);sel.inv.fuelrod=(sel.inv.fuelrod||0)+1}};
