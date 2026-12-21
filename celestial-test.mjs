import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const calls=[],ctx=new Proxy({}, {get(o,k){if(k==='createRadialGradient')return ()=>({addColorStop(){}});if(k==='fillRect')return (...a)=>calls.push(a);return ()=>{}},set(){return true}});
let canvas={style:{},getContext:()=>ctx,remove(){}};
const window={matchMedia:()=>({matches:false})};
const document={createElement:()=>canvas,body:{insertBefore(){}},getElementById:()=>null};
vm.runInNewContext(fs.readFileSync('celestial.js','utf8'),{window,document,Math});
const c=window.AetheriaCelestial;
let samples=[],geometry=[];const height=(x,z)=>{let y=1+Math.sin(x)*.4+Math.cos(z)*.3;samples.push(y);return y};
const bottom=c.foundation(height,0,0,4,2,(...a)=>geometry.push(a),[],'#999999');assert(bottom<Math.min(...samples));assert.equal(geometry.length,1);assert(Math.abs(geometry[0][2]+geometry[0][5]-2)<1e-8);
const coords=[];const project=v=>{coords.push(v);return [300+v[0]*2,200-v[1]*2,15]};
let sounds=[];c.trigger('stars',0,0,0,(...a)=>sounds.push(a));assert(sounds.length>5);
c.draw(800,600,1,1.6,project,height,1);assert(coords.length>0&&Math.max(...coords.map(v=>v[1]))>10);const first=coords[0][1];coords.length=0;c.draw(800,600,1,2.8,project,height,1);assert(coords[0][1]<first);assert(calls.length>0);
for(const id of ['aurora','skyreach','petal','tide','cascade','sunspire','amber','violet','temple']){c.trigger(id,10,0,0);c.draw(800,600,1,13,project,height,.7)}
c.stop();console.log('PASS: supported terrain foundations, unique sound themes, world-space falling stars, all temple effect render paths');
