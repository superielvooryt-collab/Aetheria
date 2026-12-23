'use strict';
// Each stage is anchored in world coordinates, so it remains in the sky as the camera moves.
window.AetheriaSkyEvents=(()=>{
 const T=2*Math.PI,C=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 const types={stars:'meteor',dragon:'dragon',supernova:'nova',planet:'planet',portal:'portal',chaos:'chaos',galaxy:'galaxy',aurora:'aurora',fireworks:'fireworks',bloodmoon:'moon',eclipse:'eclipse',void:'portal',solar:'nova',lanterns:'lanterns'};
 let e=null,canvas=null,ctx=null,key='',sprites=new Map(),W=0,H=0;
 function stop(){e=null;canvas?.remove();canvas=null;ctx=null;key='';sprites.clear()}
 function begin(kind,clock,left,age,x,y,z,yaw){stop();const style=types[kind];if(!style)return false;const distance=27;
  e={kind,style,start:clock-age,end:clock+left,x:x+Math.sin(yaw)*distance,y:y+23,z:z-Math.cos(yaw)*distance,yaw,color:window.AetheriaAdminEvents[kind]?.color||'#dceaff'};return true}
 const focus=()=>e?{x:e.x,y:e.y,z:e.z}:null;
 function valid(p){return p&&p.every(Number.isFinite)&&p[2]>.5&&Math.abs(p[0]-W/2)<W*2&&Math.abs(p[1]-H/2)<H*2}
 function sprite(color){if(sprites.has(color))return sprites.get(color);const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),v=g.createRadialGradient(32,32,0,32,32,32);v.addColorStop(0,'#ffffff');v.addColorStop(.14,color);v.addColorStop(.46,color+'60');v.addColorStop(1,color+'00');g.fillStyle=v;g.fillRect(0,0,64,64);sprites.set(color,c);return c}
 function glow(p,r,color,alpha){if(!valid(p)||!Number.isFinite(r))return;r=C(r,1,160);if(p[0]+r<0||p[0]-r>W||p[1]+r<0||p[1]-r>H)return;ctx.globalAlpha=C(alpha);ctx.drawImage(sprite(color),p[0]-r,p[1]-r,r*2,r*2)}
 function stroke(points,color,alpha,width){ctx.globalAlpha=C(alpha);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();let started=false;for(const p of points){if(!valid(p)){started=false;continue}started?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]);started=true}ctx.stroke()}
 function disk(p,r,color,alpha){if(!valid(p))return;r=C(r,1,180);ctx.globalAlpha=C(alpha);ctx.fillStyle=color;ctx.beginPath();ctx.arc(p[0],p[1],r,0,T);ctx.fill()}
 function draw(w,h,d,clock,project,height,quality){
  if(!e)return;if(clock>=e.end){stop();return}if(!canvas){canvas=document.createElement('canvas');canvas.id='skyEventFX';canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:3';document.body.insertBefore(canvas,document.getElementById('labels'));ctx=canvas.getContext('2d');if(!ctx){stop();return}}
  W=w;H=h;const scale=Math.min(d,quality<.85?.8:1.15),k=w+':'+h+':'+scale;if(k!==key){key=k;canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);ctx.setTransform(scale,0,0,scale,0,0)}
  ctx.clearRect(0,0,w,h);ctx.save();try{
   const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,age=Math.max(0,clock-e.start),a=reduced?age*.28:age,f=C(Math.min(age/2,(e.end-clock)/3)),n=reduced?18:quality<.85?26:44,c=e.color,style=e.style;
   const sx=Math.sin(e.yaw),cz=Math.cos(e.yaw),P=(x,y,z)=>project([e.x+x*cz+z*sx,e.y+y,e.z+x*sx-z*cz]);
   const path=(fn,color,alpha,width,count=n)=>stroke(Array.from({length:count+1},(_,i)=>fn(i/count*T)),color,alpha*f,width);
   const orb=(p,r,color,alpha=.85)=>glow(p,p?C(r/Math.max(3,p[2]),2,140):2,color,alpha*f);
   const meteor=()=>{for(let i=0;i<(reduced?3:quality<.85?5:9);i++){
    const u=((a*.18+i*.149)%1),x=(i%3-1)*12+Math.sin(i*2.39)*5,z=8+Math.cos(i*1.6)*11;
    const px=x-23*(1-u),pz=z+13*(1-u),yGround=height(e.x+x*cz+z*sx,e.z+x*sx-z*cz)-e.y;
    if(u<.82){const t=u/.82,fn=v=>P(x-23*(1-v),yGround+42*(1-v)**1.25,z+13*(1-v));const p=fn(t);for(let j=7;j>=0;j--)orb(fn(C(t-j*.034)),(j?340:760)*(1+j*.12),i%2?'#9acbff':'#ffce87',(1-j/9)*.74);stroke([fn(C(t-.22)),p], '#e6f4ff',f*.88,3);if(p&&p[2]>.5){let r=C(330/p[2],4,42);ctx.save();ctx.globalAlpha=f;ctx.fillStyle='#fffae3';ctx.beginPath();for(let j=0;j<10;j++){let a=j*T/10+t*2,k=j%2?r*.42:r,xx=p[0]+Math.cos(a)*k,yy=p[1]+Math.sin(a)*k;j?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy)}ctx.closePath();ctx.fill();ctx.restore()}}
    else {let t=(u-.82)/.18,r=1+t*10;path(b=>P(x+Math.cos(b)*r,yGround+.3,z+Math.sin(b)*r),'#b6e5ff',(1-t)*.85,3,28);orb(P(x,yGround+2*(1-t),z),650*(1-t),'#ffdfaa',1-t)}
   }};
   const dragon=()=>{const body=i=>P(Math.sin(a*.41+i*.24)*15,4+Math.sin(a*.31+i*.28)*6,Math.cos(a*.41+i*.24)*8);const pts=Array.from({length:29},(_,i)=>body(i));stroke(pts,c,f*.75,6);stroke(pts,'#eaffff',f*.8,1.8);
    for(let i=0;i<pts.length;i+=2)orb(pts[i],i===0?550:180,i%4?c:'#ffffff',.9);
    const b=a*.41,bx=Math.sin(b)*15,bz=Math.cos(b)*8,by=4+Math.sin(a*.31)*6;const head=P(bx,by,bz);
    for(let side of [-1,1]){let flap=Math.sin(a*2)*4;const wing=[head,P(bx+side*6,by+7+flap,bz-1),P(bx+side*14,by+4+flap,bz+2),P(bx+side*9,by-1,bz+5),P(bx+side*4,by-1,bz+3),head];stroke(wing,c,f*.9,3.8);stroke([head,wing[2],wing[4]],'#d6faff',f*.65,1.5);orb(wing[2],260,c,.72)}
    orb(P(bx,by+1,bz-1),300,'#fff4c2');};
   const nova=()=>{const phase=(a*.075)%1,r=4+Math.sin(phase*Math.PI)*4,center=P(0,2,0);orb(center,1100,'#ffb25d',.75);orb(center,500,'#fff3b3',.95);
    for(let j=0;j<4;j++){let t=(phase+j*.25)%1,rr=r+t*19;path(b=>P(Math.cos(b)*rr,2+Math.sin(b)*rr*.74,Math.sin(b*2+j)*2),j%2?'#ff8b67':'#ffdf8d',(1-t)*.9,3.8)}
    for(let i=0;i<(reduced?8:18);i++){let b=i*T/18+a*.09,rad=r+3+Math.sin(a+i)*2;stroke([P(Math.cos(b)*r,2+Math.sin(b)*r,0),P(Math.cos(b)*rad*1.6,2+Math.sin(b)*rad*1.6,Math.sin(b)*3)],'#fff0bd',f*.56,2)}};
   const planet=()=>{const center=P(0,2,0),r=center?C(350/center[2],10,95):10;orb(center,900,c,.65);disk(center,r,'#625aa8',f*.85);orb(P(-1.5,4,0),250,'#ffe7c0',.85);
    for(let j=0;j<4;j++){let rr=8+j*4,fn=b=>P(Math.cos(b)*rr,2+Math.sin(b)*rr*.37,Math.sin(b)*rr*.52);path(fn,j%2?'#abcfff':'#ffe8b0',.65,2.5);let q=fn(a*(.23-j*.035)+j*2);orb(q,420+j*50,['#e8c1ff','#92eaff','#ffd59d','#dcffbe'][j],.9)}};
   const portal=()=>{const center=P(0,3,0);orb(center,1050,c,.48);disk(center,center?C(170/center[2],8,110):8,'#1c1738',f*.8);
    for(let k=0;k<6;k++){let b=k*T/6+a*.07;const edge=Array.from({length:8},(_,j)=>{let r=7+j*2.1;return P(Math.cos(b+Math.sin(j*2.7)*.12)*r,3+Math.sin(b+Math.sin(j*2.7)*.12)*r,Math.sin(j*2.4)*.7)});stroke(edge,'#b4a1f3',f*.56,2.2);stroke(edge,'#f1e7ff',f*.75,.8)}
    for(let j=0;j<5;j++){let r=5+j*2.1,b=a*.35*(j%2?-1:1);path(t=>P(Math.cos(t+b)*r,3+Math.sin(t+b)*r,Math.sin(t*3+b)*1.8),j%2?'#c5adff':c,.73,3.5)}
    for(let i=0;i<n;i++){let b=i*2.399+a*.32,r=5+i%6*1.55;orb(P(Math.cos(b)*r,3+Math.sin(b)*r,Math.sin(b*2)*3),180,i%3?c:'#ffffff',.7)}};
   if(style==='meteor'||style==='chaos')meteor();
   if(style==='dragon'||style==='chaos')dragon();
   if(style==='nova'||style==='chaos')nova();
   if(style==='planet')planet();
   if(style==='portal')portal();
   if(style==='galaxy'||style==='aurora'){for(let j=0;j<(reduced?3:5);j++){
    if(style==='aurora'){path(b=>P(Math.cos(b)*18,3+j*2.8+Math.sin(b*3+a*.5+j)*3.2,Math.sin(b)*12),j%2?'#b4a1ff':c,.7,5)}
    else {let r=2+j*3.2;path(b=>P(Math.cos(b+a*.16)*r,2+Math.sin(b+a*.16)*r*.5,Math.sin(b)*r*.4),j%2?'#facdff':c,.7,3);for(let i=0;i<n/2;i++){let b=i*2.399+a*.13;orb(P(Math.cos(b)*r,2+Math.sin(b)*r*.6,Math.sin(b)*r*.4),140,c,.8)}}}}
   if(style==='moon'||style==='eclipse'){let p=P(0,4,0),r=p?C(420/p[2],12,150):12;orb(p,1300,c,.86);disk(p,r,style==='moon'?'#9a334a':'#17132b',f);if(valid(p)){ctx.globalAlpha=f;ctx.strokeStyle=c;ctx.lineWidth=3;ctx.beginPath();ctx.arc(p[0],p[1],r+2,0,T);ctx.stroke()}}
   if(style==='fireworks'||style==='lanterns'){for(let i=0;i<(reduced?3:6);i++){let t=(a*.23+i*.18)%1,x=Math.sin(i*2.39)*13,y=Math.cos(i*1.9)*5,z=Math.sin(i*1.2)*9;let col=['#ffd384','#a6fcde','#cba5ff','#ffa9df','#92cfff','#ffffff'][i];for(let j=0;j<(reduced?8:18);j++){let b=j*T/18,r=t*12;orb(P(x+Math.cos(b)*r,y+Math.sin(b)*r-t*t*3,z+Math.sin(b*2)*r*.4),140*(1-t)+50,col,(1-t)*.85)}}}
  }finally{ctx.restore()}
 }
 return {types,begin,stop,draw,focus}
})();
