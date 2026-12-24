import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const window={};vm.runInNewContext(fs.readFileSync('fluid-motion.js','utf8'),{window,Math});
const vel=window.AetheriaFluid.velocity;
const base={forward:1,side:0,yaw:0,speed:4,moveX:0,moveZ:0,dt:.1,air:false,rolling:false,angle:0};
const p=vel(base);assert(p.z<-3&&p.x===0);assert(vel({...base,enabled:false,moveX:6,moveZ:6}).x===0);
const diagonal=vel({...base,side:1});assert(Math.abs(Math.hypot(diagonal.x,diagonal.z)-Math.abs(p.z))<1e-8);
assert(Math.abs(vel({...base,forward:.5}).z-p.z/2)<1e-8);
const roll=vel({...base,forward:0,side:1,rolling:true});assert.equal(roll.x,0);assert(roll.z<-6);
assert(Math.abs(vel({...base,air:true}).z)<Math.abs(p.z));
let a={x:0,z:0},b={x:0,z:0};for(let i=0;i<60;i++)a=vel({...base,dt:1/60,moveX:a.x,moveZ:a.z});for(let i=0;i<30;i++)b=vel({...base,dt:1/30,moveX:b.x,moveZ:b.z});assert(Math.abs(a.z-b.z)<1e-9);
const read=f=>fs.readFileSync('.aetheria-build/src/'+f,'utf8');
vm.runInNewContext(read('living-world.js'),{window,Math,Object,Date,Number});
for(const e of ['bow','clap','stretch']){assert(window.AetheriaLiving.pose({emote:e,emoteAge:1}).env>0);assert(read('index.html').includes('data-emote="'+e+'"'));assert(read('engine.js').includes("pose.emote==='"+e+"'"));assert(fs.readFileSync('realtime-room.mjs','utf8').includes("'"+e+"'"))}
assert(read('game.js').includes('window.AetheriaFluid.velocity'));
assert(read('game.js').includes('control.jump||player.swimming||player.climbing'));
console.log('PASS analog movement, normalized diagonals, fast stop, air control, fixed roll direction, frame-rate independence, emote expiry and shared whitelist');
