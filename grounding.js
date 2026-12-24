'use strict';
// Match the actual triangle mesh (2.5m cells) rather than the analytic height curve.
window.AetheriaGround=(()=>{
 function create(raw,realmAt,step=2.5){
  const grid=new Map();
  function sample(x,z){const k=x+':'+z;if(!grid.has(k))grid.set(k,raw(x,z));return grid.get(k)}
  return function(x,z){if(!Number.isFinite(x)||!Number.isFinite(z))return NaN;
   if(x<-160||x>160||z<-145||z>145||realmAt(x,z))return raw(x,z);
   const a=Math.floor(x/step)*step,b=Math.floor(z/step)*step,u=(x-a)/step,v=(z-b)/step;
   // Do not interpolate a subterranean floor up into land at a cave boundary.
   if([[a,b],[a+step,b],[a+step,b+step],[a,b+step]].some(p=>realmAt(...p)))return raw(x,z);
   const h00=sample(a,b),h11=sample(a+step,b+step);
   return u>=v?h00*(1-u)+sample(a+step,b)*(u-v)+h11*v:h00*(1-v)+h11*u+sample(a,b+step)*(v-u);
  }
 }
 return {create};
})();
