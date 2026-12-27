"use strict";
// ───────── Drawing the 3D frame ─────────
let ft=16,slow=0;const mm=[];
function draw3(dt){if(!fightMat)fightMats();if(terr3)buildTerrain();if(stat3)buildStatic();if(decD||Math.hypot(P.x-decX,P.z-decZ)>(mode=='air'?22:9))buildDecor();
 const b=calm?0:Math.sin(P.bob*2.1)*.035;cam3.position.set(P.x,P.eye+b,P.z);cam3.rotation.set(P.pitch,P.yaw,0);if(mode!='ground')cine(dt);else if(car&&!menuOn)carCam();else feelCam();cam3.updateMatrixWorld();statics();sky.position.copy(cam3.position);
 const sX=Math.round(P.x),sZ=Math.round(P.z);atmosphere(dt,sX,sZ);
 for(const t in BC)MAT.belt[t].map.offset.y=-(time*B[t].sp)%1;
 for(const k in D3)D3[k].n=0;for(const k in G3)G3[k].n=0;
 const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),blink=(performance.now()/500|0)%2,o=[0,0],m=new THREE.Matrix4(),yaw=P.yaw;
 const fire=dp('fire',{geo:'box',mat:MAT.fire}),fire2=dp('fire2',{geo:'box',mat:MAT.fire2}),ion=dp('ion',{geo:'ring',mat:MAT.ion}),lamp=dp('lamp',{geo:'box',mat:MAT.lamp});
 for(const e of CV.und?[]:ents){const x=e.x+e.s/2,z=e.y+e.s/2,rx=x-P.x,rz=z-P.z,d2=rx*rx+rz*rz;if(d2>70*70||(rx*fx+rz*fz<-7))continue;const near=d2<34*34;
  if(e.l){if(e.m||d2>52*52)continue;for(let l=0;l<2;l++)for(const it of e.l[l]){if(e.g=='under'&&it.p>.6&&it.p<e.len-.6)continue;lanePos(e,l,it.p,o);dp('it:'+it.i+(d2>110?'~1':'')).add(o[0],.285,o[1],RY(e.d),1.15)}continue}
  if(PLANT.has(e.g)&&!WDRAW[e.g])drawPlant(e,x,z,near,m,dt);
  const wd=WDRAW[e.g];if(wd)wd(e,x,z,near,m,dt,d2);else switch(e.g){
   case'drill':dp('bit').add(x,e.act?-.12+Math.sin(time*5+e.ph*9)*.05:.05,z,-(e.spin||0)*3);break;
   case'furn':{const k=e.act?.82+.18*Math.sin(time*11+e.ph*9):0;if(!k)break;if(e.b.kw){ion.add(x,1.5+.1*Math.sin(time*6),z,0,1.02,1+k,1.02);break}
     for(let i=0;i<4;i++){const X=[0,1,0,-1][i],Z=[1,0,-1,0][i];fire.add(x+X*.97,.5,z+Z*.97,i*Math.PI/2,.7,.34*k,.06);fire2.add(x+X*.99,.44,z+Z*.99,i*Math.PI/2,.44,.18*k,.06)}
     if(near&&!calm&&Math.random()<dt*2.4*speed)p3.push({x:x+.45,y:2.95,z:z-.45,vx:.3,vy:1.1,vz:-.1,l:2.6,m:2.6,r:.2,k:'smoke'});break}
   case'asm':dp('cog').add(x,.8,z,-(e.spin||0)*1.2);if(e.pr)lamp.add(x-1.2+1.2*e.pr,2.53,z+1.12,0,2.4*e.pr*.9+.01,.08,.1);break;
   case'gen':m.makeRotationZ((e.spin||0)*4).setPosition(x-.45,1,z+.68);dp('wheel').mat4(m);if(e.act&&near&&!calm&&Math.random()<dt*4*speed)p3.push({x:x+.6,y:3,z:z-.36,vx:.3,vy:1.3,vz:-.1,l:3,m:3,r:.26,k:'smoke'});break;
   case'ins':{const a=angle(e.d)+Math.PI*(1+e.a),r=e.b.r*.9,h=.42+Math.sin(e.a*Math.PI)*.45,dy=h-.42,len=Math.hypot(r,dy);m.makeRotationFromEuler(new THREE.Euler(0,-a,Math.atan2(dy,r),'YXZ')).scale(new THREE.Vector3(len,1,1)).setPosition(x,.46,z);dp(e.b.r>1?'arm2':'arm1').mat4(m);if(e.h)dp('it:'+e.h).add(x+Math.cos(a)*r,h-.14,z+Math.sin(a)*r,-a,1.2);if(e.flt&&near)dp('ic:'+e.flt).add(x,.95,z,yaw,.36);break}
   case'split':if(e.flt&&near)dp('ic:'+e.flt).add(x,1,z,yaw,.45);break;
   case'port':case'chest':{const k=near&&Object.keys(e.inv)[0];if(k)dp('ic:'+k).add(x,1.2,z,yaw,.5);break}
   case'hub':fire2.add(x+.9,4.32+.0,z+.5,0,.16+.1*Math.sin(time*3));break}
  if(near){const s=status(e),h=tall(e);if(s&&s[1]&&blink)dp('ic:'+s[1]).add(x,Math.min(h,3)+.75,z,yaw,.7);else if(e.rec&&(e.g=='asm'||e.g=='furn'||e.g=='chem')&&!(s&&s[1]))dp('ic:'+e.rec).add(x,h+(e.g=='asm'?.75:.55),z,yaw,.62)}}
 p3=p3.filter(p=>(p.l-=dt)>0);if(p3.length>650)p3.splice(0,p3.length-650);for(const p of p3){p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const t=p.l/p.m;dp(p.k,{geo:p.k=='leaf_'?'leafbit':'puff',mat:MAT[p.k],order:2}).add(p.x,p.y,p.z,p.k=='leaf_'?p.x*9+p.y*5:0,p.r*(p.k=='smoke'||p.k=='steam'||p.k=='mist'||p.k=='steam_'||p.k=='fume_'?(1.9-t)*Math.min(1,t*3):t))}
 floats=floats.filter(f=>(f.l-=dt)>0);for(const f of floats)dp('ic:'+f.i).add(f.x,(f.h||.0)+1.5-f.l,f.y,yaw,.4);
 // tether after the last contract
 beam.visible=won;if(won&&hub){beam.position.set(hub.x+2,202,hub.y+2);for(let i=0;i<6;i++)fire.add(hub.x+2,3+((time*5+i*22)%132),hub.y+2,time,.7,1.1,.7)}
 drawFreight(m);if(mode=='ground')ghost3(yaw);else{grid3.visible=selBox.visible=false;cineShip(m)}
 if(mode=='ground'||mode=='air')drawFight(m,dt,yaw);if(S0)drawPit(dt);drawGun(dt);
 for(const k in D3)D3[k].end();for(const k in G3)G3[k].end();
 // hand tool sway
 gun.visible=innerWidth>620&&mode=='ground'&&!menuOn;gun.scale.setScalar(.5);gun.position.set(.238+(calm?0:Math.sin(P.bob*1.05)*.0095),-.172+(calm?0:Math.abs(Math.cos(P.bob*1.05))*.0095),-.62);gun.rotation.set(hold?Math.sin(performance.now()/40)*.05:0,.08,0);
 present(scene,cam3);marks();drawNums(dt);
 if(!document.hidden&&opts.q=='auto'){ft+=(Math.min(dt*1000,100)-ft)*.03;tuneQ(dt)}}
const zoneP=(x,y,b)=>{const c=b.cov,w=b.s+2*c;dp('zone',{geo:'flat',mat:MAT.zone,order:1}).add(x+b.s/2,.06,y+b.s/2,0,w,1,w)};
function gOne(t,x,y,d,good,m){const b=B[t],X=x+b.s/2,Z=y+b.s/2,k=b.g=='belt'?'rail'+t+'0':b.g=='under'?'under'+(m||0):t;gp(k,good).add(X,.015,Z,b.g=='belt'||DIRS.has(b.g)?RY(d):0,1.004);
 if(b.g=='ins')gp(b.r>1?'arm2':'arm1',good).add(X,.46,Z,-angle(d),b.r*.9,1,1);if(['belt','split','under','chem','reactor','upipe'].includes(b.g)){const o=b.s>1?b.s/2+.6:0;gp('arrow',good).add(X+DX[d]*o,b.g=='belt'?.5:1,Z+DY[d]*o,RY(d),b.s>1?2:1)}}
let SBC=null;function ghost3(){aim=!car&&(locked||mouse.in||coarse)?findAim():null;const b=B[tool];grid3.visible=!!tool&&!!aim;selBox.visible=false;
 const tile=(x,y,k)=>dp(k,{geo:'flat',mat:MAT[k],order:1}).add(x+.5,.07,y+.5,0,.9,1,.9);
 const box3=e=>{const h=tall(e);selBox.visible=true;selBox.material.color.copy((SBC=SBC||[lin('#fff4e2'),lin('#ff3b22')])[tool=='del'?1:0]);selBox.position.set(e.x+e.s/2,h/2,e.y+e.s/2);selBox.scale.set(e.s+.06,h+.06,e.s+.06)};
 if(sel)box3(sel);else if(aim&&aim.e&&(!tool||tool=='del'&&aim.e.g!='hub'&&aim.e.g!='ship')&&!gunSel&&aim.t<(tool?34:16))box3(aim.e);
 if(sel&&sel.b.cov)zoneP(sel.x,sel.y,sel.b);if(!aim||!tool)return;grid3.position.set(Math.floor(aim.x),.05,Math.floor(aim.y));
 if(tool=='copy'){const c=[Math.floor(aim.x),Math.floor(aim.y)],a=corner||c,x0=Math.min(a[0],c[0]),x1=Math.max(a[0],c[0])+1,y0=Math.min(a[1],c[1]),y1=Math.max(a[1],c[1])+1;dp('zone',{geo:'flat',mat:MAT.zone,order:1}).add((x0+x1)/2,.4,(y0+y1)/2,0,x1-x0,1,y1-y0);return}
 if(tool=='paste'&&clip){const[ox,oy]=pasteAt();for(const e of clip.e)gOne(e.t,ox+e.x,oy+e.y,e.d,!why(e.t,ox+e.x,oy+e.y,e.d),e.m);return}
 if(!b)return;const[x,y]=cell(b.s);if(b.rng||b.rad){const R_=b.rng||b.rad;dp('rng',{geo:'ringF',mat:MAT.zone,order:1}).add(x+b.s/2,.07,y+b.s/2,0,R_,1,R_)}
 if(LINE.has(b.g)&&pend){for(const[X,Y]of route(pend,[x,y])){const w=why(tool,X,Y,0);gOne(tool,X,Y,0,!w||w=='same')}return}
 if(b.g=='belt'&&pend){for(const[X,Y,d]of route(pend,[x,y])){const e=at(X,Y);if(e&&e.g=='belt')tile(X,Y,'markB');else gOne(tool,X,Y,d,!why(tool,X,Y,d))}return}
 if(b.cov)zoneP(x,y,b);else if(b.kw)for(const p of ents)if((p.g=='pole'||p.g=='hub')&&Math.hypot(p.x-x,p.y-y)<18)zoneP(p.x,p.y,p.b);
 const w=why(tool,x,y,dir);gOne(tool,x,y,tool=='upipe'?upDir(x,y,dir):dir,(!w||w=='same')&&(sand||has(b.c)),b.g=='under'?tunnelMode(x,y,dir):0);
 if(b.g=='ins'){tile(x-DX[dir]*b.r,y-DY[dir]*b.r,'mark');tile(x+DX[dir]*b.r,y+DY[dir]*b.r,'markB')}
 if(b.g=='drill'){const c=chute({x,y,d:dir});tile(c[0],c[1],'mark')}}
// place names floating in the view
const near3=k=>patches.filter(p=>p[0]==k).sort((a,b)=>Math.hypot(a[1]-P.x,a[2]-P.z)-Math.hypot(b[1]-P.x,b[2]-P.z))[0];
function marks(){const L=[];if(mode!='ground'&&mode!='air')return spaceMarks();const cC=mode=='ground'&&P.y<-2&&CV.C;if(cC){if(Math.hypot(cC.mx-P.x,cC.mz-P.z)>16)L.push(['Way out',cC.mx,cC.mz,'#fff4e2',0]);if((cC.s.rv||[]).includes(cC.hall.w)&&!cC.s.done&&Math.hypot(cC.mono[0]-P.x,cC.mono[2]-P.z)>9)L.push(['Monolith',cC.mono[0],cC.mono[2],'#d6a2ff',cC.mono[1]+3.4])}else{const sh=ents.find(e=>e.g=='ship');if(sh&&Math.hypot(sh.x+2.5-P.x,sh.y+2.5-P.z)>14)L.push(['Shuttle',sh.x+2.5,sh.y+2.5,TE]);if(hub&&Math.hypot(hub.x+2-P.x,hub.y+2-P.z)>13)L.push(['Hub',hub.x+2,hub.y+2,CO]);
 const add=k=>{const p=near3(k);if(p&&Math.hypot(p[1]-P.x,p[2]-P.z)>p[3])L.push([I[ORE[k]][0],p[1],p[2],I[ORE[k]][1]])};if(tool=='well')add(10);else if(tool=='drill')[...new Set(PL[pid].ores.concat((PL[pid].extra||[]).map(p=>p[0])))].filter(o=>o!=10).forEach(add);else{if(!pid&&step>=2&&step<=4)add(2);if(!pid&&ms==4)add(5);if(pid)[...new Set(PL[pid].ores)].filter(o=>o>5).forEach(add)}
 for(const s of cur&&cur.sites||[]){const q=Math.hypot(s.x-P.x,s.y-P.z);if(s.k=='hive'&&s.hp>0&&q<48)L.push(['Hive',s.x+.5,s.y+.5,'#c98aff'])}}if(raid.from&&(raid.on||raid.t<60))L.unshift(['Raid',raid.from[0].x,raid.from[0].z,'#ff3c28']);
 placeMarks(L)}
const digAt=()=>{const o=aim&&!aim.e&&aim.t<7&&ore[Math.floor(aim.y)*N+Math.floor(aim.x)];return o&&o!=10};
function hudText(){if(!fp||tab||mode!='ground')return'';if(car)return'';if(nearVeh()&&!tool)return coarse?'Tap to drive':`Press <b>F</b> to drive the ${VH[nearVeh().t].n.toLowerCase()}`;if(nearRuin())return coarse?'Tap to '+siteName(nearRuin()):`Press <b>F</b> to ${siteName(nearRuin())}`;if(nearShip()&&ms>=SHIP_MS&&!tool&&!digAt())return coarse?'Tap the shuttle to board':'Press <b>F</b> to board the shuttle';if(gunSel)return'';if(corner)return'Click the opposite corner';if(pend)return`Click where the ${tool=='pipe'?'pipe':B[tool]&&B[tool].g=='fence'?'wall':B[tool]&&B[tool].g=='track'?'track':'belt'} ends${coarse?'':'. R changes the bend'}`;if(!aim)return'';if(B[tool]){const c=cell(B[tool].s),w=why(tool,c[0],c[1],dir);return w&&w!='same'?w:''}
 if(tool=='del')return!aim.e?'':aim.e.g=='hub'||aim.e.g=='ship'?`${aim.e.g=='hub'?'The Hub':'The shuttle'} cannot be deleted`:`Delete <b>${aim.e.b.n.toLowerCase()}</b>`;if(tool)return'';
 if(aim.e&&aim.t<16){const s=status(aim.e);return`<b>${aim.e.b.n}</b>${s?' '+s[0]:''}`}const o=ore[Math.floor(aim.y)*N+Math.floor(aim.x)];return o&&aim.t<9?`<b>${o==10?'Oil seep':I[ORE[o]][0]}</b> ${o==10?'Needs an oil well':'Hold to dig'+(L=>L?'. '+L[0].toUpperCase()+L.slice(1):'')(patchLeft(Math.floor(aim.x),Math.floor(aim.y)))}`:''}
