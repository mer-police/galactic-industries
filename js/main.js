"use strict";
// ───────── Main loop ─────────
let last=0,acc=0,uiT=0;
function frame(n){const dt=Math.min(.1,(n-last)/1000||0);last=n;
 const v=dt*620/Z,k=(...a)=>a.some(q=>keys[q])?1:0,mx=k('d','arrowright')-k('a','arrowleft'),my=k('s','arrowdown')-k('w','arrowup');if(mode!='ground'||menuOn){}else if(fp){walk(dt);suitStep(dt)}else if(mx||my){cx+=mx*v;cy+=my*v;moved=true}cx=clamp(cx,0,N);cy=clamp(cy,0,N);
 CV.step(dt);if(hold&&hold.cv)CV.dig(dt);else if(hold&&!(drag&&drag.m)&&!(fp&&locked&&!(aim&&Math.floor(aim.x)==hold.x&&Math.floor(aim.y)==hold.y)&&!retarget())){mineP+=dt*1.8*(1+.4*perks.dig)*(1+talent('relay'));if(mineP>=1){mineP=0;if(sum(inv)>=PACK){hold=null;warn('Your backpack is full. Move items into the Hub.')}else{inv[hold.o]=(inv[hold.o]||0)+1;prod(hold.o);feed(hold.o,1);{const k=hold.y*N+hold.x;mineAt(k);if(NET.guest)dugQ.set(k,(dugQ.get(k)||0)+1)}floats.push({i:hold.o,x:hold.x+.5,y:hold.y+.5,l:1});puff(hold.x+.5,hold.y+.5,.6);beep(220,.05,'triangle',.05);if(!ore[hold.y*N+hold.x]&&!retarget())hold=null}}}
 acc+=dt*speed;const lim=performance.now()+24;while(acc>=1/60){sim(1/60);acc-=1/60;if(performance.now()>lim){acc=0;break}}
 if((!menuOn||NET.on)&&(mode=='ground'||mode=='air')){const q=dt*speed,n=Math.max(1,Math.ceil(q/.05));for(let i=0;i<n;i++)stepCombat(q/n,dt/n)}fightHud();flightFx(dt);netTick(dt);stepSeen(dt);
 if(dirty)rebuild();if(menuOn)drawBack(dt);else if(mode=='space'){drawSpace(dt);hud()}else if(fp||mode!='ground'){if(mode!='ground')cineStep(dt);draw3(dt);hud()}else draw(dt);if((uiT-=dt)<0){uiT=.25;ui();drawMini()}
 polish(dt);drawTags();requestAnimationFrame(frame)}
// keep digging while the view moves across an outcrop
function retarget(){const i=aim&&aim.t<7&&!aim.e?Math.floor(aim.y)*N+Math.floor(aim.x):-1;if(i>=0&&ore[i]&&ore[i]!=10){hold.x=i%N;hold.y=i/N|0;hold.o=ORE[ore[i]];return true}return false}
if(window.claude?.hot?.ready)window.claude.hot.ready(start);else start(window.claude?.hot?.data);
