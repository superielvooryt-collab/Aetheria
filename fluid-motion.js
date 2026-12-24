'use strict';
// Directional acceleration and analog travel, with independent air steering.
window.AetheriaFluid=(()=>{
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 function velocity({forward,side,yaw,speed,moveX,moveZ,dt,air,rolling,angle,enabled=true}){
  if(!enabled)return {x:0,z:0};
  const magnitude=Math.hypot(forward,side),n=Math.max(1,magnitude);
  let tx=(Math.sin(yaw)*forward+Math.cos(yaw)*side)/n*speed,tz=(-Math.cos(yaw)*forward+Math.sin(yaw)*side)/n*speed;
  if(rolling){tx=Math.sin(angle)*7.2;tz=-Math.cos(angle)*7.2}
  const rate=rolling?26:air?5:magnitude>.001?19:25,k=1-Math.exp(-clamp(dt,0,.14)*rate);
  return {x:moveX+(tx-moveX)*k,z:moveZ+(tz-moveZ)*k};
 }
 return {velocity};
})();
