import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const memory=new Map(),storage={getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v)};
const elements=new Map();const make=()=>({hidden:true,textContent:'',style:{},children:[],append(...a){this.children.push(...a)},replaceChildren(){this.children=[]},remove(){}});
const ctx=new Proxy({}, {get(o,k){if(k==='setTransform')return (...args)=>assert.equal(args.length,6,'Canvas transform requires six arguments');if(k==='createRadialGradient')return ()=>({addColorStop(){}});return ()=>{}},set(){return true}});
const document={getElementById(id){if(!elements.has(id))elements.set(id,make());return elements.get(id)},createElement(){return {...make(),getContext:()=>ctx}},createTextNode:t=>t,body:{insertBefore(){}}};
const window={AetheriaSolo:true,matchMedia:()=>({matches:false})};const moduleCtx={window,document,localStorage:storage,Math};
vm.runInNewContext(fs.readFileSync('world-quests.js','utf8'),moduleCtx);
const q=window.AetheriaWorldQuests,p={x:0,z:0,y:1};let now=0,travelled=0,sounds=0,celebrations=0,closed=0;
q.attach({now:()=>now,player:()=>p,height:()=>1,safe:(x,z)=>[x,z],travel:(x,z)=>{p.x=x;p.z=z;travelled++},tone:()=>sounds++,notify:()=>{},close:()=>closed++,celebrate:()=>celebrations++});
for(const def of q.defs){
 assert(q.start(def.id,{travel:true}));assert(q.active);const goal=def.points.length;
 for(let i=0;i<goal;i++){
  now+=900;const t=q.targets(now,p)[0];assert(t);p.x=t.x;p.z=t.z;p.y=1;
  if(def.id==='hop'){q.tick(p,now);assert.equal(q.targets(now,p)[0].index,i,'Walking cannot collect hop rings');p.y=1.5}
  q.tick(p,now);q.draw(800,600,1,now/1000,now,([x,y,z])=>[400+x*3,300-y*3,12],()=>1,p,1);
 }
 assert(!q.active,def.id);assert.equal(q.records()[def.id].wins,1)
}
assert.equal(travelled,4);assert.equal(closed,4);assert.equal(celebrations,4);assert.equal(q.total(),500);assert(sounds>20);
q.start('dash');now+=56000;q.tick(p,now);assert(!q.active);assert.equal(q.records().dash.wins,1);
q.start('wisp');q.stop();assert(!q.active);assert.equal(q.records().wisp.wins,1);
window.AetheriaSolo=false;window.AetheriaAccount={account:{code:'TESTPLAYER'}};assert.equal(q.total(),0);q.menu();assert.equal(document.getElementById('worldQuestCards').children.length,4);
console.log('PASS: four character-controlled challenges, moving wisps, jump requirement, relics, timed race, XP and records, retry/cancel and local account separation');
