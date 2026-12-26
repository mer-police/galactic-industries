"use strict";
// ───────── Gear: armor for every world, modules for the shuttle, and who may land where ─────────
// gLv('a','frost') is the level of the Frost armor and gLv('m','deice') that of the De-icers. 0 is not built yet, 3 is the best.
// Both are kept with the upgrades, so everyone who plays in a world shares them.
const gLv=(t,k)=>tech[t+':'+k]|0;
// what is dangerous about each world, by planet number
const DGR=[null,['Deep cold','Metal cracks and breath freezes'],['Lava heat','The air itself burns'],['Lightning','Storms and thorns everywhere'],['Salt and squalls','Water gets into everything'],['Spores','They grow on anything that stands still'],['Acid rain','It eats through steel'],['Hurricane winds','Strong enough to throw a shuttle'],['Power surges','They fry electronics and rust the rest'],['Blinding light','Crystals focus the sun into beams'],['Dust storms','Sand gets into every joint']];
// p: the world it opens. v: how strong its talent is at level 1, 2 and 3. t: what the talent does
const AR={
 space:{n:'Space suit',c:{steel:20,glass:15,circuit:20},v:[0,12,24],t:v=>v?`The charge of every armor lasts ${v}% longer`:'Every other armor is built on top of it',h:'Air, warmth and a helmet. You cannot leave Terra without it.'},
 dune:{n:'Dune armor',p:10,c:{steel:40,glass:20,circuit:25},v:[8,12,16],t:v=>`You walk and run ${v}% faster`,h:'Sealed joints and a hood that keeps the sand out.'},
 frost:{n:'Frost armor',p:1,c:{cobalt:30,wire:80,motor:6},v:[20,30,40],t:v=>`Your suit charge lasts ${v}% longer`,h:'Heated from the inside, with a fur collar.'},
 magma:{n:'Magma armor',p:2,c:{alloy:30,titan_plate:30,ice:60},v:[50,65,80],t:v=>`Lava and burning ground hurt ${v}% less`,h:'Heavy plates with cooling running through them.'},
 grove:{n:'Grove armor',p:3,c:{alloy:40,plastic:40,biomass:30},v:[50,75,100],t:v=>`Your health returns ${v}% faster`,h:'Bark plates that grow back together.'},
 tide:{n:'Tide armor',p:4,c:{composite:30,glass:60,motor:10},v:[0,15,30],t:v=>'Water does not slow you down'+(v?`, and you move ${v}% faster in it`:''),h:'A diver’s suit with fins on the shins.'},
 lumen:{n:'Lumen armor',p:5,c:{composite:40,hicell:15,glass:60},v:[50,80,120],t:v=>`Your lamp shines ${v}% brighter in caves`,h:'Glowing threads burn the spores off.'},
 mire:{n:'Mire armor',p:6,c:{composite:60,lumen:20,plastic:80},v:[10,15,20],t:v=>`Bites, acid and spores hurt ${v}% less on top`,h:'A gas mask and a coat that acid runs off.'},
 gale:{n:'Gale armor',p:7,c:{lumen:30,composite:60,motor:20},v:[20,30,40],t:v=>`You jump ${v}% higher`,h:'Light plates and small wings that hold you steady.'},
 relay:{n:'Relay armor',p:8,c:{advc:60,lumen:40,hicell:30},v:[30,45,60],t:v=>`You dig and cut ${v}% faster by hand`,h:'Copper coils carry the surges around you.'},
 prism:{n:'Prism armor',p:9,c:{lumen:80,exotic:20,hicell:40},v:[25,35,50],t:v=>`A shield soaks up ${v} damage, then recharges`,h:'Crystal plates that bend the light away.'}};
const MO={
 filter:{n:'Dust filters',p:10,c:{steel:40,gear:40,motor:6},h:'Keep the sand out of the engines.'},
 deice:{n:'De-icers',p:1,c:{cobalt:40,copper_plate:80,circuit:30},h:'Heated wings, so ice never builds up.'},
 heat:{n:'Heat shield',p:2,c:{alloy:40,titan_plate:40,concrete:80},h:'Tiles that shrug off lava and burning ash.'},
 storm:{n:'Storm plating',p:3,c:{alloy:40,tungsten:40,copper_plate:200},h:'Leads lightning around the hull.'},
 seal:{n:'Sealed hull',p:4,c:{composite:40,alloy:60},h:'Keeps the sea on the outside.'},
 spore:{n:'Spore shield',p:5,c:{hicell:20,composite:50,plastic:60},h:'A charged skin that burns spores away.'},
 acid:{n:'Acid coating',p:6,c:{lumen:30,alloy:100,plastic:100},h:'A skin that acid rain cannot eat.'},
 gyro:{n:'Gyro stabilisers',p:7,c:{guide:5,lumen:30,motor:30},h:'Hold the shuttle level in a hurricane.'},
 emp:{n:'Surge cage',p:8,c:{platinum:150,advc:60,lumen:40},h:'A copper cage around the electronics.'},
 refr:{n:'Refractor',p:9,c:{exotic:30,lumen:80,glass:300},h:'Bends the glare away from the cockpit.'}};
const ARP=[],MOP=[];for(const k in AR)if(AR[k].p)ARP[AR[k].p]=k;for(const k in MO)MOP[MO[k].p]=k;
const GSET=t=>t=='a'?AR:t=='j'?JP:MO,TKEY=new Proxy({},{get:(_,k)=>typeof k=='string'&&(!!UP[k]||k[1]==':'&&(k[0]=='a'&&!!AR[k.slice(2)]||k[0]=='m'&&!!MO[k.slice(2)]||k[0]=='j'&&!!JP[k.slice(2)]||k[0]=='x'&&!!ALT[k.slice(2)]))});
// the next level takes the same parts again, and cloth or shards that you can only find
function gCost(t,k,l=gLv(t,k)){const c=GSET(t)[k].c;if(l<1)return c;const o={},a=t!='m';for(const i in c)o[i]=Math.ceil(c[i]*(l>1?1.2:.6));o.weave=l>1?(a?8:6):(a?4:3);if(l>1)o.shard=a?3:2;return o}
// ── which world is open ──
const lack=id=>{if(sand||!PL[id]||PL[id].air)return[];const o=[];if(MOP[id]&&!gLv('m',MOP[id]))o.push(MO[MOP[id]].n);if(ARP[id]&&!gLv('a',ARP[id]))o.push(AR[ARP[id]].n);return o};
const lackT=id=>{const l=lack(id);return l.length?`${PL[id].n} needs ${l.join(' and ')}`:''};
let wearT=null,prS=0,prT=0,invT='pack';
// what you have on: the right armor goes on by itself, and at home you may wear what you like
function worn(){const p=PL[pid];if(p.air)return wearT&&(sand||gLv('a',wearT))?wearT:'none';const k=ARP[pid];return k&&(sand||gLv('a',k))?k:'space'}
const wornL=()=>{const k=worn();return k=='none'?0:Math.max(1,gLv('a',k))},talent=k=>worn()==k?AR[k].v[wornL()-1]/100:0;
const guard=()=>{const k=worn();return k=='none'?0:(k=='space'?0:.08)+.08*wornL()+talent('mire')};
handFit=()=>worn();
{const h=hurtP;hurtP=function(d){if(HT==null&&d>0&&mode=='ground'&&!car){d*=1-guard();if(prS>0&&worn()=='prism'){const a=Math.min(prS,d);prS-=a;d-=a;prT=0;beep(1250,.09,'triangle',.05);if(d<=0){hurtV=Math.max(hurtV,.08);return}}prT=0}h(d)}}
{const f=suitStep;suitStep=function(dt){const m=talent('magma');if(m)hurtIn*=1-m;const s=suit;f(dt);const k=1-(1-.12*Math.max(0,wornL()-1))*(1-talent('frost'))*(1-AR.space.v[Math.max(0,gLv('a','space')-1)]/100);if(k>0&&suit<s&&worn()!='none')suit+=(s-suit)*k;
  if(worn()=='prism'){prT+=dt;const c=AR.prism.v[wornL()-1];if(prT>7&&prS<c)prS=Math.min(c,prS+dt*18)}else prS=0}}
{const f=stepCombat;stepCombat=function(...a){const h=hpP;f(...a);const g=talent('grove');if(g&&hpP>h&&hpP<100)hpP=Math.min(100,hpP+(hpP-h)*g)}}
// ── the shuttle's side of it ──
const modUp=()=>{let n=0;for(const k in MO)n+=Math.max(0,gLv('m',k)-1);return n};
let turnT=0;function turnAway(id){const q=PL[id].space,n=new THREE.Vector3().copy(F.p).sub(S0.b.set(...q.p)),D=n.length()||1;n.divideScalar(D);F.p.addScaledVector(n,Math.max(0,q.r*1.2-D));F.v=70;F.pu=0;A.out=3;heat=Math.max(heat,.55);shake=.7;F.turn={p:[F.p.x+n.x*6000,F.p.y+n.y*6000+500,F.p.z+n.z*6000]};if(performance.now()-turnT>2500){turnT=performance.now();warn(`${DGR[id][0]}! ${lackT(id)}. Press I to build ${lack(id).length>1?'them':'it'}.`);beep(190,.5,'sawtooth',.06);noise_(.6,500,.2)}}
{const f=enterAir;enterAir=function(id){if(landing||mode!='space')return;if(lack(id).length)return turnAway(id);f(id)}}
{const f=board;board=function(){if(mode=='ground'&&ms>=SHIP_MS&&!sand&&!gLv('a','space')){warn('You cannot breathe up there. Build a space suit first.');invT='armor';if(tab!='inv')openTab('inv');return}f()}}
{const f=touchDown;touchDown=function(){f();const k=worn(),d=DGR[pid];if(d&&k!='none')toast(`${d[0]} outside. ${AR[k].n} on.`)}}
// ── building it ──
function gearUp(t,k){const S=GSET(t);if(!S||!S[k])return;const l=gLv(t,k);if(l>2)return;const c=gCost(t,k,l);if(!sand){if(!has(c))return;pay(c);for(const i in c)cons(i,c[i])}tech[t+':'+k]=l+1;[392,523,659,784].slice(0,l+2).forEach((q,i)=>beep(q,.3,'triangle',.075,i*.09));noise_(.3,1500,.1);toast(l?`${S[k].n} is now level ${l+1}`:t=='j'?'Jetpack built. Hold the jump key to fly.':t=='a'?k=='space'?'Space suit built. The sky is open.':`${S[k].n} built. You can walk on ${PL[S[k].p].n}.`:`${S[k].n} fitted to the shuttle`);save()}
// worlds you had already reached stay open, with what you need for them
function gearOld(o){const v=(o.worlds||[]).map(w=>w.id).filter(i=>i);if(o.flown||v.length||ms>SHIP_MS)tech['a:space']=Math.max(1,gLv('a','space'));for(const i of v){if(ARP[i])tech['a:'+ARP[i]]=Math.max(1,gLv('a',ARP[i]));if(MOP[i])tech['m:'+MOP[i]]=Math.max(1,gLv('m',MOP[i]))}}
{const f=load;load=function(o){f(o);jetF=clamp(+o.jf||0,0,100);if(!o.lab){if(ms>=7||o.sand){tech['j:pack']=Math.max(1,gLv('j','pack'));jetF=100;inv.jfuel=(inv.jfuel||0)+4}}wearT=AR[o.wear]?o.wear:null;if(!o.gr){gearOld(o);if(step>=8&&step<TIPS.length)step=Math.min(TIPS.length,step+2)}prS=0}}
{const f=fresh;fresh=function(...a){wearT=null;prS=0;jetF=0;f(...a);if(sand)jetF=100}}
// ── loot that only turns up out there ──
const LOOTK=new Set(['weave','shard','alien_core','relic','biomass']);
// ── the first flight, step by step ──
TIPS.splice(8,0,[()=>sand||gLv('a','space')>0,'Suit up',coarse?'You cannot breathe in space. Open Inventory, choose Armor and build the space suit.':'You cannot breathe in space. Press <kbd>I</kbd>, choose Armor and build the space suit.'],
 [()=>!lack(10).length,'Get ready for Ferrox','Sandstorms cover the desert next door. In the same window, build Dune armor for you and Dust filters for the shuttle.']);
// your own gloves on the stick
let pitF='space';{const f=drawPit;drawPit=function(dt){f(dt);if(!cockpit||menuOn||mode!='air'&&mode!='space')return;const w=worn(),k=w&&w!='none'&&FITS[w]?w:'space';if(k==pitF)return;pitF=k;const g=k=='space'?geo('pit'):geoC['pit:'+k]||(geoC['pit:'+k]=MODEL.pit(k));for(const p of pit)p.children[0].geometry=g}}
