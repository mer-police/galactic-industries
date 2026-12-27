"use strict";
// ───────── Save codes: a whole factory squeezed into one line of text ─────────
// Codes start with GI2. and hold the packed save. Longer codes from before still open.
const toB6=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)},unB6=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const thru=async(u,T)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer());
async function packCode(o){const t=new TextEncoder().encode(JSON.stringify(o));try{return'GI2.'+toB6(await thru(t,new CompressionStream('deflate-raw')))}catch{return toB6(t)}}
async function openCode(c){c=String(c||'').trim();try{let t=c;if(c[0]!='{'){c=c.replace(/\s+/g,'');const z=c.startsWith('GI2.');let u=unB6(z?c.slice(4):c);if(z)u=await thru(u,new DecompressionStream('deflate-raw'));t=new TextDecoder().decode(u)}const o=JSON.parse(t);return valid(o)?o:null}catch{return null}}
const BADC='That save code could not be read. Copy the whole code and try again.',freeS=()=>SLOTS.find(s=>!readSlot(s)&&!(started&&s==runSlot));
function intoFree(o){const e=freeS();if(!e){view='load';ask=null;drawMenu();toast('All three slots are full. Delete one first.');return}run(e,()=>load(o))}
// a save as a file: smaller than a code in the clipboard, and nothing gets cut off
const canFile=()=>PACKED||WEBV||location.protocol=='file:';
async function saveFile(){const c=await packCode(serial()),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([c],{type:'text/plain'}));a.download=`Galactic Industries save ${runSlot}.txt`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);toast('Saved to your Downloads folder. Open it from Load a factory.')}
const pickFile=()=>new Promise(ok=>{const i=document.createElement('input');i.type='file';i.accept='.txt,.json,text/plain';i.onchange=async()=>{const f=i.files&&i.files[0];ok(f?await f.text():null)};i.click()});
// ── the finished company: a save with every contract shipped, kept with the game and only fetched when somebody asks for it ──
const FINT='Every contract shipped, a factory on all eleven worlds, a working station and every gun, suit and recipe.';
const lendFin=()=>new Promise((ok,no)=>{if(window.FINISHED)return ok(window.FINISHED);const me=document.querySelector('script[src*="js/codes.js"]'),q=me&&me.src.split('?')[1],s=document.createElement('script');s.src='js/finished.js'+(q?'?'+q:'');s.onload=()=>window.FINISHED?ok(window.FINISHED):no();s.onerror=no;document.head.append(s)});
let finB=false;async function openFin(){if(finB)return;if(!freeS())return intoFree(null);finB=true;drawMenu(false);let o=null;try{o=await openCode(await lendFin())}catch{}finB=false;if(!menuOn)return;if(!o){drawMenu(false);return toast('The finished company could not be opened. Check your connection and try again.')}intoFree(o)}
{const f=menuHTML;menuHTML=function(){const go=`<button class="go" data-a="mm:done" ${finB?'disabled':''}>${finB?'Opening':'Open'}</button>`;
  if(view=='gift')return`<h2>The finished company</h2><p>${FINT} The last caves, crash sites and bosses are still yours to find.</p><div class="slot"><div><b>Opens in an empty slot</b><small>Your own factories stay as they are.</small></div>${go}</div><button data-a="mm:main" class="back">Back</button>`;
  const h=f();return view!='load'?h:h.replace('<h3>From a save code</h3>',`<h3>See how it ends</h3><div class="slot"><div><b>The finished company</b><small>${FINT} Opens in an empty slot.</small></div>${go}</div>$&`).replace(/(<button data-a="mm:code">)[^<]*<\/button>/,'<div class="mrow">$1Load the code</button><button data-a="mm:file">Open a save file</button></div>')}}
{const f=ACT.mm;ACT.mm=function(a,n,v){if(a=='done')return openFin();if(a=='code')return openCode($('mcode').value).then(o=>o?intoFree(o):toast(BADC));if(a=='file')return pickFile().then(t=>t==null?0:openCode(t).then(o=>o?intoFree(o):toast('That file does not hold a save from this game.')));return f(a,n,v)}}
ACT.copysave=async()=>{const c=await packCode(serial());try{await navigator.clipboard.writeText(c);toast('Save code copied')}catch{const e=$('code');if(!e)return;e.value=c;e.select();toast('Copy the code from the box below')}};
ACT.savefile=()=>saveFile();
ACT.load=async()=>{const e=$('code'),o=e&&await openCode(e.value);if(!o)return toast(BADC);load(o);closeSide();toast('Factory loaded')};
if(/[?&]save=finished\b/.test(location.search)){view='gift';try{history.replaceState(null,'',location.pathname+location.hash)}catch{}}
