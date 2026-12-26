"use strict";
// ───────── Planets: add a world by adding an entry ─────────
// rgb: ground low, ground high, dark patch, light patch, shore, shallows, deep.  patches: [ore index, x, y, radius] from the landing site
const PL=[
 {n:'Terra',kind:'Home world',info:'Iron, copper, coal, stone and quartz',wet:0,solar:1,drain:0,stormDrain:0,storm:'Thunderstorm',cloud:-.03,air:1,
  rgb:[[92,128,58],[128,162,78],[70,102,48],[166,184,104],[212,198,150],[88,152,150],[22,78,108]],rock:'#7f7c74',leaf:['#3f7a34','#7ab04a'],mesa:['#77746c','#9a968c','#b8b4a8','#5c5a56'],
  liquid:{c:'#3a8ab0',o:.76},sky:['#d2e5f2','#84b8ec','#2863ba'],hemi:['#f6faff','#6c7d4c'],fall:{c:'#cfe2f0',v:[1.5,-15,1],always:0},
  ores:[1,2,3,4,5],patches:[[1,-17,3,6],[3,-15,-10,4.6],[2,20,1,5.6],[3,17,-13,4],[4,2,21,5],[5,36,-24,5.5],[1,-10,30,6],[2,34,22,6]],extra:[[10,-26,-20,4.5],[10,24,26,4.5]],space:{p:[0,0,0],r:150}},
 {n:'Vesper',kind:'Frozen world',info:'Titanium, ice, iron, coal and quartz',wet:.05,solar:.45,drain:.22,stormDrain:1.1,storm:'Blizzard',
  rgb:[[170,196,214],[222,236,243],[132,160,186],[244,250,252],[204,232,240],[110,176,206],[44,96,140]],rock:'#8fa6ba',leaf:['#7fd0e6','#c4f1f8'],mesa:['#a9c1d2','#dbe9f0','#c3d6e2','#7e9ab2'],
  liquid:{c:'#5fb4d8',o:.86},sky:['#dbe8ee','#a3c2d8','#3c6796'],hemi:['#eef6fb','#8fa9bf'],fall:{c:'#ffffff',v:[2.5,-3,1],always:.35},
  ores:[6,7,1,3,5],patches:[[6,-16,2,6],[7,-4,-17,5.5],[3,18,-12,5],[1,22,6,5.5],[5,-20,24,5],[6,30,-26,6],[7,4,30,5]],extra:[[10,-27,-8,4.5],[10,12,-28,4.5]],space:{p:[1500,140,-1250],r:115}},
 {n:'Cinder',kind:'Volcanic world',info:'Tungsten, sulfur, iron, copper and coal',wet:.03,solar:.7,drain:.16,stormDrain:1,storm:'Ash storm',
  rgb:[[66,56,62],[98,80,80],[46,38,46],[128,98,86],[150,74,48],[255,150,50],[232,80,24]],rock:'#51454c',leaf:['#7a3b34','#b5533c'],mesa:['#4a3e46','#6b5557','#875f55','#352c36'],
  liquid:{c:'#ff7a22',o:1,glow:'#e0450c',hurt:16},sky:['#c97a55','#8a5a58','#3c2f45'],hemi:['#f2c4a4','#5a3a3c'],fall:{c:'#ffb070',v:[1.6,.9,.8],always:.25},
  ores:[9,8,1,2,3],patches:[[9,-16,3,6],[8,-6,-16,5],[3,18,-11,5],[2,21,7,5.5],[1,-20,24,5.5],[9,28,-28,6],[8,6,30,5]],extra:[[11,-27,-10,5],[11,22,26,5]],space:{p:[-1700,-120,-900],r:125}},
 {n:'Verdance',kind:'Forest world',sys:1,info:'Resin, iron, copper, coal and stone',wet:.04,solar:.8,drain:.03,stormDrain:.5,storm:'Thunderstorm',
  rgb:[[92,128,72],[134,164,90],[70,100,62],[168,188,112],[206,196,140],[84,170,160],[28,100,112]],rock:'#7d8570',leaf:['#3f7a48','#6aa84f'],mesa:['#5f7a58','#86a070','#a8b888','#4a6250'],
  liquid:{c:'#46a8a0',o:.78},sky:['#d5e6c4','#8fc0c0','#2f7090'],hemi:['#f2fbe4','#5a7848'],fall:{c:'#e6f7b0',v:[1.2,-.5,.6],always:.2},
  ores:[12,1,2,3,4],patches:[[12,-16,2,6],[1,-5,-17,5.5],[3,18,-11,5],[2,21,7,5.5],[4,-20,24,5],[12,28,-26,6],[1,4,30,5.5]],extra:[[10,-28,-9,4.5]],space:{p:[300,0,0],r:160}},
 {n:'Thalassa',kind:'Ocean world',sys:1,info:'Lithium, copper, quartz, titanium and coal',wet:.13,solar:1.1,drain:.05,stormDrain:.8,storm:'Squall',
  rgb:[[222,204,160],[240,226,186],[196,178,136],[250,240,210],[250,238,200],[76,206,204],[14,110,150]],rock:'#b8aa8c',leaf:['#4f9a58','#8cc46a'],mesa:['#8fa8a0','#b8c8b4','#d8dcc4','#6f8c88'],
  liquid:{c:'#2fb8c8',o:.75},sky:['#d8f0ee','#7cc8dc','#1f74a8'],hemi:['#f4ffff','#b0a078'],fall:{c:'#cfeaff',v:[2,-12,1],always:.12},
  ores:[13,2,5,6,3],patches:[[13,-15,3,6],[2,-4,-16,5.5],[3,17,-10,5],[5,20,8,5],[6,-18,20,5],[13,22,-22,5.5]],extra:[],space:{p:[-1500,200,-1300],r:140}},
 {n:'Nyx',kind:'Alien world',sys:1,info:'Lumen ore, iron, tungsten, sulfur and coal',wet:.05,solar:.35,drain:.28,stormDrain:1.4,storm:'Spore storm',
  rgb:[[74,56,104],[104,80,140],[54,40,82],[132,104,168],[96,140,132],[110,240,190],[30,130,120]],rock:'#5f4c80',leaf:['#6fe8d0','#e07ad8'],mesa:['#4a3870','#6a5298','#8a70b4','#362a58'],
  liquid:{c:'#5ff0c0',o:.9,glow:'#1f7a60',hurt:9},sky:['#a884c8','#5a4a98','#1c1a48'],hemi:['#d8c4ff','#4a3a70'],fall:{c:'#b8ffe0',v:[.6,.5,.4],always:.3},
  ores:[14,1,9,8,3],patches:[[14,-16,2,6],[1,-5,-17,5.5],[3,18,-11,5],[9,21,8,5],[8,-20,23,5],[14,27,-27,6]],extra:[[11,-28,-9,4.5]],space:{p:[1700,-150,-1000],r:110}},
 {n:'Murk',kind:'Swamp world',sys:2,info:'Resin, sulfur, coal, iron and copper',wet:.12,solar:.4,drain:.3,stormDrain:1.2,storm:'Acid rain',cloud:-.1,
  rgb:[[84,88,58],[112,114,72],[62,66,46],[140,138,90],[120,120,72],[150,170,60],[70,90,36]],rock:'#6e6c54',leaf:['#8aa03c','#b8c85a'],mesa:['#56583e','#74765a','#8e8c68','#40422e'],
  liquid:{c:'#9ab83a',o:.92,hurt:6},sky:['#c6c890','#8a9a70','#48604c'],hemi:['#eef0c4','#5a5c38'],fall:{c:'#cfe07a',v:[1,-9,.5],always:.2},
  ores:[12,8,3,1,2],patches:[[12,-16,2,6],[3,-5,-17,5.5],[8,18,-11,5],[1,21,8,5.5],[2,-20,23,5],[8,27,-27,6]],extra:[[10,-28,-9,4.5]],space:{p:[250,0,-100],r:150}},
 {n:'Aeolis',kind:'Highland world',sys:2,info:'Titanium, quartz, copper, iron and coal',wet:.02,solar:1.2,drain:.12,stormDrain:1.3,storm:'Gale',cloud:-.06,
  rgb:[[146,170,120],[180,200,146],[120,142,104],[208,220,176],[220,214,184],[130,206,222],[50,130,170]],rock:'#a8a29a',leaf:['#f09ac0','#ffc4dc'],mesa:['#b0a8a0','#cfc8bc','#e8e2d4','#8c847c'],
  liquid:{c:'#5fc0dc',o:.78},sky:['#eef0f8','#a4c8f0','#3c78c8'],hemi:['#ffffff','#8a9a70'],fall:{c:'#ffd0e4',v:[5,-1,2],always:.25},
  ores:[6,5,2,1,3],patches:[[6,-16,2,6],[5,-5,-17,5.5],[3,18,-11,5],[2,21,8,5.5],[1,-20,23,5.5],[6,27,-27,6]],extra:[],space:{p:[-1600,250,-1200],r:120}},
 {n:'Relay',kind:'Machine world',sys:3,info:'Exotic ore, iron, copper, tungsten and coal',wet:.01,solar:.3,drain:.25,stormDrain:1.2,storm:'Rust storm',
  rgb:[[108,102,98],[136,128,120],[82,78,80],[166,140,112],[150,112,84],[120,130,140],[50,58,72]],rock:'#7a7478',leaf:['#8a94a8','#c07a4a'],mesa:['#5c5a60','#7c7880','#a08470','#444248'],
  liquid:{c:'#5a6a80',o:.95},sky:['#d0a888','#8a8088','#38364a'],hemi:['#f4dcc4','#5c5458'],fall:{c:'#d89a6a',v:[7,-.8,2],always:.12},
  ores:[15,1,2,9,3],patches:[[15,-16,2,6],[1,-5,-17,5.5],[3,18,-11,5],[2,21,8,5.5],[9,-20,23,5],[15,27,-27,6]],extra:[[11,-28,-9,4.5]],space:{p:[300,0,0],r:145}},
 {n:'Prisma',kind:'Crystal world',sys:3,info:'Exotic ore, lumen ore, quartz and coal',wet:.06,solar:.9,drain:.32,stormDrain:1.5,storm:'Shard storm',
  rgb:[[150,140,190],[190,178,222],[116,108,160],[222,206,240],[200,220,240],[150,220,250],[80,120,210]],rock:'#a49ac8',leaf:['#8df0ff','#d79bff'],mesa:['#8a80b8','#b0a4d8','#d8ccf0','#6a60a0'],
  liquid:{c:'#8ab8ff',o:.8,glow:'#1c3a80'},sky:['#f4dcf4','#b8a4e8','#5a4cb0'],hemi:['#ffffff','#9a8cc0'],fall:{c:'#e4d4ff',v:[.8,-1.2,.6],always:.35},
  ores:[15,14,5,3,1],patches:[[15,-16,2,6],[14,-5,-17,5.5],[3,18,-11,5],[5,21,8,5.5],[1,-20,23,5],[15,27,-27,6]],extra:[],space:{p:[-1500,-100,-1300],r:125}},
 // The red neighbour. It was planet 0 before the company moved its first landing to Terra
 {n:'Ferrox',kind:'Desert world',info:'Cobalt, quartz, copper, iron and oil',wet:-.02,solar:1.35,drain:.2,stormDrain:1.1,storm:'Dust storm',
  rgb:[[181,116,90],[216,160,122],[156,96,80],[232,189,146],[239,208,160],[92,190,186],[24,112,126]],rock:'#a5705c',leaf:['#5d7d4e','#86a55c'],mesa:['#a9654f','#c98a68','#e2b389','#8d5347'],
  liquid:{c:'#3fb0b0',o:.72},sky:['#eabf9c','#9eb8b2','#2b6b80'],hemi:['#fbe9da','#a5654e'],fall:{c:'#f0c79a',v:[9,-.6,3],always:.08},
  ores:[16,5,2,1,4],patches:[[16,-16,2,6],[2,-5,-17,5.5],[5,18,-11,5],[1,21,8,5.5],[4,-20,23,5],[16,27,-27,6],[3,5,31,5]],extra:[[10,-28,-9,4.5],[10,24,26,4.5]],space:{p:[-620,60,-1000],r:118}}];
PL.forEach(p=>{p.space.p=p.space.p.map(v=>v*4);p.space.r*=2.5});
const BELT={n:'Asteroid belt',info:'Nickel, platinum, ice and iron',p:[1000,240,-8400],r:420};
const DAY=480; // seconds in a day
const dayAt=id=>(time/DAY+.13+id*.02)%1;
const sunH=id=>Math.sin(dayAt(id)*Math.PI*2);
const daylight=id=>clamp(sunH(id)*2.2+.15,0,1);
const clock=()=>{const m=((dayAt(pid)*24+6)%24)*60|0;return String(m/60|0).padStart(2,'0')+':'+String(Math.floor(m%60/10)*10).padStart(2,'0')};
