'use strict';
// Original, bounded, world-space magical performances.
window.AetheriaCelestial=(()=>{
 const T=Math.PI*2, clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
 const themes={
  aurora:{style:'aurora',color:'#83ffdc',notes:[220,329.63,440,554.37,659.25]},
  skyreach:{style:'meteor',color:'#b8baff',notes:[146.83,220,293.66,369.99,587.33]},
  petal:{style:'petals',color:'#ffc0ed',notes:[261.63,329.63,392,523.25,659.25]},
  tide:{style:'tide',color:'#71dfff',notes:[196,246.94,293.66,392,493.88]},
  cascade:{style:'tide',color:'#87edff',notes:[174.61,261.63,349.23,440,698.46]},
  sunspire:{style:'sun',color:'#ffcb6e',notes:[130.81,196,261.63,329.63,523.25]},
  amber:{style:'petals',color:'#ffd88a',notes:[220,277.18,329.63,440,554.37]},
  violet:{style:'aurora',color:'#d3a4ff',notes:[164.81,246.94,329.63,392,493.88]},
  temple:{style:'sun',color:'#d4fbe0',notes:[196,261.63,392,523.25,783.99]},
  stars:{style:'meteor',color:'#bde4ff',notes:[130.81,196,293.66,392,587.33]}
 };
 let event=null,canvas=null,ctx=null,dimensions='';
 function trigger(id,clock,x,z,tone){const t=themes[id];if(!t)return;event={...t,id,start:clock,x,z};if(tone){t.notes.forEach((f,i)=>{tone(f,1.9,.075,'sine',i*.18);tone(f*2,1.1,.017,'triangle',i*.18+.035)});tone(t.notes[0]/2,3.8,.07,'sine',.02)}}
 function stop(){event=null;canvas?.remove();canvas=null}
 function star(x,y,r,rotation){ctx.beginPath();for(let i=0;i<8;i++){const a=rotation+i*T/8,rad=i%2?r*.27:r;const px=x+Math.cos(a)*rad,py=y+Math.sin(a)*rad;i?ctx.lineTo(px,py):ctx.moveTo(px,py)}ctx.closePath();ctx.fill()}
 function glow(p,r,c,alpha){r=clamp(r,2,130);const g=ctx.createRadialGradient(p[0],p[1],0,p[0],p[1],r);g.addColorStop(0,c+'bb');g.addColorStop(.28,c+'55');g.addColorStop(1,c+'00');ctx.globalAlpha=clamp(alpha);ctx.fillStyle=g;ctx.fillRect(p[0]-r,p[1]-r,r*2,r*2)}
 function stroke(points,c,width,alpha){ctx.strokeStyle=c;ctx.lineWidth=width;ctx.globalAlpha=clamp(alpha);ctx.beginPath();let started=false;for(const p of points){if(!p||p[2]<.5){started=false;continue}if(started)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1]);started=true}ctx.stroke()}
 function draw(w,h,d,clock,project,height,quality){if(!event)return;const age=clock-event.start;if(age<0||age>24){stop();return}if(!canvas){canvas=document.createElement('canvas');canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:4';canvas.id='celestialFX';document.body.insertBefore(canvas,document.getElementById('labels'));ctx=canvas.getContext('2d');dimensions=''}
 const size=w+':'+h+':'+d;if(size!==dimensions){dimensions=size;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0)}
 ctx.clearRect(0,0,w,h);const {x,z,color,style}=event,y=height(x,z),fade=clamp(Math.min(age/1.2,(24-age)/3)),reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;const n=reduced?10:quality<.85?22:44;ctx.save();ctx.globalCompositeOperation='screen';
 if(style==='meteor'){
  const total=reduced?3:7;
  for(let i=0;i<total;i++){const a=i*2.399,delay=1+i*2.25,t=(age-delay)/3.3,ix=x+Math.cos(a)*(6+i%3*3),iz=z+Math.sin(a)*(6+i%3*3),iy=height(ix,iz)+.4;
   if(t>=0&&t<1){const pos=v=>[ix-Math.cos(a)*(1-v)*25,iy+Math.pow(1-v,1.25)*37,iz-Math.sin(a)*(1-v)*25];const p=project(pos(t));if(!p||p[2]<1)continue;const r=clamp(125/p[2],4,38);for(let j=12;j>0;j--){const q=project(pos(clamp(t-j*.026)));if(q&&q[2]>.5)glow(q,r*(1+j*.12),color,fade*(1-j/14)*.72)}glow(p,r*3,color,fade);ctx.globalAlpha=fade;ctx.fillStyle='#fff9e6';star(p[0],p[1],r,t*3+i)}
   if(t>=1&&t<2.1){const e=(t-1)/1.1,r=.5+e*7;const pts=Array.from({length:45},(_,j)=>{let b=j*T/44;let xx=ix+Math.cos(b)*r,zz=iz+Math.sin(b)*r;return project([xx,height(xx,zz)+.12,zz])});stroke(pts,color,2.4,fade*(1-e));for(let j=0;j<12;j++){const b=j*T/12,xx=ix+Math.cos(b)*e*5,zz=iz+Math.sin(b)*e*5,p=project([xx,height(xx,zz)+Math.sin(e*Math.PI)*(1+j%3),zz]);if(p&&p[2]>1)glow(p,clamp(70/p[2],3,14),color,fade*(1-e))}}
  }
 }else if(style==='aurora'){
  for(let k=0;k<4;k++){const pts=Array.from({length:55},(_,i)=>{let a=i*T/54,rad=4+k*.9;return project([x+Math.cos(a)*rad,y+3+k*1.35+Math.sin(a*3+age*.8+k)*.65,z+Math.sin(a)*rad])});stroke(pts,color,5-k*.6,fade*.33);stroke(pts,'#e5fff9',1,fade*.65)}
 }else if(style==='sun'||style==='tide'){
  for(let k=0;k<4;k++){let t=(age*.24+k*.25)%1,rad=.7+t*(style==='sun'?9:7);const pts=Array.from({length:49},(_,i)=>{const a=i*T/48,xx=x+Math.cos(a)*rad,zz=z+Math.sin(a)*rad;return project([xx,height(xx,zz)+.15+(style==='sun'?t*6:Math.sin(a*4+age)*.25+.3),zz])});stroke(pts,color,2.5,fade*(1-t)*.8)}
 }
 if(style!=='meteor'){for(let i=0;i<n;i++){let a=i*2.399+age*(style==='petals'?.38:.20),t=(age*.10+i*.071)%1,r=1.5+(i%13)*.38,p=project([x+Math.cos(a)*r,y+.4+t*8,z+Math.sin(a)*r]);if(!p||p[2]<1)continue;const rad=clamp((style==='petals'?44:31)/p[2],1.3,8);ctx.globalAlpha=fade*Math.sin(t*Math.PI)*.82;ctx.fillStyle=color;if(style==='petals'){ctx.beginPath();ctx.ellipse(p[0],p[1],rad*1.6,rad,a,0,T);ctx.fill()}else star(p[0],p[1],rad,a)}}
 ctx.restore()}
 // Every platform is supported down to the lowest sampled terrain under its footprint.
 function foundation(height,x,z,r,top,prism,decor,color){let bottom=top-.18;for(let ring=0;ring<=3;ring++)for(let i=0;i<32;i++){const a=i*T/32,rr=r*ring/3;bottom=Math.min(bottom,height(x+Math.cos(a)*rr,z+Math.sin(a)*rr)-.24)}prism(decor,x,bottom,z,r,top-bottom,32,color,T/64);return bottom}
 return {themes,trigger,draw,stop,foundation}
})();
