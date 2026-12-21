'use strict';
// Hand-authored 3D-projected stage shows. Smooth fades, capped counts and no full-screen flashes.
window.AetheriaSpectacle=(()=>{
 const T=Math.PI*2,clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
 const shows={
  aurora:{style:'ribbon',color:'#83ffdc',title:'Aurora Ascension'},
  skyreach:{style:'orbits',color:'#b8baff',title:'Birth of a Galaxy'},
  petal:{style:'blossom',color:'#ffc0ed',title:'Bloom of a Thousand Petals'},
  tide:{style:'dragon',color:'#71dfff',title:'Guardian of the Tide'},
  cascade:{style:'cascade',color:'#87edff',title:'Moonfall'},
  sunspire:{style:'nova',color:'#ffcb6e',title:'Solar Crown'},
  amber:{style:'tree',color:'#ffd88a',title:'Tree of Eternity'},
  violet:{style:'prism',color:'#d3a4ff',title:'Amethyst Awakening'},
  temple:{style:'portal',color:'#d4fbe0',title:'Gate of the Ancients'},
  portal:{style:'portal',color:'#a0ffe9',title:'Interdimensional Gate'},
  dragon:{style:'dragon',color:'#9bd8ff',title:'Celestial Dragon'},
  supernova:{style:'nova',color:'#ffe5a0',title:'Supernova'},
  planet:{style:'orbits',color:'#c6a9ff',title:'Planetary Alignment'},
  tree:{style:'tree',color:'#b0ff9a',title:'World Tree'},
  chaos:{style:'chaos',color:'#ffc8fa',title:'Celestial Final Form'}
 };
 let event=null,canvas=null,ctx=null,key='';
 function begin(id,clock,x,z,tone,duration=30,age=0){
  const show=shows[id];if(!show)return false;event={...show,id,x,z,start:clock-age,end:clock+Math.max(0,duration)};
  if(tone&&age<2){const n=id==='dragon'||id==='tide'?146.83:id==='nova'||id==='supernova'||id==='sunspire'?196:220;[1,1.5,2,2.4,3].forEach((v,i)=>tone(n*v,2.2,.055,i%2?'triangle':'sine',i*.24));tone(n/2,4.0,.07,'sine',0)}
  return true
 }
 function stop(){event=null;canvas?.remove();canvas=null}
 function draw(w,h,d,clock,project,height,quality){
  if(!event)return;if(clock>=event.end){stop();return}
  if(!canvas){canvas=document.createElement('canvas');canvas.id='spectacleFX';canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:3';document.body.insertBefore(canvas,document.getElementById('labels'));ctx=canvas.getContext('2d');key=''}
  const k=w+':'+h+':'+d;if(k!==key){key=k;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0)}
  ctx.clearRect(0,0,w,h);ctx.save();ctx.globalCompositeOperation='screen';
  const {x,z,color:c,style}=event,y=height(x,z),age=Math.max(0,clock-event.start),fade=clamp(Math.min(age/1.6,(event.end-clock)/3)),reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,t=reduced?age*.28:age,n=reduced?24:quality<.85?36:64;
  const P=(a,b,e)=>project([x+a,y+b,z+e]);
  const stroke=(pts,co,alpha,width)=>{ctx.globalAlpha=clamp(alpha*fade);ctx.strokeStyle=co;ctx.lineWidth=width;ctx.beginPath();let started=false;for(let p of pts){if(!p||p[2]<.6){started=false;continue}started?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]);started=true}ctx.stroke()};
  const glow=(p,r,co,alpha)=>{if(!p||p[2]<.6)return;r=clamp(r,2,140);const g=ctx.createRadialGradient(p[0],p[1],0,p[0],p[1],r);g.addColorStop(0,co+'c0');g.addColorStop(.3,co+'45');g.addColorStop(1,co+'00');ctx.globalAlpha=clamp(fade*alpha);ctx.fillStyle=g;ctx.fillRect(p[0]-r,p[1]-r,r*2,r*2)};
  const orb=(p,r,co,alpha)=>{if(!p||p[2]<.6)return;glow(p,r*2.7,co,alpha);ctx.globalAlpha=clamp(alpha*fade);ctx.fillStyle=co;ctx.beginPath();ctx.arc(p[0],p[1],clamp(r,1,55),0,T);ctx.fill()};
  const curve=(fn,co=c,a=.9,width=2)=>{const pts=Array.from({length:n+1},(_,i)=>fn(i*T/n));stroke(pts,co,a,width);return pts};
  // Every show begins with a massive animated ground sigil.
  for(let j=0;j<3;j++){const r=2+j*1.65+Math.min(age,8)*.16;curve(a=>{let xx=x+Math.cos(a)*r,zz=z+Math.sin(a)*r;return project([xx,height(xx,zz)+.13,zz])},c,.5,2+j*.25)}
  const rise=clamp(age/6),chaos=style==='chaos';
  if(style==='portal'||chaos){
   for(let j=0;j<4;j++){let r=2.75+j*.58,b=t*.38*(j%2?-1:1),h0=2.3+rise*2.4;curve(a=>P(Math.cos(a+b)*r,h0+Math.sin(a+b)*r*.90,Math.sin(a*3+b)*.35+j*.25),j%2?'#fff5dc':c,.73,3-j*.35)}
   for(let i=0;i<12;i++){let a=i*T/12+t*.28,r=3.55,p=P(Math.cos(a)*r,4.4+Math.sin(a)*r,0);if(p&&p[2]>.5){orb(p,clamp(62/p[2],2,10),i%2?c:'#ffffff',.9)}}
   const beam=Array.from({length:18},(_,i)=>P(Math.cos(i*.5+t)*.36,i*.55+.3,Math.sin(i*.5+t)*.36));stroke(beam,c,.7,5)
  }
  if(style==='ribbon'||chaos){
   for(let j=0;j<5;j++)curve(a=>P(Math.cos(a)*(4+j*.65),2+rise*4+j*.65+Math.sin(a*3+t*.72+j)*1.15,Math.sin(a)*(4+j*.65)),j%2?'#b6adff':c,.55,4);
  }
  if(style==='orbits'||chaos){
   const center=P(0,3.8+rise*3.1,0);orb(center,center?clamp(220/center[2],5,52):5,c,.86);
   for(let j=0;j<4;j++){let r=2.2+j*1.26,h0=4.2+rise*2;const f=a=>P(Math.cos(a)*r, h0+Math.sin(a)*(1+j*.35),Math.sin(a)*r*.89);curve(f,j%2?'#b5faff':c,.64,2);const p=f(t*(.67-j*.1)+j*1.8);orb(p,p?clamp((90+j*23)/p[2],3,24):3,j%2?'#ffcd91':'#c3bbff',.88)}
  }
  if(style==='nova'||chaos){
   const center=P(0,2.1+rise*6.4,0);const rr=2.0+Math.sin(t*.55)*.32;orb(center,center?clamp(290*rise/center[2]+3,5,55):5,'#fff0bd',.95);
   for(let j=0;j<4;j++){const u=(t*.20+j*.25)%1,r=rr+u*7.5;curve(a=>P(Math.cos(a)*r,2+rise*6.2+Math.sin(a*2+t)*.25+j*.28,Math.sin(a)*r),j%2?'#ffa77c':c,(1-u)*.74,3)}
   for(let i=0;i<16;i++){const a=i*T/16+t*.15,rr=2.5+rise*2.5;stroke([P(Math.cos(a)*rr,2+rise*6,Math.sin(a)*rr),P(Math.cos(a)*(rr+1.5),3+rise*6,Math.sin(a)*(rr+1.5))],c,.7,2)}
  }
  if(style==='dragon'){
   // An original constellation serpent, swimming through the air with moving wings.
   const spine=i=>P(Math.sin(t*.68+i*.37)*5.2,2.4+rise*2.5+Math.sin(t*.82+i*.33)*1.45,Math.cos(t*.68+i*.37)*4.3);
   const body=Array.from({length:23},(_,i)=>spine(i*.8));stroke(body,c,.85,4);
   for(let i=0;i<body.length;i++)orb(body[i],body[i]?clamp((i?64:145)/body[i][2],2,21):2,i%3?c:'#f4ffff',.9);
   const a=t*.68,bx=Math.sin(a)*5.2,bz=Math.cos(a)*4.3,by=2.4+rise*2.5+Math.sin(t*.82)*1.45;
   for(let side of [-1,1]){const spread=2.3+Math.sin(t*2.5)*.8,A=P(bx,by,bz),B=P(bx+side*spread,by+2,bz+.9),C=P(bx+side*spread*.75,by-.1,bz+2);stroke([A,B,C,A],c,.83,3);stroke([A,P(bx+side*spread*.55,by+.7,bz+1.2),B], '#f4ffff',.62,1.5)}
  }
  if(style==='tree'){
   for(let j=0;j<7;j++){const a=j*T/7+t*.03,branch=Array.from({length:24},(_,i)=>{const u=i/23;return P(Math.cos(a)*u*u*5,1+rise*(u*7+Math.sin(u*Math.PI)*2),Math.sin(a)*u*u*5)});stroke(branch,j%2?'#caffc2':c,.83,4);for(let i=0;i<4;i++){const p=branch[13+i*3];orb(p,p?clamp(90/p[2],3,14):3,c,.78)}}
   for(let j=0;j<3;j++)curve(a=>P(Math.cos(a)*(3.1+j*.9),4+rise*3+j*.6+Math.sin(a*3+t)*.39,Math.sin(a)*(3.1+j*.9)),c,.49,2)
  }
  if(style==='prism'){
   for(let j=0;j<7;j++){const a=j*T/7+t*.24,r=2+j%2*1.35,bx=Math.cos(a)*r,bz=Math.sin(a)*r,hh=1+rise*(4+j%3*1.1);const top=P(bx,hh,bz),bottom=P(bx,.5,bz),ring=Array.from({length:5},(_,i)=>P(bx+Math.cos(i*T/4+a)*.8,hh*.55,bz+Math.sin(i*T/4+a)*.8));stroke(ring,c,.9,2);for(let p of ring.slice(0,4))stroke([top,p,bottom],j%2?'#a7f8ff':c,.74,2);orb(top,top?clamp(80/top[2],3,16):3,c,.7)}
  }
  if(style==='cascade'||style==='blossom'){
   const count=reduced?18:quality<.85?34:68;
   for(let i=0;i<count;i++){const q=(t*(style==='cascade'?.24:.12)+i*.079)%1,a=i*2.399+t*.2,r=1.5+q*4.6,p=P(Math.cos(a)*r,style==='cascade'?1+rise*9*(1-q):.5+Math.sin(q*Math.PI)*rise*7,Math.sin(a)*r);if(p&&p[2]>.6){const rad=clamp(36/p[2],1,8);orb(p,rad,i%3?c:'#fff8e4',Math.sin(q*Math.PI)*.8)}}
   for(let j=0;j<3;j++)curve(a=>P(Math.cos(a)*(3+j),1+rise*(j+1)*1.5+Math.sin(a*4+t)*.4,Math.sin(a)*(3+j)),c,.46,2)
  }
  ctx.restore()
 }
 return {shows,begin,draw,stop}
})();
