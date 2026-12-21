'use strict';
(()=>{
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,dt,speed)=>a+(b-a)*(-Math.expm1(-Math.max(0,dt)*speed));
class CameraRig{
 constructor(distance=6.5){this.target=distance;this.distance=distance;this.offset=distance;this.first=false;this.pitch=.23;this.tiltTarget=0;this.tiltOffset=0}
 set(value){if(Number.isFinite(+value))this.target=clamp(+value,0,12)}
 wheel(delta,mode=0){if(!Number.isFinite(delta)||!delta)return;const px=delta*(mode===1?16:mode===2?160:1);this.set(this.target+clamp(px*.009,-2,2))}
 tilt(delta){if(Number.isFinite(delta))this.tiltTarget=clamp(this.tiltTarget+delta,-1.45,.65)}
 look(offset){if(Number.isFinite(offset))this.tiltTarget=clamp(offset,-1.45,.65)}
 update({dt,player,yaw,portrait=false,blocked,height,reset=false}){
  const wanted=portrait?3.65:this.target;
  this.distance=reset?wanted:smooth(this.distance,wanted,dt,10);
  let desired=this.distance<.055?0:this.distance, safe=desired;
  const sx=Math.sin(yaw),cz=Math.cos(yaw);
  // A near-eye view is also the safe fallback if the camera has nowhere to stand.
  for(let d=.65;d<=desired;d+=.32){if(blocked(player.x-sx*d,player.z+cz*d)){safe=Math.max(0,d-.45);break}}
  if(desired>=.65&&blocked(player.x-sx*desired,player.z+cz*desired))safe=Math.min(safe,Math.max(0,desired-.45));
  this.offset=reset||safe<this.offset?Math.min(safe,reset?safe:smooth(this.offset,safe,dt,18)):smooth(this.offset,safe,dt,10);
  // Camera yaw is already eased by game.js. Never put the camera behind its own head in first person.
  this.first=this.offset<.85;const blend=clamp(this.offset/3.6,0,1);
  this.tiltOffset=smooth(this.tiltOffset,portrait?0:this.tiltTarget,dt,10);this.pitch=clamp((portrait?.13:.035+.195*blend)+this.tiltOffset,-1.24,.79);
  const x=player.x-sx*this.offset,z=player.z+cz*this.offset;
  const eye=1.69+(portrait?.26:1.06)*blend;
  const y=Math.max(player.y+eye,height(x,z)+.45+1.6*blend);
  return {x,y,z,pitch:this.pitch,first:this.first,distance:this.distance};
 }
}
window.AetheriaCamera=CameraRig;
})();
