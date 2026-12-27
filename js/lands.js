"use strict";
// ───────── The land: biomes, mountains and everything that grows ─────────
// ── quick noise: one square of random numbers per world, read smoothly ──
const LN=new Float32Array(65536);let lnS=null;
function landSeed(){const s=seed*31+pid;if(s===lnS)return;lnS=s;let q=Math.imul(s^0x3C6EF372,2654435761)|1;for(let i=0;i<65536;i++){q^=q<<13;q^=q>>>17;q^=q<<5;LN[i]=(q>>>0)/4294967296}}
const vn=(x,y)=>{const a=Math.floor(x),b=Math.floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);const j=(b&255)<<8,k=(b+1&255)<<8,c=a&255,d=a+1&255,p=LN[j|c],q=LN[j|d],r=LN[k|c],s=LN[k|d];return p+(q-p)*u+(r-p)*v+(p-q-r+s)*u*v};
const hs2=(x,y,s=0)=>LN[(x*73+y*179+s*37&255)<<8|(x*151+y*59+s*101&255)],sst=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
let dX_=0,dZ_=0;const vnd=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u0=x-a,v0=y-b,u=u0*u0*(3-2*u0),v=v0*v0*(3-2*v0),j=(b&255)<<8,k=(b+1&255)<<8,c=a&255,d=a+1&255,p=LN[j|c],q=LN[j|d]-p,r=LN[k|c]-p,s=LN[k|d]-p-q-r;dX_=6*u0*(1-u0)*(q+s*v);dZ_=6*v0*(1-v0)*(r+s*u);return p+q*u+r*v+s*u*v};
// rock worn by water: detail fades where the slope is already steep, which leaves ridges and gullies
function crag(x,y,n){let s=0,a=1,gx_=0,gz=0,t=0;for(let i=0;i<n;i++){const v=vnd(x,y);gx_+=dX_;gz+=dZ_;s+=a*v/(1+gx_*gx_+gz*gz);t+=a;a*=.5;const X=1.6*x-1.2*y;y=1.2*x+1.6*y;x=X}return s/t}
function ridge(x,y,n){let s=0,a=1,t=0,w=1;for(let i=0;i<n;i++){let v=1-Math.abs(2*vn(x,y)-1);v*=v*w;w=clamp(v*1.8,0,1);s+=a*v;t+=a;a*=.5;const X=1.6*x-1.2*y;y=1.2*x+1.6*y;x=X}return s/t}
// lone towers of rock: one in some squares of a grid. gives [height, how far in from the edge 0..1]
function towers(x,z,g_,odds,s,f){const a=Math.floor(x/g_),b=Math.floor(z/g_);let h=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const A=a+i,B_=b+j,r=hs2(A,B_,s);if(r>odds)continue;const cx_=(A+.25+hs2(A,B_,s+1)*.5)*g_,cz=(B_+.25+hs2(A,B_,s+2)*.5)*g_,v=f(Math.hypot(x-cx_,z-cz),r/odds,A,B_,x-cx_,z-cz);if(v>h)h=v}return h}
const shelf=(h,L,a=.12,b=.55)=>{const k=h/L,f=k-Math.floor(k);return(Math.floor(k)+sst(a,b,f)*.88+f*.12)*L};

// ── what the mountains of each world are like ──
// c: four rock colours. p: layer height, layer strength, and how flat rock must be before soil or snow lies on it (none, all). q: snow from this height, over this many metres, veins of light, shine
// top: colour of what lies on top (none: the ground itself). hot: colour of the light. st: the style the shader draws
const MTN=[
 {c:['#54524e','#7d7a74','#a39f97','#403e3c'],p:[6.5,.22,.46,.7],q:[46,44,0,0],st:0,out:'#5f8a40'},
 {c:['#5a6a80','#8296ac','#a9bccb','#46546a'],p:[7,.3,.5,.72],q:[16,40,0,.1],top:'#f2f7fc',st:1},
 {c:['#2a2226','#453637','#5e4640','#1b1618'],p:[6,.3,.7,.95],q:[1e4,1,1,0],hot:'#ff5a14',st:2},
 {c:['#5d6152','#8a8a72','#a9a68c','#454a40'],p:[5,.4,.42,.66],q:[1e4,1,0,0],st:3,out:'#5f8a44'},
 {c:['#4f5a58','#7c867c','#b4b09a','#3a4444'],p:[4.4,.45,.44,.7],q:[1e4,1,0,0],st:4,out:'#6f9a4c'},
 {c:['#33265a','#52408a','#7a5fb4','#231a40'],p:[8,.35,.62,.9],q:[1e4,1,.8,.15],hot:'#5ff0c8',st:5},
 {c:['#3a3c2a','#5a5a40','#77755a','#2a2c20'],p:[4,.4,.4,.68],q:[1e4,1,0,.1],st:6},
 {c:['#a49a94','#d6d0c6','#f0ece2','#86807c'],p:[5,.5,.5,.74],q:[1e4,1,0,0],st:7,out:'#9ac07c'},
 {c:['#4a4850','#6a666e','#8a6a50','#33323a'],p:[3,.25,.94,1.02],q:[1e4,1,1,.5],hot:'#ffc06a',st:8},
 {c:['#7a68c0','#a890e4','#e0b8f4','#5a4c9c'],p:[9,.2,.93,1.02],q:[1e4,1,1,.8],hot:'#c08aff',st:9},
 {c:['#7a3522','#c46a3c','#e8b078','#5a2a20'],p:[3.4,.85,.62,.86],q:[1e4,1,0,0],st:0}];

// ── inside the map: the cliffs that were always there, given a proper shape ──
// heights are kept per corner of every tile, so what you see is exactly what you stand on
const NV=N+1;
const mtnAt=(x,z)=>{const m=cur&&cur.mh;if(!m||x<0||z<0||x>=N||z>=N)return 0;if(pid==8)return m[(z|1)*NV+(x|1)];const i=x|0,j=z|0,u=x-i,v=z-j,k=j*NV+i;return(m[k]*(1-u)+m[k+1]*u)*(1-v)+(m[k+NV]*(1-u)+m[k+NV+1]*u)*v};
function raiseMtn(){landSeed();const c=cur.cl,S=NV*NV,D=new Float32Array(S),M=cur.mh=new Float32Array(S),r2=Math.SQRT2,p=pid;
 for(let z=0;z<NV;z++)for(let x=0;x<NV;x++)D[z*NV+x]=x&&z&&x<N&&z<N&&water[z*N+x]==2&&water[z*N+x-1]==2&&water[(z-1)*N+x]==2&&water[(z-1)*N+x-1]==2?99:0;
 for(let z=1;z<N;z++)for(let x=1;x<N;x++){const k=z*NV+x;if(D[k])D[k]=Math.min(D[k],D[k-1]+1,D[k-NV]+1,D[k-NV-1]+r2,D[k-NV+1]+r2)}
 for(let z=N-1;z>0;z--)for(let x=N-1;x>0;x--){const k=z*NV+x;if(D[k])D[k]=Math.min(D[k],D[k+1]+1,D[k+NV]+1,D[k+NV+1]+r2,D[k+NV-1]+r2)}
 const at_=(x,z)=>c[z*N+x]/6;
 for(let z=1;z<N;z++)for(let x=1;x<N;x++){const k=z*NV+x,d=D[k];if(!d)continue;let H0=0,n=0;for(let j=-3;j<3;j++)for(let i=-3;i<3;i++){const X=x+i,Z_=z+j;if(X<0||Z_<0||X>=N||Z_>=N||water[Z_*N+X]!=2)continue;H0+=at_(X,Z_);n++}H0/=n||1;M[k]=Math.max(.12,crest(p,x,z,d,H0))}}
// d: metres in from the foot of the rock. H0: about how tall it should be here
function crest(p,x,z,d,H0){const e=Math.max(0,d-.3+(vn(x/4.3,z/4.3)-.5)*1.9+(vn(x/1.7+9,z/1.7)-.5)*.7),w=(k,q=1)=>Math.pow(1-Math.exp(-e/k),q);
 if(p==0)return H0*1.62*w(3.7,1.12)*(.4+.95*ridge(x/20+3,z/20,4))+vn(x/2.6,z/2.6)*.6*w(2.6);
 if(p==10)return shelf(H0*1.5*w(1.7)*(.8+.4*vn(x/13,z/13)),4.1+1.6*vn(x/60,z/60),.06,.42)+vn(x/3,z/3)*.7*w(3);
 if(p==1)return H0*1.55*w(4.2,1.15)*(.45+.95*ridge(x/21,z/21,4));
 if(p==2){const q=towers(x,z,3.4,1,5,(r,k)=>(.55+.75*k)*sst(2.5,1.7,r));return H0*1.35*w(2.2)*(.35+.65*q)*(.7+.5*vn(x/11,z/11))+.3}
 if(p==3)return H0*1.45*w(2.6)*(.62+.6*vn(x/9,z/9))+vn(x/2.4,z/2.4)*.8*w(2);
 if(p==4)return shelf(H0*1.4*w(2)*(.7+.55*vn(x/10,z/10)),5.4,.1,.6)+vn(x/2.6,z/2.6)*.7*w(2);
 if(p==5){const q=towers(x,z,11,.8,7,(r,k)=>(.6+.6*k)*Math.exp(-r*r/(9+7*k)));return H0*1.9*w(3)*(.3+.75*q)+.4*Math.sin(H0*w(3)*2.2)*w(4)}
 if(p==6)return H0*1.15*w(3.6)*(.6+.55*vn(x/8,z/8))+vn(x/2.8,z/2.8)*.9*w(2);
 if(p==7)return shelf(H0*1.55*w(1.9)*(.78+.42*vn(x/16,z/16)),7.5,.04,.34)+vn(x/3.6,z/3.6)*.5*w(3);
 if(p==8){const r=hs2(x>>2,z>>2,3),q=hs2(x/12|0,z/12|0,4),u=hs2(x>>1,z>>1,5);return Math.max(1.5,Math.round(H0*1.55*(.4+.35*r+.55*q+(u>.86?.18:0))*(d<2?.55:1)/1.5)*1.5)}
 return Math.max(.3,H0*.35*w(2),towers(x,z,8.5,1,9,(r,k,A,B_,dx,dz)=>{const a=hs2(A,B_,12)*3,ca=Math.cos(a),sa=Math.sin(a),u=Math.abs(dx*ca-dz*sa),v=Math.abs(dx*sa+dz*ca),hx=Math.max(u*.866+v*.5,v);return H0*(1.1+1.1*k)-hx*(3.4+2.6*k)})*w(1.6))}
{const f=genFar;genFar=function(){f();raiseMtn()}}

// ── outside the map: ranges all the way to the horizon ──
const RNG={on:null};
const outD=(x,z)=>Math.max(-x,x-N,-z,z-N);
// three volcanoes stand around Cinder
const vents=()=>[0,1,2,3].map(i=>{const a=i*1.571+hs2(i,3,31)*1.1+.3,R=N/2+190+hs2(i,4,31)*330;return[H+Math.cos(a)*R,H+Math.sin(a)*R,150+hs2(i,5,31)*90,150+hs2(i,6,31)*70]});
let RO=9;
function rangeH(x,z){const d=outD(x,z);if(d<=0)return 0;const p=pid,near=sst(1,p==4?120:64,d),g_=vn(x/270+3,z/270),A=near*(24+118*sst(50,430,d))*(.42+.75*sst(.25,.75,g_));let h;
 if(p==0){const c=crag(x/168,z/168,Math.min(7,RO)),r=ridge(x/155+9,z/155,Math.min(5,RO));return A*1.5*(.12+c*.8+r*.85*c*1.55)+vn(x/11,z/11)*2.2*near}
 if(p==10){h=A*(.25+1.35*crag(x/150,z/150,Math.min(6,RO)));h=Math.max(h,near*towers(x,z,112,.62,21,(r,k)=>{const R=15+20*k,H_=34+44*k,q=r+(vn(x/9,z/9)-.5)*9+(vn(x/3.5,z/3.5)-.5)*2.4;return H_*sst(R,R*.74,q)+H_*.3*sst(R*2.3,R*.9,q)}));return shelf(h,8.6+3*vn(x/120,z/120),.05,.4)+vn(x/7,z/7)*1.2*near}
 if(p==1){const c=crag(x/170,z/170,Math.min(7,RO)),r=ridge(x/150+5,z/150,Math.min(5,RO));return A*1.55*(.1+c*.75+r*.85*c*1.6)}
 if(p==2){h=A*(.1+1.05*crag(x/120,z/120,Math.min(6,RO)));for(const[vx,vz,R,H_]of RNG.v||(RNG.v=vents())){const dx=x-vx,dz=z-vz,r=Math.hypot(dx,dz);if(r>R*1.7)continue;const a=Math.atan2(dz,dx),q=r+(vn(a*5+20,r/40)-.5)*r*.24+(vn(x/16,z/16)-.5)*12,cr=R*.13;let c=H_*Math.pow(clamp(1-q/(R*1.45),0,1),1.75);if(q<cr*1.5)c=Math.min(c,H_*Math.pow(1-cr/(R*1.45),1.75)-14*sst(cr*1.35,cr*.55,q));h=Math.max(h,c*near)}return h}
 if(p==3){h=A*.72*(.2+1.1*crag(x/140,z/140,Math.min(5,RO)));return Math.max(h,near*towers(x,z,58,.55,22,(r,k)=>{const R=9+9*k,q=r+(vn(x/6,z/6)-.5)*6;return(30+52*k)*Math.pow(sst(R*1.25,R*.45,q),.8)}))+vn(x/9,z/9)*2.2*near}
 if(p==4){h=(crag(x/115,z/115,Math.min(6,RO))-.3)*3.1*(34+58*sst(60,300,d))*sst(18,120,d);const s=towers(x,z,96,.34,23,(r,k)=>(24+40*k)*sst(12+10*k,6+5*k,r+(vn(x/6,z/6)-.5)*6));return Math.max(-4*sst(0,16,d),h,s*sst(24,60,d))}
 if(p==5)return A*.62*(.15+1.1*crag(x/130,z/130,Math.min(5,RO)))+near*towers(x,z,74,.6,24,(r,k)=>(30+88*k)*Math.exp(-Math.pow(r/(9+9*k),1.6)));
 if(p==6)return A*.5*(.3+.95*crag(x/110,z/110,Math.min(5,RO)))+vn(x/14,z/14)*4*near;
 if(p==7){h=A*1.05*(.22+1.2*crag(x/165,z/165,Math.min(5,RO)));return shelf(h,21,.03,.3)+vn(x/20,z/20)*3*near}
 if(p==8)return A*.42*(.3+crag(x/140,z/140,Math.min(5,RO)));
 return A*.5*(.2+crag(x/120,z/120,Math.min(5,RO)))}
floorAt=function(x,z){landSeed();RO=5;let h=x<0||z<0||x>N||z>N?rangeH(x,z):0;for(const o of[0,-2,2])for(const p of[0,-2,2]){const X=x+o,Z_=z+p,e=at(Math.floor(X),Math.floor(Z_));if(e)h=Math.max(h,tall(e)||0);h=Math.max(h,mtnAt(X,Z_))}return h};
// a net of heights turned into a mesh. f(x,z) is the height, keep(x,z) says which squares to draw
function netMesh(x0,z0,nx,nz,st,H_,keep,flat,info){const W=nx+1,id=new Int32Array(W*(nz+1)).fill(-1),p=[],nr=[],cl=[],ix=[];const h=(i,j)=>H_[clamp(j,0,nz)*W+clamp(i,0,nx)];
 const vert=(i,j)=>{const k=j*W+i;if(id[k]>=0)return id[k];const y=h(i,j),a=(h(i-1,j)-h(i+1,j))/(2*st),b=(h(i,j-1)-h(i,j+1))/(2*st),l=Math.hypot(a,1,b),far=(h(i-2,j)+h(i+2,j)+h(i,j-2)+h(i,j+2)+h(i-1,j-1)+h(i+1,j+1)+h(i-1,j+1)+h(i+1,j-1))/8,X=x0+i*st,Z_=z0+j*st;p.push(X,y,Z_);nr.push(a/l,1/l,b/l);const q=info?info(X,Z_,y):0;cl.push(clamp(1-(far-y)/(st*2.1),.38,1.12),q,0);return id[k]=p.length/3-1};
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){if(!keep(i,j))continue;const a=vert(i,j),b=vert(i,j+1),c=vert(i+1,j),d=vert(i+1,j+1);Math.abs(p[a*3+1]-p[d*3+1])<Math.abs(p[b*3+1]-p[c*3+1])?ix.push(a,b,d,a,d,c):ix.push(a,b,c,c,b,d)}
 if(!ix.length)return null;let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nr,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));g.setIndex(ix);if(flat){g=g.toNonIndexed();g.computeVertexNormals()}return g}
const FACET=()=>pid==8||pid==9;
cliff3=function(cx_,cz){const M=cur.mh,x0=cx_*64,z0=cz*64,W=65,H_=new Float32Array(69*69);let any=false;if(!M)return null;for(let j=0;j<69;j++)for(let i=0;i<69;i++){const x=x0+i-2,z=z0+j-2,v=x<0||z<0||x>N||z>N?0:M[z*NV+x];H_[j*69+i]=v;if(v)any=true}if(!any)return null;
 if(pid==8)return blockTile(x0,z0);const S=69,g=netMesh(-34,-34,68,68,1,H_,(i,j)=>i>1&&j>1&&i<66&&j<66&&(H_[j*S+i]||H_[j*S+i+1]||H_[(j+1)*S+i]||H_[(j+1)*S+i+1]),FACET());if(!g)return null;
 const m=new THREE.Mesh(g,MAT.mtn||(MAT.mtn=mtnM()));m.position.set(x0+32,-.03,z0+32);m.renderOrder=1;m.castShadow=m.receiveShadow=true;scene.add(m);return m};
function blockTile(x0,z0){const p=[],n=[],c=[],ix=[],h=(x,z)=>x<0||z<0||x>=N||z>=N?0:cur.mh[(z|1)*NV+(x|1)],quad=(v,a,b,d,lo)=>{const o=p.length/3;for(const q of v){p.push(q[0]-x0-32,q[1],q[2]-z0-32);n.push(a,b,d);c.push(b?1:q[1]>lo?1:.62,0,0)}ix.push(o,o+1,o+2,o,o+2,o+3)};
 for(let z=z0;z<z0+64;z+=2)for(let x=x0;x<x0+64;x+=2){const H_=h(x,z);if(!H_)continue;const X=x+2,Z_=z+2;quad([[x,H_,z],[x,H_,Z_],[X,H_,Z_],[X,H_,z]],0,1,0,0);let q=h(x-2,z);if(q<H_)quad([[x,q,z],[x,q,Z_],[x,H_,Z_],[x,H_,z]],-1,0,0,q);q=h(X,z);if(q<H_)quad([[X,q,Z_],[X,q,z],[X,H_,z],[X,H_,Z_]],1,0,0,q);q=h(x,z-2);if(q<H_)quad([[X,q,z],[x,q,z],[x,H_,z],[X,H_,z]],0,0,-1,q);q=h(x,Z_);if(q<H_)quad([[x,q,Z_],[X,q,Z_],[X,H_,Z_],[x,H_,Z_]],0,0,1,q)}
 if(!ix.length)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);const m=new THREE.Mesh(g,MAT.mtn||(MAT.mtn=mtnM()));m.position.set(x0+32,-.03,z0+32);m.renderOrder=1;m.castShadow=m.receiveShadow=true;scene.add(m);return m}
// three rings, each coarser than the one inside it
function buildRange(){landSeed();RNG.v=null;for(const k of['a','b','c','sea'])if(RNG[k]){scene.remove(RNG[k]);RNG[k].geometry.dispose();RNG[k]=null}if(RNG.far){scene.remove(RNG.far);RNG.far.traverse(o=>{if(o.isInstancedMesh){o.geometry.dispose();o.dispose()}});RNG.far=null}const hot=pid==2?(x,z,y)=>{let q=0;for(const[vx,vz,R]of RNG.v){const r=Math.hypot(x-vx,z-vz);q=Math.max(q,r<R*.12?2:sst(R*1.25,R*.2,r)*.95)}return q}:null;
 const ring=(k,o0,o1,st,drop)=>{RO=k=='a'?5:k=='b'?4:3;const x0=-o1,n=Math.round((N+2*o1)/st),W=n+1,H_=new Float32Array(W*W),lo=(o1-o0)/st,hi=n-lo;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=x0+i*st,z=x0+j*st;if(i>lo+2&&i<hi-2&&j>lo+2&&j<hi-2)continue;H_[j*W+i]=rangeH(x,z)-(drop&&outD(x,z)<o0+st*1.01?drop:0)}
  const g=netMesh(x0,x0,n,n,st,H_,(i,j)=>!(i>=lo&&i<hi&&j>=lo&&j<hi),FACET(),hot);const m=new THREE.Mesh(g,MAT.mtn||(MAT.mtn=mtnM()));m.renderOrder=3;m.receiveShadow=k=='a';m.position.y=k=='a'?-.04:0;scene.add(m);return RNG[k]=m};
 ring('a',0,112,4,0);ring('b',104,432,8,3);ring('c',400,1264,32,14);
 if(pid==4){const s=new THREE.Shape(),q=1260;s.moveTo(-q,q);s.lineTo(-q,-N-q);s.lineTo(N+q,-N-q);s.lineTo(N+q,q);s.closePath();const h=new THREE.Path();h.moveTo(0,0);h.lineTo(N,0);h.lineTo(N,-N);h.lineTo(0,-N);h.closePath();s.holes.push(h);const m=RNG.sea=new THREE.Mesh(new THREE.ShapeGeometry(s).rotateX(-Math.PI/2),MAT.water);m.position.y=-.16;m.renderOrder=2;scene.add(m)}
 plantRange();return RNG.a}

// ── the rock itself: layers, cracks and dust close up, haze and light far away ──
const MNU={mA:{value:new THREE.Color()},mB:{value:new THREE.Color()},mC:{value:new THREE.Color()},mD:{value:new THREE.Color()},mS:{value:new THREE.Vector4()},mP:{value:new THREE.Vector4()},mQ:{value:new THREE.Vector4()},mH:{value:new THREE.Color()},mT:{value:0},mG:{value:new THREE.Vector4(1,1,1,0)},gSB:GU.gSB};
function mtnLook(){const m=MTN[pid],k=['mA','mB','mC','mD'];m.c.forEach((c,i)=>MNU[k[i]].value.copy(lin(c)));const t=m.top?lin(m.top):null;t?MNU.mS.value.set(t.r,t.g,t.b,.8):MNU.mS.value.set(1,1,1,0);MNU.mP.value.set(...m.p);MNU.mQ.value.set(...m.q);MNU.mH.value.copy(m.hot?lin(m.hot):new THREE.Color(0,0,0));MNU.mT.value=m.st;const o=lin(m.out||`rgb(${PC().rgb[1].map(Math.round)})`);MNU.mG.value.set(o.r,o.g,o.b,m.out?.92:.6)}
const MFOG=`#ifdef USE_FOG
 {float fd=fogDepth,L=fogFar*3.3,g=smoothstep(fogNear,fogFar,fd)*exp(-max(gWp.y-3.,0.)*.032),ff=clamp(max(g,(1.-exp(-fd*fd/(L*L)*1.6))*.95),0.,1.);vec3 wd=normalize(gWp-cameraPosition);float gA=max(0.,dot(-normalize(vViewPosition),gSV));gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(fogColor,gSB,smoothstep(0.,.36,wd.y))+gSC*(pow(gA,12.)*.55+pow(gA,3.)*.1)*gFs,ff);}
#endif`;
const mtnM=()=>gx(std({roughness:.95,metalness:0}),{k:'mtn',rim:.14,rp:4.5,fog:MFOG,u:()=>MNU,v0:'attribute vec3 color;varying vec3 vMd;varying vec3 vWn;',v1:'\nvWn=normal;vMd=color;',f0:'uniform sampler2D tG;uniform vec3 mA,mB,mC,mD,mH,gSB;uniform vec4 mS,mP,mQ,mG;uniform float mT;varying vec3 vMd,vWn;vec2 gH;float gR;vec3 gE;float h11(float n){return fract(sin(n*12.9898)*43758.5453);}vec3 lay(float i){float r=h11(i);return r<.42?mix(mA,mB,r*2.3):r<.74?mix(mB,mC,(r-.42)*3.):r<.9?mB*1.08:mD;}',
 col:`{float d=length(vViewPosition);vec3 wn=normalize(vWn);vec2 q,qx,qy;gBox(wn,gWp,.72,q,qx,qy);gE=vec3(0.);gR=.95;gH=vec2(0.);
  vec4 l1=texture2D(tD,gWp.xz*.0041+gWp.y*.0023),a=texture2D(tD,gWp.xz*.017+gWp.y*.011),b=gTG(tD,q*.12+.2,qx*.12,qy*.12),c=vec4(.5);if(d<70.)c=gTG(tD,q*.47,qx*.47,qy*.47);b=mix(vec4(.5,.42,.5,.5),b,.12+.88*smoothstep(260.,70.,d));
  float wy=gWp.y+(a.r-.5)*mP.x*1.5+(l1.r-.5)*mP.x*2.4+(b.r-.5)*.7,k=wy/mP.x,id=floor(k),f=fract(k);vec3 r=mix(lay(id-1.),lay(id),smoothstep(0.,.12,f));r=mix(mix(mA,mB,smoothstep(.25,.75,l1.r*.6+a.r*.4)),r,mP.y);r*=1.-.3*mP.y*smoothstep(.12,.0,f);
  vec2 us=vec2(q.x*.006+a.r*.03,q.y*.085),sx=vec2(qx.x*.006,qx.y*.085),sy=vec2(qy.x*.006,qy.y*.085),uk=q*vec2(.11,.034),kx=qx*vec2(.11,.034),ky=qy*vec2(.11,.034);float sd_=1.-step(.72,abs(wn.y)),stt=gTG(tD,us,sx,sy).r,t=clamp((gTG(tD,uk,kx,ky).g-.55)/.3,0.,1.),ck=t*t*(3.-2.*t)*sd_,md=smoothstep(170.,30.,d);
  r*=(.7+.6*stt)*(.8+.4*b.r)*(.88+.24*c.r)*(1.-.5*ck*md);
  if(mT>8.5){float fc=.5+.5*dot(wn,normalize(vec3(.6,.35,.7)));r=mix(mix(mA,mB,fc),mC,smoothstep(.6,1.,fc+(a.r-.5)*.5))*(.75+.5*b.r);gR=.14+.2*b.r;float fr=pow(1.-abs(dot(normalize(vViewPosition),normalize(vNormal))),2.5);gE+=mix(mH,mC,fc)*(fr*.5+.05)*mQ.z;}
  else if(mT>7.5){vec2 w=q*vec2(.5,.36),wi=floor(w),wf=fract(w);float hw=fract(sin(dot(wi,vec2(12.98,78.23)))*43758.5),pn=max(smoothstep(.06,.0,min(wf.x,1.-wf.x)),smoothstep(.06,.0,min(wf.y,1.-wf.y)));r*=.72+.55*fract(hw*7.3);r*=1.-.5*pn*md;gR=.42+.4*b.r;float wl=step(.93,hw)*sd_*smoothstep(.2,.26,wf.x)*smoothstep(.8,.74,wf.x)*smoothstep(.34,.4,wf.y)*smoothstep(.7,.64,wf.y);gE+=mix(mH,vec3(.25,.8,1.),step(.985,hw))*wl*2.2*mQ.z;}
  float up=wn.y+(b.r-.5)*.26+(c.r-.5)*.12+(a.r-.5)*.1,cv=smoothstep(mP.z,mP.w,up),ft=smoothstep(1.5,.05,gWp.y+(b.r-.5)*1.3+(c.r-.5)*.5);
  vec3 g=texture2D(tG,abs(mod((gWp.xz+.5)/${N}.+1.,2.)-1.)).rgb;g*=g;{vec2 oq=abs(gWp.xz-${N/2}.)-${N/2}.;g=mix(g,mG.rgb*(.8+.4*l1.r),mG.w*smoothstep(-4.,30.,max(oq.x,oq.y)));}vec3 cc=mix(g,mS.rgb,mS.w)*(.8+.4*b.r)*(.92+.16*c.r);r=mix(r,cc,cv);r=mix(r,g*(.8+.4*b.r),ft);
  float sn=smoothstep(mQ.x,mQ.x+mQ.y,gWp.y+(a.r-.5)*30.+(b.r-.5)*9.)*smoothstep(.36,.56,up+.05);r=mix(r,mS.rgb*(.86+.2*b.r),sn);
  float cl_=max(max(cv,ft),sn);if(mT<7.5)gE*=0.;
  if(mQ.z>0.&&mT<7.5){float v=smoothstep(.6,.86,b.g*.5+a.g*.62);gE+=mH*v*(mT>4.?.5*sd_*smoothstep(1.,6.,gWp.y):vMd.y*2.6)*(.7+.3*sin(gT*.7+gWp.y*.3+a.r*9.));if(vMd.y>1.4)gE+=mH*(1.6+1.4*b.g);r*=1.-.6*v*min(vMd.y,1.);}
  diffuseColor.rgb=r*mix(1.,vMd.x,.85);
  #ifndef LITE
  if(d<190.){vec2 G=gTG(tE,us,sx,sy).rg*vec2(.192,2.72)*(1.-cl_)+gTG(tE,q*.12+.2,qx*.12,qy*.12).rg*2.3-gTG(tE,uk,kx,ky).ba*vec2(1.97,.61)*(6.*t*(1.-t)/.3)*sd_*(1.-cl_);if(d<55.)G+=gTG(tE,q*.47,qx*.47,qy*.47).rg*1.8*smoothstep(55.,12.,d);gH=vec2(dot(G,qx),dot(G,qy))*(mT>7.5?.25:.8)*(1.-.55*cl_)*smoothstep(190.,45.,d);}
  #endif
 }`,ro:'float roughnessFactor=gR;',nm:'normal=gPert(normal,gH);',em:'totalEmissiveRadiance+=gE;'});

// ───────── Biomes: five kinds of country on every world ─────────
// n: name. g: ground colours (low, high, dark, light), none for the world's own. p: ripples, cracks, pebbles, heat in the cracks. x: sparkle, shine, markings
// big, mid, low: what stands there [what, how often, smallest, largest]. cov: what covers the ground close to you. air: tint and how strong. fall: what drifts by. d: one line about it
const BIO=[
 [{n:'Red Sands',d:'Open desert',mid:[['cactus',.05,.8,1.3],['redrock',.05,.5,1.2]],low:[['agave',.022,.45,1],['drybush',.006,.7,1.2]],cov:[['dunegrass',.07]]},
  {n:'Salt Flats',d:'A dead sea of salt',g:['#d6cabd','#efe8de','#c4b2a4','#ffffff'],p:[.05,1.2,.05,0],x:[.9,.22,1],mid:[['saltgem',.05,.9,2.2]],low:[['saltgem',.01,.35,.8]],cov:[],air:['#fff0dc',.4]},
  {n:'Palm Oasis',d:'Green shade among the dunes',g:['#8a9a48','#a8b85c','#69803a','#dcc98a'],p:[.3,.05,.3,0],mid:[['oasispalm',.42,1.5,2.4]],low:[['bush',.02,.7,1.5],['desertbloom',.03,.8,1.3],['agave',.008,.5,.9]],cov:[['grass',.5],['desertbloom',.03]],air:['#dff0cc',.25]},
  {n:'Canyon Spires',d:'Towers of layered rock',g:['#a4482a','#c4643c','#7a3220','#e08a5c'],p:[.5,.6,1,0],big:[['hoodoo',.42,1.5,3],['arch',.12,1.5,3]],mid:[['redrock',.12,.6,1.8]],low:[['drybush',.014,.7,1.3]],cov:[['dunegrass',.04]],air:['#ffac7c',.3]},
  {n:'Golden Dunes',d:'Old bones and blowing sand',g:['#dba552','#f0c478','#c28a3a','#ffe2a4'],p:[1.9,0,0,0],big:[['ribs',.09,.9,1.7]],mid:[['cactus',.03,.9,1.6]],low:[],cov:[['dunegrass',.12]],air:['#ffe09a',.35],fall:{c:'#ffdf9a',k:.3,v:[7,-.4,2]}}],
 [{n:'Snowfields',d:'Deep, quiet snow',mid:[['snowrock',.06,.5,1.4],['snowpine',.03,1.2,1.8]],low:[['icetuft',.022,.6,1.6]],cov:[['frostgrass',.04]]},
  {n:'Blue Glacier',d:'Ice older than anything alive',g:['#86c0e4','#b4e2f6','#5a9acc','#e4f9ff'],p:[0,1.3,0,0],x:[.5,.8,0],big:[['icespire',.26,1,2]],mid:[['iceshard',.2,.7,1.8]],low:[['icetuft',.02,.6,1.4]],cov:[],air:['#b4e4ff',.4]},
  {n:'Frost Pines',d:'A forest under snow',g:['#dde7ee','#f4f9fc','#bfcdd7','#ffffff'],mid:[['snowpine',.62,1.3,2.5]],low:[['snowrock',.004,.4,.9]],cov:[['frostgrass',.09]],air:['#e4f0fa',.2]},
  {n:'Rust Tundra',d:'Moss, berries and boulders',g:['#96764e','#b69862','#765846','#c8b48c'],p:[.1,.1,.6,0],mid:[['greyrock',.12,.6,1.7]],low:[['lichen',.05,.5,1.2]],cov:[['tundragrass',.5]],air:['#f4dcc4',.3]},
  {n:'Geyser Basin',d:'Hot springs. Stand on one if you dare',g:['#d6e6d8','#f0e6c6','#88ccc4','#faf6e8'],p:[.1,.6,.3,0],x:[.1,.45,0],mid:[['geyser',.13,1,1.7]],low:[['mineral',.02,.6,1.4]],cov:[],air:['#d4fff4',.35]}],
 [{n:'Ashlands',d:'Cooling ash',mid:[['basalt',.08,.5,1.5]],low:[['emberplant',.024,.45,1]],cov:[['ashgrass',.05]]},
  {n:'Lava Fields',d:'The crust is thin here',g:['#282022','#3a2b2b','#191416','#4a3331'],p:[0,1.5,.2,1],big:[['columns',.16,1.4,2.6]],mid:[['basalt',.12,.6,1.6]],low:[['emberplant',.01,.5,1]],cov:[],air:['#ff7a3a',.4],fall:{c:'#ffb060',k:.45,v:[1.2,1.6,.6]}},
  {n:'Obsidian Flats',d:'Black glass, sharp as knives',g:['#1d1b26','#2c2a38','#121019','#46415c'],p:[0,.5,.1,.1],x:[.9,.72,0],mid:[['obsidian',.26,.8,2.3]],low:[['obsidian',.014,.25,.6]],cov:[],air:['#8a68a4',.4]},
  {n:'Sulfur Springs',d:'Yellow crust and bad air',g:['#c6a538','#e4cc5c','#8c7230','#f4e88e'],p:[.1,.8,.5,.12],x:[0,.15,0],mid:[['sulfurvent',.13,.9,1.9]],low:[['sulfurgem',.03,.5,1.3]],cov:[],air:['#f0dc7c',.45]},
  {n:'Charred Woods',d:'What the last eruption left',g:['#4c4642','#69605a','#37312e','#8c8176'],p:[.2,.3,.4,.1],mid:[['burnttree',.46,1.2,2.4]],low:[['emberplant',.006,.5,.8]],cov:[['ashgrass',.09]],air:['#b09c90',.35],fall:{c:'#d8ccc0',k:.4,v:[.8,-.7,.5]}}],
 [{n:'Pinewood',d:'Tall firs and long grass',mid:[['pine',.42,1.2,2.4],['mossrock',.03,.5,1.2]],low:[['fern',.012,.8,1.4],['toadS',.004,.8,1.4]],cov:[['grass',.45],['clover',.06]]},
  {n:'Flower Meadow',d:'Colour to the horizon',g:['#7cac46','#a4cc5c','#5c8c38','#cae47e'],p:[0,0,.1,0],mid:[['birch',.05,1.3,2]],low:[['flowerbush',.014,.8,1.5],['meadow1',.09,.8,1.3],['meadow2',.07,.8,1.3]],cov:[['grass',.4],['meadow1',.12],['meadow2',.1],['clover',.15]],air:['#fff4c8',.25],fall:{c:'#fff6b0',k:.2,v:[.5,.15,.4]}},
  {n:'Giant Grove',d:'Trees that were old when the stars were young',g:['#48602f','#5e763e','#33452a','#7a8c4c'],p:[0,0,.3,0],big:[['gianttree',.62,2.6,4.6]],mid:[['mossrock',.12,.6,1.7]],low:[['fern',.06,.9,1.8]],cov:[['clover',.3],['fern',.03],['grass',.15]],air:['#9cd088',.4],fall:{c:'#e0ffb0',k:.22,v:[.3,-.2,.3]}},
  {n:'Autumn Wood',d:'Always the last week of October',g:['#a4703a','#c69248','#7a5430','#dcae5e'],p:[0,0,.2,0],mid:[['autumn1',.3,1.3,2.2],['autumn2',.24,1.2,2.1]],low:[['rustfern',.02,.8,1.4],['toadS',.004,.7,1.2]],cov:[['leafpile',.34],['tundragrass',.12]],air:['#ffd094',.35],fall:{c:'#ff9a3a',k:.22,v:[1.3,-1.1,.7]}},
  {n:'Toadstool Glade',d:'Watch your head',g:['#58885a','#74aa6e','#426848','#9cc68c'],p:[0,0,.1,0],mid:[['toadstool',.3,1,2.6]],low:[['toadS',.03,.8,1.8],['fern',.025,.8,1.3]],cov:[['clover',.5],['grass',.12]],air:['#c4f0d4',.35],fall:{c:'#f0ffe0',k:.3,v:[.2,.25,.2]}}],
 [{n:'White Shores',d:'Warm sand and palms',mid:[['palm',.2,1.5,2.5]],low:[['beachbush',.012,.6,1.3]],cov:[['softgrass',.04]]},
  {n:'Palm Jungle',d:'Thick, wet and loud',g:['#5c964a','#7eb65c','#42763c','#c6d08c'],p:[0,0,.2,0],big:[['jungletree',.55,1.8,3]],mid:[['palm',.3,1.5,2.5]],low:[['bigleaf',.06,.7,1.5],['fern',.03,.9,1.6]],cov:[['grass',.5],['fern',.04]],air:['#b8f0cc',.3]},
  {n:'Coral Garden',d:'A reef left dry by the tide',g:['#f0c2ac','#ffdcc8','#dc9a8e','#fff2e4'],p:[.2,0,.8,0],x:[.2,.1,0],mid:[['brain',.13,.7,2],['coralfan',.17,.9,1.9],['tubecoral',.16,.9,1.9]],low:[['starcoral',.03,.6,1.3]],cov:[],air:['#ffd4dc',.3]},
  {n:'Black Sands',d:'Beaches of ground-up lava',g:['#3a3a41','#50505a','#28282e','#70707a'],p:[.9,0,.4,0],x:[1,.12,0],big:[['seacolumns',.24,1.3,2.8]],mid:[['palm',.05,1.5,2.2]],low:[['agave',.014,.5,.9]],cov:[['softgrass',.03]],air:['#b8d0e4',.25]},
  {n:'Mangrove Flats',d:'Half land, half sea',g:['#a4966a','#bcae7e','#787650','#d6c898'],p:[.2,.1,.1,0],x:[0,.35,0],mid:[['mangrove',.38,1.4,2.4]],low:[['reeds',.05,.7,1.2]],cov:[['softgrass',.3],['reeds',.05]],air:['#b0e8d4',.3]}],
 [{n:'Mushroom Vale',d:'They light up when it gets dark',mid:[['glowshroom',.3,.9,2.4]],low:[['glowS',.02,.8,1.8]],cov:[['glowgrass',.16]]},
  {n:'Glowmoss Plain',d:'The ground itself is shining',g:['#1d6664','#2f8a80','#174c56','#62cca8'],p:[0,.25,0,.6],mid:[['glowshroom',.03,.8,1.5]],low:[['bulb',.05,.8,1.7]],cov:[['glowmoss',.5],['glowgrass',.1]],air:['#4ff0c0',.35],fall:{c:'#8affd8',k:.4,v:[.2,.3,.2]}},
  {n:'Crystal Thicket',d:'It hums if you listen',g:['#48387e','#6450a2','#33265c','#8c7acc'],p:[0,.2,.3,.2],x:[.8,.2,0],mid:[['nyxgem',.32,.8,2.4]],low:[['nyxgemS',.04,.6,1.6]],cov:[['glowgrass',.05]],air:['#a894ff',.35]},
  {n:'Crimson Spores',d:'Do not breathe too deep',g:['#762646','#9a3858','#50193a','#c45c7a'],p:[0,.1,.2,0],mid:[['puffball',.28,.9,2.2]],low:[['spikeplant',.035,.6,1.4]],cov:[['redgrass',.36]],air:['#ff6a9c',.45],fall:{c:'#ff9ab8',k:.5,v:[.4,.3,.3]}},
  {n:'Weeping Woods',d:'Branches that drip light',g:['#2a2856','#3c3a76','#1d1b40','#5c5aa4'],p:[0,.1,.1,.1],mid:[['weep',.4,1.4,2.5]],low:[['bluefern',.035,.8,1.6]],cov:[['glowgrass',.18],['bluefern',.03]],air:['#8088ff',.35],fall:{c:'#b8e4ff',k:.25,v:[.1,-.4,.1]}}],
 [{n:'Reed Bog',d:'Wet boots all day',mid:[['bogtree',.3,1.4,2.4]],low:[['cattail',.05,.7,1.2]],cov:[['boggrass',.4],['reeds',.05]]},
  {n:'Rotwood',d:'Everything here is falling over',g:['#484230','#5c543a','#332f22','#746c4a'],p:[0,.1,.2,0],mid:[['rottree',.42,1.3,2.5]],low:[['shelflog',.014,.8,1.5],['toadS',.01,.6,1.2]],cov:[['boggrass',.2],['clover',.12]],air:['#a49c70',.45]},
  {n:'Acid Flats',d:'It bubbles. It burns',g:['#a4b438','#c4d44c','#76842c','#e2ee7e'],p:[0,1,.2,0],x:[0,.55,0],mid:[['acidpod',.17,.8,1.9]],low:[['pustule',.04,.7,1.6]],cov:[],air:['#d4f05a',.45],fall:{c:'#e8ff7a',k:.3,v:[.2,.5,.2]}},
  {n:'Heather Moor',d:'Wind, stones and purple hills',g:['#664c56','#86606e','#4a3a42','#a48894'],p:[0,0,.4,0],big:[['menhir',.1,1,2]],mid:[['moorrock',.09,.6,1.7]],low:[['heather',.12,.7,1.3]],cov:[['heather',.3],['heathgrass',.4]],air:['#dcc0d4',.4]},
  {n:'Firefly Fen',d:'Best seen after sunset',g:['#2c4842','#3e6058','#203632','#5c8674'],p:[0,0,.1,0],x:[0,.5,0],mid:[['willow',.24,1.4,2.5]],low:[['cattail',.07,.8,1.4],['lily',.03,.8,1.5]],cov:[['boggrass',.32],['lily',.02]],air:['#6ac0a0',.4],fall:{c:'#f0ff7a',k:.35,v:[.3,.1,.3]}}],
 [{n:'Blossom Hills',d:'Petals on the wind',mid:[['blossom',.28,1.4,2.5]],low:[['daisies',.03,.8,1.4]],cov:[['softgrass',.42],['daisies',.05]]},
  {n:'Golden Steppe',d:'Grass to your waist',g:['#c6a64e','#dcc070','#a4843a','#f2e0a0'],p:[.1,0,.1,0],mid:[['paleRock',.04,.6,1.6],['lonetree',.03,1.6,2.8]],low:[['wheat',.13,.9,1.4]],cov:[['wheat',.75]],air:['#ffe4a4',.35]},
  {n:'Lavender Downs',d:'You can smell it from orbit',g:['#8676ba','#a494d8','#68589c','#c6baee'],p:[0,0,.1,0],mid:[['cypress',.06,1.5,2.5],['paleRock',.02,.6,1.2]],low:[['lavender',.14,.9,1.4]],cov:[['lavender',.75],['softgrass',.1]],air:['#dcc8ff',.35]},
  {n:'Chalk Barrens',d:'White stone, white dust',g:['#e6e2d6','#f8f6ee','#cecabe','#ffffff'],p:[.2,.7,.8,0],big:[['chalk',.4,1.2,2.8]],mid:[['paleRock',.12,.6,1.8]],low:[['seaholly',.018,.5,1]],cov:[['softgrass',.05]],air:['#f4faff',.35]},
  {n:'Cotton Fields',d:'Clouds that grew roots',g:['#a4d6bc','#c4ecd6','#84b4a0','#e8fff2'],p:[0,0,.1,0],mid:[['cottontree',.16,1.4,2.4]],low:[['cotton',.12,.9,1.6]],cov:[['cotton',.12],['softgrass',.38]],air:['#ffffff',.3],fall:{c:'#ffffff',k:.35,v:[1.5,-.2,.9]}}],
 [{n:'Scrap Plain',d:'Somebody left in a hurry',mid:[['scrappylon',.2,.8,1.7],['hullplate',.05,.8,1.4]],low:[['debris',.02,.8,1.8]],cov:[['wiregrass',.07]]},
  {n:'Circuit Flats',d:'The planet is still thinking',g:['#132e2a','#1c403a','#0d201d','#2e6054'],p:[0,0,.05,0],x:[0,.4,2],mid:[['server',.2,.9,2],['capacitor',.13,.9,1.9]],low:[['chip',.02,.8,2]],cov:[],air:['#5cf0cc',.3],fall:{c:'#6affe0',k:.2,v:[.1,1.4,.1]}},
  {n:'Pipe Works',d:'Pressure with nowhere to go',g:['#585c64','#70757e','#424650','#8c919a'],p:[0,.5,.3,0],x:[0,.2,0],big:[['pipes',.42,1.1,2.2]],mid:[['tank',.12,.9,1.6],['valve',.1,.9,1.4]],low:[['debris',.02,.8,1.4]],cov:[],air:['#bcd0e0',.25]},
  {n:'Rust Dunes',d:'Iron, one flake at a time',g:['#a4562a','#c47038','#803c1e','#de9a5c'],p:[1.6,0,.1,0],big:[['halfgear',.18,1.2,3]],mid:[['hullplate',.14,.9,1.9]],low:[['debris',.01,.8,1.5]],cov:[['wiregrass',.08]],air:['#ffa864',.4]},
  {n:'Antenna Field',d:'All of them point the same way',g:['#7a8692','#94a0ac','#5c6874','#b4c0cc'],p:[0,.3,.4,0],mid:[['antenna',.24,1.2,2.5]],low:[['lampS',.012,.9,1.5]],cov:[['wiregrass',.05]],air:['#a0c4f0',.35]}],
 [{n:'Shard Fields',d:'Light goes in and does not come out straight',mid:[['shard',.28,.8,2.3]],low:[['shardS',.035,.6,1.6]],cov:[]},
  {n:'Rose Quartz Garden',d:'Flowers made of stone',g:['#dc9cbc','#f4bcd4','#bc7ca0','#ffe0ec'],p:[0,.1,.4,0],x:[.9,.2,0],mid:[['rose',.3,.9,2.3]],low:[['petalgem',.06,.8,1.8]],cov:[['petalgem',.06]],air:['#ffb8d8',.4]},
  {n:'Mirror Flats',d:'Which way is up?',g:['#b4c6e6','#d4e0f8','#94a6ce','#f2f8ff'],p:[0,.12,0,0],x:[.3,.97,0],big:[['obelisk',.12,1,2.4]],low:[],cov:[],air:['#dce8ff',.4]},
  {n:'Amethyst Deep',d:'The bottom of a giant geode',g:['#482a76','#603c9a','#331d5c','#885cc6'],p:[0,.6,.3,.5],x:[1,.28,0],big:[['geode',.24,.9,2]],mid:[['amethyst',.24,.8,2]],low:[['nyxgemS',.03,.5,1.2]],cov:[],air:['#9a68ff',.45]},
  {n:'Glass Steppe',d:'It chimes when the wind blows',g:['#76bcc6','#98dce2','#5898a6','#ccfafa'],p:[0,0,.1,0],x:[.8,.25,0],mid:[['glasstree',.14,1.3,2.6]],low:[['glassgrass',.12,.9,1.5]],cov:[['glassgrass',.6]],air:['#b8ffff',.35]}]];
// ── which country is where: centres on a jittered grid, with borders that wander ──
const BGN=5;let bioC=null,bioK=null,BM=null;const BMS=2,BMN=N/BMS;
function bioInit(){landSeed();if(bioK===lnS)return;bioK=lnS;const L=[],c=N/BGN,n=BIO[pid].length,T=[];for(let j=0;j<BGN;j++)for(let i=0;i<BGN;i++){const m=i==2&&j==2,x=m?H+4:(i+.5+(hs2(i,j,41)-.5)*.6)*c,z=m?H+4:(j+.5+(hs2(i,j,42)-.5)*.6)*c,no=new Set([T[j*BGN+i-1],T[(j-1)*BGN+i],i<BGN-1?T[(j-1)*BGN+i+1]:-1]);if(j==2&&(i==1||i==3)||i==2&&(j==1||j==3))no.add(0);let t=0;if(!m){const ok=[];for(let k=0;k<n;k++)if(!no.has(k)||i==0&&false)ok.push(k);t=ok[hs2(i,j,43)*ok.length*.999|0]}T.push(t);L.push([x,z,t,m?34:0])}
 // every kind must turn up at least once
 for(let k=1;k<n;k++)if(!T.includes(k)){const c_={};T.forEach(t=>c_[t]=(c_[t]||0)+1);let b=-1;T.forEach((t,i)=>{if(i!=12&&(b<0||c_[t]>c_[T[b]]))b=i});T[b]=k;L[b][2]=k}
 bioC=L;const D=BM=new Uint8Array(BMN*BMN);for(let z=0;z<BMN;z++)for(let x=0;x<BMN;x++)D[z*BMN+x]=bioAt((x+.5)*BMS,(z+.5)*BMS)}
let bB=0,bT=0; // the neighbour and how much of it shows, from the last bioAt
function bioAt(x,z){const X=x+(vn(x/41+7,z/41)-.5)*56+(vn(x/13,z/13+5)-.5)*15,Z_=z+(vn(x/41,z/41+31)-.5)*56+(vn(x/13+9,z/13)-.5)*15;let a=1e9,b=1e9,A=0,B_=0;for(const c of bioC){const d=Math.hypot(X-c[0],Z_-c[1])-c[3];if(d<a){if(c[2]!=A||a==1e9){b=a;B_=A}a=d;A=c[2]}else if(d<b&&c[2]!=A){b=d;B_=c[2]}}bB=B_;bT=b>1e8?0:clamp(.5-(b-a)/22,0,.5);return A}
const bioI=(x,z)=>BM[(clamp(z,0,N-1)/BMS|0)*BMN+(clamp(x,0,N-1)/BMS|0)],bioHere=()=>{bioInit();return BIO[pid][bioI(P.x,P.z)]};
// ── the ground in each one ──
let BPL=null;const bioTex=[0,1].map(()=>({t:null,d:null}));
{const f=groundPal;groundPal=function(){f();bioInit();const t=terraT();BPL=BIO[pid].map(b=>b.g?b.g.map((c,i)=>{const k=lin(c);return t?k.lerp(lin(`rgb(${GREEN.rgb[i].map(Math.round)})`),t*.8):k}):gA.slice(0,4));
 // how rough, cracked, stony, hot, sparkling and shiny it is, one dot every four metres
 const S=N/4;for(const o of bioTex)if(!o.t){o.d=new Uint8Array(S*S*4);o.t=new THREE.DataTexture(o.d,S,S,THREE.RGBAFormat);o.t.magFilter=o.t.minFilter=THREE.LinearFilter}GU.tB.value=bioTex[0].t;GU.tX.value=bioTex[1].t;GU.gMm.value=pid==10?1:pid==8?2:pid==0?3:0;const g=GP[pid],own=[g[0],g[1],g[2],pid==2?.35:pid==5||pid==9?.5:0],ox=[g[3],0,0],q=(v,m)=>clamp(v/m,0,1)*255;
 for(let z=0;z<S;z++)for(let x=0;x<S;x++){const a=BIO[pid][bioAt(x*4+2,z*4+2)],b=BIO[pid][bB],T=bT,k=(z*S+x)*4,pa=a.p||own,pb=b.p||own,xa=a.x||(a.p?[0,0,0]:ox),xb=b.x||(b.p?[0,0,0]:ox);for(let i=0;i<4;i++)bioTex[0].d[k+i]=q(pa[i]+(pb[i]-pa[i])*T,i<2?2:1);for(let i=0;i<3;i++)bioTex[1].d[k+i]=q(xa[i]+(xb[i]-xa[i])*T,i==2?2:1);bioTex[1].d[k+3]=255}for(const o of bioTex)o.t.needsUpdate=true;GU.gMk.value.copy(pid==8?lin('#5fffd8').multiplyScalar(2.2*(1-t)):new THREE.Color(0,0,0))}}
gCol=function(x,z){const a=fbm((x-OFF)/13,(z-OFF)/13,1),b=fbm((x-OFF)/3.2,(z-OFF)/3.2,4),w=wet(x,z),i=Math.min(z,N-1)*N+Math.min(x,N-1),oi=ore[i],k=gK,dr=spent(i),q=BPL[bioAt(x,z)],u=clamp(a*1.7-.35,0,1),v=clamp((b-.55)*2.4,0,.6),y=clamp((.38-b)*2.6,0,.6);k.copy(q[0]).lerp(q[1],u).lerp(q[2],v).lerp(q[3],y);if(bT>0){const e=BPL[bB],n=gCol.k||(gCol.k=new THREE.Color());n.copy(e[0]).lerp(e[1],u).lerp(e[2],v).lerp(e[3],y);k.lerp(n,clamp(bT+(b-.5)*.9*bT*2,0,.5))}
 if(oi)k.lerp(gOC[oi],oi==10?.8:.38);if(!oi&&!dr){if(w>-.05)k.lerp(gA[4],clamp((w+.05)*18,0,.85));if(w>.01)k.lerp(gA[5],clamp(w*9,0,.8))}return k};

// ───────── Planting: what stands where. The same for everyone who shares the world, and worked out again as you walk ─────────
const BIGL=9.5,MIDL=4.2;let siteM=null,siteW=null,siteN=0,FXL=[];
const SRAD={cache:5,beacon:6,ruin:9,wreck:15,shrine:9,cv:9,lair:16,hive:8};
function siteMask(){const L=cur.sites||[];if(siteW===cur&&siteN==L.length&&siteM)return;siteW=cur;siteN=L.length;const S=N/4;siteM=new Uint8Array(S*S);for(const s of L){const r=SRAD[s.k]||8;for(let j=Math.max(0,(s.y-r)/4|0);j<=Math.min(S-1,(s.y+r)/4|0);j++)for(let i=Math.max(0,(s.x-r)/4|0);i<=Math.min(S-1,(s.x+r)/4|0);i++)if(Math.hypot(i*4+2-s.x,j*4+2-s.y)<r+2)siteM[j*S+i]=1}}
const cellFree=(x,z)=>{const i=(z|0)*N+(x|0);return x>1&&z>1&&x<N-1&&z<N-1&&!water[i]&&!grid[i]&&!ore[i]};
function roomFor(x,z,r){if(!cellFree(x,z)||siteM[(z>>2)*(N/4)+(x>>2)])return false;if(r<.5)return true;const n=r>1.6?10:6;for(let i=0;i<n;i++){const a=i/n*TAU;if(!cellFree(x+Math.cos(a)*r,z+Math.sin(a)*r))return false}return true}
// what grows at a crossing of the planting grid: [kind, x, z, size, turn], or nothing
const footR={big:2.6,mid:1.1};
function plantAt(c,i,j){const big=c=='big',L=big?BIGL:MIDL,s=big?61:71,x=(i+.5+(hs2(i,j,s)-.5)*.78)*L,z=(j+.5+(hs2(i,j,s+1)-.5)*.78)*L;if(x<3||z<3||x>N-3||z>N-3||cur.flat&&cur.flat.has((z|0)*N+(x|0)))return null;const B_=BIO[pid][bioI(x,z)][c];if(!B_)return null;let u=hs2(i,j,s+2),dH=Math.hypot(x-H,z-H);if(big&&dH<44)return null;if(dH<40)u/=clamp((dH-9)/31,.001,1);for(const q of B_){if(u<q[1]){const h=hs2(i,j,s+3),k=q[2]+(q[3]-q[2])*h*h;if(!roomFor(x,z,big?Math.min(3.2,1.1*k):Math.min(1.6,.6*k)))return null;return[q[0],x,z,k,hs2(i,j,s+4)*TAU]}u-=q[1]}return null}
// shapes are made when first needed, a few thousandths of a second at a time
const PGO={},PGQ=[];const propGeo=(k,l,now)=>{if(PROP[k].one&&l)l=1;const id=k+l;if(PGO[id])return PGO[id];if(now||PGQ.now)return PGO[id]=propG(k,l);if(!PGQ.includes(id)){PGQ.push(id);PGQ.sort((a,b)=>b[b.length-1]-a[a.length-1])}for(const j of l==2?[1,0]:l?[2,0]:[1,2])if(PGO[k+j])return PGO[k+j];return null};
let plantT=0;function stepPlants(dt){if(!PGQ.length)return;const t=performance.now();while(PGQ.length&&performance.now()-t<4){const id=PGQ.shift();if(!PGO[id])PGO[id]=propG(id.slice(0,-1),+id[id.length-1]);plantT=1}if(!PGQ.length||(plantT+=dt)>.5){plantT=0;decD=true}}
// The work is cut into small steps on purpose: browsers optimise small functions quickly and choke on a big one
const DC={low:false,hi:false,air:false,R:0,Rf:0,px:0,pz:0,n0:0,n1:0,rock:null};
const OREG=new Set([5,7,12,14]),OREM=new Set([1,2,6,9,11,13,16]);
function oreMt(o){if(oreMat[o])return oreMat[o];const c=I[ORE[o]][1];return oreMat[o]=weather(std({color:lin(shade2(c,o==3?.08:0)).lerp(new THREE.Color(.2,.2,.21),o==3?0:.2).multiplyScalar(o==3?1:.82),roughness:o==10?.12:OREG.has(o)?.18:.55,metalness:o==10?.2:OREM.has(o)?.5:.08,emissive:lin(o==11||o==14?shade2(c,-.45):'#000000')}),.9)}
function dcStone(k,t,cast,cap){if(DEC[k])return DEC[k];const c=lin(DC.rock);return DEC[k]=new Pool(geo('rock'),weather(std({color:c.lerp(BPL[t][2],BIO[pid][t].g?.62:0),roughness:.95})),cast?{cast:true,cap}:{cap})}
function dcPool(id,g,m,cs){if(DEC[id]){scene.remove(DEC[id].mesh);DEC[id].mesh.dispose()}return DEC[id]=new Pool(g,propMat(m),{cast:cs,cap:64})}
function dcProp(k,l,x,z,s,r,y,sm){const g=propGeo(k,l);if(!g)return;const id=(sm&&l?'q:':'p:')+k+l;let q=DEC[id];if(!q||q.geo!==g)q=dcPool(id,g,PROP[k].m,l<2&&!(sm&&l));q.add(x,y,z,r,s,s*(.92+.16*((s*7.3+r)%1)),s)}
function dcTall(c,ci,cj,d){const o=plantAt(c,ci,cj);if(!o)return;const e=Math.hypot(o[1]-DC.px,o[2]-DC.pz),p=PROP[o[0]];dcProp(o[0],DC.air?(e<60?1:2):e<DC.n0?0:e<DC.n1?1:2,o[1],o[2],o[3],o[4],0,0);if(p.fx&&e<70)FXL.push([p.fx,o[1],o[2],o[3]])}
// ore stays where it is when the shuttle lands on it. Lumps under the hull keep below its belly and out of its feet
function dcOre(x,y,i,o,h,sh){let q=DEC['ore'+o];if(!q)q=DEC['ore'+o]=new Pool(geo('rock'),oreMt(o),{cast:true,cap:1024});if(o==10){q.add(x+.5,-.05,y+.5,h*30,.62+h*.25,.1,.62+h*.25);return}const f=oreF(i),t=o==5||o==7||o==14?2.3:1.1;for(let n=0;n<4;n++){const a=hash(x,y,71+n),r=(.1+a*a*.27)*f,X=x+.15+hash(x,y,61+n)*.7,Z_=y+.15+hash(x,y,66+n)*.7;let k=r*t;if(sh){const u=X-sh.x-2.5,v=Z_-sh.y-2.5;if(LEGS.some(l=>Math.hypot(l[0]-u,l[1]-v)<.24+r))continue;if(shipOver(u,v))k=Math.min(k,.5)}q.add(X,-.02,Z_,h*20+n,r,k,r)}}
function dcLow(x,y,h,jx,jz,d2,L){let u=hs2(x,y,83);for(const q of L){if(u<q[1]){const k=q[2]+(q[3]-q[2])*jx*jz*1.6;dcProp(q[0],d2<(DC.low?81:DC.hi?529:361)?0:1,x+.2+jx*.6,y+.2+jz*.6,k,h*99,0,1);return}u-=q[1]}}
function dcCover(x,y,h,jx,d2,L){let u=hs2(x,y,85);for(const q of L){if(u<q[1]){dcProp(q[0],d2<(DC.low?64:DC.hi?256:169)?0:1,x+hs2(x,y,86),y+hs2(x,y,87),(.7+.65*jx)*(d2>676?1.3:1),h*70,0,1);return}u-=q[1]}}
function dcTile(x,y,i,d2){const h=hash(x,y,60),o=ore[i];if(o)return dcOre(x,y,i,o,h);if(cur.flat&&cur.flat.has(i))return;const jx=hs2(x,y,81),jz=hs2(x,y,82),t=bioI(x+(jx-.5)*7,y+(jz-.5)*7),B_=BIO[pid][t],st=B_.p?B_.p[2]:GP[pid][2],air=DC.air;
 if(h<.02+.045*st)dcStone('peb'+t,t,true,512).add(x+.5,-.03,y+.5,h*200,.1+h*4.2,.08+h*3.6);else if(!air&&h<.13*st+.02&&d2<1600)dcStone('grit'+t,t,false,1024).add(x+jx,-.01,y+jz,h*90,.03+jx*.07);
 if(siteM[(y>>2)*(N/4)+(x>>2)]&&h<.8)return;if(B_.low)dcLow(x,y,h,jx,jz,d2,B_.low);if(air||!B_.cov||d2>(DC.low?400:DC.hi?2600:1764)||d2>676&&hs2(x,y,88)<.5)return;dcCover(x,y,h,jx,d2,B_.cov)}
function dcRow(y,x0,x1){const R2=DC.R*DC.R,dz=(y-DC.pz)*(y-DC.pz);for(let x=x0;x<x1;x++){const i=y*N+x,d=x-DC.px,d2=d*d+dz;if(d2>R2||water[i])continue;const g_=grid[i];if(g_){if(ore[i]&&g_.g=='ship')dcOre(x,y,i,ore[i],hash(x,y,60),g_);continue}dcTile(x,y,i,d2)}}
function dcRing(c){const L=c=='big'?BIGL:MIDL,q=Math.ceil(DC.Rf/L),ci=Math.floor(DC.px/L),cj=Math.floor(DC.pz/L);for(let j=-q;j<=q;j++)for(let i=-q;i<=q;i++)if(Math.sqrt(i*i+j*j)*L<=DC.Rf)dcTall(c,ci+i,cj+j)}
buildDecor=function(){decD=false;decX=P.x;decZ=P.z;bioInit();siteMask();for(const k in DEC)DEC[k].n=0;const low=opts.q=='low',hi=opts.q=='high',air=mode=='air',R=low?46:air?(hi?125:104):hi?92:78,px=P.x,pz=P.z;Object.assign(DC,{low,hi,air,R,Rf:low?120:air?330:hi?270:235,px,pz,n0:low?14:hi?44:34,n1:low?46:hi?110:92,rock:PC().rock});FXL=[];
 for(const c of['big','mid'])if(BIO[pid].some(b=>b[c]))dcRing(c);
 const x0=Math.max(0,Math.floor(px-R)),x1=Math.ceil(Math.min(N,px+R));for(let y=Math.max(0,Math.floor(pz-R));y<Math.min(N,pz+R);y++)dcRow(y,x0,x1);
 for(const k in DEC)DEC[k].end()};
clearDecor=function(){for(const k in DEC){scene.remove(DEC[k].mesh);DEC[k].mesh.dispose();delete DEC[k]}for(const k in PGO){PGO[k].dispose();delete PGO[k]}PGQ.length=0;FXL=[];siteW=null;decD=true};
{const f=draw3;draw3=function(dt){if(!terr3&&cur)stepPlants(dt);f(dt)}}
// trunks, boulders and the like are solid: you slide around them
function solidPush(){if(!cur||P.y<-1||car)return;bioInit();if(siteW!==cur)siteMask();const R_=.32,hit=(x,z,r,h)=>{const dx=P.x-x,dz=P.z-z,d=Math.hypot(dx,dz),m=r+R_;if(d<m&&P.y<h){const k=(m-d)/(d||1),X=P.x+dx*k,Z_=P.z+dz*k;if(!feet(X,Z_,P.y).block){P.x=clamp(X,.4,N-.4);P.z=clamp(Z_,.4,N-.4)}}};
 for(const c of['big','mid']){const L=c=='big'?BIGL:MIDL,ci=Math.floor(P.x/L),cj=Math.floor(P.z/L),q=c=='big'?1:2;for(let j=-q;j<=q;j++)for(let i=-q;i<=q;i++){const o=plantAt(c,ci+i,cj+j);if(!o)continue;const p=PROP[o[0]],s=o[3];if(p.arch)for(const e of[-1,1])hit(o[1]+Math.cos(o[4])*2.3*s*e,o[2]-Math.sin(o[4])*2.3*s*e,.85*s,2.5*s);else if(o[0]=='pipes')for(const e of[-1,1])hit(o[1]+Math.cos(o[4])*1.6*s*e,o[2]-Math.sin(o[4])*1.6*s*e,.4*s,2*s);else if(p.r)hit(o[1],o[2],p.r*s,(p.m=='rock'&&p.r>.6&&p.r<.65?.75:2.4)*s)}}}
{const f=walk;walk=function(dt){f(dt);if(mode=='ground')solidPush()}}
// geysers, fumes and bubbling pods. a geyser that goes off under you takes you with it
let fxT=0;function stepFx(dt){if(calm||mode!='ground'||P.y<-2)return;fxT+=dt;for(const[k,x,z,s]of FXL){const d=Math.hypot(x-P.x,z-P.z);if(d>62)continue;
  if(k=='steam'){const c=(time+hash(x|0,z|0,97)*13)%13,on=c<2.6;if(on){if(Math.random()<dt*46)p3.push({x:x+(Math.random()-.5)*.3*s,y:.7*s,z:z+(Math.random()-.5)*.3*s,vx:(Math.random()-.5)*1.4,vy:9+Math.random()*7,vz:(Math.random()-.5)*1.4,l:1.5,m:1.5,r:.3+.3*Math.random(),k:'steam_'});if(d<1.5*s&&P.y<3*s&&P.vy<9){P.vy=15.5;P.air=.3;if(!stepFx.t||time-stepFx.t>1){stepFx.t=time;noise_(.8,1400,.25);shake=.25}}}else if(Math.random()<dt*2)p3.push({x,y:.8*s,z,vx:.2,vy:.7,vz:.1,l:2.4,m:2.4,r:.22,k:'steam_'})}
  else if(k=='fume'){if(Math.random()<dt*3)p3.push({x,y:1.4*s,z,vx:.35,vy:1.1,vz:.15,l:3.6,m:3.6,r:.35,k:'fume_'})}
  else if(Math.random()<dt*1.6)p3.push({x:x+(Math.random()-.5)*s,y:.8*s,z:z+(Math.random()-.5)*s,vx:0,vy:.8,vz:0,l:1.6,m:1.6,r:.1,k:'acid_'})}}
// ── the air of each place, and its name when you walk in ──
const AIR={c:new THREE.Color(0,0,0),t:0,f:null,k:-1,w:null,n:0,at:0};
function stepBiome(dt){if(!cur||mode=='space'||menuOn&&AIR.k>=0&&AIR.w===cur){return}bioInit();const x=mode=='air'?F.p.x:P.x,z=mode=='air'?F.p.z:P.z,k=bioI(x,z),b=BIO[pid][k],in_=x>0&&z>0&&x<N&&z<N;if(AIR.w!==cur){AIR.w=cur;AIR.k=k;AIR.n=0;AIR.t=b.air?b.air[1]:0;if(b.air)AIR.c.set(b.air[0])}
 const a=b.air&&in_?b.air:null,e=1-Math.exp(-dt*.9),y=mode=='air'?clamp(1-F.p.y/160,0,1):1;if(a){const c=AIR.q||(AIR.q=new THREE.Color());c.set(a[0]);AIR.c.lerp(c,AIR.t<.02?1:e)}AIR.t+=((a?a[1]*y:0)-AIR.t)*e;AIR.f=b.fall||null;
 if(k!=AIR.nk){AIR.nk=k;AIR.n=0}else AIR.n+=dt;if(!in_||P.y<-2||mode=='air'&&F.p.y>70)return;if(k!=AIR.k&&AIR.n>1.1||!(cur.bio&1<<k)&&AIR.n>1.6&&started){AIR.k=k;const m=cur.bio|0;if(!(m&1<<k)){cur.bio=m|1<<k;let c=0;for(let q=cur.bio;q;q>>=1)c+=q&1;banner(b.n,b.d+'. '+c+' of '+BIO[pid].length+' regions of '+PL[pid].n+' found');if(c==BIO[pid].length&&!NET.guest){inv.alien_core=(inv.alien_core||0)+5;made.alien_core=(made.alien_core||0)+5;setTimeout(()=>toast(`You have found every region of ${PL[pid].n}. 5 alien cores earned.`),2600)}}else if(time-AIR.at>20)toast(b.n);AIR.at=time}}
{const f=atmosphere;atmosphere=function(dt,x,z){stepBiome(dt);stepFx(dt);f(dt,x,z)}}

// ── what stands on the far hills: forests, and for some worlds things as tall as the mountains ──
// g: shape, n: how many, d: how far outside the map, s: size, h: heights it likes, m: made of
const isle_=k=>()=>{const G=new Gro(200+k),P_=[[.001,.2],[.45,.17],[.8,.09],[1,-.02],[.97,-.12],[.8,-.24],[.77,-.36],[.56,-.5],[.52,-.66],[.33,-.8],[.28,-1],[.1,-1.15],[.001,-1.3]].reverse().map(([r,y])=>[r,y,'#ffffff']);G.lathe(P_,26,{k:.3});for(let i=0;i<G.p.length;i+=3){const x=G.p[i],y=G.p[i+1],z=G.p[i+2],a=Math.atan2(z,x);if(y<-.1){const q=Math.max(0,Math.sin(a*5+k*2+y*3))*Math.max(0,Math.sin(a*3-k));G.p[i+1]=y-q*.55*(1-Math.min(1,Math.hypot(x,z)));G.p[i]=x*(1-.12*Math.sin(a*9+k));G.p[i+2]=z*(1-.12*Math.sin(a*9+k))}}for(let i=0;i<G.c.length;i+=3){const y=G.p[i+1];G.c[i]=y>-.05?1:.75;G.c[i+1]=G.c[i+2]=0}const g=G.geo().toNonIndexed();g.computeVertexNormals();return g},tower_=k=>()=>{const G=new Gro(300+k),W=[1,.8,1.3][k],c=['#ffffff'];G.box(W,3,W*.8,0,1.4,0,'#ffffff');G.box(W*.7,1.6,W*.6,.1,3.4,0,'#ffffff');if(k!=1)G.box(W*.35,1.5,W*.35,-.1,4.8,.05,'#ffffff');G.box(W*.5,1.7,W*.45,W*.55,.8,W*.2,'#ffffff');G.box(W*.4,2.3,W*.5,-W*.55,1,-W*.15,'#ffffff');if(k==2)G.box(.08,2.4,.08,.2,6,0,'#ffffff');for(let i=0;i<G.c.length;i+=3){G.c[i]=1;G.c[i+1]=G.c[i+2]=0}return G.geo()};
const MEGA=[[{p:'ribs',n:4,d:[60,170],s:[7,11],h:[-1,30],l:0},{p:'cactus',n:260,d:[3,150],s:[1.6,3.4],h:[-1,6]}],
 [{p:'snowpine',n:2300,d:[2,400],s:[1.9,3.4],h:[-1,46]}],
 [{p:'burnttree',n:620,d:[2,240],s:[1.6,3],h:[-1,24]}],
 [{p:'pine',n:2600,d:[2,400],s:[2,3.8],h:[-1,60]},{p:'gianttree',n:130,d:[10,300],s:[5,9],h:[-1,30]}],
 [{p:'palm',n:620,d:[24,300],s:[2,3.2],h:[1,26]},{p:'jungletree',n:520,d:[30,360],s:[2.4,4.4],h:[3,60]}],
 [{p:'glowshroom',n:120,d:[24,420],s:[8,30],h:[-1,40],l:1}],
 [{p:'bogtree',n:900,d:[2,320],s:[1.8,3.2],h:[-1,30]},{p:'rottree',n:70,d:[20,320],s:[7,14],h:[-1,30],l:1}],
 [{p:'blossom',n:1500,d:[2,360],s:[2,3.4],h:[-1,60]},...[0,1,2].map(k=>({g:isle_(k),n:5,m:'mtn',isle:1,s:[12,44]}))],
 [...[0,1,2].map(k=>({g:tower_(k),n:110,m:'mtn',d:[14,420],s:[7,26],h:[-1,40]})),{p:'antenna',n:46,d:[20,260],s:[6,13],h:[-1,40],l:1}],
 [{p:'shard',n:170,d:[16,420],s:[7,30],h:[-1,40],l:1},{p:'shard',n:500,d:[2,200],s:[2,5],h:[-1,30]}]];
const FMAT={};const farMat=k=>FMAT[k]||(FMAT[k]=shineV(gx(std({vertexColors:true,roughness:k=='gem'?.1:.9,metalness:0}),{k:'far'+k,rim:.3,rp:3,fog:MFOG,u:()=>({gSB:GU.gSB}),f0:'uniform vec3 gSB;',col:'diffuseColor.rgb*=.78+.44*texture2D(tD,gWp.xz*.05+gWp.y*.07).r;',em:k=='gem'?'totalEmissiveRadiance+=diffuseColor.rgb*(.1+.35*pow(1.-abs(dot(normalize(vViewPosition),normal)),2.));':''})));
function plantRange(){if(opts.q=='low')return;const G=RNG.far=new THREE.Group(),M=new THREE.Matrix4(),Q_=new THREE.Quaternion(),V=new THREE.Vector3(),S=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);let sd=0;for(const o of MEGA[pid]){sd++;const r=rd_(seed*17+pid*131+sd*977),g=o.p?propG(o.p,o.l==null?2:o.l):o.g(),m=new THREE.InstancedMesh(g,o.m=='mtn'?MAT.mtn:farMat(PROP[o.p].m=='gem'?'gem':'x'),o.n);let n=0;for(let t=0;t<o.n*7&&n<o.n;t++){let x,z,y;const k=r(),s=o.s[0]+(o.s[1]-o.s[0])*k*k;if(o.isle){const a=r()*TAU,q=N*.2+r()*N*.55;x=H+Math.cos(a)*q;z=H+Math.sin(a)*q;y=62+r()*80+s*.9}
   else{const w=o.d[0]+(o.d[1]-o.d[0])*Math.pow(r(),1.5),u=r()*(N+2*w)-w,e=r()*4|0;[x,z]=e==0?[u,-w]:e==1?[u,N+w]:e==2?[-w,u]:[N+w,u];RO=w<112?5:4;const h=rangeH(x,z);if(h<o.h[0]||h>o.h[1])continue;const q=Math.min(3,.5*s);if(Math.abs(rangeH(x+q,z)-h)+Math.abs(rangeH(x,z+q)-h)>q*1.15)continue;y=h-.12*s}
   M.compose(V.set(x,y,z),Q_.setFromAxisAngle(up,r()*TAU),S.set(s,s*(.88+.24*r()),s));m.setMatrixAt(n++,M)}m.count=n;m.frustumCulled=false;m.renderOrder=3;G.add(m)}scene.add(G)}

// ground colours for the flat map
let mPal=null,mPalK='';function mapPal(){bioInit();const t=Math.round(terraT()*20)/20,k=lnS+':'+t;if(mPalK==k)return mPal;mPalK=k;const G=PC().rgb;return mPal=BIO[pid].map(b=>b.g?b.g.map((h,i)=>{const n=parseInt(h.slice(1),16),c=[n>>16,n>>8&255,n&255];return t?mix(c,GREEN.rgb[i],t*.8):c}):G.slice(0,4))}
