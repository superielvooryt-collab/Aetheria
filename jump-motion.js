'use strict';
// Buffered jump input, short edge forgiveness, and frame-rate independent ballistics.
window.AetheriaJump=(()=>{
 function create(){
  let buffer=0,coyote=0,heldBefore=false;
  const clear=()=>{buffer=0;coyote=0;heldBefore=false};
  return {press(){buffer=.17},clear,queued(){return buffer>0},suspend(held){buffer=0;coyote=0;heldBefore=!!held},
   step(p,ground,dt,{held=false,enabled=true,canJump=true}={}){
    dt=Math.max(0,Math.min(.14,dt));const grounded=p.y<=ground+.075&&p.vy<=.001;
    if(grounded){p.y=ground;p.vy=0;coyote=.12}else coyote=Math.max(0,coyote-dt);
    if(enabled&&held&&!heldBefore)buffer=.17;
    heldBefore=held;
    if(!enabled)buffer=0;
    let jumped=false;
    if(enabled&&canJump&&buffer>0&&coyote>0){p.vy=7.6;buffer=0;coyote=0;jumped=true}
    if(!grounded||jumped){const gravity=17.5;p.y+=p.vy*dt-.5*gravity*dt*dt;p.vy-=gravity*dt;if(p.y<=ground){p.y=ground;p.vy=0}}
    buffer=Math.max(0,buffer-dt);
    return jumped;
   }};
 }
 return {create};
})();
