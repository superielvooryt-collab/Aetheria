'use strict';
// Stable spatial batches and hysteresis keep the landscape calm while moving.
window.AetheriaVista=(()=>{
 const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),smooth=(a,b,n)=>{let x=clamp((n-a)/(b-a));return x*x*(3-2*x)};
 function limits(q){return q<.85?{near:19,far:48,shadow:21}:q<1.2?{near:29,far:76,shadow:32}:{near:43,far:112,shadow:43}}
 function tier(distance,q,old=-1){let l=limits(q),margin=4;if(old===0&&distance<l.near+margin)return 0;if(old===1&&distance>l.near-margin&&distance<l.far+margin)return 1;if(old===2&&distance>l.far-margin)return 2;return distance<l.near?0:distance<l.far?1:2}
 const priority=(x,y,z)=>{let m=Math.sin(x*16.27+y*39.13+z*78.23)*43758.5453;return m-Math.floor(m)};
 function batches(matrices,colors,size=24){const map=new Map();for(let i=0;i<matrices.length;i++){let m=matrices[i],e=m.elements,x=e[12],y=e[13],z=e[14],a=Math.floor(x/size),b=Math.floor(z/size),key=a+':'+b;if(!map.has(key))map.set(key,{x:(a+.5)*size,z:(b+.5)*size,list:[]});map.get(key).list.push({matrix:m,color:colors?.[i],priority:priority(x,y,z)})}return [...map.values()].map(c=>({...c,list:c.list.sort((a,b)=>a.priority-b.priority)}))}
 function fog(depth,weather={},night=0,gold=0){const rain=clamp(weather.rain||0),mist=clamp(weather.mist||0),density=.009+.010*mist+.008*rain+.002*clamp(night)+.001*clamp(gold);return clamp(1-Math.exp(-Math.pow(Math.max(0,depth-8)*density,1.35)),0,.82)}
 function spriteSlices(depth,quality){return depth<18&&quality>=.85?8:depth<38&&quality>=.85?4:1}
 return {limits,tier,batches,fog,spriteSlices,priority,smooth}
})();
