"use strict";
// ───────── Living creatures ─────────
// Bodies are sculpted from blended capsules and turned into smooth skin once, on first sight.
// Legs, wings, tails, necks and jaws are then bent on the graphics card, separately for every animal.
const cU={t:{value:0},A:{value:new THREE.Color()},B:{value:new THREE.Color()}};
class Beast{
 constructor(cell,o={}){this.cell=cell;this.P=[];this.X=[];this.o={vein:0,wet:.5,stripe:.5,scale:6,sink:1,...o}}
 // capsule from a to b. wa and wb say how much of the joint's motion each end feels
 cap(a,b,r1,r2,c='a',o={}){this.P.push({a,b,r1,r2,c,k:.12,wa:1,wb:1,g:0,...o});return this}
 ball(p,r,c='a',o={}){return Array.isArray(r)?(this.P.push({a:p,b:p,e:r,r1:Math.min(...r),r2:0,c,k:.12,wa:1,wb:1,g:0,...o}),this):this.cap(p,p,r,r,c,o)}
 box(p,h,r,c='a',o={}){this.P.push({a:p,b:p,bx:h,r1:r,r2:0,c,k:.05,wa:1,wb:1,g:0,...o});return this}
 // crisp extras: eyes, horns, teeth, crystals
 add(g,c,o={}){this.X.push({g,c,wa:1,...o});return this}
 eye(x,y,z,r,o={},c='#ffd257'){for(const s of x?[-1,1]:[1]){const p=[x*s,y,z];this.P.push({a:p,b:p,r1:r*1.45,r2:r*1.45,c:'#1c1218',k:r,wa:1,wb:1,g:0,...o});this.add(new THREE.SphereGeometry(r,10,8).scale(1,1,.8).translate(p[0],p[1],p[2]-r*.75),c,{glow:1,...o})}return this}
 horn(a,b,c,r,col='#efe2c4',o={}){return this.add(hornG(a,b,c,r,o.n||6),col,o)}
 horns(a,b,c,r,col='#efe2c4',o={}){for(const s of[-1,1])this.horn([a[0]*s,a[1],a[2]],[b[0]*s,b[1],b[2]],[c[0]*s,c[1],c[2]],r,col,o);return this}
 crystal(p,r,h,rx,rz,col,o={}){const g=new THREE.CylinderGeometry(0,r,h*.4,5).translate(0,h*.8,0),q=new THREE.CylinderGeometry(r,r*.6,h*.6,5).translate(0,h*.3,0);for(const k of[g,q])this.add(k.applyMatrix4(M4(p[0],p[1],p[2],rx,0,rz)),col,{glow:.07,flat:1,ty:2,...o});return this}
 // four-legged style leg: hip, knee, foot. ph is where it is in the stride
 leg(x,y,z,o){const{r=.12,kn=[.02,-.45,.1],ft=[0,-.95,0],ph=0,amp=.55,lift=.8,c='a',c2='b',claw=3,foot=1.35,cl='#efe2c4'}=o;for(const s of[-1,1]){const h=[x*s,y,z],k=[(x+kn[0])*s,y+kn[1],z+kn[2]],f=[(x+ft[0])*s,y+ft[1],z+ft[2]],B={k:1,p1:h,p2:k,ph:ph+(s>0?0:Math.PI),am:[amp,lift,s]};
   this.cap(h,k,r*1.25,r*.85,c,{bone:B,k:r*.9,wa:.55});this.cap(k,f,r*.85,r*.62,c2,{bone:B,seg:1,k:r*.5});this.ball([f[0],f[1]+r*.35,f[2]-r*.45],[r*foot,r*.62,r*foot*1.35],c2,{bone:B,seg:1,k:r*.4});
   for(let i=0;i<claw;i++){const u=claw>1?(i/(claw-1)-.5)*2:0;this.horn([f[0]+u*r*.8,f[1]+r*.35,f[2]-r*1.6],[f[0]+u*r*1.1,f[1]+r*.45,f[2]-r*2.3],[f[0]+u*r*1.2,f[1]+.01,f[2]-r*2.7],r*.3,cl,{bone:B,seg:1,n:5})}}return this}
 // insect leg, arching up and out
 spider(x,y,z,o){const{kx=.55,ky=.42,fx=1,dz=0,r=.055,ph=0,amp=.42,lift=.4,c='a',c2='b'}=o;for(const s of[-1,1]){const h=[x*s,y,z],k=[(x+kx)*s,y+ky,z+dz*.55],f=[(x+fx)*s,.02,z+dz],m=[k[0]*.35+f[0]*.65,k[1]*.38,k[2]*.4+f[2]*.6],B={k:2,p1:h,p2:k,ph:ph+(s>0?0:Math.PI),am:[amp,lift,s]};
   this.cap(h,k,r*1.25,r*.95,c,{bone:B,k:r*.8,wa:.5});this.cap(k,m,r*1.05,r*.6,c2,{bone:B,seg:1,k:r*.5});this.horn(m,[m[0]*.55+f[0]*.45,m[1]*.45,m[2]*.5+f[2]*.5],f,r*.62,'#2c1d28',{bone:B,seg:1,n:6});this.horn(k,[k[0]+s*r,k[1]+r*2.2,k[2]],[k[0]+s*r*2.6,k[1]+r*3.4,k[2]+r],r*.55,'#efe2c4',{bone:B,n:5})}return this}
 wing(p,o){const{span=1.6,chord=.7,sweep=.35,rate=18,amp=.6,ph=0,c='b',rib='a',up=.12,glow=0}=o;for(const s of[-1,1]){const B={k:3,p1:[p[0]*s,p[1],p[2]],p2:[(p[0]+span*.45)*s,p[1]+up,p[2]+sweep*.3],ph,am:[amp,rate,s]};
   const at_=(u,v)=>{const lead=p[2]-chord*.35+sweep*u*u*1.2-Math.sin(u*Math.PI)*chord*.28,w=chord*(1-u*.72)*(1+.16*Math.sin(u*9.4));return[(p[0]+span*u)*s,p[1]+Math.sin(u*1.8)*up-v*v*.06,lead+w*v]},nu=14,nv=5,V=[],W=[],ix=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=i/nu;V.push(...at_(u,j/nv));W.push(1,clamp((u-.45)/.2,0,1))}for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;ix.push(a,b,a+1,b,b+1,a+1,a,a+1,b,b,a+1,b+1)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));const n=[];for(let i=0;i<V.length/3;i++)n.push(0,1,0);g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(ix);this.add(g,c,{bone:B,W,glow});
   for(const v of[0,.45,.95]){const t=tubeG(Array.from({length:9},(_,i)=>at_(i/8*(v?.86:1),v*(i/8))),span*.022,.25);const w=[];const q=t.attributes.position;for(let i=0;i<q.count;i++)w.push(1,clamp((Math.abs(q.getX(i))-p[0])/span*5-2.25,0,1));this.add(t,rib,{bone:B,W:w})}}return this}
 tail(pts,r,c='a',o={}){const n=pts.length-1,B={k:4,p1:pts[0],p2:pts[0],ph:o.ph||0,am:[o.sway==null?.3:o.sway,o.lift||.08,1]};for(let i=0;i<n;i++)this.cap(pts[i],pts[i+1],r[0]+(r[1]-r[0])*i/n,r[0]+(r[1]-r[0])*(i+1)/n,Array.isArray(c)?c[i%c.length]:c,{bone:B,wa:i/n,wb:(i+1)/n,k:.1,...o});this.tb=B;return this}
}
function tubeG(P_,r,tip=.1,n=6){const V=[],ix=[],A=P_.map(p=>new THREE.Vector3(...p)),t=new THREE.Vector3(),x=new THREE.Vector3(),y=new THREE.Vector3(),up=new THREE.Vector3(.13,.31,.94).normalize();A.forEach((p,i)=>{t.copy(A[Math.min(i+1,A.length-1)]).sub(A[Math.max(i-1,0)]).normalize();x.crossVectors(t,up).normalize();y.crossVectors(x,t);const q=r*(1-(1-tip)*i/(A.length-1));for(let j=0;j<n;j++){const a=j/n*TAU,c=Math.cos(a)*q,s=Math.sin(a)*q;V.push(p.x+x.x*c+y.x*s,p.y+x.y*c+y.y*s,p.z+x.z*c+y.z*s)}});for(let i=0;i<A.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;ix.push(a,b,a+n,b,b+n,a+n)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setIndex(ix);g.computeVertexNormals();return g}
const hornG=(a,b,c,r,n=6)=>tubeG(Array.from({length:7},(_,i)=>{const t=i/6,u=1-t;return[0,1,2].map(k=>u*u*a[k]+2*u*t*b[k]+t*t*c[k])}),r,.02,n);
// distance to one piece
function pd(p,x,y,z){const a=p.a;if(p.bx){const q=p.rot?Math.cos(p.rot):1,s=p.rot?Math.sin(p.rot):0,X=x-a[0],Z=z-a[2],u=Math.abs(X*q-Z*s)-p.bx[0]+p.r1,v=Math.abs(y-a[1])-p.bx[1]+p.r1,w=Math.abs(X*s+Z*q)-p.bx[2]+p.r1;p.t=0;return Math.hypot(Math.max(u,0),Math.max(v,0),Math.max(w,0))+Math.min(Math.max(u,v,w),0)-p.r1}
 if(p.e){const e=p.e,X=(x-a[0])/e[0],Y=(y-a[1])/e[1],Z=(z-a[2])/e[2],k=Math.hypot(X,Y,Z),g=Math.hypot(X/e[0],Y/e[1],Z/e[2]);p.t=0;return g<1e-6?-p.r1:k*(k-1)/g}
 const b=p.b,dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=dx*dx+dy*dy+dz*dz,X=x-a[0],Y=y-a[1],Z=z-a[2],t=L?Math.max(0,Math.min(1,(X*dx+Y*dy+Z*dz)/L)):0;p.t=t;return Math.hypot(X-dx*t,Y-dy*t,Z-dz*t)-p.r1-(p.r2-p.r1)*t}
// building a body takes a while, so the work can pause: whoever runs it decides how much to do each frame
const atOnce=it=>{let r;do r=it.next();while(!r.done);return r.value},skin=(S,cell)=>atOnce(skinJ(S,cell)),mould=(S,lod)=>atOnce(mouldJ(S,lod));
function*skinJ(S,cell){if(!S.P.length)return{V:[],ix:[],smp:()=>1,bb:[]};const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],bb=S.P.map(p=>{const m=(p.e||p.bx?Math.max(...(p.e||p.bx))*(p.bx?1.45:1):Math.max(p.r1,p.r2))+p.k+cell*1.5,q=[0,1,2].map(i=>[Math.min(p.a[i],p.b[i])-m,Math.max(p.a[i],p.b[i])+m]);q.forEach((v,i)=>{lo[i]=Math.min(lo[i],v[0]);hi[i]=Math.max(hi[i],v[1])});return q});
 const n=lo.map((l,i)=>Math.ceil((hi[i]-l)/cell)+2),[nx,ny,nz]=n,F_=new Float32Array(nx*ny*nz).fill(9),id=(i,j,k)=>(k*ny+j)*nx+i;
 for(let q=0;q<S.P.length;q++){const p=S.P[q],r=bb[q].map((v,i)=>[Math.max(0,Math.floor((v[0]-lo[i])/cell)),Math.min(n[i]-1,Math.ceil((v[1]-lo[i])/cell))]);for(let k=r[2][0];k<=r[2][1];k++){yield;for(let j=r[1][0];j<=r[1][1];j++)for(let i=r[0][0];i<=r[0][1];i++){const d=pd(p,lo[0]+i*cell,lo[1]+j*cell,lo[2]+k*cell),g=id(i,j,k),f=F_[g],h=Math.max(p.k-Math.abs(f-d),0)/p.k;F_[g]=Math.min(f,d)-h*h*p.k*.25}}}
 // surface nets
 const V=[],ix=[],vi=new Int32Array(nx*ny*nz).fill(-1),C=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],f=new Float32Array(8);
 for(let k=0;k<nz-1;k++){yield;for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0;for(let c=0;c<8;c++){f[c]=F_[id(i+C[c][0],j+C[c][1],k+C[c][2])];if(f[c]<0)m|=1<<c}if(!m||m==255)continue;let x=0,y=0,z=0,q=0;for(const[a,b]of E)if((f[a]<0)!=(f[b]<0)){const t=f[a]/(f[a]-f[b]);x+=C[a][0]+(C[b][0]-C[a][0])*t;y+=C[a][1]+(C[b][1]-C[a][1])*t;z+=C[a][2]+(C[b][2]-C[a][2])*t;q++}vi[id(i,j,k)]=V.length/3;V.push(lo[0]+(i+x/q)*cell,lo[1]+(j+y/q)*cell,lo[2]+(k+z/q)*cell)}}
 const quad=(a,b,c,d,s)=>{if(a<0||b<0||c<0||d<0)return;s?ix.push(a,b,c,a,c,d):ix.push(a,c,b,a,d,c)};
 for(let k=1;k<nz-1;k++){yield;for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const o=F_[id(i,j,k)]<0;if(o!=F_[id(i+1,j,k)]<0)quad(vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)],o);if(o!=F_[id(i,j+1,k)]<0)quad(vi[id(i-1,j,k-1)],vi[id(i-1,j,k)],vi[id(i,j,k)],vi[id(i,j,k-1)],o);if(o!=F_[id(i,j,k+1)]<0)quad(vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)],o)}}
 const smp=(x,y,z)=>{const a=clamp((x-lo[0])/cell,0,nx-1.01),b=clamp((y-lo[1])/cell,0,ny-1.01),c=clamp((z-lo[2])/cell,0,nz-1.01),i=a|0,j=b|0,k=c|0,u=a-i,v=b-j,w=c-k,q=(j,k)=>F_[id(i,j,k)]*(1-u)+F_[id(i+1,j,k)]*u;return(q(j,k)*(1-v)+q(j+1,k)*v)*(1-w)+(q(j,k+1)*(1-v)+q(j+1,k+1)*v)*w};
 return{V,ix,smp,bb}}
const colP=c=>c=='a'?[0,0,0,1,0]:c=='b'?[0,0,0,0,1]:Array.isArray(c)?colP(c[0]).map((v,i)=>v*(1-c[2])+colP(c[1])[i]*c[2]):(q=>[q.r,q.g,q.b,0,0])(lin(c));
// which joint a point of the body follows, and its colours
function weigh(S,x,y,z,cl,bb){let T=0,gl=0;const c=[0,0,0,0,0],bn=new Map();S.P.forEach((p,q)=>{if(bb){const b=bb[q];if(x<b[0][0]||x>b[0][1]||y<b[1][0]||y>b[1][1]||z<b[2][0]||z>b[2][1])return}const d=Math.max(0,pd(p,x,y,z)),w=Math.exp(-d/(S.o.sharp||p.k*.28+.004));if(w<1e-4)return;T+=w;for(let j=0;j<5;j++)c[j]+=cl[q][j]*w;gl+=p.g*w;const o=bn.get(p.bone)||[0,0,0];o[0]+=w;o[1]+=w*(p.wa+(p.wb-p.wa)*p.t);o[2]+=(+p.seg||0)*w;bn.set(p.bone,o)});
 let B=null,bw=null;for(const[k,o]of bn)if(k&&(!bw||o[0]>bw[0])){B=k;bw=o}if(!T)T=1;for(let j=0;j<5;j++)c[j]/=T;return{c,B,w1:B?bw[1]/T:0,w2:B?bw[2]/T:0,gl:gl/T}}
// fewer corners for hard parts far away: those that share a small cube and face the same way become one
function lessG(p,cell,far){const g=p.g,a=g.attributes.position,q=g.attributes.normal,n=a.count,ix=g.index?g.index.array:null,m=ix?ix.length:n;if(!g.boundingBox)g.computeBoundingBox();const s=g.boundingBox.getSize(new THREE.Vector3()).toArray().sort((x,y)=>y-x);if(far&&s[1]<cell*.3)return 0;if(p.flat||m<120)return p;
 const K=new Map(),id=new Int32Array(n),S=[],c1=p.C?null:colP(p.c);for(let i=0;i<n;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),u=q.getX(i),v=q.getY(i),w=q.getZ(i),k=((Math.round(x/cell)+512)*1048576+(Math.round(y/cell)+512)*1024+Math.round(z/cell)+512)*8+(u>0?1:0)+(v>0?2:0)+(w>0?4:0);let j=K.get(k),e;if(j==null){K.set(k,j=S.length);S.push(e=new Float64Array(16))}else e=S[j];id[i]=j;const c=p.C?p.C[i].length==5&&typeof p.C[i]!='string'?p.C[i]:colP(p.C[i]):c1;e[0]++;e[1]+=x;e[2]+=y;e[3]+=z;e[4]+=u;e[5]+=v;e[6]+=w;for(let t=0;t<5;t++)e[7+t]+=c[t];e[12]+=p.W?p.W[i*2]:p.wa;e[13]+=p.W?p.W[i*2+1]:+p.seg||0;e[14]+=p.A?p.A[i]:1;e[15]+=p.G?p.G[i]:p.glow||0}
 const I=[],D=new Set();for(let i=0;i<m;i+=3){const x=id[ix?ix[i]:i],y=id[ix?ix[i+1]:i+1],z=id[ix?ix[i+2]:i+2];if(x==y||y==z||x==z)continue;const lo=Math.min(x,y,z),k=lo==x?[x,y,z]:lo==y?[y,z,x]:[z,x,y],h=(k[0]*n+k[1])*n+k[2];if(D.has(h))continue;D.add(h);I.push(x,y,z)}
 if(!I.length)return 0;const o={...p,C:[],W:[],A:[],G:[]},V=[],N=[];for(const e of S){const k=1/e[0],l=Math.hypot(e[4],e[5],e[6])||1;V.push(e[1]*k,e[2]*k,e[3]*k);N.push(e[4]/l,e[5]/l,e[6]/l);o.C.push([e[7]*k,e[8]*k,e[9]*k,e[10]*k,e[11]*k]);o.W.push(e[12]*k,e[13]*k);o.A.push(e[14]*k);o.G.push(e[15]*k)}
 o.g=new THREE.BufferGeometry();o.g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));o.g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));o.g.setIndex(I);return o}
function*mouldJ(S,lod){const lz=[1,1.7,2.7][lod],gem=S.o.gem,cell=S.cell*(gem?[gem,gem*1.1,gem*1.3][lod]:lz);if(S.xen){const m=cell*(lod?.62:.58);S={__proto__:S,P:S.P.map(p=>p.e||p.bx||Math.min(p.r1,p.r2)>=m?p:{...p,r1:Math.max(p.r1,m),r2:Math.max(p.r2,m)})}}const M=yield*skinJ(S,cell),O={position:[],normal:[],color:[],pw:[],rg:[],p1:[],p2:[],am:[],p3:[]},ix=[],n=M.V.length/3,sw=S.sw||(c=>c),cl=S.P.map(p=>colP(sw(p.c))),e=cell*.6,Z0={k:0,p1:[0,0,0],p2:[0,0,0],ph:0,am:[1,0,0]},Z3=[0,0,0],ZX={k:0,p1:Z3,p2:Z3,ph:0,am:[0,0,0]};
 // ty: 0 skin, 1 thin (fur, leaf, feather, fin), 2 crystal or ice, 3 metal, 4 bone or stone, 5 soft and glowing
 const put_=(x,y,z,nx,ny,nz,c,ao,B,w1,w2,gl,ty=0)=>{O.position.push(x,y,z);O.normal.push(nx,ny,nz);O.color.push(c[0],c[1],c[2]);O.pw.push(c[3],c[4],clamp(ao,0,1)+ty*2);const b=B||Z0;O.rg.push(b.k,b.ph,w1,w2);O.p1.push(...b.p1);O.p2.push(...b.p2);O.p3.push(...(b.p3||Z3));O.am.push(...b.am,gl);return O.position.length/3-1};
 const Q=[];for(let i=0;i<n;i++){if(!(i&31))yield;const x=M.V[i*3],y=M.V[i*3+1],z=M.V[i*3+2];let nx=M.smp(x+e,y,z)-M.smp(x-e,y,z),ny=M.smp(x,y+e,z)-M.smp(x,y-e,z),nz=M.smp(x,y,z+e)-M.smp(x,y,z-e);const L=Math.hypot(nx,ny,nz)||1;nx/=L;ny/=L;nz/=L;
  const w=weigh(S,x,y,z,cl,M.bb),c=w.c;let ao=1;for(const h of[1.5,3.5,7]){const d=S.cell*h*(gem?1:cell/S.cell/lz);ao-=Math.max(0,d-M.smp(x+nx*d,y+ny*d,z+nz*d))/d*.3}
  const bel=clamp(-ny*.8-.1,0,1)*.5;c[4]+=c[3]*bel*.7;c[3]*=1-bel*.7;w.p=[x,y,z];w.n=[nx,ny,nz];w.ao=clamp(ao,.25,1);Q.push(w)}
 if(gem)for(let i=0;i<M.ix.length;i+=3){if(i%384==0)yield;const a=Q[M.ix[i]],b=Q[M.ix[i+1]],c=Q[M.ix[i+2]],u=[0,1,2].map(k=>b.p[k]-a.p[k]),v=[0,1,2].map(k=>c.p[k]-a.p[k]),f=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...f)||1;for(const q of[a,b,c])ix.push(put_(...q.p,f[0]/l,f[1]/l,f[2]/l,q.c,q.ao,q.B,q.w1,q.w2,q.gl))}
 else{for(const q of Q)put_(...q.p,...q.n,q.c,q.ao,q.B,q.w1,q.w2,q.gl);for(const v of M.ix)ix.push(v)}
 for(const p0 of S.X){if(lod&&p0.tiny)continue;yield;const p=lod&&S.xen?lessG(p0,S.cell*(lod>1?5:2.6),lod>1):p0;if(!p)continue;const g=p.flat&&p.g.index?p.g.toNonIndexed():p.g;if(p.flat)g.computeVertexNormals();const a=g.attributes.position,q=g.attributes.normal,b0=O.position.length/3,c=colP(sw(p.c)),ty=p.ty!=null?p.ty:S.ty?S.ty(p.c):0;for(let i=0;i<a.count;i++)put_(a.getX(i),a.getY(i),a.getZ(i),q.getX(i),q.getY(i),q.getZ(i),p.C?p.C[i].length==5&&typeof p.C[i]!='string'?p.C[i]:colP(p.C[i]):c,p.A?p.A[i]:1,p.bone||(S.xen?ZX:null),p.W?p.W[i*2]:p.wa,p.W?p.W[i*2+1]:+p.seg||0,p.G?p.G[i]:p.glow||0,ty);if(g.index)for(const v of g.index.array)ix.push(v+b0);else for(let i=0;i<a.count;i++)ix.push(b0+i)}
 if(S.dress){const D={S,lod,Q,put_,ix,L:[]};yield;if(S.xen&&S.more){const W=[],no=()=>{};S.more({...grower(D),coat:no,plant:no,sail:no,spots:(k,n,o)=>{W.push([k,n,o]);return[]}});for(const[k,n,o]of W)yield*spotsJ(S,k,Math.round(n/FEW[lod]),o)}S.dress(D);for(let i=0;i<D.L.length;i++){if(!(i&7))yield;D.plant(...D.L[i])}}yield;
 const g=new THREE.BufferGeometry();for(const k in O){g.setAttribute(k,new THREE.Float32BufferAttribute(O[k],{pw:3,rg:4,am:4}[k]||3));yield}g.setIndex(ix);return g}
// ── motion and skin ──
const RIG=`attribute vec4 rg,am,ia,ib;attribute vec3 p1,p2;uniform float uT,uBr;
vec3 rX(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);}
vec3 rY(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);}
vec3 rZ(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);}
void bend(inout vec3 p,inout vec3 n){float k=rg.x,aw=1.-ib.w,t=uT*(1.-.65*ib.w)+ib.x*7.;
 if(k<.5){p+=n*sin(t*1.9+p.z*1.5)*.016*am.x*uBr;}
 else if(k<1.5){float s=ia.x+rg.y,a=sin(s)*am.x*ia.y*rg.z+sin(t*.9+rg.y)*.015,b=-max(0.,cos(s))*am.y*ia.y*rg.w-ib.w*.25*rg.w;p=rX(p-p2,b)+p2;n=rX(n,b);p=rX(p-p1,a+ib.w*.12*rg.z)+p1;n=rX(n,a);}
 else if(k<2.5){float s=ia.x+rg.y,a=sin(s)*am.x*ia.y*rg.z*am.z,l=(max(0.,cos(s))*am.y*ia.y+(.02+.05*step(.93,sin(t*1.3+rg.y*2.)))*sin(t*2.+rg.y))*rg.z*am.z,b=-max(0.,cos(s))*am.y*.8*ia.y*rg.w*am.z;p=rZ(p-p2,b)+p2;n=rZ(n,b);p=rY(rZ(p-p1,l),a)+p1;n=rY(rZ(n,l),a);}
 else if(k<3.5){float f=t*am.y+rg.y,a=(sin(f)*am.x+.08)*rg.z*am.z,b=sin(f-1.1)*am.x*.75*rg.w*am.z;p=rZ(p-p2,b)+p2;n=rZ(n,b);p=rZ(p-p1,a)+p1;n=rZ(n,a);}
 else if(k<4.5){float w=rg.z*rg.z,s=t*2.1+rg.y+ia.x*.5-rg.z*2.6;p.x+=sin(s)*am.x*w;p.y+=cos(s*.8)*am.y*w-max(0.,ia.w)*am.y*w;}
 else{float j=am.y*(max(0.,ia.w)*1.5+.12+.1*sin(t*1.6))*rg.w;p=rX(p-p2,j)+p2;n=rX(n,j);float a=(-am.x*max(0.,-ia.w)+max(0.,ia.w)*.22+sin(t*1.1)*.035)*rg.z,y=sin(t*.55+ib.x*3.)*.14*rg.z*aw;p=rY(rX(p-p1,a),y)+p1;n=rY(rX(n,a),y);}
 float d=ib.y;p.y*=1.-.72*d;p.xz*=1.+.3*d;p.y*=1.-.16*ib.w;}
`;
// wildlife has its own colours, apart from the swarm's
const WILD={strider:[['#2f6d74','#f2cf96'],['#5b7fb8','#f4fbff'],['#6b2f2a','#ffb45c'],['#3d6b3a','#e6e08a'],['#1d6f8a','#ffd9a0'],['#3a3f92','#8df0ff'],['#6b5a2c','#e0d68a'],['#8a6fb0','#fff0d8'],['#4f6472','#e0a878'],['#4a78b8','#ffd0f4']],grazer:[['#8a6a3c','#e8d3a0'],['#7a93ad','#eef6ff'],['#3e3236','#e0763a'],['#4c7a55','#cfe28a'],['#2a7f78','#ffe2b8'],['#54407e','#f0a8ff'],['#4d5e38','#d0b86a'],['#6f86b8','#ffe0c8'],['#6b5a50','#9fc0b8'],['#7a5cb0','#b8f4ff']],ray:[['#345a86','#a8dcea'],['#8fa8c8','#ffffff'],['#7a2c2a','#ffcf6a'],['#2f7a6a','#d8f0a0'],['#22558f','#8ff0e0'],['#7a3aa8','#ffb8ec'],['#7a7a34','#e8e8a0'],['#d08aa8','#fff0e0'],['#56707a','#ffb070'],['#9a6ad0','#c8fff8']]};
function tint(k,U){const w=WILD[k]&&(WILD[k][pid]||WILD[k][0]),c=w||FC[pid]||FC[0];U.uA.value.copy(lin(c[0])).multiplyScalar(w?.9:.62);U.uB.value.copy(lin(c[1])).multiplyScalar(w?1:.88)}
function beastMat(o){const vn=o.vein?lin(o.vein):new THREE.Color(0,0,0),V3=()=>({value:new THREE.Color()}),U={uBr:{value:o.breath||1},uK:{value:new THREE.Vector4(o.scale,o.stripe,o.rock?1:0,o.sleek||0)},uV:{value:vn},uT:cU.t,uA:V3(),uB:V3(),uC:V3(),uE:V3(),uS:{value:10},uQ:{value:new THREE.Vector4(.5,1,.055,0)}},dep=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}),m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62-o.wet*.3,metalness:0,envMapIntensity:.55});
 const vs=(s,dp_)=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+(dp_?'':'attribute vec3 pw;varying vec3 vLp,vPw,vNo;varying vec2 vYw;varying float vGl;varying vec4 vIa,vIb;')+RIG)};
 dep.onBeforeCompile=s=>{vs(s,1);s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position,bN=normal;bend(transformed,bN);transformed*=1.-ib.y;')};dep.customProgramCacheKey=()=>'beastD';
 m.onBeforeCompile=s=>{vs(s);s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','vec3 bP=position,objectNormal=normal;bend(bP,objectNormal);').replace('#include <begin_vertex>','vec3 transformed=bP;vLp=position;vPw=pw;vNo=normal;vGl=am.w;vIa=ia;vIb=ib;vYw=normalize(vec2(instanceMatrix[0].x,-instanceMatrix[0].z));');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uA,uB,uC,uE,uV;uniform vec4 uK,uQ;uniform float uT,uS;varying vec3 vLp,vPw,vNo;varying vec2 vYw;varying float vGl;varying vec4 vIa,vIb;'+NOISE3+`
   vec2 cellX(vec3 p,out vec3 ci,out vec3 co){vec3 i=floor(p),f=fract(p);float a=9.,b=9.;ci=i;co=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z),q=g+vec3(h31(i+g),h31(i+g+7.),h31(i+g+13.))*.8-f;float d=dot(q,q);if(d<a){b=a;a=d;ci=i+g;co=q;}else if(d<b)b=d;}return sqrt(vec2(a,b));}
   float strand(vec3 p,float a,float b,float w){return mix(n31(vec3(p.x*a,p.y*b,p.z*b*1.2)),n31(vec3(p.z*a+p.y*b*1.6,p.y*b,p.x*b)+31.),w);}`)
  .replace('#include <color_fragment>',`float ty=floor(vPw.z*.5+.001),ao=vPw.z-ty*2.;vec3 nO=normalize(vNo);float up=nO.y,nv=1.-abs(dot(normalize(vViewPosition),normalize(vNormal))),s0=uK.x*1.45,fw_=length(fwidth(vLp))*s0,lo_=1.-smoothstep(.22,.75,fw_);
   float nA=n31(vLp*uK.x*.35+vIb.x*9.),nW=n31(vLp*2.)*.6;vec3 sp=vLp*s0+nW;float nB=mix(.5,n31(sp*2.7),1.-smoothstep(.09,.3,fw_));
   float dv=n31(vLp*11.+vIb.x*5.)*.7+nB*.3;if(vIb.y>.001&&dv<vIb.y*1.05)discard;
   vec3 pa=uA*vPw.x+uB*vPw.y,fx=vColor;if(uK.z>.5&&ty<.5){pa+=fx;fx=vec3(0.);}float sk=ty<.5?min(1.,vPw.x+vPw.y+uK.z):0.,pl=.8,hB=0.,ro=roughness,me=0.;vec3 em=vec3(0.),tilt=vec3(0.);
   if(sk>.01){vec3 ci=vec3(0.),co=vec3(0.);vec2 cl=vec2(.35,.75);float h=.5,top=smoothstep(.12,.75,up),q=s0;
    vec3 c=mix(pa,mix(uA*.45,uB,.25),smoothstep(.5,.62,n31(vec3(vLp.x*.8,vLp.y*1.2,vLp.z*uK.x*.7)+vIb.x*3.))*vPw.x*uK.y);c*=(.72+.5*nA)*(.86+.28*fract(vIb.x*5.3));
    if(uS<.5||uS>9.5){ // desert hide: long dry scales with dust on the back. 10 is bare rock
     if(lo_>0.)cl=cellX(sp*vec3(1.,1.,uS<.5?.7:1.),ci,co);h=h31(ci+3.);pl=mix(.8,smoothstep(.02,.26,cl.y-cl.x),lo_);if(uS<.5)c*=mix(1.,.76+.48*h,lo_);c=mix(c,uC*(.78+.35*nA),top*smoothstep(.34,.72,n31(vLp*uK.x*.6+7.))*uQ.x);
     c*=mix(1.,.62+.42*pl,.75)*(.88+.24*nB);c*=.72+.28*smoothstep(-.4,1.,1.-vPw.x+nB*.6);hB=pl*.6+nB*.5;ro=clamp(ro+(nB-.5)*.25+(1.-pl)*.25+(uS<.5?.12:0.),.12,1.);}
    else if(uS<1.5){ // thick fur, frosted on top
     float w=smoothstep(.35,.75,abs(nO.x)),f=mix(.5,strand(vLp,q*3.4,q*.55,w)*.6+strand(vLp+3.,q*8.,q*1.1,w)*.4,lo_);pl=mix(smoothstep(.28,.72,f),.64+.12*f,uK.w);c=mix(c*.55,c*1.2+.02,pl);c=mix(c,uC*(.74+.3*pl),smoothstep(.2,.75,up*.7+nA*.55)*uQ.x);hB=pl*1.1;ro=.93;em+=uC*pow(nv,2.6)*.09*ao;}
    else if(uS<2.5){ // cooled rock over fire
     if(lo_>0.)cl=cellX(sp*.58,ci,co);float ed=cl.y-cl.x;h=h31(ci+3.);pl=mix(.8,smoothstep(.03,.2,ed),lo_);c*=(.5+.75*h)*(.78+.44*nB);c=mix(c,uC*(.6+.6*nB),top*smoothstep(.3,.75,nA)*uQ.x);c*=.4+.62*pl;
     em+=uE*mix(.1,smoothstep(.15,.02,ed),lo_)*smoothstep(.34,.6,n31(vLp*uK.x*.24+vIb.x*4.+2.))*uQ.y*(1.5+.8*sin(uT*1.7+h*9.+vLp.y*2.));hB=pl*1.2+nB*.45;ro=.9;}
    else if(uS<3.5){ // bark, with moss where rain would settle
     float k1=1.-abs(n31(vec3(vLp.x*q*1.7,vLp.y*q*.5,vLp.z*q*1.7)+nW*2.)*2.-1.),k2=1.-abs(n31(vec3(vLp.x*q*4.,vLp.y*q*1.2,vLp.z*q*4.))*2.-1.);pl=mix(.7,smoothstep(.35,.85,k1*.65+k2*.35),lo_);c*=.5+.72*pl;float mf=mix(.5,n31(sp*5.),1.-smoothstep(.06,.2,fw_)),ms=smoothstep(.4,.56,up*.4+n31(vLp*uK.x*.55+3.)*.62+.07*k2);c=mix(c,uC*(.45+.85*mf)*(.8+.4*nA),ms*uQ.x);hB=mix(pl*1.1,mf*1.3+.5,ms);ro=.94;}
    else if(uS<4.5){ // wet overlapping fish scales, pale below, lights along the side
     if(lo_>0.)cl=cellX(sp*vec3(1.25,1.25,.95),ci,co);h=h31(ci+3.);pl=mix(.72,clamp(.5+co.z*.85+co.y*.35,0.,1.)*smoothstep(0.,.1,cl.y-cl.x),lo_);c=mix(mix(uB,vec3(.86,.9,.86),.45)*(.8+.3*nA),c,smoothstep(-.6,.05,up));c*=.5+.8*pl;c=mix(c,c*vec3(.55,1.25,1.45)+vec3(0.,.03,.04),smoothstep(.15,.9,nv));
     em+=uE*smoothstep(.22,.08,cl.x)*step(.87,h)*smoothstep(.3,.7,abs(nO.x))*lo_*uQ.y*(1.1+.8*sin(uT*2.+vLp.z*3.));hB=pl*.8;ro=.17+.16*nB;}
    else if(uS<5.5){ // soft skin with glowing spots
     if(lo_>0.)cl=cellX(sp*.5,ci,co);h=h31(ci+3.);float on=step(.42,h)*lo_,rr=.13+.21*h,s=smoothstep(rr,rr-.07,cl.x)*on,rg_=smoothstep(rr+.12,rr+.02,cl.x)*on;c*=.7+.55*nB;c=mix(c,c*1.9,rg_*(1.-s)*.6);c=mix(c,uE*.45,s);em+=uE*s*uQ.y*(.75+.4*sin(uT*1.6+h*21.))+mix(uE,uB,.5)*pow(nv,2.6)*.13*ao;hB=s*.7+nB*.35;ro=.58;}
    else if(uS<6.5){ // slime and warts
     if(lo_>0.)cl=cellX(sp*.85,ci,co);h=h31(ci+3.);float w=max(0.,1.-cl.x/(.2+.3*h))*step(.3,h)*lo_;w=w*(2.-w);c=mix(c,uB*.8,smoothstep(.42,.6,n31(vLp*uK.x*.42+vIb.x*6.))*.65*vPw.x);c=mix(c,uA*.38,smoothstep(.55,.68,n31(vLp*uK.x*.95+11.))*.7);c=mix(c,uC,w*.5);c*=.85+.3*nB;hB=w*1.5+nB*.22;ro=.11+.2*(1.-nB);em+=uE*w*w*uQ.y*step(.82,h)*.8;}
    else if(uS<7.5){ // rows of feathers with pale edges
     if(lo_>0.)cl=cellX(sp*vec3(1.4,1.25,.72),ci,co);h=h31(ci+3.);float lp=clamp(.5+co.z*.72+co.y*.3,0.,1.),sh=smoothstep(.08,0.,abs(co.x*.8+co.y*.3))*lo_;pl=mix(.72,lp,lo_);c*=(.62+.6*pl)*(.86+.28*h);c=mix(c,uC*.95,smoothstep(.62,.98,lp)*.5*lo_*uQ.x);c=mix(c,uC*(.75+.3*pl),smoothstep(-.05,-.7,up)*.7);c*=1.-.2*sh;hB=pl*.9-sh*.2;ro=.9;em+=uC*pow(nv,2.8)*.08*ao;}
    else if(uS<8.5){ // riveted plates, paint and rust
     vec3 an=abs(nO);vec2 g=(an.y>an.x&&an.y>an.z?vLp.xz:(an.x>an.z?vLp.zy:vLp.xy))*uK.x*.42;g.x+=.5*mod(floor(g.y),2.);vec2 a=abs(fract(g)-.5);float hp=h31(vec3(floor(g),3.)),ln=smoothstep(.45,.488,max(a.x,a.y))*lo_,bt=smoothstep(.06,.03,length(a-.4))*lo_,ru=smoothstep(.46,.68,n31(vLp*uK.x*.5+5.)*.72+n31(sp*1.5)*.36-.12*hp);
     vec3 pt=mix(c,uC*(.8+.3*nB),step(.82,hp)*step(.5,vPw.x));c=mix(pt*(.7+.45*nB)*(.8+.4*hp),vec3(.24,.088,.034)*(.5+.95*nB),ru*uQ.x);c*=1.-.62*ln;me=.82*(1.-ru)*(hp>.82?.3:1.);ro=mix(.34+.22*nB,.93,ru);hB=-ln*.9+bt*.8+ru*nB*.35;em+=uE*step(.94,hp)*smoothstep(.12,.07,length(fract(g)-.5))*lo_*uQ.y*(.5+.8*step(0.,sin(uT*3.+hp*70.)));}
    else{ // cut crystal: every face turns the light its own way
     if(lo_>0.)cl=cellX(sp*.4,ci,co);h=h31(ci+3.);tilt=(vec3(h31(ci+5.),h31(ci+9.),h31(ci+17.))-.5)*lo_*.4;vec3 ir=.5+.5*cos(6.283*(nv*.9+h*.45+vec3(0.,.33,.62)));c=mix(uA,uB,clamp(h*.8+vPw.y*.4,0.,1.))*(.7+.4*nA);c=mix(c,c*(.45+ir*1.15),.6);em+=uE*pow(nv,1.5)*.4*ao*uQ.y+ir*pow(nv,3.)*.3+c*.05;c=mix(c,vec3(.9),smoothstep(.06,0.,cl.y-cl.x)*lo_*.3);ro=.08;}
    diffuseColor.rgb=fx*(.88+.24*nB)+c;}
   else{vec3 c=vColor+pa;if(ty<.5)c*=.88+.24*nB;else if(ty<1.5){c*=.8+.34*nB;ro=.84;}else if(ty<2.5){float v=pow(nv,1.6);c=mix(c*.5,min(c*1.5+.12,vec3(1.2)),v);ro=.07;em+=c*(.08+.45*v);}else if(ty<3.5){me=.88;ro=.32+.4*nB;c*=.75+.4*nB;}else if(ty<4.5){c*=.7+.46*n31(vec3(vLp.x,vLp.y*.35,vLp.z)*s0*2.2);ro=.66;}else{em+=c*pow(nv,1.5)*.4;ro=.36;}diffuseColor.rgb=c;}
   diffuseColor.rgb*=.26+.74*ao;`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=ro;').replace('#include <metalnessmap_fragment>','float metalnessFactor=me;')
  .replace('#include <normal_fragment_maps>',`if(sk>.01){float fd=smoothstep(60.,12.,length(vViewPosition));normal=gBump(normal,hB*sk*.12/uK.x,fd);
   if(uS>8.5&&uS<9.5)normal=normalize(normal+(viewMatrix*vec4(tilt.x*vYw.x+tilt.z*vYw.y,tilt.y,tilt.z*vYw.x-tilt.x*vYw.y,0.)).xyz);}`)
  .replace('#include <emissivemap_fragment>',`float aw=1.-vIb.w*.85;totalEmissiveRadiance+=(uB*.75+vec3(.05,.03,.04))*pow(nv,3.2)*.3*ao*sk;totalEmissiveRadiance+=em*aw;
   totalEmissiveRadiance+=diffuseColor.rgb*vGl*(2.6+.7*sin(uT*3.+vIb.x*9.))*aw;
   if(uV.r+uV.g+uV.b>0.){float vv=smoothstep(uQ.z,.0,abs(n31(vLp*uK.x*.42)-.5))*smoothstep(.35,.6,n31(vLp*.9+4.));totalEmissiveRadiance+=uV*vv*(1.7+sin(uT*2.4+vLp.y*2.))*aw*sk;}
   totalEmissiveRadiance+=vec3(1.,.9,.8)*vIa.z*.42+vec3(1.,.28,.04)*vIb.z*(.4+.6*nB);
   if(vIb.y>.001)totalEmissiveRadiance+=vec3(1.,.55,.15)*smoothstep(vIb.y*1.05+.09,vIb.y*1.05,dv)*2.2;`)};
 m.customProgramCacheKey=()=>'beast';return{m,dep,U}}
class Herd{constructor(S,lod,g){this.g=g||mould(S,lod);this.lod=lod;this.cap=0;this.n=0;this.grow(8)}
 grow(c){const o=this.mesh,m=new THREE.InstancedMesh(this.g,this.M||Herd.mat,c);m.customDepthMaterial=Herd.dep;m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);this.M=m.material;this.dep=this.dep||Herd.dep;m.customDepthMaterial=this.dep;const A=new Float32Array(c*4),B_=new Float32Array(c*4);if(o){m.instanceMatrix.array.set(o.instanceMatrix.array);A.set(this.A);B_.set(this.B);scene.remove(o);o.dispose();const g=this.g;this.g=g.clone();g.dispose()}this.A=A;this.B=B_;this.g.setAttribute('ia',this.ia=new THREE.InstancedBufferAttribute(A,4).setUsage(THREE.DynamicDrawUsage));this.g.setAttribute('ib',this.ib=new THREE.InstancedBufferAttribute(B_,4).setUsage(THREE.DynamicDrawUsage));m.geometry=this.g;this.mesh=m;this.cap=c;scene.add(m)}
 add(x,y,z,yaw,s,a,b){if(this.n>=this.cap)this.grow(this.cap*2);const c=Math.cos(yaw)*s,q=Math.sin(yaw)*s,m=this.mesh.instanceMatrix.array,i=this.n*16;m[i]=c;m[i+1]=0;m[i+2]=-q;m[i+3]=0;m[i+4]=0;m[i+5]=s;m[i+6]=0;m[i+7]=0;m[i+8]=q;m[i+9]=0;m[i+10]=c;m[i+11]=0;m[i+12]=x;m[i+13]=y;m[i+14]=z;m[i+15]=1;this.A.set(a,this.n*4);this.B.set(b,this.n*4);this.n++}
 drop(){scene.remove(this.mesh);this.mesh.dispose();this.g.dispose()}
  end(){this.mesh.count=this.n;this.mesh.visible=this.n>0;if(this.n)this.mesh.instanceMatrix.needsUpdate=this.ia.needsUpdate=this.ib.needsUpdate=true;this.n=0}}
const herds={};
function herd(k,far){}
// ── drawing ──
const GRZ=new Set(['strider','grazer','sheep','rabbit']);
const GAIT={sheep:3.4,rabbit:2.6,crawler:5,spitter:4.4,flyer:1,bloater:3.4,brute:2.1,titan:.95,strider:2.3,grazer:1.9,ray:1,hive:0,boss:1.15};
let CORP=[];const splat0=splat;splat=function(f){splat0(f);if(f.k!='boss'&&f.corpse||CORP.length>40)return;f.corpse=1;CORP.push({k:f.k,pid,x:f.x,y:f.y,z:f.z,yaw:f.yaw,vy:0,t:0,s:f.d.r>2?2.6:1.3,seed:f.seed||0,ph:f.gp||0})};
function drawBeasts(dt,near){cU.t.value=performance.now()/1000;for(const k in herds)tint(k,herds[k].q.U);const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);
 for(const f of foes){if(!near(f.x,f.z,f.cv?55:90)||CV.hides(f))continue;if(f.seed==null){f.seed=Math.random();f.sz=.92+Math.random()*.16;f.gp=Math.random()*6;f.ms=0;f.ac=0}const rx=f.x-P.x,rz=f.z-P.z,D=rx*rx+rz*rz;f.bite=(f.bite||0)-dt;if(rx*fx+rz*fz<-9)continue;
  const hd=herds[f.k+'@'+pid],X=hd&&hd.S.xen?hd.S.o:null,mv=f.mv||0,want=f.k=='hive'?0:X?clamp(mv/.18,0,1):clamp(mv/(f.d.v*.55||1),0,1);f.ms+=((f.d.v?want:0)-f.ms)*Math.min(1,dt*7);f.gp+=X?mv*TAU/(X.stride*(f.sz||1))*dt:mv*(f.slow>0?.6:1)*GAIT[f.k]*dt;if(X){const w=f.py==null?0:Math.atan2(Math.sin(f.yaw-f.py),Math.cos(f.yaw-f.py))/Math.max(dt,.004);f.py=f.yaw;f.yr=(f.yr||0)+(clamp(w*.4,-1,1)-(f.yr||0))*Math.min(1,dt*5)}const gz=GRZ.has(f.k)&&want<.1&&!(f.run>0)?-1:f.bite>0||f.cd>f.d.cd-.35&&!f.d.calm?1:0;f.ac+=(gz-f.ac)*Math.min(1,dt*(gz>0?16:3));
  const sl=f.lair&&!f.awake?1:0;f.sl=(f.sl==null?sl:f.sl+(sl-f.sl)*Math.min(1,dt*2.5));const bob=f.d.fly||X?0:f.d.hop?Math.abs(Math.sin(f.gp))*.26*f.ms:Math.abs(Math.sin(f.gp))*.045*f.ms*f.d.r;
  herd(f.k,(q=>q>38?2:q>14?1:0)(Math.sqrt(D)/(f.d.r>2?2.4:f.d.r>1?1.5:1))).add(f.x,f.y+bob,f.z,f.yaw,f.k=='boss'||f.k=='hive'?1:f.sz,[f.gp%(Math.PI*200),f.ms,(f.fl>0?1:0)+(X&&f.burn>0?2:0),f.ac],[f.seed,0,X?f.yr:f.burn>0?1:0,f.sl])}
 CORP=CORP.filter(c=>(c.t+=dt)<c.s&&c.pid==pid);for(const c of CORP){if(c.y>0){c.vy-=14*dt;c.y=Math.max(0,c.y+c.vy*dt)}if(near(c.x,c.z,80)){const h=herds[c.k+'@'+pid],X=h&&h.S.xen;herd(c.k,X&&(c.x-P.x)**2+(c.z-P.z)**2<200?0:1).add(c.x,c.y,c.z,c.yaw,1,[c.ph,0,c.t<.09?1:0,X?0:-.4],[c.seed,clamp((c.t/c.s-(X?.3:.12))/(X?.7:.88),.001,1),0,X?Math.min(1,c.t*3.2):1])}}
 for(const k in herds)for(const i of[0,1,2])if(herds[k][i])herds[k][i].end()}
// ── the animals ── (forward is −z, feet at 0)
const HB_='#efe2c4';
// build the common ones while the loading bar is up, so the first raid never stutters
function hatch(){}

{const f=enterCombat;enterCombat=function(){f();CORP=[]}}
