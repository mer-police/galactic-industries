"use strict";
// ───────── Rendering quality: materials, sky light, bloom and terraformed palettes ─────────
// palette of the current world, blended toward a living one as terraforming goes on
const GREEN={rgb:[[96,134,72],[140,172,92],[78,108,60],[178,198,120],[222,208,150],[84,190,190],[24,108,140]],sky:['#d8ecf0','#8cc4e4','#2c72b4'],hemi:['#f4fbff','#6f8a54'],leaf:['#4d8a48','#8cc05c'],rock:'#8d8a78'};
let palC=null,palK='';
const terraT=()=>pid?clamp((cur&&cur.terra||0)/100,0,1):0;
function PC(){const t=Math.round(terraT()*20)/20,k=pid+':'+t;if(k==palK)return palC;palK=k;const Y=PL[pid];if(!t)return palC=Y;const mh=(a,b)=>{const c=[a,b].map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));return'#'+c[0].map((v,i)=>Math.round(v+(c[1][i]-v)*t).toString(16).padStart(2,'0')).join('')};
 return palC={...Y,rgb:Y.rgb.map((c,i)=>i>4&&Y.liquid.hurt&&t<1?c:c.map((v,j)=>v+(GREEN.rgb[i][j]-v)*t)),sky:Y.sky.map((c,i)=>mh(c,GREEN.sky[i])),hemi:Y.hemi.map((c,i)=>mh(c,GREEN.hemi[i])),leaf:Y.leaf.map((c,i)=>mh(c,GREEN.leaf[i])),rock:mh(Y.rock,GREEN.rock)}}
const NOISE3=`float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n31(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// painted metal: wear, dust near the ground, fine scratches and uneven shine, all from the vertex position
function weather(m,amt=1){m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLp;varying float vSd;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLp=position;vSd=0.;\n#ifdef USE_INSTANCING\nvSd=fract(instanceMatrix[3].x*.137+instanceMatrix[3].z*.291)*40.;\n#endif');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vLp;varying float vSd;float wN;'+NOISE3).replace('#include <color_fragment>',`#include <color_fragment>
 vec3 wp=vLp+vSd;float wa=n31(wp*2.3),wb=n31(wp*9.),wc=n31(wp*vec3(34.,6.,34.));wN=wa*.5+wb*.35+wc*.15;
 diffuseColor.rgb*=mix(1.,.8+.36*wN,${amt.toFixed(2)});diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,.52,.46),${amt.toFixed(2)}*smoothstep(.62,.8,wb)*smoothstep(.5,.75,wa)*.75);`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(wN-.5)*.55,.08,1.);')};m.customProgramCacheKey=()=>'wear'+amt;return m}
function normalTex(size,oct,str,sc){const c=document.createElement('canvas');c.width=c.height=size;const q=c.getContext('2d'),im=q.createImageData(size,size),h=new Float32Array(size*size);
 const nz=(x,y,p,s)=>{const X=Math.floor(x),Y=Math.floor(y);let u=x-X,v=y-Y;u=u*u*(3-2*u);v=v*v*(3-2*v);const g_=(a,b)=>hash((a%p+p)%p,(b%p+p)%p,s);const a=g_(X,Y),b=g_(X+1,Y),d=g_(X,Y+1),e=g_(X+1,Y+1);return a+(b-a)*u+(d-a)*v+(a-b-d+e)*u*v};
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){let v=0,a=.5,p=sc;for(let o=0;o<oct;o++){v+=a*nz(x/size*p,y/size*p,p,800+o);a*=.55;p*=2}h[y*size+x]=v}
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const g_=(a,b)=>h[((b+size)%size)*size+(a+size)%size],dx=(g_(x-1,y)-g_(x+1,y))*str,dy=(g_(x,y-1)-g_(x,y+1))*str,l=Math.hypot(dx,dy,1),o=(y*size+x)*4;im.data[o]=(dx/l*.5+.5)*255;im.data[o+1]=(-dy/l*.5+.5)*255;im.data[o+2]=(1/l*.5+.5)*255;im.data[o+3]=255}
 q.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
const std=o=>new THREE.MeshStandardMaterial(o);
// reflections: a tiny sky rendered once per world
const envs={};let pmrem=null;
function envFor(key,top,mid,low,sunC){if(envs[key])return envs[key];pmrem=pmrem||new THREE.PMREMGenerator(rn);const s=new THREE.Scene(),g_=new THREE.SphereGeometry(10,24,16),c=[],p=g_.attributes.position,T=lin(top),M=lin(mid),L=lin(low),k=new THREE.Color();for(let i=0;i<p.count;i++){const y=p.getY(i)/10;k.copy(M);y>0?k.lerp(T,Math.min(1,y*1.6)):k.lerp(L,Math.min(1,-y*4));c.push(k.r,k.g,k.b)}g_.setAttribute('color',new THREE.Float32BufferAttribute(c,3));s.add(new THREE.Mesh(g_,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
 const b=new THREE.Mesh(new THREE.SphereGeometry(1.4,12,8),new THREE.MeshBasicMaterial({color:new THREE.Color(9,8,6)}));b.position.set(5,6,-4);s.add(b);return envs[key]=pmrem.fromScene(s,.03).texture}
function useEnv(k){const l=[MAT.v,MAT.ground,MAT.water,...Object.values(MAT.belt),...Object.values(oreMat)];for(const m of l)if(m)m.envMapIntensity=k*(m===MAT.ground?.35:m===MAT.water?1.5:1)}
// post: soft bloom, gentle shoulder, colour and vignette
let PP=null,ppOff=false;
function initPost(){if(!rn.capabilities.isWebGL2||!rn.extensions.get('EXT_color_buffer_float'))return;const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),sc=new THREE.Scene(),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));q.frustumCulled=false;sc.add(q);const V='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',M=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:V,fragmentShader:f,depthTest:false,depthWrite:false}),o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,type:THREE.HalfFloatType,format:THREE.RGBAFormat,depthBuffer:false};
 const rt=new THREE.WebGLMultisampleRenderTarget(4,4,{...o,depthBuffer:true});rt.samples=4;
 PP={cam,sc,q,rt,b:[0,1,2].map(()=>[new THREE.WebGLRenderTarget(4,4,o),new THREE.WebGLRenderTarget(4,4,o)]),w:0,h:0,
  br:M({t:{value:null}},'uniform sampler2D t;varying vec2 u;void main(){vec3 c=min(texture2D(t,u).rgb,vec3(6.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.92,1.7,l),1.);}'),
  bl:M({t:{value:null},d:{value:new THREE.Vector2()}},'uniform sampler2D t;uniform vec2 d;varying vec2 u;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316;c+=(texture2D(t,u+d*3.231).rgb+texture2D(t,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}'),
  co:M({t:{value:null},a:{value:null},b:{value:null},c:{value:null},vg:{value:.34}},`uniform sampler2D t,a,b,c;uniform float vg;varying vec2 u;void main(){vec3 x=texture2D(t,u).rgb+texture2D(a,u).rgb*.55+texture2D(b,u).rgb*.5+texture2D(c,u).rgb*.45;
   x=mix(x,.72+.28*(1.-exp(-(x-.72)/.45)),step(.72,x));float l=dot(x,vec3(.213,.715,.072));x=mix(vec3(l),x,1.1);x=max(x,0.);x=mix(x*12.92,1.055*pow(x,vec3(1./2.4))-.055,step(.0031308,x));x=mix(x,x*x*(3.-2.*x),.16);
   vec2 v=u-.5;x*=1.-vg*smoothstep(.25,.85,length(v)*1.15);x+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(x,1.);}`)}}
const ppPass=(m,to)=>{PP.q.material=m;rn.setRenderTarget(to);rn.render(PP.sc,PP.cam)};
const ppV=()=>new THREE.Vector2();
function present(sc,cam){if(!PP||ppOff||opts.q=='low'){rn.setRenderTarget(null);rn.render(sc,cam);return}
 const s=rn.getDrawingBufferSize(PP.v||(PP.v=ppV()));if(s.x!=PP.w||s.y!=PP.h){PP.w=s.x;PP.h=s.y;PP.rt.setSize(s.x,s.y);PP.b.forEach((p,i)=>p.forEach(r=>r.setSize(Math.max(2,s.x>>i+2),Math.max(2,s.y>>i+2))))}
 rn.setRenderTarget(PP.rt);rn.render(sc,cam);PP.br.uniforms.t.value=PP.rt.texture;ppPass(PP.br,PP.b[0][0]);
 for(let i=0;i<3;i++){const[A,B_]=PP.b[i];if(i){PP.bl.uniforms.t.value=PP.b[i-1][0].texture;PP.bl.uniforms.d.value.set(1/PP.b[i-1][0].width,0);ppPass(PP.bl,A)}for(let k=0;k<2;k++){PP.bl.uniforms.t.value=A.texture;PP.bl.uniforms.d.value.set((1+k)/A.width,0);ppPass(PP.bl,B_);PP.bl.uniforms.t.value=B_.texture;PP.bl.uniforms.d.value.set(0,(1+k)/A.height);ppPass(PP.bl,A)}}
 const U=PP.co.uniforms;U.t.value=PP.rt.texture;U.a.value=PP.b[0][0].texture;U.b.value=PP.b[1][0].texture;U.c.value=PP.b[2][0].texture;ppPass(PP.co,null)}
const SKYF=`uniform vec3 a,b,c0,sd,cl;uniform float nt,tm,cv;varying vec3 d;${NOISE3}
float fb(vec3 p){return n31(p)*.52+n31(p*2.1)*.27+n31(p*4.3)*.14+n31(p*8.9)*.07;}
void main(){vec3 n=normalize(d);float h=max(n.y,0.);vec3 c=mix(a,b,smoothstep(0.,.32,h));c=mix(c,c0,smoothstep(.2,.95,h));float s=max(dot(n,sd),0.);
 vec3 q=floor(n*170.),f=fract(n*170.)-.5;float st=step(.9965,h31(q+7.));c+=vec3(.9,.95,1.)*st*smoothstep(.42,.05,length(f))*nt*smoothstep(.02,.2,n.y)*(.6+.9*h31(q));
 float band=smoothstep(.35,0.,abs(dot(n,normalize(vec3(.4,.55,.73)))));c+=vec3(.16,.13,.24)*band*nt*fb(n*5.)*1.1;
 if(n.y>.01){vec2 p=n.xz/(n.y+.12);float k=fb(vec3(p*1.15+tm*.012,tm*.01)),k2=fb(vec3(p*1.15+sd.xz*.12+tm*.012,tm*.01));float m=smoothstep(cv,cv+.24,k)*smoothstep(.01,.16,n.y);vec3 lit=mix(cl*.62,cl*1.08,clamp(.5+(k-k2)*4.,0.,1.))+vec3(1.,.8,.5)*pow(s,6.)*.35*(1.-nt);c=mix(c,lit,m*.8);}
 c=pow(max(c,0.),vec3(2.2));c+=vec3(1.,.82,.55)*(pow(s,1400.)*26.+pow(s,60.)*.35+pow(s,10.)*.12)*(1.-nt);gl_FragColor=vec4(c,1.);
 #include <encodings_fragment>
}`;
// ground cover near the player only, so the big maps stay light
const DEC={};let decX=-1e9,decZ=0,decD=true;
function buildDecor(){decD=false;decX=P.x;decZ=P.z;for(const k in DEC)DEC[k].n=0;const R=opts.q=='low'?46:mode=='air'?(opts.q=='high'?125:104):opts.q=='high'?92:74,air=mode=='air',Y=PC();
 const dq=(k,g_,m,o)=>DEC[k]||(DEC[k]=new Pool(g_(),m(),o));
 for(let y=Math.max(0,Math.floor(P.z-R));y<Math.min(N,P.z+R);y++)for(let x=Math.max(0,Math.floor(P.x-R));x<Math.min(N,P.x+R);x++){const i=y*N+x,o=ore[i];if(water[i]||grid[i]||(x-P.x)**2+(y-P.z)**2>R*R)continue;const h=hash(x,y,60);
  if(o){const q=dq('ore'+o,()=>geo('rock'),()=>oreMat[o]||(oreMat[o]=weather(std({color:lin(shade2(I[ORE[o]][1],o==3?.08:0)).lerp(new THREE.Color(.2,.2,.21),o==3?0:.2).multiplyScalar(o==3?1:.82),roughness:o==10?.12:[5,7,12,14].includes(o)?.18:.55,metalness:o==10?.2:[1,2,6,9,11,13].includes(o)?.5:.08,emissive:lin([11,14].includes(o)?shade2(I[ORE[o]][1],-.45):'#000000')}),.9)),{cast:true,cap:1024});
   if(o==10){q.add(x+.5,-.05,y+.5,h*30,.62+h*.25,.1,.62+h*.25);continue}
   for(let n=0;n<4;n++){const r=(.1+hash(x,y,71+n)**2*.27)*oreF(i);q.add(x+.15+hash(x,y,61+n)*.7,-.02,y+.15+hash(x,y,66+n)*.7,h*20+n,r,r*([5,7,14].includes(o)?2.3:1.1),r)}}
  else if(h>.955)dq('leaf',()=>plantG(Y),()=>MAT.leaf||MAT.v,{cast:true,cap:512}).add(x+.5,0,y+.5,h*99,.8+(h-.955)*14);
  else if(h<.05)dq('peb',()=>geo('rock'),()=>weather(std({color:lin(Y.rock),roughness:.95})),{cast:true,cap:512}).add(x+.5,-.03,y+.5,h*200,.1+h*5,.08+h*4);
  else if(!air&&h>.7&&(x-P.x)**2+(y-P.z)**2<(R*.55)**2){const a=hash(x,y,90),b=hash(x,y,91);dq('tuft',()=>tuftG(Y),()=>MAT.leaf||MAT.v,{cast:true,cap:1024}).add(x+a,0,y+b,h*70,.55+a*.7)}
  else if(!air&&h<.16){const a=hash(x,y,92);dq('grit',()=>geo('rock'),()=>weather(std({color:lin(Y.rock),roughness:.95})),{cap:1024}).add(x+a,-.01,y+hash(x,y,93),h*90,.03+a*.07)}}
 for(const k in DEC)DEC[k].end()}
function clearDecor(){for(const k in DEC){scene.remove(DEC[k].mesh);if(k=='leaf'||k=='tuft')DEC[k].geo.dispose();delete DEC[k]}decD=true}
const tuftG=Y=>build([0,1,2,3,4,5].map(i=>({g:new THREE.ConeGeometry(.028,.34+(i%3)*.1,3),m:new THREE.Matrix4().makeRotationY(i*1.1).multiply(M4(0,.15,.06,.28+(i%2)*.25)),c:Y.leaf[i%2],flat:1})));
// colours that should shine: they are painted brighter than white so the bloom picks them up
const GLOW={'#8df0ff':3.2,'#5fd0d2':1.7,'#8dffb0':2.6,'#7dfff0':2.8,'#d79bff':2.4,'#4fd8c8':2.2,'#ffd257':1.35,'#ff5a3c':2.6,'#ffb24a':2.2,'#c8f05a':1.5};
