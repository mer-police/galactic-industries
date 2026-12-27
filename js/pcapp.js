"use strict";
// ───────── The game on your computer: installed as an app, or taken along as one file ─────────
// PACKED: this page is the single file. WEBV: this is the website, with everything an app needs
const PACKED=typeof GI_PACK!='undefined',WEBV=!PACKED&&/^http/.test(location.protocol)&&!!document.querySelector('link[rel=manifest]');
const UA_=navigator.userAgent,isMac=/Mac OS X/.test(UA_)&&!coarse,isWin=/Windows/.test(UA_);
let asApp=false,insT='',filT='',filBusy=false,offOK=false;
const inApp=()=>asApp=asApp||['standalone','window-controls-overlay'].some(m=>matchMedia(`(display-mode: ${m})`).matches)||navigator.standalone===true;
const getN=()=>coarse?'Get the app':isMac?'Download for Mac':'Download for PC';
const canAsk=()=>!!window.giAsk||typeof navigator.install=='function';
// what to press where the browser gives the game no install button of its own
const byHand=()=>/iPhone|iPad/.test(UA_)||coarse&&/Mac OS X/.test(UA_)?'Tap Share, then Add to Home Screen.':/Edg\//.test(UA_)?'Open the … menu at the top right of Edge, then More tools, Apps, Install this site as an app.':coarse&&/Chrome\//.test(UA_)?'Open the ⋮ menu, then Add to home screen, Install.':/Chrome\//.test(UA_)?'Open the ⋮ menu at the top right of Chrome, then Cast, save and share, Install page as app.':isMac&&/Safari\//.test(UA_)&&!/Firefox/.test(UA_)?'In the menu bar, open File and choose Add to Dock.':'This browser cannot install it. Open this page in Chrome or Edge, or take the single file.';
const instT=()=>insT||'Its own window and icon, like any other game. It plays without internet, keeps your saves and updates itself.'+(canAsk()?'':` <b>${byHand()}</b>`);
function getHTML(){const back='<button data-a="mm:main" class="back">Back</button>',h=`<h2>${getN()}</h2>`;
 if(!WEBV)return h+`<p>The download is on the game’s website.</p><p><a href="${GAME_URL}?download" target="_blank" rel="noopener">${GAME_URL.slice(8)}</a></p><p>To bring this factory along, choose Copy save code in the game, then load that code there.</p>`+back;
 return h+`<div class="slot"><div><b>Install the game</b><small>${instT()}</small></div>${canAsk()&&!insT.startsWith('Installed')?'<button class="go" data-a="app:install">Install</button>':''}</div>`
  +(coarse?'':`<div class="slot"><div><b>Or take it as one file</b><small>${filT||'Keep it anywhere, even on a USB stick, and double-click it to play. A copy of your saves goes with it. It stays on this version.'}</small></div><button data-a="app:file" ${filBusy?'disabled':''}>${filBusy?'Packing':'Download'}</button></div>`)+back}
const drawGet=()=>{if(menuOn&&view=='get')drawMenu(false)};
{const f=menuHTML;menuHTML=function(){if(view=='get')return getHTML();const h=f();return view!='main'||PACKED||NET.on||inApp()?h:h.replace('<button class="big" data-a="mm:opts">',`<button class="big" data-a="mm:get">${getN()}</button>$&`)}}
async function installApp(){const ask=window.giAsk;try{if(ask){window.giAsk=null;ask.prompt();const r=await ask.userChoice;if(r&&r.outcome!='accepted')return drawGet()}else if(navigator.install)await navigator.install();else return;installed()}catch(e){if(e&&e.name!='AbortError')insT=`That did not work here. <b>${byHand()}</b>`;drawGet()}}
function installed(){insT='Installed. '+(isWin?'Look for Galactic Industries in your Start menu.':isMac?'Look for Galactic Industries in Launchpad.':'Look for its icon among your apps.');drawGet();
 // most browsers move this very page into the new window
 setTimeout(()=>{if(menuOn&&view=='get'&&inApp()){view='main';drawMenu();toast('Installed. This window is the game now.')}},1200)}
addEventListener('gi-ask',drawGet);addEventListener('appinstalled',installed);
// ── the single file: this very page with its scripts, fonts and icon folded in, and your saves on top ──
const b64=async r=>{const b=await r.blob();return new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(String(f.result).split(',')[1]);f.onerror=no;f.readAsDataURL(b)})};
async function packGame(){const get=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(u);return r},base=location.href.split(/[?#]/)[0],at_=u=>new URL(u,base).href;
 let h=await(await get(base)).text();h=h.replace(/<!--site-->[\s\S]*?<!--\/site-->/g,'');const finQ=(h.match(/js\/codes\.js(\?[^"]*)?"/)||[])[1]||'';
 const S={};await Promise.all([...h.matchAll(/<script src="([^"]+)"><\/script>/g)].map(async m=>{S[m[1]]=await(await get(at_(m[1]))).text()}));
 const A={};await Promise.all([...new Set([...h.matchAll(/url\((fonts\/[\w.-]+)\)/g)].map(m=>m[1]))].map(async u=>{A[u]=await b64(await get(at_(u)))}));
 h=h.replace(/url\((fonts\/[\w.-]+)\)/g,(m,u)=>`url(data:font/woff2;base64,${A[u]})`).replace(/<script src="([^"]+)"><\/script>/g,(m,u)=>'<script>'+S[u].replace(/<\/script/gi,'<\\/script').replace(/<!--/g,'<\\!--')+'\n</'+'script>');
 const fin=await(await get(at_('js/finished.js'+finQ))).text();{const i=h.lastIndexOf('</'+'body>');h=h.slice(0,i)+'<script>'+fin+'</'+'script>'+h.slice(i)}
 save();const P={};try{for(const k of[OPT,'galactic-industries-name','galactic-industries-friends',...SLOTS.map(slotKey)]){const v=localStorage.getItem(k);if(v!=null)P[k]=v}}catch{}
 const js=v=>JSON.stringify(v).replace(/</g,'\\u003c').replace(/\u2028|\u2029/g,''),id=Date.now().toString(36),icon=await(await get(at_('icons/icon.svg'))).text();
 // the first start puts the saves in place, but never over a factory that is there already
 const first=`<script>var GI_PACK=${js(id)};(function(){try{var L=localStorage,K='galactic-industries-pack',P=${js(P)},k;if(L.getItem(K)!=GI_PACK){for(k in P)if(L.getItem(k)==null)L.setItem(k,P[k]);L.setItem(K,GI_PACK)}}catch(e){}})()</`+`script><link rel="icon" href="data:image/svg+xml,${encodeURIComponent(icon)}">`;
 return h.replace('<title>',()=>first+'<title>')}
async function takeFile(){if(filBusy)return;filBusy=true;filT='';drawGet();try{const b=new Blob([await packGame()],{type:'text/html'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='Galactic Industries.html';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);filT=`Done: Galactic Industries.html, ${(b.size/1e6).toFixed(1)} MB. Look in your Downloads folder and double-click it.`}catch{filT='The download did not work. Check your connection and try again.'}filBusy=false;drawGet()}
ACT.app=a=>a=='install'?installApp():takeFile();
if(/[?&]download\b/.test(location.search)){view='get';try{history.replaceState(null,'',location.pathname+location.hash)}catch{}}
// ── a copy of the finished version stays on this computer, so the game also opens without internet ──
if(WEBV&&'serviceWorker'in navigator){const go=()=>setTimeout(()=>{navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(()=>{if(inApp()&&navigator.storage&&navigator.storage.persist)navigator.storage.persist()}).catch(()=>{})},2500);if(document.readyState=='complete')go();else addEventListener('load',go)}
