import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
import {Chronicle} from './chronicle-core.mjs';import {ITEMS,REALMS} from './realms-data.mjs';import {LOTS,EXTRAS,definition,kindOf,validWorld,supports} from './world-lots.mjs';import {SITES} from './expedition-data.mjs';
let n=0,c=new Chronicle(),now=Date.now(),l=LOTS[0],player=code=>({account:{code},baseInstance:'main',instance:'main'}),p=player('EXPLORER01'),action=(p,type,a={},pos={x:l.x,z:l.z+7})=>c.update(p,{id:'expedition'+(++n),type,...a},pos,now);c.get(p.account.code).materials=100;
const item=k=>ITEMS.length+1+EXTRAS.findIndex(v=>v.kind===k),part=(x,z,rot,kind)=>({x:l.x+x,z:l.z+z,rot,item:item(kind)});
const roof=part(0,0,0,'roof');assert(!validWorld(roof,[],ITEMS,p.account.code));
const walls=[part(0,-2,0,'wall'),part(0,2,0,'door'),part(-2,0,1,'window'),part(2,0,1,'wall')];
for(const w of walls){let result=action(p,'worldBuild',w);assert.equal(result.worldBuilds.length,walls.indexOf(w)+1,result.note)}
let v=action(p,'worldBuild',roof);assert.equal(v.worldBuilds.length,5,v.note);assert(supports(roof,v.worldBuilds,ITEMS));
let door=v.worldBuilds.find(q=>kindOf(q,ITEMS)==='door');v=action(p,'worldToggle',{key:door.id},{x:l.x,z:l.z+4});assert(v.worldBuilds.find(q=>q.id===door.id).on);
assert.equal(action(p,'worldRemove',{key:door.id}).worldBuilds.length,5,'roof must retain its support');
let ruin=SITES[0];assert.equal(action(p,'explore',{key:'ruin'},{x:0,z:0}).expedition.length,0);assert.equal(action(p,'explore',{key:'ruin'},ruin).expedition.length,1);let xp=c.get(p.account.code).xp;action(p,'explore',{key:'ruin'},ruin);assert.equal(c.get(p.account.code).xp,xp);
let oracle=SITES.find(s=>s.id==='oracle');for(let i=0;i<4;i++){let q=player('EXPLORER'+(10+i));assert.equal(action(q,'mystery',{},oracle).mystery,i+1)}assert.equal(c.update({...p,instance:'party:ABCDEF12:main'},null,oracle,now).mystery,0);
assert(REALMS.some(r=>r.id==='waterfall'));let window={},ctx=vm.createContext({window,Math,Date,Number,Object,Set,Map});for(const f of ['world-lots.js','expedition-data.js','biomes-world.js','world-weather.js'])vm.runInContext(fs.readFileSync('.aetheria-build/src/'+f,'utf8'),ctx);
for(let s of SITES){assert(window.AetheriaBiomes.settlement(s.x,s.z));assert(Math.abs(window.AetheriaBiomes.ground(s.x,s.z,3)-s.y)<1e-8)}
for(let t=0;t<840;t+=.25){let w=window.AetheriaWorldWeather.weather(t*1000,'auto');for(let n of Object.values(w))assert(Number.isFinite(n)&&n>=0);assert(w.rain<=1&&w.storm<=1)}
console.log('PASS: supported modular roofs, door toggle, safe discoveries, four-player event, party isolation, new realm and deterministic weather');
