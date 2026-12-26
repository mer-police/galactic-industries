"use strict";
// ───────── The flat map, drawn by the graphics card ─────────
// The ground is one shader over four small pictures of the planet, so zooming never has to paint anything new.
// Belts and machines sit in buffers that change only when you build. Whatever moves is sent once a frame, in three batches.
// Browsers without WebGL 2 keep the older painter in map2d.js.
const MG=(()=>{
 const cvs=$('cm');let gl=null,dead=false,PG_=null,PS_=null,UG={},US={},T={},w0=null,s0='',fw=null,tp=-1,e0=null,sheet=null,al=[],alT=0,sc=1,lost=false;
 // ── the ground ──
 const GV=`uniform vec4 uV;out vec2 vP;void main(){vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;vP=uV.xy+q*vec2(1,-1)/uV.zw;gl_Position=vec4(q,0,1);}`;
 const GF=`uniform sampler2D tA,tB,tN,tR,tF;uniform float uZ,uT,uG;uniform vec3 uP[24],uW[3],uM[4],uO[16],uK[4];uniform vec4 uL;in vec2 vP;out vec4 o;
const float N=${N}.;
vec4 R4(vec2 c){return texelFetch(tN,ivec2(c)&255,0);}
float n1(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture(tN,(i+f+.5)/256.).r;}
float fb(vec2 p){return n1(p)*.6+n1(p*2.1+17.3)*.27+n1(p*4.3+41.7)*.13;}
vec4 A(vec2 t){return(t.x<0.||t.y<0.||t.x>=N||t.y>=N)?vec4(0):floor(texelFetch(tA,ivec2(t),0)*255.+.5);}
// the colour of the region, with ragged edges between regions
vec3 reg(vec2 p,vec3 k){vec2 q=(p+(vec2(n1(p*.23),n1(p*.23+77.))-.5)*6.+(vec2(n1(p*.9+5.),n1(p*.9+31.))-.5)*1.6)*.5-.5,i=floor(q),f=smoothstep(0.,1.,q-i);vec3 c=vec3(0);
 for(int j=0;j<4;j++){vec2 d=vec2(j&1,j>>1);int r=min(5,int(texelFetch(tR,clamp(ivec2(i+d),ivec2(0),ivec2(${BMN-1})),0).r*255.+.5))*4;vec3 g=mix(mix(mix(uP[r],uP[r+1],k.x),uP[r+2],k.y),uP[r+3],k.z);c+=g*(d.x>.5?f.x:1.-f.x)*(d.y>.5?f.y:1.-f.y);}return c;}
// lumps of ore, a few to a tile, each a small faceted stone
vec3 nug(vec2 p,vec3 c,float px){vec2 g=floor(p*2.);float best=9.,sh=0.;vec3 bc=c;float ba=0.;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 e=g+vec2(i,j);float k=A(floor(e*.5)).r;if(k<.5||abs(k-10.)<.5)continue;vec4 h=R4(e+vec2(k*7.,k*3.));vec2 q=p-(e+.5)*.5-(h.xy-.5)*.2;float r=.145+.115*h.z,s2=r*1.15+px;
  sh=max(sh,1.-smoothstep(r*.7,s2,length(q-vec2(.04,.06))));float w=h.w*6.283,mx=-9.;vec2 d=vec2(cos(w),sin(w)),fd=d;for(int s=0;s<6;s++){float v=dot(q,d)/(r*(.8+.3*fract(h.z*7.1+float(s)*.618)));if(v>mx){mx=v;fd=d;}d=mat2(.5,.866,-.866,.5)*d;}
  if(mx<best){best=mx;vec3 K=uO[int(k+.5)];float l=dot(fd,vec2(-.55,-.83));bc=mx<.58?mix(K,vec3(1),.1+.14*h.x):K*(.72+.26*l);bc=mix(bc,K*.45,smoothstep(.86,1.,mx)*.5);ba=1.-smoothstep(1.-px/r,1.+px/r,mx);}}
 return mix(c*(1.-.42*sh),bc,ba);}
void main(){vec2 p=vP;float px=1./uZ;
 if(p.x<0.||p.y<0.||p.x>N||p.y>N){float e=max(max(-p.x,p.x-N),max(-p.y,p.y-N));o=vec4(mix(vec3(.118,.078,.141),vec3(.1,.066,.12),smoothstep(0.,40.,e))+vec3(.12,.09,.12)*(1.-smoothstep(px*1.5,px*3.,e)),1);return;}
 vec2 fw=(vec2(n1(p*.09+uT*.02),n1(p*.09+60.))-.5)*11.;float fo=smoothstep(.3,.74,texture(tF,(p+fw)/N).r+(n1(p*.24+uT*.03)-.5)*.3);vec3 fc=mix(vec3(.112,.075,.135),vec3(.18,.125,.205),fb(p*.055+uT*.012));if(fo<=.002){o=vec4(fc,1);return;}
 float a=fb(p/13.),b=fb(p/3.2+9.),lf=smoothstep(9.,22.,uZ),md=smoothstep(3.,9.,uZ);
 vec3 c=reg(p,vec3(clamp(a*1.7-.35,0.,1.),clamp((b-.6)*2.2,0.,.5),clamp((.36-b)*2.4,0.,.5)));
 c*=1.+(n1(p*2.9+3.)-.5)*.09*md+(R4(floor(p*8.)).g-.5)*.05*lf;
 vec2 t=floor(p),f=p-t;vec4 m=A(t),F=texture(tB,p/N);float rk=smoothstep(.3,.7,F.b+(n1(p*2.1)-.5)*.35*md);
 // rock throws its shadow to the south-east
 {float s=0.;for(int i=1;i<4;i++){float d=float(i*i)*.9+.35;float h=texture(tB,(p-vec2(.62,.78)*d)/N).a*64.;s=max(s,smoothstep(0.,2.6,h-F.a*64.-d*.95));}c*=1.-.4*s;c*=1.-.16*smoothstep(0.,.9,F.b)*(1.-rk);}
 if(lf>0.&&m.r<.5&&m.g<.5&&rk<.02){vec4 h=R4(t+13.);
  if(h.x<.05){float r=.1+h.x*3.;c*=1.-.3*lf*(1.-smoothstep(r-px,r+px,length(f-vec2(.56,.62))));float d=length(f-.5);vec3 k=uK[0]*(1.12-.5*dot(f-.5,vec2(.5,.7))/r);c=mix(c,k,lf*(1.-smoothstep(r-px,r+px,d)));}
  else if(h.x>.962){for(int s=0;s<2;s++){vec2 q=f-.5-(s<1?vec2(.05,.08):vec2(0));float w=atan(q.y,q.x)-h.y*6.283,L=length(q),k=floor(w/1.0472+.5);w-=k*1.0472;vec2 l=vec2(cos(w)*L-.2,sin(w)*L)/vec2(.22,.085);float e=1.-smoothstep(1.-px*8.,1.+px*8.,length(l));if(s<1)c*=1.-.28*e*lf;else{c=mix(c,(int(k+12.)&1)==0?uK[1]:uK[2],e*lf);c=mix(c,vec3(.95,.79,.63),lf*(1.-smoothstep(.08-px,.08+px,L)));}}}}
 // water
 {float w=F.r*.5-.25+(n1(p*1.9+50.)-.5)*.02*md;if(m.r>.5||rk>.5)w=min(w,-.05);c=mix(c,uW[0],clamp((w+.04)*22.,0.,.8)*(1.-rk));float wa=smoothstep(-.02*px,.02*px+.0006,w);if(wa>0.){vec3 k=mix(uW[1],uW[2],clamp(w*9.,0.,1.));float r1=n1(p*1.05+vec2(uT*.2,uT*.09)),r2=n1(p*1.05+vec2(-uT*.16,uT*.12)+40.),ln=smoothstep(.05,0.,abs(r1-r2))*lf,vein=smoothstep(.09,0.,abs(r1-r2));
   k+=ln*.1*(1.-uL.a);k=mix(k,uL.rgb,uL.a*(.16+.5*vein*md));float fm=smoothstep(.013,0.,abs(w-.009-.005*sin(uT*1.2+a*24.)))*(1.-uL.a);k=mix(k,vec3(1),.34*fm*md);c=mix(c,k,wa*(1.-rk));}}
 // ore
 {vec2 q=step(.5,f)*2.-1.;float o1=A(t+vec2(q.x,0)).r,o2=A(t+vec2(0,q.y)).r,o3=A(t+q).r;if(max(max(m.r,o1),max(o2,o3))>.5){
   float s=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 e=t+vec2(i,j);if(abs(A(e).r-10.)<.5)s=min(s,length(p-e-.5-(R4(e+5.).xy-.5)*.2));}
   if(s<.8){float d=1.-smoothstep(.55-px,.62+px,s+(n1(p*3.)-.5)*.12);vec3 k=mix(vec3(.11,.08,.14),vec3(.24,.17,.27),smoothstep(.62,.8,n1(p*1.3+vec2(uT*.05,0.))));c=mix(c,k,d);}
   // from far away a patch is a stain with ragged edges, from close by a field of stones
   float nl=smoothstep(4.,8.5,uZ),mo=A(floor(p+(vec2(n1(p*.8+11.),n1(p*.8+63.))-.5)*1.7)).r;if(mo>.5&&mo<9.5||mo>10.5)c=mix(c,uO[int(mo+.5)]*(.84+.34*n1(p*1.7)),mix(.88,.24,nl));if(nl>0.)c=mix(c,nug(p,c,px),nl);}}
 // rock in layers, lit from the north-west
 if(rk>0.){float h=F.a*64.+(n1(p*.8)-.5)*1.6*md,d=h/5.;int i=int(floor(d));vec3 k=mix(uM[i&3],uM[(i+1)&3],smoothstep(.7,1.,fract(d)));k*=.5+.86*F.g;k*=1.+(n1(p*3.3)-.5)*.16*md;c=mix(c,k,rk);}
 if(uG>0.){vec2 g1=abs(fract(p+.5)-.5)*uZ,g8=abs(fract(p/8.+.5)-.5)*8.*uZ;c=mix(c,vec3(.16,.07,.1),uG*max((1.-min(min(g1.x,g1.y),1.))*.17*smoothstep(6.,16.,uZ),(1.-min(min(g8.x,g8.y),1.))*.24));}
 o=vec4(mix(fc,c,fo),1);}`;
 // ── everything on it: one square per thing. k.x says how to fill the square ──
 const SV=`layout(location=0)in vec4 r;layout(location=1)in vec4 t;layout(location=2)in vec2 q;layout(location=3)in vec4 c;layout(location=4)in vec4 k;uniform vec4 uV;uniform float uZ;out vec2 vL,vU;flat out vec2 vH;flat out vec4 vC,vK;flat out float vQ;
void main(){vec2 u=vec2(gl_VertexID&1,gl_VertexID>>1)-.5,s=r.zw;float px=1./uZ;int K=int(k.x+.5);vC=c;vH=r.zw*.5;if(K==8){float w=max(s.y,1.4*px);vC.a*=s.y/w;s.y=w;vH.y=w*.5;}if(K==1)s+=.012;else if(K>1)s+=3.*px;
 vec2 l=u*s;vL=l;vU=mix(t.xy,t.zw,u+.5);vK=k;vQ=q.y;float S=sin(q.x),C=cos(q.x);vec2 w=r.xy+vec2(l.x*C-l.y*S,l.x*S+l.y*C);gl_Position=vec4((w-uV.xy)*uV.zw*vec2(1,-1),0,1);}`;
 const SF=`uniform sampler2D tS;uniform float uZ,uB;in vec2 vL,vU;flat in vec2 vH;flat in vec4 vC,vK;flat in float vQ;out vec4 o;
float seg(vec2 p,vec2 a,vec2 b){vec2 e=b-a,q=p-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.));}
vec2 unrot(vec2 p,int d){return d==0?p:d==1?vec2(p.y,-p.x):d==2?-p:vec2(-p.y,p.x);}
void lay(inout vec4 a,vec3 c,float k){a=vec4(mix(a.rgb,c,k),a.a+(1.-a.a)*k);}
void main(){float px=1./uZ;int K=int(vK.x+.5);
 if(K==0){o=texture(tS,vU);o.rgb*=vC.rgb;o*=vC.a;return;}
 vec4 c=vec4(0);
 if(K==1){int e=int(vK.y+.5),d=e&7,v=(e>>3)-1;float s,u,al=1.;
  if(v<0){vec2 q=unrot(vL,d)+.5;u=q.x;s=1.-q.y;}else{vec2 q=unrot(vL,v)+.5;if((v+1)%4!=d)q.x=1.-q.x;q-=1.;u=length(q);s=atan(-q.y,-q.x)/1.5708;al=1.-smoothstep(1.-px,1.+px*.5,u);}
  vec3 b=vec3(.294,.227,.31);b=mix(b,vec3(.365,.29,.384),1.-smoothstep(.02-px*.5,.02+px*.5,abs(u-.5)));float g=fract((s+abs(u-.5)*.65-fract(uB*vQ)*.5)*2.),h=min(g,1.-g)*.42;b=mix(b,vec3(.541,.455,.565),(1.-smoothstep(.03-px*.5,.03+px*.5,h))*(1.-smoothstep(.2,.2+px,abs(u-.5)))*smoothstep(6.,15.,uZ));
  float e2=min(u,1.-u);b=mix(vC.rgb,b,smoothstep(.07-px*.5,.07+px*.5,e2));o=vec4(b,1)*al;return;}
 if(K==2){float d=length(vL/vH);float a=1.-smoothstep(1.-max(vQ,px/vH.x),1.+(vQ>0.?0.:px/vH.x),d);o=vec4(vC.rgb,1)*a*vC.a;return;}
 if(K==3){float R=vH.x-.06,a=1.-smoothstep(.055-px*.5,.055+px*.5,abs(length(vL)-R));float w=atan(vL.x,-vL.y)/6.2832;if(w<0.)w+=1.;o=vec4(vC.rgb,1)*a*step(w,vQ)*vC.a;return;}
 if(K==4){vec2 q=abs(vL)-vH+vQ;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-vQ;o=vec4(vC.rgb,1)*clamp(.5-d*uZ,0.,1.)*vC.a;return;}
 if(K==5){if(max(abs(vL.x),abs(vL.y))>.504)discard;int m=int(vK.y+.5);float d=9.;if((m&1)!=0)d=min(d,seg(vL,vec2(0),vec2(0,-.6)));if((m&2)!=0)d=min(d,seg(vL,vec2(0),vec2(.6,0)));if((m&4)!=0)d=min(d,seg(vL,vec2(0),vec2(0,.6)));if((m&8)!=0)d=min(d,seg(vL,vec2(0),vec2(-.6,0)));float L=length(vL);
  lay(c,vec3(.31,.38,.4),max(1.-smoothstep(.17-px*.5,.17+px*.5,d),1.-smoothstep(.21-px*.5,.21+px*.5,L)));lay(c,vec3(.56,.64,.66),max(1.-smoothstep(.12-px*.5,.12+px*.5,d),1.-smoothstep(.149-px*.5,.149+px*.5,L)));lay(c,vC.rgb,max(1.-smoothstep(.05-px*.5,.05+px*.5,d),1.-smoothstep(.062-px*.5,.062+px*.5,L)));o=vec4(c.rgb*c.a,c.a);return;}
 if(K==6){if(max(abs(vL.x),abs(vL.y))>.504)discard;int m=int(vK.y+.5);float a=9.,s=0.;bool n=(m&1)!=0,e=(m&2)!=0,z=(m&4)!=0,w=(m&8)!=0;
  if(m==3||m==6||m==12||m==9){vec2 k=vec2(e?.5:-.5,z?.5:-.5),q=vL-k;a=length(q)-.5;s=atan(abs(q.y),abs(q.x))*.5;}else{if(n&&vL.y<=0.||z&&vL.y>=0.){a=vL.x;s=vL.y;}if((e&&vL.x>=0.||w&&vL.x<=0.)&&abs(vL.y)<abs(a)){a=vL.y;s=vL.x;}if(m==0){a=vL.x;s=vL.y;}}
  float u=abs(a);lay(c,vec3(.36,.25,.2),.42*(1.-smoothstep(.42-px,.42+px,u)));float t=abs(fract(s*4.)-.5);lay(c,vec3(.42,.29,.22),(1.-smoothstep(.36-px*.5,.36+px*.5,u))*(1.-smoothstep(.2,.2+px*4.,t))*smoothstep(8.,18.,uZ));lay(c,vec3(.24,.2,.27),1.-smoothstep(.1,.1+px,abs(u-.26)));lay(c,vC.rgb,1.-smoothstep(.055-px*.5,.055+px*.5,abs(u-.26)));o=vec4(c.rgb*c.a,c.a);return;}
 if(K==7){vec2 e=vec2(vQ,0);float d=seg(vL,vec2(0),e);if(vK.y>.5){o=vec4(.23,.12,.16,1)*.4*(1.-smoothstep(.085-px,.085+px,d));return;}
  lay(c,vC.rgb*.58,1.-smoothstep(.085-px*.5,.085+px*.5,d));lay(c,vC.rgb,1.-smoothstep(.05-px*.5,.05+px*.5,d));float g=min(seg(vL,e,e+vec2(.13,.11)),seg(vL,e,e+vec2(.13,-.11)));lay(c,vec3(.208,.149,.235),1.-smoothstep(.035-px*.5,.035+px*.5,g));lay(c,vec3(.97,.91,.81),1.-smoothstep(.1-px*.5,.1+px*.5,length(vL)));o=vec4(c.rgb*c.a,c.a);return;}
 float a=1.-smoothstep(vH.y-px*.6,vH.y+px*.6,abs(vL.y));o=vec4(vC.rgb,1)*a*vC.a;}`;
 const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const q=gl.createShader(t);gl.shaderSource(q,'#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n'+s);gl.compileShader(q);gl.attachShader(p,q)}gl.linkProgram(p);return p};
 const done=(p,U)=>{if(!gl.getProgramParameter(p,gl.LINK_STATUS)){const w=gl.getAttachedShaders(p).map(s=>gl.getShaderInfoLog(s)).join(' ');throw new Error('map shader: '+w)}for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const u=gl.getActiveUniform(p,i);U[u.name.replace('[0]','')]=gl.getUniformLocation(p,u.name)}};
 function init(){if(gl||dead)return;try{gl=cvs.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'})}catch{}if(!gl){dead=true;return}make()}
 function make(){lost=false;PG_=prog(GV,GF);PS_=prog(SV,SF);UG=null;w0=null;fw=null;tp=-1;e0=null;for(const k in BT){BT[k].vao=null;BT[k].sz=0}T={};const m=sheet&&sheet.m;sheet=null;newSheet(2048,2048,m)}
 cvs.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});cvs.addEventListener('webglcontextrestored',()=>{try{make()}catch{dead=true}});
 const tex=(k,fmt,fi,w,h,d,f,wr)=>{const n=!T[k];if(n)T[k]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,T[k]);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,fi,w,h,0,fmt,gl.UNSIGNED_BYTE,d);if(n){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wr);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wr)}};
 // ── the four pictures of this planet ──
 const pal={P:new Float32Array(72),W:new Float32Array(9),M:new Float32Array(12),O:new Float32Array(48),K:new Float32Array(12),L:new Float32Array(4),k:null};
 const hex3=h=>{const n=parseInt(h.slice(1),16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]};
 function world(){bioInit();const A=new Uint8Array(N*N*4),F=new Uint8Array(N*N*4),M=cur.mh,nr=new Uint8Array(N*N);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(water[y*N+x]==1)for(let j=Math.max(0,y-2);j<=Math.min(N-1,y+2);j++)for(let i=Math.max(0,x-2);i<=Math.min(N-1,x+2);i++)nr[j*N+i]=1;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,o=i*4;A[o]=ore[i];A[o+1]=water[i]==3?0:water[i];A[o+3]=255;F[o]=nr[i]&&!spent(i)?clamp((wet(x+.5,y+.5)+.25)*510,0,255):0;F[o+1]=158;if(M){const k=y*NV+x,a=M[k],b=M[k+1],c=M[k+NV],d=M[k+NV+1],h=(a+b+c+d)/4;if(h>0){const gx=(b+d-a-c)/2,gy=(c+d-a-b)/2;F[o+1]=clamp((gx*.5+.62+gy*.6)/Math.hypot(gx,gy,1),.06,1)*255;F[o+2]=clamp(h*1.2,0,1)*255;F[o+3]=clamp(h/64,0,1)*255}}}
  if(!T.N){const q=new Uint8Array(65536*4);let s=1234567;for(let i=0;i<q.length;i++){s^=s<<13;s^=s>>>17;s^=s<<5;q[i]=s>>>9}tex('N',gl.RGBA,gl.RGBA8,256,256,q,gl.LINEAR,gl.REPEAT)}
  tex('A',gl.RGBA,gl.RGBA8,N,N,A,gl.NEAREST,gl.CLAMP_TO_EDGE);tex('B',gl.RGBA,gl.RGBA8,N,N,F,gl.LINEAR,gl.CLAMP_TO_EDGE);tex('R',gl.RED,gl.R8,BMN,BMN,BM,gl.NEAREST,gl.CLAMP_TO_EDGE);w0=cur;s0=lnS;pal.k=null;fw=null}
 // one tile of ore has run out
 function dug(i){if(!gl||w0!==cur||lost)return;gl.bindTexture(gl.TEXTURE_2D,T.A);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,i%N,i/N|0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([ore[i],water[i]==3?0:water[i],0,255]))}
 function fog(){fw=cur;const d=new Uint8Array(FSN*FSN);if(cur.seen)for(let i=0;i<d.length;i++)d[i]=cur.seen[i]?255:0;tex('F',gl.RED,gl.R8,FSN,FSN,d,gl.LINEAR,gl.CLAMP_TO_EDGE);fogS=seenSum()}
 let fogS=-1;const seenSum=()=>{let n=0;const s=cur.seen;if(s)for(let i=0;i<s.length;i++)n+=s[i];return n};
 function colours(){const m=mapPal();if(pal.k===m)return;pal.k=m;const G=PC().rgb,q=PL[pid],set=(A,i,c,d=1)=>{A[i*3]=c[0]*d;A[i*3+1]=c[1]*d;A[i*3+2]=c[2]*d};for(let r=0;r<6;r++)for(let i=0;i<4;i++)set(pal.P,r*4+i,(m[r]||m[0])[i],1/255);for(let i=0;i<3;i++)set(pal.W,i,G[4+i],1/255);for(let i=0;i<4;i++)set(pal.M,i,hex3(q.mesa[i]));ORE.forEach((k,i)=>k&&set(pal.O,i,hex3(I[k][1])));set(pal.K,0,hex3(PC().rock));set(pal.K,1,hex3(PC().leaf[0]));set(pal.K,2,hex3(PC().leaf[1]));const L=hex3(q.liquid.c);pal.L.set([L[0],L[1],L[2],q.liquid.glow?1:0])}
 // ── the picture sheet: every sprite is drawn once, then lives on the graphics card with its smaller copies ──
 const RS=96;
 function newSheet(w,h,m){if(sheet)gl.deleteTexture(sheet.tx);sheet={w,h,m:m||new Map(),rows:[],y:0,tx:gl.createTexture(),v:(sheet?sheet.v:0)+1,mip:true};gl.bindTexture(gl.TEXTURE_2D,sheet.tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);for(const e of sheet.m.values())put1(e);tp=-1}
 function put1(e){const w=Math.ceil(e.w*RS),h=Math.ceil(e.h*RS),A=w+12,B_=h+12;let r=sheet.rows.find(r=>r.h>=B_&&r.h<=B_*1.3+8&&r.x+A<=sheet.w);if(!r){if(sheet.y+B_>sheet.h){const mx=Math.min(4096,gl.getParameter(gl.MAX_TEXTURE_SIZE));if(sheet.w<mx||sheet.h<mx)newSheet(sheet.h<sheet.w?sheet.w:Math.min(mx,sheet.w*2),sheet.h<sheet.w?Math.min(mx,sheet.h*2):sheet.h,sheet.m);else e.a=e.b=0;return}r={y:sheet.y,h:B_,x:0};sheet.y+=B_;sheet.rows.push(r)}
  const x=r.x+6,y=r.y+6;r.x+=A;const c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d');q.scale(RS,RS);q.lineJoin=q.lineCap='round';e.fn(q);gl.bindTexture(gl.TEXTURE_2D,sheet.tx);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texSubImage2D(gl.TEXTURE_2D,0,x,y,gl.RGBA,gl.UNSIGNED_BYTE,c);const k=(a,s)=>Math.round(a/s*65535);e.a=(k(x,sheet.w)|k(y,sheet.h)<<16)>>>0;e.b=(k(x+w,sheet.w)|k(y+h,sheet.h)<<16)>>>0;sheet.mip=true}
 function pic(key,w,h,fn){let e=sheet.m.get(key);if(!e){e={w,h,fn,a:0,b:0};sheet.m.set(key,e);put1(e)}return e}
 const item=i=>sheet.m.get(i)||pic(i,1,1,c=>ICON[I[i][2]](c,I[i][1]));
 const mach=(t,d,m=0)=>{const q=DIRS.has(t)&&B[t].g!='ins'?d:0,s=B[t].s;return pic('m:'+t+q+m,s+PAD*2,s+PAD*2,c=>{c.translate(PAD,PAD);SPR[t](c,q,m)})};
 const hood=(d,m)=>pic('h:'+d+m,1.2,1.2,c=>{c.translate(.1,.1);SPR.underHood(c,d,m)});
 const bitP=()=>pic('bit',1.2,1.2,c=>bit(c,.6,.6,0)),gearP=a=>pic('gear'+a,1.6,1.6,c=>gearPath(c,.8,.8,.72,10,a?'#8593a0':'#5f5465')),fanP=()=>pic('fan',.8,.8,c=>{c.translate(.4,.4);for(let i=0;i<4;i++){c.rotate(TAU/4);rr(c,-.05,-.36,.1,.36,.03,'#dfe5ea')}});
 const alP=k=>pic('al'+k,.8,.8,c=>{disc(c,.42,.45,.34,'#1d132266');disc(c,.4,.4,.34,'#d9472b');if(k=='p')poly(c,[[.47,.16],[.25,.45],[.39,.45],[.33,.64],[.55,.35],[.41,.35]],'#fff');else{rr(c,.35,.2,.1,.24,.03,'#fff');disc(c,.4,.55,.06,'#fff')}});
 // ── batches ──
 const SZ=40,BT={};const batch=k=>BT[k]||(BT[k]={n:0,cap:0,f:null,u:null,b:null,vao:null,buf:null,sz:0});
 const room=(q,n)=>{let c=Math.max(256,q.cap);while(c<n)c*=2;if(c==q.cap)return;const b=new ArrayBuffer(c*SZ),f=new Float32Array(b);if(q.f)f.set(q.f.subarray(0,q.n*10));q.b=b;q.f=f;q.u=new Uint32Array(b);q.cap=c};
 const add=(q,x,y,w,h,s,rot,p,c,k)=>{if(q.n>=q.cap)room(q,q.n+1);const i=q.n++*10,f=q.f,u=q.u;f[i]=x;f[i+1]=y;f[i+2]=w;f[i+3]=h;if(s){u[i+4]=s.a;u[i+5]=s.b}else u[i+4]=u[i+5]=0;f[i+6]=rot;f[i+7]=p;u[i+8]=c;u[i+9]=k};
 const CK=new Map(),hx=(h,a=255)=>{let v=CK.get(h);if(v==null){const n=parseInt(h.slice(1),16);CK.set(h,v=(n&255)<<16|n&65280|n>>16)}return(v|a<<24)>>>0},WHT=0xffffffff;
 function send(q,dyn){if(!q.vao){q.vao=gl.createVertexArray();q.buf=gl.createBuffer();q.sz=0;gl.bindVertexArray(q.vao);gl.bindBuffer(gl.ARRAY_BUFFER,q.buf);const F=gl.FLOAT;[[4,F,false,0],[4,gl.UNSIGNED_SHORT,true,16],[2,F,false,24],[4,gl.UNSIGNED_BYTE,true,32],[4,gl.UNSIGNED_BYTE,false,36]].forEach((a,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,a[0],a[1],a[2],SZ,a[3]);gl.vertexAttribDivisor(i,1)});gl.bindVertexArray(null)}
  if(!q.n)return;gl.bindBuffer(gl.ARRAY_BUFFER,q.buf);const m=q.n*SZ;if(q.sz<m||dyn){q.sz=Math.max(q.sz,q.cap*SZ);gl.bufferData(gl.ARRAY_BUFFER,q.sz,dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW)}gl.bufferSubData(gl.ARRAY_BUFFER,0,q.f,0,q.n*10)}
 const show=q=>{if(!q.n)return;gl.bindVertexArray(q.vao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,q.n)};
 // what stands still: rebuilt when you build something
 function still(){const a=batch('s1'),b=batch('s2'),c=batch('s3');for(let t=0;t<3;t++){const v=sheet.v;a.n=b.n=c.n=0;const L=[];for(const e of ents){const g_=e.g;if(g_=='belt'||g_=='under')add(a,e.x+.5,e.y+.5,1,1,null,0,Math.round(e.b.sp/1.4),hx(BC[e.t]||BC.belt),1|((e.d&7)+8*((e.curve==null?-1:e.curve)+1))<<8);else if(g_=='track'){let m=0;for(let d=0;d<4;d++){const n=at(e.x+DX[d],e.y+DY[d]);if(n&&(n.g=='track'||n.g=='tstop'))m|=1<<d}add(a,e.x+.5,e.y+.5,1,1,null,0,0,hx('#dfe5ea'),6|m<<8)}if(g_=='belt'||g_=='pipe'||g_=='track')continue;if(g_=='pole'){const p=mach(e.t,0);add(c,e.x+e.s/2,e.y+e.s/2,e.s+PAD*2,e.s+PAD*2,p,0,0,WHT,0);continue}L.push(e)}
   L.sort((p,q)=>p.y+p.s-q.y-q.s);for(const e of L)if(e.g=='under')add(b,e.x+.5,e.y+.5,1.2,1.2,hood(e.d,e.m?1:0),0,0,WHT,0);else add(b,e.x+e.s/2,e.y+e.s/2,e.s+PAD*2,e.s+PAD*2,mach(e.t,e.d),0,0,WHT,0);
   const top=p=>p.g=='hub'?[p.x+2,p.y+1.2]:[p.x+p.s/2,p.y-.05],w=hx('#35263c',210);for(const[i,j]of wires){const p=top(i),q=top(j),mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2+.7;let x=p[0],y=p[1];for(let s=1;s<=7;s++){const u=s/7,k=1-u,X=k*k*p[0]+2*k*u*mx+u*u*q[0],Y=k*k*p[1]+2*k*u*my+u*u*q[1],l=Math.hypot(X-x,Y-y);add(c,(x+X)/2,(y+Y)/2,l+.01,.045,null,Math.atan2(Y-y,X-x),0,w,8);x=X;y=Y}}
   if(v==sheet.v)break}send(a);send(b);send(c);tp=topo;e0=ents}
 // what moves: items, arms, wheels, glows, smoke
 function moving(dt,x0,y0,x1,y1){const a=batch('d1'),b=batch('d2'),c=batch('d3'),o=[0,0],items=Z>4.4,fine=Z>9,icons=Z>7,tw=time;
  for(let r=0;r<3;r++){const v=sheet.v,t0=r>0;a.n=b.n=c.n=0;const vis=[];for(const e of ents)if(e.x+e.s>x0&&e.x<x1&&e.y+e.s>y0&&e.y<y1)vis.push(e);
   for(const e of vis){const x=e.x,y=e.y;switch(e.g){
    case'pipe':{let m=0;for(const d of e.cn||[])m|=1<<d;const f=e.fn&&e.fn.f;add(a,x+.5,y+.5,1,1,null,0,0,hx(f?I[f][1]:'#6d7f84'),5|m<<8);break}
    case'belt':case'under':{if(!items||e.m)break;const d=e.d,cv_=e.curve;for(let l=0;l<2;l++){const L=e.l[l],n=L.length;if(!n)continue;if(cv_>=0)for(let i=0;i<n;i++){const it=L[i];lanePos(e,l,it.p,o);add(a,o[0],o[1]-.02,.42,.42,item(it.i),0,0,WHT,0)}else{const q=(d+1)%4,f=l?.22:-.22,X=x+.5-DX[d]*.5+DX[q]*f,Y=y+.48-DY[d]*.5+DY[q]*f,hid=e.g=='under',dx=DX[d],dy=DY[d];for(let i=0;i<n;i++){const it=L[i],p=it.p;if(hid&&p>.8&&p<e.len-.8)continue;add(a,X+dx*p,Y+dy*p,.42,.42,item(it.i),0,0,WHT,0)}}}break}
    case'drill':add(b,x+1,y+.93,1.2,1.2,bitP(),(e.spin||0)*3,0,WHT,0);break;
    case'furn':{const k=e.act?.75+.25*Math.sin(tw*9+e.ph*9):0;if(e.b.kw){if(k){add(b,x+1,y+.88,1.15,1.15,null,0,.6,hx('#78ebf0',k*150|0),2);add(b,x+1,y+.88,.56,.56,null,0,.3,hx('#ebffff',k*255|0),2)}}else if(k){add(b,x+1,y+1.3,1.5,1.2,null,0,.9,hx('#ff7828',k*110|0),2);add(b,x+1,y+1.3,.96,.7,null,0,.24,hx('#ff7828',k*255|0),4);add(b,x+1,y+1.41,.64,.42,null,0,.18,hx('#ffe178',k*255|0),4);if(!t0&&!calm&&fine&&parts.length<900&&Math.random()<dt*2.5*speed)parts.push({x:x+1.5,y:y+.3,vx:.25,vy:-.6,l:1.8,m:1.8,r:.16,k:'#4a3540'})}
      if(e.rec&&icons&&!e.act)add(b,x+1,y+1.3,.64,.64,item(e.rec),0,0,WHT,0);break}
    case'asm':add(b,x+1.5,y+1.36,1.6,1.6,gearP(e.act?1:0),(e.spin||0)*1.2,0,WHT,0);if(e.rec){add(b,x+1.5,y+1.36,1,1,item(e.rec),0,0,WHT,0);if(e.pr)add(b,x+1.5,y+1.36,1.84,1.84,null,0,e.pr,hx('#ffd257'),3)}break;
    case'gen':add(b,x+.62,y+1.28,.8,.8,fanP(),(e.spin||0)*4,0,WHT,0);if(!t0&&e.act&&!calm&&fine&&parts.length<900&&Math.random()<dt*4*speed)parts.push({x:x+1.48,y:y+1.2,vx:.3,vy:-.8,l:2,m:2,r:.22,k:'#4a3540'});break;
    case'split':if(e.flt)add(b,x+.5,y+.5,.56,.56,item(e.flt),0,0,WHT,0);break;
    case'chem':if(e.rec)add(b,x+1.5,y+1.4,1,1,item(e.rec),0,0,WHT,0);break;
    case'tank':if(e.fn&&e.fn.f){const R_=.24+.96*Math.sqrt(e.fn.v/e.fn.cap);add(b,x+1.5,y+1.36,R_,R_,null,0,0,hx(I[e.fn.f][1]),2)}break;
    case'chest':if(icons){let k=null;for(k in e.inv)break;if(k)add(b,x+.5,y+.42,.6,.6,item(k),0,0,WHT,0)}break;
    case'hub':add(b,x+2,y+1.8,.4,.4,null,0,0,hx('#fff0be',102+153*(.5+.5*Math.sin(tw*2.4))|0),2);break;
    case'ins':{const R_=e.b.r*.92,A_=angle(e.d)+Math.PI*(1+e.a),S=R_*2+.6,cx_=x+.5,cy_=y+.47,k=hx(e.t=='lins'?'#d9472b':'#e2b13c');if(fine)add(b,cx_+.07,cy_+.12,S,S,null,A_,R_,k,7|1<<8);if(e.h&&items)add(b,cx_+Math.cos(A_)*R_,cy_+Math.sin(A_)*R_,.44,.44,item(e.h),0,0,WHT,0);add(b,cx_,cy_,S,S,null,A_,R_,k,7);if(e.flt&&icons)add(b,x+.5,y+.47,.36,.36,item(e.flt),0,0,WHT,0)}}}
   // smoke, alerts and things flying to the Hub
   if(!t0)parts=parts.filter(p=>(p.l-=dt)>0);for(const p of parts){if(!t0){p.x+=p.vx*dt;p.y+=p.vy*dt}const u=p.l/p.m,R_=p.r*(2-u)*2;add(c,p.x,p.y,R_,R_,null,0,.35,hx(p.k[0]=='#'?p.k:'#e8c8a4',u*140|0),2)}
   const n=performance.now();if(n-alT>500){alT=n;al=[];for(const e of vis){if(NOAL.has(e.g))continue;const s=status(e);if(s&&s[1])al.push([e,s[1]=='p'?'p':'x'])}}if((n/500|0)%2)for(const[e,k]of al){const z=Math.max(1,.17*42/Z);add(c,e.x+e.s/2,e.y+e.s/2-.05,.8*z,.8*z,alP(k),0,0,WHT,0)}
   if(!t0)floats=floats.filter(f=>(f.l-=dt)>0);for(const f of floats)add(c,f.x,f.y-1.1+f.l,.6,.6,item(f.i),0,0,(Math.min(1,f.l*2)*255<<24|0xffffff)>>>0,0);if(v==sheet.v)break}
  send(a,1);send(b,1);send(c,1)}
 const NOAL=new Set(['belt','under','split','pipe','pole','track','fence','gate','chest','mine','tower','hub','ship']);
 // ── one frame ──
 function draw(dt){init();if(dead||lost||!cur)return false;try{if(!UG){UG={};US={};done(PG_,UG);done(PS_,US)}}catch(e){console.warn(e.message);dead=true;return false}
  const a=Math.min(dpr,Math.sqrt(5.6e6/(W*HH))),cw=Math.round(W*a),ch=Math.round(HH*a);if(cvs.width!=cw||cvs.height!=ch){cvs.width=cw;cvs.height=ch}sc=a;
  if(w0!==cur||s0!==lnS)world();if(fw!==cur||fogD||fogS!=seenSum()){fog();fogD=false}colours();if(tp!=topo||e0!==ents)still();const hw=W/2/Z,hh=HH/2/Z;moving(dt,cx-hw-3,cy-hh-3,cx+hw+3,cy+hh+3);
  if(sheet.mip){sheet.mip=false;gl.bindTexture(gl.TEXTURE_2D,sheet.tx);gl.generateMipmap(gl.TEXTURE_2D)}
  const zp=Z*a,V4=[cx,cy,1/hw,1/hh];gl.viewport(0,0,cw,ch);gl.disable(gl.BLEND);gl.useProgram(PG_);gl.bindVertexArray(null);['A','B','N','R','F'].forEach((k,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,T[k]);gl.uniform1i(UG['t'+k],i)});gl.uniform4fv(UG.uV,V4);gl.uniform1f(UG.uZ,zp);gl.uniform1f(UG.uT,calm?0:performance.now()/1000%4000);gl.uniform1f(UG.uG,tool?1:0);gl.uniform3fv(UG.uP,pal.P);gl.uniform3fv(UG.uW,pal.W);gl.uniform3fv(UG.uM,pal.M);gl.uniform3fv(UG.uO,pal.O);gl.uniform3fv(UG.uK,pal.K);gl.uniform4fv(UG.uL,pal.L);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(PS_);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,sheet.tx);gl.uniform1i(US.tS,0);gl.uniform4fv(US.uV,V4);gl.uniform1f(US.uZ,zp);gl.uniform1f(US.uB,time*2.8%1);for(const k of['s1','d1','s2','d2','s3','d3'])show(BT[k]);gl.bindVertexArray(null);return true}
 return{init,draw,dug,get on(){return!!gl&&!dead&&!lost},get dead(){return dead},get gl(){return gl},get sheet(){return sheet},BT,off(v){dead=v}}})();
{const f=deplete;deplete=function(i){f(i);MG.dug(i)}}
// the layer above: only what you point at, select or fight is drawn on the ordinary canvas
{const old=draw;draw=function(dt){zoomStep(dt);if(!MG.draw(dt))return old(dt);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.setTransform(Z*dpr,0,0,Z*dpr,(W/2-cx*Z)*dpr,(HH/2-cy*Z)*dpr);
 for(const e of ents)if(e.g=='port'){const p=dronePos(e);if(p){disc(g,p[0]+.2,p[1]+.5,.3,'#3a1f2a44');disc(g,p[0],p[1],.34,CR);disc(g,p[0],p[1],.16,TE_)}}drawFoes2();if(hub&&won){const x=hub.x,y=hub.y,t=g.createLinearGradient(x+1.7,0,x+2.3,0);t.addColorStop(0,'#fff0');t.addColorStop(.5,'#fff8e0dd');t.addColorStop(1,'#fff0');g.fillStyle=t;g.fillRect(x+1.7,y-60,.6,61.8);for(let i=0;i<5;i++)rr(g,x+1.8,y+1.2-((time*2+i*5)%25),.4,.6,.1,'#d9472b')}
 if(sel&&!tool){g.strokeStyle='#fff4e2';g.lineWidth=Math.max(.09,2/Z);g.beginPath();g.roundRect(sel.x-.08,sel.y-.12,sel.s+.16,sel.s+.2,.2);g.stroke();if(sel.b.cov)cover(sel.x,sel.y,sel.b)}ghost();
 if(mineP>0&&hold){g.lineWidth=.12;g.strokeStyle='#fff4e2';g.beginPath();g.arc(hold.x+.5,hold.y+.5,.6,-Math.PI/2,-Math.PI/2+mineP*TAU);g.stroke()};if(!menuOn)mapNames()}}
// ── zooming glides to where the wheel asked for, and keeps the spot under the pointer still ──
let zT=0,zX=0,zY=0;const zMin=()=>Math.min(9,Math.min(W,HH)/N*.9);
zoom=function(k,x,y){if(calm||drag&&drag.k=='pinch'){zT=0;const a=wx(x),b=wy(y);Z=clamp(Z*k,zMin(),92);cx+=a-wx(x);cy+=b-wy(y);return}zT=clamp((zT||Z)*k,zMin(),92);zX=x;zY=y};
function zoomStep(dt){if(!zT)return;const a=wx(zX),b=wy(zY);Z*=Math.pow(zT/Z,1-Math.exp(-dt*17));if(Math.abs(Z/zT-1)<.0015){Z=zT;zT=0}cx+=a-wx(zX);cy+=b-wy(zY)}
