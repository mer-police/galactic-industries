"use strict";
// ───────── Finish: big moments, sound, music and the small things that make it feel good ─────────
let banT=0;function banner(t,s=''){let b=$('banner');if(!b){b=document.createElement('div');b.id='banner';b.setAttribute('role','status');b.innerHTML='<b></b><span></span>';document.body.append(b)}b.firstChild.textContent=t;b.lastChild.textContent=s;b.classList.remove('on');void b.offsetWidth;b.classList.add('on');clearTimeout(banT);banT=setTimeout(()=>b.classList.remove('on'),4200)}
