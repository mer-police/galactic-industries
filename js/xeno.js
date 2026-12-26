"use strict";
// ───────── Alien life, second generation ─────────
// The sculpting comes from creatures.js. This adds legs that plant their feet and bend by themselves, bodies that sway,
// tip and lean into a turn, shells, veils and petals, eyes with an iris, and better skin. The animals are in alien.js.
const XENO=Array.from({length:11},()=>({}));
// a smooth line through some points
const bowP=(P_,n)=>{const o=[],m=P_.length-1;for(let i=0;i<=n;i++){const t=i/n*m,j=Math.min(m-1,t|0),u=t-j,a=P_[Math.max(0,j-1)],b=P_[j],c=P_[j+1],d=P_[Math.min(m,j+2)];o.push(b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(3*b[k]-a[k]-3*c[k]+d[k])*u*u*u)))}return o};
const lerp3=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),sm_=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
class Xen extends Beast{
 constructor(cell,o={}){super(cell,{wet:.4,scale:6,stripe:0,stride:1.2,duty:.6,...o});this.xen=1}
 // 'c' is the body's third colour
 hue(c){return c==='c'?this.o.col&&this.o.col.c||'#888888':Array.isArray(c)?[this.hue(c[0]),this.hue(c[1]),c[2]]:c}
 cap(a,b,r,q,c='a',o){return super.cap(a,b,r,q,this.hue(c),o)}
 ball(p,r,c='a',o={}){return super.ball(p,r,this.hue(c),o)}
 add(g,c,o={}){if(o.C)o.C=o.C.map(c=>c==='c'||Array.isArray(c)&&(c[0]==='c'||c[1]==='c')?this.hue(c):c);return super.add(g,this.hue(c),o)}
 // one leg: hip, knee and foot where they stand at rest. r: thickness at each. ph: when it steps
 limb(h,k,f,o={}){const st=this.o.stride,du=o.duty||this.o.duty,B={k:6,p1:h,p2:k,p3:f,ph:o.ph||0,am:[(o.step==null?1:o.step)*du*st/2,o.lift==null?Math.min(.35,.16*st+.03):o.lift,du]},[a,b,e]=o.r||[.12,.09,.05],c=o.c||'a',c2=o.c2||c,cl=o.cl||'#1a1418',kk=o.k||a*.8,ft=o.foot||'pad',g=o.g||0;
  const w=o.bow||[0,0,0],m=lerp3(k,f,.5).map((v,i)=>v+w[i]),mt=lerp3(h,k,.5).map((v,i)=>v+(o.arch||[0,0,0])[i]);
  this.cap(h,mt,a,(a+b)*.52,c,{bone:B,wa:o.wa==null?.5:o.wa,wb:.95,k:kk}).cap(mt,k,(a+b)*.52,b,c,{bone:B,wa:.95,k:b*.6});
  if(o.joint)this.ball(k,b*o.joint,o.cj||c2,{bone:B,seg:.5,k:b*.35});if(o.spur)this.horn(lerp3(k,h,.08),lerp3(k,[k[0]*1.1,k[1]+b*2.2,k[2]+b],.7),[k[0]+(k[0]-h[0])*.12,k[1]+b*o.spur*2.4,k[2]+b*o.spur],b*.62,cl,{bone:B,seg:.4,ty:o.ct==null?4:o.ct});
  if(ft=='spike'){const q=lerp3(k,f,.62).map((v,i)=>v+w[i]*.9);this.cap(k,m,b*.92,(b+e)*.5,c2,{bone:B,seg:1,k:b*.5,g}).cap(m,q,(b+e)*.5,e*1.05,c2,{bone:B,seg:1,k:e*.5,g});this.horn(lerp3(m,q,.7),lerp3(q,f,.4),f,e*1.12,cl,{bone:B,seg:1,n:8,ty:o.ct==null?4:o.ct});return this}
  const an=[f[0],f[1]+e*(ft=='hoof'?1.4:.9),f[2]];this.cap(k,m,b*.92,(b+e)*.52,c2,{bone:B,seg:1,k:b*.5,g}).cap(m,an,(b+e)*.52,e,c2,{bone:B,seg:1,k:e*.5,g});
  const dx=f[0]-h[0],dz=f[2]-h[2],L=Math.hypot(dx,dz)||1,yw=o.face!=null?o.face:Math.abs(dx)>.12*Math.abs(h[1])?Math.atan2(dx/L,dz/L):Math.PI,D=a_=>[Math.sin(yw+a_),0,Math.cos(yw+a_)],s=o.fs||1;
  if(ft=='pad')this.ball([f[0]+D(0)[0]*e*.4,e*.5*s,f[2]+D(0)[2]*e*.4],[e*1.45*s,e*.62*s,e*1.45*s],c2,{bone:B,seg:2,k:e*.7,g});
  else if(ft=='claw'){this.ball([f[0]+D(0)[0]*e*.3,e*.55,f[2]+D(0)[2]*e*.3],[e*1.2*s,e*.6,e*1.2*s],c2,{bone:B,seg:2,k:e*.6});const n=o.toes||3;for(let i=0;i<n;i++){const d=D((n>1?i/(n-1)-.5:0)*(o.fan||1.5));this.cap([f[0]+d[0]*e*.6,e*.5,f[2]+d[2]*e*.6],[f[0]+d[0]*e*1.9*s,e*.42,f[2]+d[2]*e*1.9*s],e*.55,e*.42,c2,{bone:B,seg:2,k:e*.3});this.horn([f[0]+d[0]*e*1.8*s,e*.5,f[2]+d[2]*e*1.8*s],[f[0]+d[0]*e*2.7*s,e*.75,f[2]+d[2]*e*2.7*s],[f[0]+d[0]*e*3.2*s,.005,f[2]+d[2]*e*3.2*s],e*.4,cl,{bone:B,seg:2,n:6,ty:o.ct==null?4:o.ct})}}
  else if(ft=='root'){const n=o.toes||5;for(let i=0;i<n;i++){const d=D(i/n*TAU+.3),l=e*(2.4+1.2*(i%2))*s;this.horn([f[0]+d[0]*e*.2,e*.95,f[2]+d[2]*e*.2],[f[0]+d[0]*l*.6,e*.85,f[2]+d[2]*l*.6],[f[0]+d[0]*l,.004,f[2]+d[2]*l],e*.62,o.cf||c2,{bone:B,seg:2,n:6,ty:0})}}
  else if(ft=='disc')this.ball([f[0],e*.4*s,f[2]],[e*1.7*s,e*.45*s,e*1.7*s],o.cf||c2,{bone:B,seg:2,k:e*.35,g:o.gf||g});
  else if(ft=='hoof')this.cap([f[0],e*1.35,f[2]],[f[0]+D(0)[0]*e*.35,e*.42,f[2]+D(0)[2]*e*.35],e*.98*s,e*1.3*s,cl,{bone:B,seg:2,k:e*.12});
  else if(ft=='fin')this.ball([f[0]+D(0)[0]*e*1.6,e*.25,f[2]+D(0)[2]*e*1.6],[e*(1.1+1.7*Math.abs(D(0)[0]))*s,e*.24,e*(1.1+1.7*Math.abs(D(0)[2]))*s],o.cf||c2,{bone:B,seg:2,k:e*.4});
  return this}
 // the same leg on both sides, half a step apart
 pair(h,k,f,o={}){for(const s of[1,-1]){const q=v=>[v[0]*s,v[1],v[2]];this.limb(q(h),q(k),q(f),{...o,ph:(o.ph||0)+(s>0?0:Math.PI),bow:o.bow&&q(o.bow),arch:o.arch&&q(o.arch),face:o.face==null?null:o.face*s})}return this}
 // legs all the way round a body
 ring(n,h,k,f,o={}){for(let i=0;i<n;i++){const a=(o.a0||0)+i/n*TAU,c=Math.cos(a),s=Math.sin(a),R=v=>[v[0]*s,v[1],v[0]*c];this.limb(R(h),R(k),R(f),{...o,ph:(i%2?Math.PI:0)+(n%2&&i==n-1?Math.PI/2:0)+(o.ph||0)})}return this}
 // a tail, tentacle or neck along a smooth line. c can be a list that repeats
 tent(P_,r0,r1,c='a',o={}){const n=o.n||Math.max(4,P_.length*2),L=bowP(P_,n),B=o.bone||{k:4,p1:P_[0],p2:P_[0],ph:o.ph||0,am:[o.sway==null?.18:o.sway,o.lift==null?.06:o.lift,o.drag||0]},R=t=>o.r?o.r(t):r0+(r1-r0)*t;for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n;this.cap(L[i],L[i+1],R(a),R(b),typeof c=='function'?c(a):Array.isArray(c)&&typeof c[2]!='number'?c[i%c.length]:c,{bone:B,wa:o.bone?(o.wa||0)+((o.wb==null?1:o.wb)-(o.wa||0))*a:a,wb:o.bone?(o.wa||0)+((o.wb==null?1:o.wb)-(o.wa||0))*b:b,seg:o.seg||0,k:o.k||Math.max(.02,R(a)*.6),g:typeof o.g=='function'?o.g(a):o.g||0})}this.tb=B;return this}
 // a smooth surface from a formula. u runs along or around, v across. two: seen from both sides
 sheet(f,nu,nv,c,o={}){const V=[],W=[],ix=[],C=o.cf?[]:null,A=o.ao?[]:null,G=o.gf?[]:null;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv;V.push(...f(u,v));const w=o.W?o.W(u,v):[o.wa==null?1:o.wa,+o.seg||0];W.push(w[0],w[1]);if(C)C.push(o.cf(u,v));if(A)A.push(o.ao(u,v));if(G)G.push(o.gf(u,v))}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,d=a+nu+1,e=d+1;if(o.flip)ix.push(a,d,b,b,d,e);else ix.push(a,b,d,b,e,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setIndex(ix.slice());g.computeVertexNormals();const n=g.attributes.normal;if(o.wrap)for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l)}if(o.two)for(let i=0,m=ix.length;i<m;i+=3)ix.push(ix[i],ix[i+2],ix[i+1]);g.setIndex(ix);return this.add(g,c,{ty:o.two?1:0,...o,W,C,A,G})}
 // a cap, bell or shell turned round its middle. prof: [radius, height] from the crown to the rim
 dome(prof,at,c,o={}){const Q=bowP(prof,o.nv||prof.length*3),n=o.n||36,m=Q.length-1,sx=o.sx||1,sz=o.sz||1,lb=o.lobes||0,la=o.la==null?.08:o.la,rx=o.rx||0,rz=o.rz||0,cx_=Math.cos(rx),sx_=Math.sin(rx),cz=Math.cos(rz),sz_=Math.sin(rz);return this.sheet((u,v)=>{const a=u*TAU,q=v*m,i=Math.min(m-1,q|0),t=q-i;let r=Math.max(0,Q[i][0]+(Q[i+1][0]-Q[i][0])*t),y=Q[i][1]+(Q[i+1][1]-Q[i][1])*t;if(lb){const e=Math.cos(a*lb)*la*(o.lv?o.lv(v):v);r*=1+e;y-=Math.abs(e)*(o.dip||0)}if(o.bump)y+=o.bump(a,v);let X=Math.sin(a)*r*sx,Z=Math.cos(a)*r*sz,Y=y;const Y1=Y*cx_-Z*sx_,Z1=Y*sx_+Z*cx_,X2=X*cz-Y1*sz_,Y2=X*sz_+Y1*cz;return[at[0]+X2,at[1]+Y2,at[2]+Z1]},n,m,c,{wrap:1,flip:o.under?0:1,...o})}
 // a leaf, petal, plate or fin that grows from p towards d. w: half width along its length. cup and curl bend it
 petal(p,d,face,len,w,c,o={}){const Y=nrm(d),F=face,k=F[0]*Y[0]+F[1]*Y[1]+F[2]*Y[2],Z=nrm(add3(F,Y,-k)),X=crossV(Y,Z),cu=o.curl||0,cp=o.cup||0,nu=o.nu||6,nv=o.nv||9;return this.sheet((u,v)=>{const s=u*2-1,h=w(v)*len,a=v*cu,y=cu?Math.sin(a)/cu*len:v*len,z=(cu?(1-Math.cos(a))/cu*len:0)-(o.back||0)*v+(Math.abs(s)**2)*cp*h+(o.fold||0)*Math.abs(s)*h+(o.wavy?Math.sin(v*o.wavy+s*2)*.06*len*Math.abs(s):0);return[0,1,2].map(i=>p[i]+X[i]*s*h+Y[i]*y+Z[i]*z)},nu,nv,c,{two:1,...o})}
 // an eye with an iris. d: where it looks. pupil: 0 round, 1 slit, 2 bar, 3 ring
 orbit(p,r,d,c,o={}){const D=nrm(d||[0,0,-1]),g=new THREE.SphereGeometry(r,o.n||16,o.n?o.n*.7|0:12).translate(...p),n=g.attributes.position.count,q=colP(c),C=[];for(let i=0;i<n;i++)C.push([q[0],q[1],q[2],D[0],D[1]]);if(o.lid!==0)this.ball(add3(p,D,-r*.42),r*(o.lid||1.16),o.cl||'a',{bone:o.bone,wa:o.wa==null?1:o.wa,seg:o.seg||0,k:r*.55});return this.add(g,c,{ty:6,...o,C,glow:o.pupil||0})}
 orbits(p,r,d,c,o={}){for(const s of[1,-1])this.orbit([p[0]*s,p[1],p[2]],r,[d[0]*s,d[1],d[2]],c,o);return this}
 // joints that open, spin or beat
 hinge(p,ax,open,idle=0,ph=0){return{k:8,p1:p,p2:nrm(ax),ph,am:[open,idle,0]}}
 spin(p,ax,rate,bob=0,ph=0){return{k:9,p1:p,p2:nrm(ax),ph,am:[rate,bob,0]}}
 beat(p,amt,rate,drop=0,ph=0){return{k:7,p1:p,p2:p,ph,am:[amt,rate,drop]}}
 frill(p,amt,rate,freq,ph=0){return{k:10,p1:p,p2:p,ph,am:[amt,rate,freq]}}
 skull(neck,jaw,dip=.3,open=.35){return{k:5,p1:neck,p2:jaw,ph:0,am:[dip,open,0]}}
 flap(p,o={}){const s=o.s||1;return{k:3,p1:p,p2:[p[0]+(o.mid||.8)*s,p[1]+(o.up||0),p[2]],ph:o.ph||0,am:[o.amp||.5,o.rate||8,s]}}
 // wings on both sides. L: rows of [out, up, front, back] from root to tip
 vanes(p,L,c,o={}){const Q=bowP(L,o.nu||14),n=Q.length-1,sp=L[L.length-1][0];for(const s of[1,-1]){const B=this.flap([p[0]*s,p[1],p[2]],{s,mid:sp*(o.mid||.45),up:o.up||.05,ph:o.ph,amp:o.amp,rate:o.rate});this.sheet((u,v)=>{const q=u*n,i=Math.min(n-1,q|0),t=q-i,e=Q[i].map((a,k)=>a+(Q[i+1][k]-a)*t),z=e[2]+(e[3]-e[2])*v,cb=(o.camber==null?.08:o.camber)*Math.sin(v*Math.PI)*(e[3]-e[2]);let y=e[1]+cb;if(o.scal&&v>.6)y+=0;const zz=o.scal?z+Math.abs(Math.sin(u*Math.PI*o.scal))*(o.sd||.09)*(v>.5?(v-.5)*2:0):z;return[(p[0]+e[0])*s,p[1]+y,p[2]+zz]},n,o.nv||6,c,{two:1,bone:B,W:(u)=>[1,sm_(.38,.75,u)],...o,flip:s<0?1:0});
   if(o.ribs)for(const v of o.ribs){const P_=[];for(let i=0;i<=8;i++){const q=i/8*n*(o.rl||.97),j=Math.min(n-1,q|0),t=q-j,e=Q[j].map((a,k)=>a+(Q[j+1][k]-a)*t);P_.push([(p[0]+e[0])*s,p[1]+e[1]+.004,p[2]+e[2]+(e[3]-e[2])*v*(i/8*.7+.3)])}const g=tubeG(P_,o.rr||.02,.3,6),w=[],a=g.attributes.position;for(let i=0;i<a.count;i++)w.push(1,sm_(.38,.75,(Math.abs(a.getX(i))-p[0])/sp));this.add(g,o.cr||'a',{bone:B,W:w,ty:o.rty||0})}}return this}
 // a stiff tube through points, for stalks, rods and wires
 pipe(P_,r,c,o={}){return this.add(tubeG(bowP(P_,o.n||10),r,o.tip==null?.6:o.tip,o.m||8),c,{ty:0,...o})}
 // a thin thing that hangs or trails: whiskers, vines, strings
 vine(P_,r,c,o={}){const n=o.n||10,m=o.m||5,g=tubeG(bowP(P_,n),r,o.tip==null?.5:o.tip,m),w=[],B=o.bone||{k:4,p1:P_[0],p2:P_[0],ph:o.ph||0,am:[o.sway==null?.14:o.sway,o.lift==null?.05:o.lift,o.drag||0]};for(let i=0;i<=n;i++)for(let j=0;j<m;j++)w.push(o.bone?1:i/n,0);this.vb=B;return this.add(g,c,{ty:0,...o,bone:B,W:o.W0||w})}
 // a hard solid placed anywhere
 solid(g,m,c,o={}){return this.add(g.clone().applyMatrix4(m),c,{ty:3,...o})}
}
// ── motion ── ia: stride, moving, hit and burning, biting. ib: seed, fading, turning, asleep or dead
const RIG2=`attribute vec4 rg,am,ia,ib;attribute vec3 p1,p2,p3;uniform float uT,uBr;uniform vec4 uM,uN,uO;
vec3 rX(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);}
vec3 rY(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);}
vec3 rZ(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);}
vec3 rA(vec3 v,vec3 k,float a){float c=cos(a),s=sin(a);return v*c+cross(k,v)*s+k*dot(k,v)*(1.-c);}
vec3 tn(vec3 v,vec3 c,float d){vec3 w=cross(c,v);return v+w+cross(c,w)/max(d,.03);}
void bodyT(inout vec3 p,inout vec3 n){float al=1.-ib.w,m=ia.y*al,s=ia.x,A=max(0.,ia.w)*al,t=uT*uO.y+ib.x*20.;
 float ro=sin(s)*uM.y*m-ib.z*uN.w*al+sin(t*.37)*uM.y*.3*al,pc=sin(s*2.+.8)*uM.z*m-ia.y*uO.x*al-A*uN.y*.3,yw=sin(s+.5)*uN.x*m;
 p.x+=sin(t*1.7+p.z*uO.w)*uO.z*al*smoothstep(-.6,1.2,p.z*uO.w*.3+.5);
 vec3 o=vec3(0.,uM.w,0.);p=rZ(rX(rY(p-o,yw),pc),ro)+o;n=rZ(rX(rY(n,yw),pc),ro);
 p.y+=cos(s*2.)*uM.x*m+sin(t)*uM.x*.3*al-ib.w*uN.z;p.x+=sin(s)*uM.y*uM.w*.3*m;p.z-=A*uN.y;}
void bend(inout vec3 p,inout vec3 n){float k=rg.x,aw=1.-ib.w,t=uT*(1.-.65*ib.w)+ib.x*7.;
 if(k>5.5&&k<6.5){vec3 H=p1,hn=vec3(0.,1.,0.),bp=p,bn=n;bodyT(bp,bn);bodyT(H,hn);float u=fract((ia.x+rg.y)/6.28318),d=am.z,zo,ly=0.;
  if(u<d)zo=2.*u/d-1.;else{float q=(u-d)/(1.-d);zo=1.-2.*q*q*(3.-2.*q);ly=sin(q*3.14159);}
  vec3 T=p3;T.xz*=1.+.16*ib.w;T+=vec3(0.,ly*am.y*ia.y,zo*am.x*ia.y);float L1=distance(p1,p2),L2=distance(p2,p3);vec3 D=T-H;float dl=max(length(D),.001),dc=clamp(dl,abs(L1-L2)+.01,(L1+L2)*.998);vec3 e=D/dl,r0=normalize(p3-p1),po=(p2-p1)-r0*dot(p2-p1,r0);
  po-=e*dot(po,e);po=normalize(po+vec3(1e-5));float a=(L1*L1-L2*L2+dc*dc)/(2.*dc),h=sqrt(max(0.,L1*L1-a*a));vec3 K=H+e*a+po*h,F=H+e*dc,q1=(p2-p1)/L1,n1=(K-H)/L1,q2=(p3-p2)/L2,n2=(F-K)/L2,c1=cross(q1,n1),c2=cross(q2,n2);float d1=1.+dot(q1,n1),d2=1.+dot(q2,n2),ws=clamp(rg.w,0.,1.),wf=clamp(rg.w-1.,0.,1.),pt=-ly*.55*ia.y;
  vec3 g=mix(mix(H+tn(p-p1,c1,d1),K+tn(p-p2,c2,d2),ws),F+rX(p-p3,pt),wf),m=mix(mix(tn(n,c1,d1),tn(n,c2,d2),ws),rX(n,pt),wf);p=mix(bp,g,rg.z);n=normalize(mix(bn,m,rg.z)+vec3(1e-5));}
 else{
  if(k<.5)p+=n*sin(t*1.9+p.z*1.5)*.016*am.x*uBr;
  else if(k<3.5){float f=t*am.y+rg.y,a=(sin(f)*am.x+.08)*rg.z*am.z,b=sin(f-1.1)*am.x*.75*rg.w*am.z;p=rZ(p-p2,b)+p2;n=rZ(n,b);p=rZ(p-p1,a)+p1;n=rZ(n,a);}
  else if(k<4.5){float w=rg.z*rg.z,s=t*2.1+rg.y+ia.x*.5-rg.z*2.6;p.x+=(sin(s)*am.x*aw+ib.z*.55*length(p-p1))*w;p.y+=(cos(s*.8)*am.y*aw-max(0.,ia.w)*am.y)*w;p.z+=(ia.y*am.z+cos(s*.9+1.)*am.x*.45*aw)*w;}
  else if(k<5.5){p=p2+(p-p2)*(1.+am.z*max(0.,ia.w)*rg.w);float j=am.y*(max(0.,ia.w)*1.5+.1+.08*sin(t*1.6))*rg.w;p=rX(p-p2,j)+p2;n=rX(n,j);float a=(-am.x*max(0.,-ia.w)+max(0.,ia.w)*.2+sin(t*1.1)*.035)*rg.z,y=(sin(t*.55+ib.x*3.)*.16*aw-ib.z*.25)*rg.z;p=rY(rX(p-p1,a),y)+p1;n=rY(rX(n,a),y);}
  else if(k<7.5){float q=sin(t*am.y+rg.y),e=1.+am.x*q*rg.z*aw;p.xz=p1.xz+(p.xz-p1.xz)*e;p.y+=am.z*q*rg.z*aw;}
  else if(k<8.5){float a=am.x*max(0.,ia.w)+am.y*sin(t*1.3+rg.y)*aw;a*=rg.z;p=rA(p-p1,p2,a)+p1;n=rA(n,p2,a);}
  else if(k<9.5){float a=(t*am.x+rg.y)*rg.z;p=rA(p-p1,p2,a)+p1;n=rA(n,p2,a);p+=p2*sin(t*1.7+rg.y)*am.y*aw;}
  else{float a=sin(t*am.y+rg.y+(p.z+p.x*.3)*am.z)*am.x*rg.z*aw;p.y+=a;p.x+=sign(p.x)*cos(t*am.y+rg.y+p.z*am.z)*am.x*.35*rg.z*aw;}
  bodyT(p,n);}
 float d=ib.y;p.y*=1.-.35*d;}
`;
// ── skin ── o.skin: 0 soft and wet, 1 fur, 2 crust over fire, 3 bark, 4 fish scales, 5 jelly, 6 beetle shell, 7 feathers, 8 metal, 9 crystal, 10 folded hide, 11 sea shell, 12 cloud
// o.pat: 0 none, 1 stripes, 2 spots, 3 lines along the body, 4 marble, 5 bands up the legs, 6 patches
function xenoMat(S){const o=S.o,K=S.K,C=o.col||{},c3=(k,d)=>({value:lin(C[k]||d)}),V3=(k,d)=>{const v=c3(k,d);return v},hip=[...S.P,...S.X].reduce((a,p)=>p.bone&&p.bone.k==6?Math.max(a,p.bone.p1[1]):a,0),sz=S.size||(S.size=(()=>{const b=boxS(S);return b.hi[1]-b.lo[1]})()),vn=o.vein?lin(o.vein):new THREE.Color(0,0,0);
 const U={uT:cU.t,uBr:{value:o.breath==null?1:o.breath},uA:V3('a',K.a),uB:V3('b',K.b),uC:V3('c',K.c),uE:V3('e',K.e),uV:{value:vn},uS:{value:o.skin||0},uK:{value:new THREE.Vector4(o.scale,o.pa==null?1:o.pa,o.pat||0,o.wet)},uQ:{value:new THREE.Vector4(o.set||0,o.gl==null?1:o.gl,o.pf||1,o.sss==null?.5:o.sss)},
  uM:{value:new THREE.Vector4(o.bob==null?sz*.022:o.bob,o.roll==null?.035:o.roll,o.pitch==null?.022:o.pitch,o.pivot==null?hip||sz*.4:o.pivot)},uN:{value:new THREE.Vector4(o.sway==null?.05:o.sway,o.lunge==null?sz*.22:o.lunge,o.crouch==null?hip*.62:o.crouch,o.lean==null?.14:o.lean)},uO:{value:new THREE.Vector4(o.nose||0,o.rate||1.5,o.wave||0,o.wf||1)}};
 const dep=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}),m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:0,envMapIntensity:.7});
 const vs=(s,d)=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+(d?'':'attribute vec3 pw;varying vec3 vLp,vPw,vNo;varying vec2 vYw;varying float vGl;varying vec4 vIa,vIb;')+RIG2)};
 dep.onBeforeCompile=s=>{vs(s,1);s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position,bN=normal;bend(transformed,bN);transformed*=1.-ib.y;')};dep.customProgramCacheKey=()=>'xenoD';
 m.onBeforeCompile=s=>{vs(s);s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','vec3 bP=position,objectNormal=normal;bend(bP,objectNormal);').replace('#include <begin_vertex>','vec3 transformed=bP;vLp=position;vPw=pw;vNo=normal;vGl=am.w;vIa=ia;vIb=ib;vYw=normalize(vec2(instanceMatrix[0].x,-instanceMatrix[0].z));');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform vec3 uA,uB,uC,uE,uV;uniform vec4 uK,uQ;uniform float uT,uS;varying vec3 vLp,vPw,vNo;varying vec2 vYw;varying float vGl;varying vec4 vIa,vIb;${NOISE3}
vec2 cellX(vec3 p,out vec3 ci,out vec3 co){vec3 i=floor(p),f=fract(p);float a=9.,b=9.;ci=i;co=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z),q=g+vec3(h31(i+g),h31(i+g+7.),h31(i+g+13.))*.8-f;float d=dot(q,q);if(d<a){b=a;a=d;ci=i+g;co=q;}else if(d<b)b=d;}return sqrt(vec2(a,b));}
float strand(vec3 p,float a,float b,float w){return mix(n31(vec3(p.x*a,p.y*b,p.z*b*1.2)),n31(vec3(p.z*a+p.y*b*1.6,p.y*b,p.x*b)+31.),w);}
vec3 hue(float t){return .5+.5*cos(6.2832*(t+vec3(0.,.33,.67)));}`)
  .replace('#include <color_fragment>',`float ty=floor(vPw.z*.5+.001),ao=vPw.z-ty*2.;vec3 nO=normalize(vNo),vv=normalize(vViewPosition);float up=nO.y,nv=1.-abs(dot(vv,normalize(vNormal))),sc=uK.x*1.45,fw_=length(fwidth(vLp))*sc,lo_=1.-smoothstep(.22,.75,fw_),l2=1.-smoothstep(.09,.32,fw_);
 float burn=step(1.5,vIa.z),hit=vIa.z-2.*burn,nW=n31(vLp*2.)*.6,nA=n31(vLp*uK.x*.35+vIb.x*9.);vec3 sp=vLp*sc+nW;float nB=mix(.5,n31(sp*2.7),l2);
 float dv=n31(vLp*11.+vIb.x*5.)*.7+nB*.3;if(vIb.y>.001&&dv<vIb.y*1.05)discard;
 vec3 pa=uA*vPw.x+uB*vPw.y,fx=vColor;float sk=ty<.5?min(1.,vPw.x+vPw.y+step(.001,fx.r+fx.g+fx.b)):0.,own=ty<.5?1.-min(1.,vPw.x+vPw.y):0.,hB=0.,ro=.5,me=0.,thin=0.,sh=0.;vec3 em=vec3(0.),tilt=vec3(0.),ci=vec3(0.),co=vec3(0.);vec2 cl=vec2(.35,.75);
 if(sk>.01){vec3 c=pa+fx;
  // markings, painted where the animal grew them
  float pt=uK.z,pm=0.,pf=uQ.z*uK.x*.5;if(pt>.5&&own<.5){float w=n31(vLp*pf*.9+vIb.x*4.),w2=n31(vLp*pf*2.6+9.);
   if(pt<1.5)pm=smoothstep(.1,.42,sin((vLp.z*1.25+vLp.y*.5)*pf*2.4+(w-.5)*7.+(w2-.5)*2.))*smoothstep(-.75,.1,up);
   else if(pt<2.5){vec3 a,b;vec2 q=cellX(vLp*pf*1.15+w*.5,a,b);float r=.2+.2*h31(a+2.);pm=smoothstep(r+.05,r-.03,q.x)*step(.25,h31(a+5.))*smoothstep(-.8,.0,up);pm*=1.-.55*smoothstep(r*.55,r*.35,q.x);}
   else if(pt<3.5)pm=smoothstep(.2,.55,sin(atan(vLp.x,vLp.y-.2)*9.+(w-.5)*3.));
   else if(pt<4.5)pm=smoothstep(.12,.02,abs(w*.65+w2*.35-.5))+.35*smoothstep(.06,.0,abs(w2-.5));
   else if(pt<5.5)pm=smoothstep(.1,.45,sin(vLp.y*pf*4.6+(w-.5)*2.5));
   else{vec3 a,b;vec2 q=cellX(vLp*pf*.95+(w2-.5)*.35,a,b);pm=1.-smoothstep(.05,.15,q.y-q.x);}
   c=mix(c,uC*(.8+.35*nA),clamp(pm,0.,1.)*uK.y*(1.-own));}
  c*=(.78+.42*nA)*(.9+.2*fract(vIb.x*5.3));float top=smoothstep(.12,.75,up);
  if(uS<.5){ // soft, damp skin: folds, pores and a light that soaks in
   float f=abs(n31(vec3(vLp.x*sc*.9,vLp.y*sc*.9,vLp.z*sc*2.1)+nW*2.)*2.-1.),po=n31(sp*5.);c*=.8+.26*f+.14*mix(.5,po,l2);hB=smoothstep(0.,.5,f)*.55+po*.28*l2;ro=mix(.62,.2,uK.w)+(po-.5)*.16;sh=.5;}
  else if(uS<1.5){float w=smoothstep(.35,.75,abs(nO.x)),f=mix(.5,strand(vLp,sc*3.4,sc*.55,w)*.6+strand(vLp+3.,sc*8.,sc*1.1,w)*.4,lo_),pl=smoothstep(.24,.74,f);c=mix(c*.6,c*1.18+.015,pl);c=mix(c,uC*(.74+.3*pl),smoothstep(.2,.75,up*.7+nA*.55)*uQ.x);hB=pl*.9;ro=.95;sh=1.2;}
  else if(uS<2.5){if(lo_>0.)cl=cellX(sp*.58,ci,co);float ed=cl.y-cl.x,h=h31(ci+3.),pl=mix(.8,smoothstep(.03,.2,ed),lo_);c*=(.55+.7*h)*(.78+.44*nB);c=mix(c,uC*(.6+.6*nB),top*smoothstep(.3,.75,nA)*uQ.x);c*=.4+.62*pl;em+=uE*mix(.1,smoothstep(.15,.02,ed),lo_)*smoothstep(.3,.6,n31(vLp*uK.x*.24+vIb.x*4.+2.))*uQ.y*(1.5+.8*sin(uT*1.7+h*9.+vLp.y*2.));hB=pl*1.2+nB*.45;ro=.88;}
  else if(uS<3.5){float k1=1.-abs(n31(vec3(vLp.x*sc*1.7,vLp.y*sc*.5,vLp.z*sc*1.7)+nW*2.)*2.-1.),k2=1.-abs(n31(vec3(vLp.x*sc*4.,vLp.y*sc*1.2,vLp.z*sc*4.))*2.-1.),pl=mix(.7,smoothstep(.35,.85,k1*.65+k2*.35),lo_);c*=.5+.72*pl;float mf=mix(.5,n31(sp*5.),l2),ms=smoothstep(.4,.56,up*.4+n31(vLp*uK.x*.55+3.)*.62+.07*k2);c=mix(c,uC*(.45+.85*mf)*(.8+.4*nA),ms*uQ.x);hB=mix(pl*1.1,mf*1.3+.5,ms);ro=.92;}
  else if(uS<4.5){if(lo_>0.)cl=cellX(sp*vec3(1.25,1.25,.95),ci,co);float h=h31(ci+3.),pl=mix(.72,clamp(.5+co.z*.85+co.y*.35,0.,1.)*smoothstep(0.,.1,cl.y-cl.x),lo_);c*=.62+.62*pl;c=mix(c,c*(.4+1.3*hue(.52+nv*.35+h*.08)),.55*smoothstep(.1,.9,nv));em+=uE*smoothstep(.22,.08,cl.x)*step(.9,h)*smoothstep(.3,.7,abs(nO.x))*lo_*uQ.y*(1.1+.8*sin(uT*2.+vLp.z*3.));hB=pl*.75;ro=.2+.18*nB;sh=.3;}
  else if(uS<5.5){float f=n31(sp*.8);c=mix(c*.55,c*1.25+uE*.08,pow(nv,1.4));c+=uE*.1*(1.-nv)*ao;float ve=smoothstep(.09,.0,abs(n31(vLp*uK.x*.9+3.)-.5))*(1.-nv*.6);c=mix(c,uC,ve*.45);em+=uE*(pow(nv,2.4)*.34+ve*.16*(1.+sin(uT*2.2-vLp.y*4.)))*uQ.y+c*.09;hB=f*.25;ro=.07+.06*f;thin=.9;}
  else if(uS<6.5){vec3 g=vLp*sc;if(l2>0.)cl=cellX(g*3.4,ci,co);float pit=smoothstep(.3,.1,cl.x)*l2*uQ.x*step(.35,h31(ci+3.)),gr=abs(fract((abs(vLp.x)+vLp.y*.35)*sc*.9)-.5);c*=.92+.16*nB;c=mix(c,c*(.25+1.55*hue(.1+nv*.55+nA*.18)),.6*smoothstep(.0,.85,nv));c*=1.-.3*pit;hB=-pit*.6-smoothstep(.1,.0,gr)*.35*lo_;ro=.17+.16*nB+.2*pit;sh=.15;}
  else if(uS<7.5){if(lo_>0.)cl=cellX(sp*vec3(1.4,1.25,.72),ci,co);float h=h31(ci+3.),lp=clamp(.5+co.z*.72+co.y*.3,0.,1.),q=smoothstep(.08,0.,abs(co.x*.8+co.y*.3))*lo_,pl=mix(.72,lp,lo_);c*=(.66+.55*pl)*(.86+.28*h);c=mix(c,uC*.95,smoothstep(.62,.98,lp)*.5*lo_*uQ.x);c*=1.-.2*q;hB=pl*.9-q*.2;ro=.9;sh=.9;}
  else if(uS<8.5){vec3 an=abs(nO);vec2 g=(an.y>an.x&&an.y>an.z?vLp.xz:(an.x>an.z?vLp.zy:vLp.xy))*uK.x*.42;g.x+=.5*mod(floor(g.y),2.);vec2 a=abs(fract(g)-.5);float hp=h31(vec3(floor(g),3.)),ln=smoothstep(.45,.488,max(a.x,a.y))*lo_,bt=smoothstep(.06,.03,length(a-.4))*lo_,ru=smoothstep(.46,.68,n31(vLp*uK.x*.5+5.)*.72+n31(sp*1.5)*.36-.12*hp);vec3 pn=c*(.7+.45*nB)*(.8+.4*hp);c=mix(pn,vec3(.24,.088,.034)*(.5+.95*nB),ru*uQ.x);c*=1.-.55*ln;me=.75*(1.-ru*uQ.x);ro=mix(.32+.22*nB,.93,ru*uQ.x);hB=-ln*.9+bt*.8+ru*nB*.35;em+=uE*step(.95,hp)*smoothstep(.12,.07,length(fract(g)-.5))*lo_*uQ.y*(.5+.8*step(0.,sin(uT*3.+hp*70.)));}
  else if(uS<9.5){if(lo_>0.)cl=cellX(sp*.4,ci,co);float h=h31(ci+3.);tilt=(vec3(h31(ci+5.),h31(ci+9.),h31(ci+17.))-.5)*lo_*.4;vec3 ir=hue(nv*.9+h*.45);c=mix(c,c*(.45+ir*1.15),.6);em+=uE*pow(nv,1.5)*.4*ao*uQ.y+ir*pow(nv,3.)*.3+c*.05;c=mix(c,vec3(.9),smoothstep(.06,0.,cl.y-cl.x)*lo_*.3);ro=.07;}
  else if(uS<10.5){if(lo_>0.)cl=cellX(sp*vec3(.8,1.15,.62)+nB*.18,ci,co);float ed=mix(.5,smoothstep(.0,.3,cl.y-cl.x),lo_),f=1.-abs(n31(vec3(sp.x*.5,sp.y*1.6,sp.z*.5))*2.-1.);c*=(.6+.46*ed)*(.86+.22*nB);c=mix(c,uC*(.7+.4*nB),top*smoothstep(.34,.72,n31(vLp*uK.x*.6+7.))*uQ.x);hB=ed*.75+nB*.3-smoothstep(.75,1.,f)*.4;ro=.8+(nB-.5)*.2;sh=.25;}
  else if(uS<11.5){float r=length(vLp.xz)+vLp.y*.4,gl=sin(r*sc*2.6+n31(vLp*uK.x*.5)*5.),fi=sin(r*sc*9.+nW*3.);c*=.84+.12*gl+.06*fi*l2;c=mix(c,c*(.5+1.05*hue(nv*.8+nA*.3)),.3*nv);hB=gl*.28+fi*.1*l2;ro=.2+.12*nB;sh=.2;}
  else{float f=n31(vLp*uK.x*.9)*.55+n31(vLp*uK.x*2.2+5.)*.3+n31(vLp*uK.x*5.)*.15;c*=.86+.2*f;hB=f*.8;ro=1.;sh=1.3;}
  diffuseColor.rgb=c;}
 else{vec3 c=vColor+pa;
  if(ty<1.5){float r=n31(vec3(vLp.xy*sc*1.6,vLp.z*sc*.8));c*=.78+.34*r;ro=.62;thin=1.;sh=.4;}
  else if(ty<2.5){float v=pow(nv,1.6);c=mix(c*.5,min(c*1.5+.12,vec3(1.2)),v);ro=.07;em+=c*(.08+.45*v);}
  else if(ty<3.5){me=.88;ro=.3+.35*nB;c*=.75+.4*nB;}
  else if(ty<4.5){c*=.72+.42*n31(vec3(vLp.x,vLp.y*.35,vLp.z)*sc*2.2);ro=.42+.25*nB;}
  else if(ty<5.5){em+=c*pow(nv,1.5)*.4;ro=.32;thin=.5;}
  else{ // an eye: white, dark ring, coloured iris with fibres, pupil. it blinks
   vec3 d=vec3(vPw.xy,0.);d.z=-sqrt(max(0.,1.-dot(d.xy,d.xy)));float a=acos(clamp(dot(nO,d),-1.,1.)),kd=floor(vGl+.5);vec3 sd=normalize(cross(d,vec3(0.,1.,.01))),ud=cross(sd,d);float X=dot(nO,sd),Y=dot(nO,ud),an=atan(Y,X),pr=kd<.5?a:kd<1.5?length(vec2(X*3.4,Y*.95)):kd<2.5?length(vec2(X*.95,Y*3.)):abs(a-.34)+.16,pp=smoothstep(.36,.29,pr*(1.1+.12*sin(uT*.8+vIb.x*9.)));
   float fb=n31(vec3(an*7.,a*5.,2.))*.6+.4*n31(vec3(an*19.,a*3.,5.));vec3 ir=vColor*(.5+.95*fb)*(1.+.7*smoothstep(.75,.35,a));vec3 e=mix(ir,ir*.16,smoothstep(.72,.86,a));e=mix(e,vec3(.05,.035,.04),smoothstep(.86,.98,a));e=mix(e,vec3(.004),pp);float bl=smoothstep(.985,.995,sin(uT*.71+vIb.x*40.))+step(.5,vIb.w);if(Y>1.-2.2*bl&&bl>.01){e=uA*.6;ro=.5;}else{ro=.02;em+=vColor*(1.-pp)*smoothstep(.85,.3,a)*.22*uQ.y;}c=e;}
  diffuseColor.rgb=c;}
 diffuseColor.rgb*=.22+.78*ao;`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(ro,.03,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=me;')
  .replace('#include <normal_fragment_maps>',`if(ty<5.5&&dot(normal,vv)<0.)normal=-normal;if(sk>.01){normal=gBump(normal,hB*sk*.12/uK.x,smoothstep(60.,12.,length(vViewPosition)));if(uS>8.5&&uS<9.5)normal=normalize(normal+(viewMatrix*vec4(tilt.x*vYw.x+tilt.z*vYw.y,tilt.y,tilt.z*vYw.x-tilt.x*vYw.y,0.)).xyz);}`)
  .replace('#include <emissivemap_fragment>',`float aw=1.-vIb.w*.8,nz=1.-abs(dot(vv,normal));vec3 sky=gRC*(.35+.65*clamp(normal.y*.5+.5,0.,1.))+gSC*pow(max(0.,dot(-vv,gSV)),3.)*.9;
 totalEmissiveRadiance+=(diffuseColor.rgb*1.4+.05)*sky*pow(nz,3.)*(.28+.75*sh)*gRk*ao*step(ty,5.5);totalEmissiveRadiance+=em*aw;if(ty<5.5)totalEmissiveRadiance+=diffuseColor.rgb*vGl*(2.4+.6*sin(uT*3.+vIb.x*9.))*aw;
 if(uV.r+uV.g+uV.b>0.&&sk>.01){float q=smoothstep(.05,.0,abs(n31(vLp*uK.x*.42)-.5))*smoothstep(.35,.6,n31(vLp*.9+4.));totalEmissiveRadiance+=uV*q*(1.5+sin(uT*2.4+vLp.y*2.))*aw;}
 totalEmissiveRadiance+=vec3(1.,.9,.8)*hit*.42+vec3(1.,.28,.04)*burn*(.4+.6*nB);if(vIb.y>.001)totalEmissiveRadiance+=uE*smoothstep(vIb.y*1.05+.09,vIb.y*1.05,dv)*2.4;`)};
 m.customProgramCacheKey=()=>'xeno';gx(m,{k:'x',sss:'max(thin,sk*uQ.w*.45)'});return{m,dep,U}}
{const f=spec;spec=function(k){const L=XENO[pid],d=L[k]||(pid==0&&WB[0][k]?0:L.crawler);if(!d)return f(k);const S=d();S.cache={};S.k=k;S.K=KIT[pid];S.w=pid;S.u=S.o.u||1;if(S.more)S.dress=D=>S.more(grower(D));return{S,q:xenoMat(S),w:pid}}}
