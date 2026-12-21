'use strict';
// Same scene and timeline in both game modes. All coordinates refer to the real island.
window.AetheriaSharedWorld=(()=>{
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),lerp=(a,b,t)=>a+(b-a)*t;
 const eventAnchor=kind=>({x:0,y:62,z:-20,yaw:0,scale:2.65});
 const angle=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
 const groundOffset=(p,height)=>clamp(p.y-height(p.x,p.z),0,3);
 function snapshot(p,old,now,height){
  const next={x:p.x,z:p.z,y:p.y,angle:p.angle,air:clamp(Number(p.air)||0,0,1),run:clamp(Number(p.run)||0,0,1),moving:!!p.moving};
  const from=old?sample(old,now,height):next;
  // Teleports and initial arrivals are snaps; ordinary motion follows a bounded interpolation.
  const snap=!old||Math.hypot(next.x-from.x,next.z-from.z)>10;
  return {from:snap?next:from,to:next,at:now,span:old?clamp(now-old.at,240,1000):750};
 }
 function sample(s,now,height){
  const t=clamp((now-s.at)/s.span,0,1),a=s.from,b=s.to,x=lerp(a.x,b.x,t),z=lerp(a.z,b.z,t);
  const y=height(x,z)+lerp(groundOffset(a,height),groundOffset(b,height),t);
  return {x,y,z,angle:angle(a.angle,b.angle,t),air:lerp(a.air,b.air,t),run:lerp(a.run,b.run,t),moving:t<1?(a.moving||b.moving):b.moving};
 }
 const eventLight=(kind,age)=>{if(!kind)return 0;let pulse=.58+.24*Math.sin(age*.9)+.12*Math.sin(age*2.7);return clamp(pulse*Math.min(1,Math.max(0,age/3)),0,.9)};
 return {eventAnchor,snapshot,sample,eventLight};
})();
