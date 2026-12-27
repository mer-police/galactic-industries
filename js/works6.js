"use strict";
// ───────── Works: pictures of every building for the menus, taken from the real models ─────────
{const f=init3;init3=function(){f();MAT.wk=wkMat()}}
{const f=useEnv;useEnv=function(k){f(k);if(WKM)WKM.envMapIntensity=k*1.05}}
const wT=(x,y,z,ry=0,rx=0,rz=0)=>M4(x,y,z,rx,ry,rz);
// what a building is put together from: [model, where, material, geometry]
const PARTS={
 belt:t=>[['rail'+t+'0'],['',null,MAT.belt[t],topG[0]]],under:()=>[['railunder0'],['',null,MAT.belt.under,topG[0]],['under0']],
 ins:t=>[[t],['arm'+(t=='lins'?2:1),wT(0,0,0,.5)]],drill:()=>[['drill'],['drlB']],
 furn:t=>t=='arc'?[['arc'],['',wT(0,1.505,0).multiply(new THREE.Matrix4().makeScale(1.02,1.1,1.02)),MAT.ion,geoC.ring]]:[['furn'],...[0,1,2,3].flatMap(i=>{const X=[0,1,0,-1][i],Z=[1,0,-1,0][i];return[['fcoal',wT(X*.8,.335,Z*.8,i*Math.PI/2)],['',wT(X*.79,.34,Z*.79,i*Math.PI/2),MAT.fire,geoC.ffire],['',wT(X*.81,.34,Z*.81,i*Math.PI/2).multiply(new THREE.Matrix4().makeScale(.6,.6,.7)),MAT.fire2,geoC.ffire]]})],
 asm:t=>[[t],['asmT',wT(0,.7,0)],['asmP',wT(0,1.2,0)],['asmA',wT(.86,.33,.86,Math.PI*.75)],['asmA',wT(-.86,.33,-.86,-Math.PI*.25)]],
 gen:()=>[['gen'],['wheel',wT(-.45,1,.76)]],port:()=>[['port'],['drone',wT(0,.85,0,.5)],...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>{const c=Math.cos(.5),s=Math.sin(.5);return['rotor',wT((a*c+b*s)*.46,1.02,(-a*s+b*c)*.46,.6)]})],
 track:()=>[['track',wT(0,0,-1)],['track'],['track',wT(0,0,1)]],
 fence:t=>[...[-1,0,1].map(x=>[t+'P',wT(x,0,0)]),...[-1,0].flatMap(x=>[[t+'A',wT(x,0,0,RY(1))],[t+'A',wT(x+1,0,0,RY(3))]])],gate:()=>[['gate'],['gateD']],
 repair:()=>[['repair'],['repA',wT(.52,.6,-.46,-.6)]],shield:()=>[['shield'],['shO',wT(0,1.68,0)],['shR',wT(0,1.68,0,.4,.4)]],
 pipe:()=>[['pnode'],...[0,1,3].map(d=>['parm',wT(0,0,0,RY(d))])],tank:()=>{flowP('water');return[['tank'],...[0,1,2,3].map(i=>['',wT(Math.sin(i*Math.PI/2)*1.322,1.06,Math.cos(i*Math.PI/2)*1.322,i*Math.PI/2).multiply(new THREE.Matrix4().makeScale(.29,1,.02)),flowM.water,geoC.box])]},
 well:()=>[['well'],['wbeam',wT(0,2.36,.3)],['wcrk',wT(0,.95,1.12)],['wrod',wT(0,2.36,-1.1)],['wpit',wT(0,.95,1.42).multiply(new THREE.Matrix4().makeScale(1,1.4,1))]],
 chem:()=>{flowP('petgas');return[['chem'],['',wT(.6,1.2,.65).multiply(new THREE.Matrix4().makeScale(.574,.574,.574)),flowM.petgas,geoC.glob]]},
 accu:()=>[['accu'],...[0,1,2,3].flatMap(i=>{const c=Math.cos(i*Math.PI/2),s=Math.sin(i*Math.PI/2);return[-.46,.46].map(o=>['',wT(c*o+s*.898,.55,-s*o+c*.898,i*Math.PI/2).multiply(new THREE.Matrix4().makeScale(.1,.36,.02)),MAT.lamp,geoC.box])})],
 reactor:()=>[['reactor'],['',wT(0,2.9,.2),MAT.core,geoC.ringR]],turbine:()=>[['turbine'],['tfan',wT(-1.34,1.15,0,0,.3)]],
 fusion:()=>[['fusion'],['',null,MAT.ion,geoC.torusP]],
 turret:t=>{const y={t_mortar:1.16,t_missile:1.46,t_laser:1.34,t_rail:1.35,t_void:1.36}[t]||1.3;return t=='t_tesla'?[[t],['t_teslaH']]:[[t],[t+'H'],[t+'G',wT(0,y,0,0,t=='t_mortar'?-.62:t=='t_missile'?.25:.08)],...(t=='t_void'?[['t_voidO',wT(0,y,-.56)]]:t=='t_missile'?[['radar',wT(0,1.82,0,.5)]]:[])]}};
PARTS.fturret=PARTS.turret;
const PVIEW={solar:[.55,.75,.9],gen:[-.5,.5,.95],gasgen:[.6,.5,.95],repair:[-.55,.5,.95],chem:[.65,.5,.9],terra:[.6,.42,.95],elev:[.6,.38,.95],turbine:[-.95,.5,-.6],turret:[.85,.42,-.8],fturret:[.85,.42,-.8],fence:[.45,.42,.95],belt:[.85,.8,.75],under:[.75,.62,.85],track:[.8,.62,.6],ins:[.35,.5,.95],pipe:[.6,.75,.8],upipe:[.7,.6,.85],pole:[.5,.25,.95],lamp:[.45,.2,.95],tower:[.65,.28,-.85],gate:[.6,.35,.9],mine:[.4,.7,.8],hub:[.55,.42,.95],tank:[.55,.42,.95],bench:[.55,.55,-.95],chest:[.6,.6,.95],well:[-.95,.35,-.6]};
function bldPic(t){const b=B[t],G=new THREE.Group(),L=(PARTS[b.g]||(q=>[[q]]))(t);for(const[k,m,mat,g]of L){const o=new THREE.Mesh(g||geo(WKS.has(k)?k+'~1':k),mat||matFor(k));if(m)o.applyMatrix4(m);G.add(o)}const e=MAT.wk.envMapIntensity,c=MAT.v.envMapIntensity,w=typeof hwMat=='function'&&hwMat(),h=w&&w.envMapIntensity;const dk=WDS.uDk.value;WDS.uDk.value=0;MAT.wk.envMapIntensity=MAT.v.envMapIntensity=.98;for(const q in MAT.belt)MAT.belt[q].envMapIntensity=.95;let u;try{u=snap(G,PVIEW[b.g]||[.75,.55,-.85])}finally{WDS.uDk.value=dk;MAT.wk.envMapIntensity=e;MAT.v.envMapIntensity=c;for(const q in MAT.belt)MAT.belt[q].envMapIntensity=c}return u}
{const f=iconURL,done={};let q=0;iconURL=function(k,now){if(!B[k]||!ok3||!rn||!MAT||!MAT.wk)return f(k);if(done[k])return done[k];if(!now){if(!picQ.includes('b:'+k))picQ.push('b:'+k);return f(k)}try{done[k]=bldPic(k)}catch(e){console.warn('no picture of '+k,e);done[k]=f(k)}for(const b of hotB)if(b._k==k)b._k=b._s=null;return done[k]};
 // one at a time and never two frames in a row, so nothing stutters
 const g=gunURL;gunURL=function(k,now){if(typeof k=='string'&&k.startsWith('b:')){if(now&&(q=(q+1)%2)){picQ.unshift(k);return''}return iconURL(k.slice(2),now)}return g(k,now)}}
// ── shapes are made ahead of time: those of this world while the game loads, new ones a few per second ──
const keysOf=t=>{const o=[],b=B[t];if(!b)return o;for(const[k]of(PARTS[b.g]||(q=>[[q]]))(t))if(k&&WKS.has(k)&&!o.includes(k))o.push(k);if(b.g=='belt')o.push('rail'+t+'1','rail'+t+'2');if(b.g=='pipe')o.push('pstr');if(b.g=='under')o.push('under1');if(b.g=='track')o.push('trkA','trkC','trkE','trkX');if(b.g=='ins'){const i=t=='lins'?2:1;o.push('insT'+i,'insU'+i,'insF'+i,'insO'+i,'insC'+i)}return o};
const geoQ=[],geoHad=new Set();function wantShapes(){for(const t of new Set(ents.map(e=>e.t)))if(!geoHad.has(t)){geoHad.add(t);for(const l of['~2','~1','~3',''])for(const k of keysOf(t))if(!geoC[k+l])geoQ.push(k+l)}}
{const f=warm;warm=function*(){yield*f();if(!ok3)return;wantShapes();let t=performance.now();while(geoQ.length){geo(geoQ.shift());if(performance.now()-t>160){yield;t=performance.now()}}
 // and so are the pictures of everything you can build already
 for(const k in B)if(unlocked.has(k)&&k!='ship'&&k!='hub'){iconURL(k,1);if(performance.now()-t>160){yield;t=performance.now()}}}}
{const f=buildStatic;buildStatic=function(){f();wantShapes()};const g=statics;let n=0;statics=function(){g();if(geoQ.length&&!menuOn&&++n%4==0)geo(geoQ.shift())}}
