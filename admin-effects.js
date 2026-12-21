'use strict';
// Bounded cosmetic event renderer, independent from movement, accounts and gameplay.
window.AetheriaAdminFX=(()=>{
 const T=Math.PI*2,clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
 let current=null,canvas=null,ctx=null,key='';
 function start(kind,clock,left,age,tone){
  stop();const def=window.AetheriaAdminEvents[kind];if(!def)return;
  current={...def,kind,start:clock-age,end:clock+left};
  if(tone&&def.effect){[164.81,246.94,329.63,493.88].forEach((n,i)=>tone(n,1.35,.055,'sine',i*.16))}
 }
 function stop(){current=null;canvas?.remove();canvas=null}
 function dot(x,y,r,color,a){if(!Number.isFinite(x+y+r)||r<=0)return;ctx.globalAlpha=clamp(a);ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,T);ctx.fill()}
 function glow(x,y,r,color,a){if(r<=0)return;ctx.globalAlpha=clamp(a);const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color+'c0');g.addColorStop(1,color+'00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
 function draw(w,h,d,clock,project,height,quality,player){
  if(!current)return;if(clock>=current.end){stop();return}
  const age=Math.max(0,clock-current.start),style=current.effect;
  if(!['moon','eclipse','galaxy','fireworks','snow','vortex','crystals','rainbow','chaos'].includes(style))return;
  if(!canvas){canvas=document.createElement('canvas');canvas.id='adminEventFX';canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:4';document.body.insertBefore(canvas,document.getElementById('labels'));ctx=canvas.getContext('2d');key=''}
  const k=w+':'+h+':'+d;if(k!==key){key=k;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0)}
  ctx.clearRect(0,0,w,h);ctx.save();
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches, fade=clamp(Math.min(age/1.5,(current.end-clock)/2)),count=reduced?16:quality<.85?42:80, a=reduced?0:age, c=current.color;
  if(style==='moon'||style==='eclipse'||style==='chaos'){
   const x=w*.72,y=h*.23,r=Math.min(w,h)*.15;
   glow(x,y,r*1.65,c,.64*fade);dot(x,y,r,style==='moon'? '#a54259':'#17132b',fade);
   ctx.strokeStyle=c;ctx.globalAlpha=fade*.85;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r,0,T);ctx.stroke();
   if(style==='moon'){for(let i=0;i<9;i++){let b=i*2.39;dot(x+Math.cos(b)*r*.58,y+Math.sin(b)*r*.55,r*(.06+i%3*.045),'#84374e',fade*.6)}}
  }
  if(style==='galaxy'||style==='chaos'||style==='vortex'){
   const x=style==='vortex'?w*.5:w*.32,y=h*.26,r=Math.min(w,h)*.27;
   glow(x,y,r*.85,c,fade*.56);
   for(let i=0;i<count*2;i++){let t=(i+1)/(count*2),b=i*2.399+a*.09+t*7,rr=r*Math.sqrt(t);dot(x+Math.cos(b)*rr,y+Math.sin(b)*rr*.49,1+(i%5)*.49,i%4===0?'#ffffff':c,fade*(.9-t*.45))}
   if(style==='vortex')dot(x,y,r*.13,'#110e23',fade);
  }
  if(style==='fireworks'||style==='chaos'){
   for(let j=0;j<(reduced?2:5);j++){let t=(a*.30+j*.23)%1,x=w*(.16+(j*.211)% .7),y=h*(.12+(j*.137)% .36),r=Math.min(w,h)*(.04+t*.21),col=['#ffdc82','#8cfbe6','#c9a0ff','#ff9fcb','#b7daff'][j];for(let i=0;i<(reduced?10:28);i++){let b=i*T/(reduced?10:28);dot(x+Math.cos(b)*r,y+Math.sin(b)*r+t*t*h*.065,2.4*(1-t)+.4,col,fade*(1-t)*.83)}}
  }
  if(style==='snow'){for(let i=0;i<count;i++){let x=((i*.618+a*.009)%1)*w,y=((i*.391+a*(.032+i%4*.006))%1)*h;dot(x+Math.sin(a*.7+i)*8,y,1+i%4*.65,c,fade*.72)}}
  if(style==='rainbow'){for(let i=0;i<7;i++){ctx.globalAlpha=.30*fade;ctx.strokeStyle=['#ff8baf','#ffc184','#ffe993','#a6f5a1','#7fe5e6','#9cafff','#d3a6ff'][i];ctx.lineWidth=Math.max(3,Math.min(w,h)*.009);ctx.beginPath();ctx.arc(w*.5,h*.83,Math.min(w,h)*(.62+i*.011),Math.PI*1.08,Math.PI*1.92);ctx.stroke()}}
  if(style==='crystals'||style==='chaos'){
   for(let i=0;i<(reduced?8:18);i++){const b=i*2.399,rr=5+(i%5)*2.1,x=player.x+Math.cos(b)*rr,z=player.z+Math.sin(b)*rr,y=height(x,z),rise=.5+Math.sin((a*.45+i)*.7)**2*3.2;
    const p=project([x,y+rise,z]),base=project([x,y+.1,z]);if(!p||!base||p[2]<1||base[2]<1)continue;const r=clamp(72/p[2],3,21);glow(p[0],p[1],r*2.4,c,fade*.6);ctx.globalAlpha=fade*.82;ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(p[0],p[1]-r);ctx.lineTo(p[0]+r*.55,p[1]+r*.3);ctx.lineTo(base[0],base[1]);ctx.lineTo(p[0]-r*.55,p[1]+r*.3);ctx.closePath();ctx.fill()}
  }
  ctx.restore()
 }
 return {start,stop,draw}
})();
