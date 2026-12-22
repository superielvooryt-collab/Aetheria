'use strict';
// Stable, bounded placement independent of frame rate. Units are world metres.
window.AetheriaPlacement=(()=>{
 const finite=(...n)=>n.every(Number.isFinite);
 function penetration(h,x,z,p=.18){return Math.max(0,Math.min(h.w/2+p-Math.abs(x-h.x),h.d/2+p-Math.abs(z-h.z)))}
 function blocks(h,ox,oz,x,z,p=.18){const next=penetration(h,x,z,p);return next>0&&next>=penetration(h,ox,oz,p)-1e-8}
 function foundation(G,x,z,w,d){let a=[];for(let u of [-.5,0,.5])for(let v of [-.5,0,.5])a.push(G.height(x+u*w,z+v*d));if(!finite(...a))return null;return {bottom:Math.min(...a)-.06,top:Math.max(...a)+.04,slope:Math.max(...a)-Math.min(...a)}}
 function valid(G,x,z,w=.7,d=.7,build=false){if(!finite(x,z,w,d)||!G)return false;const f=foundation(G,x,z,w,d);if(!f)return false;const r=Math.hypot(w,d)/2;
  for(let dx of [-w/2,0,w/2])for(let dz of [-d/2,0,d/2]){let a=x+dx,b=z+dz,y=G.height(a,b);if(window.AetheriaFrontier&&!window.AetheriaFrontier.allowed(a,b,y,G.landscape,G.shape))return false;if(build&&(y<1.1||window.AetheriaFrontier?.water(a,b,y,G.landscape)!=null))return false}
  if(build&&f.slope>.55)return false;
  return !(G.homes||[]).some(h=>Math.abs(x-h.x)<h.w/2+w/2+.24&&Math.abs(z-h.z)<h.d/2+d/2+.24)&&!(G.canopy||[]).some(t=>Math.hypot(x-t.x,z-t.z)<r+t.s*.14+.25)&&!(G.landscape.obstacles||[]).some(o=>Math.hypot(x-o.x,z-o.z)<r+o.r+.20);
 }
 function nearest(G,x,z,w=.7,d=.7,max=5,build=false,occupied=[]){if(!finite(x,z))return null;const ok=(a,b)=>valid(G,a,b,w,d,build)&&!occupied.some(s=>Math.abs(a-s.x)<(w+s.w)/2+.35&&Math.abs(b-s.z)<(d+s.d)/2+.35);if(ok(x,z))return {x,z,w,d};for(let r=.5;r<=max;r+=.5)for(let i=0;i<24;i++){let t=i*Math.PI/12,a=x+Math.cos(t)*r,b=z+Math.sin(t)*r;if(ok(a,b))return {x:a,z:b,w,d}}return null}
 const cache=new WeakMap();function slots(G){if(!G?.homes?.length)return [];if(cache.has(G))return cache.get(G);const h=G.homes[0],result=[];for(let i=0;i<4;i++){const side=i%2?1:-1,z=h.z+(i<2?-1.35:1.35),x=h.x+side*(h.w/2+1.55);let p=nearest(G,x,z,1.3,1.15,3,true,[...result.filter(Boolean),{x:h.x,z:h.z+h.d/2+1,w:h.w,d:2}]);result.push(p)}cache.set(G,result);return result}
 function furnitureBlocks(G,state,ox,oz,x,z){if(!state?.furniture)return false;return slots(G).some((p,i)=>p&&Object.hasOwn(state.furniture,i)&&blocks(p,ox,oz,x,z))}
 return {foundation,valid,nearest,blocks,slots,furnitureBlocks}
})();
