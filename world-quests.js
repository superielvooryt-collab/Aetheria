'use strict';
// In-world challenges: play by moving your character, not clicking a mini-game.
window.AetheriaWorldQuests=(()=>{
 const T=Math.PI*2,clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
 const path=z=>[3*Math.sin(z*.1),z];
 const defs=[
  {id:'dash',name:'Crystal Dash',icon:'⚡',desc:'Ren door 7 lichtpoorten zo snel als je kunt.',color:'#ffdc8d',start:path(5),points:[1,-3,-7,-11,-15,-19,-23].map(path),limit:55,xp:100},
  {id:'wisp',name:'Wisp Chase',icon:'✧',desc:'Achtervolg 5 bewegende magische lichtjes.',color:'#87ffde',start:path(-7),points:[-6,-10,-14,-18,-22].map(path),limit:75,xp:120},
  {id:'relic',name:'Relic Hunt',icon:'◇',desc:'Vind 7 verborgen relieken in de omgeving; kies je route.',color:'#e4bcff',start:path(-15),points:[[-4,-13],[1,-10],[3,-17],[-6,-19],[0,-23],[5,-24],[-3,-27]],limit:0,xp:130},
  {id:'hop',name:'Moon Hop',icon:'☾',desc:'Spring door 6 zwevende maanringen. Pas op: lopen telt niet!',color:'#a7cfff',start:path(-1),points:[-2,-6,-10,-14,-18,-22].map(path),limit:70,xp:150}
 ];
 let hooks={},run=null,canvas=null,ctx=null,key='',lastHud=0,flash=null;
 const $=id=>document.getElementById(id);
 function storageKey(){return 'aetheria-world-quests-v1-'+(window.AetheriaSolo?'solo':window.AetheriaAccount?.account?.code||'solo')}
 function records(){try{const v=JSON.parse(localStorage.getItem(storageKey())||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}}
 function total(){return defs.reduce((n,d)=>n+(records()[d.id]?.wins||0)*d.xp,0)}
 function rank(xp){return xp>=1500?'Celestial Master':xp>=600?'Star Ranger':xp>=250?'Rune Explorer':'Wanderer'}
 function save(d,seconds){const r=records(),v=r[d.id]||{wins:0,best:0};r[d.id]={wins:Math.min(99999,(v.wins||0)+1),best:v.best?Math.min(v.best,seconds):seconds};try{localStorage.setItem(storageKey(),JSON.stringify(r))}catch{}}
 function attach(h){hooks=h;$('worldQuestCancel').onclick=()=>stop(true)}
 function point(a){const p=hooks.safe?.(a[0],a[1])||a;return {x:p[0],z:p[1]}}
 function start(id,{travel=false}={}){
  const d=defs.find(v=>v.id===id);if(!d)return false;stop();const origin=point(d.start);
  if(travel)hooks.travel?.(origin.x,origin.z,0);
  run={d,points:d.points.map(point),index:0,done:new Set(),start:hooks.now(),wispStart:hooks.now(),last:null};
  hooks.close?.();hooks.notify?.(d.name+' · start!');hooks.tone?.(440,.3,.06,'triangle');updateHUD(hooks.player(),hooks.now(),true);return true
 }
 function stop(say=false){run=null;flash=null;const t=$('worldQuestHUD');if(t)t.hidden=true;if(say)hooks.notify?.('Uitdaging gestopt.')}
 function finish(ok,now){const {d,start}=run,sec=Math.max(1,Math.round((now-start)/1000));if(ok){save(d,sec);const p=hooks.player();flash={x:p.x,z:p.z,start:now,color:d.color};hooks.celebrate?.(d.id);hooks.notify?.('🏆 '+d.name+' voltooid! +'+d.xp+' Adventure XP · '+sec+'s');[440,554.37,659.25,880].forEach((n,i)=>hooks.tone?.(n,.55,.06,'triangle',i*.11))}else hooks.notify?.(d.name+' · tijd verstreken. Probeer opnieuw!');run=null;$('worldQuestHUD').hidden=true}
 function target(now,player){
  if(!run)return null;
  if(run.d.id==='relic'){const remaining=run.points.filter((p,i)=>!run.done.has(i));return remaining.sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z))[0]}
  const p=run.points[run.index];if(!p)return null;
  if(run.d.id!=='wisp')return p;
  const age=Math.max(0,(now-run.wispStart)/1000),r=1.15,a=age*1.35+run.index*1.4;
  return {x:p.x+Math.sin(a)*r,z:p.z+Math.cos(a)*r}
 }
 function targets(now,player){if(!run)return [];const t=target(now,player);if(!t)return [];return [{...t,kind:run.d.id,color:run.d.color,y:hooks.height(t.x,t.z)+(run.d.id==='hop'?1.5:run.d.id==='wisp'?1.38:.95),index:run.index}]}
 function updateHUD(player,now,force=false){if(!run||!player)return;if(!force&&now-lastHud<120)return;lastHud=now;const {d,index,done,points,start}=run,t=target(now,player);if(!t)return;let distance=Math.hypot(t.x-player.x,t.z-player.z),count=d.id==='relic'?done.size:index;
  const left=d.limit?Math.max(0,Math.ceil(d.limit-(now-start)/1000)):null;
  $('worldQuestHUD').hidden=false;$('worldQuestName').textContent=d.name;$('worldQuestCount').textContent=count+' / '+points.length;$('worldQuestProgress').style.width=(count/points.length*100)+'%';$('worldQuestTime').textContent=left===null?'Vrije tijd':left+' s';
  const bearing=Math.atan2(t.x-player.x,-(t.z-player.z)),dir=['N','NO','O','ZO','Z','ZW','W','NW'][((Math.round(bearing/(T/8))%8)+8)%8];$('worldQuestDistance').textContent=(d.id==='hop'?'Spring bij de ring':'Volg het licht')+' · '+Math.round(distance)+' m '+dir;
 }
 function tick(player,now){if(!run)return;const {d,start,points}=run;if(d.limit&&now-start>=d.limit*1000){finish(false,now);return}
  let idx=run.index,t=target(now,player);if(!t)return;
  if(d.id==='relic')idx=points.indexOf(t);
  const close=Math.hypot(player.x-t.x,player.z-t.z)<(d.id==='dash'?1.65:d.id==='wisp'?1.45:d.id==='hop'?1.25:1.75);
  const jumping=d.id!=='hop'||player.y-hooks.height(player.x,player.z)>.30;
  if(close&&jumping){run.done.add(idx);if(d.id!=='relic')run.index++;run.wispStart=now;flash={x:t.x,z:t.z,start:now,color:d.color};hooks.tone?.(392+run.done.size*52,.33,.06,'triangle');if(run.done.size>=points.length){finish(true,now);return}}
  updateHUD(player,now)
 }
 function renderMap(mc,scale,now,player){const t=target(now,player);if(!t)return;mc.fillStyle=run.d.color;mc.beginPath();mc.arc(135+t.x*scale,135+t.z*scale,6,0,T);mc.fill();mc.strokeStyle='#fff';mc.lineWidth=1.7;mc.stroke()}
 function draw(w,h,d,clock,now,project,height,player,quality){
  if(!run&&!flash){if(canvas){canvas.remove();canvas=null}return}
  if(!canvas){canvas=document.createElement('canvas');canvas.id='worldQuestFX';canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:3';document.body.insertBefore(canvas,document.getElementById('labels'));ctx=canvas.getContext('2d');key=''}
  const k=w+':'+h+':'+d;if(k!==key){key=k;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0)}ctx.clearRect(0,0,w,h);ctx.save();
  function line(points,color,alpha,width){ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();let started=false;for(const p of points){if(!p||p[2]<.5){started=false;continue}started?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]);started=true}ctx.stroke()}
  function glow(p,r,c,a){if(!p||p[2]<.5)return;const g=ctx.createRadialGradient(p[0],p[1],0,p[0],p[1],r);g.addColorStop(0,c+'bb');g.addColorStop(1,c+'00');ctx.globalAlpha=a;ctx.fillStyle=g;ctx.fillRect(p[0]-r,p[1]-r,r*2,r*2)}
  const t=targets(now,player)[0];if(t){const p=project([t.x,t.y+.25,t.z]),c=t.color;
   if(p&&p[2]>.5){const r=clamp(120/p[2],6,64);glow(p,r*2,c,.8);ctx.globalAlpha=1;ctx.fillStyle='#fffeee';ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.fillText(t.kind==='hop'?'↑ SPRING':t.kind==='wisp'?'VANG!':t.kind==='relic'?'RELIËK':'CHECKPOINT',p[0],p[1]-r-10)}
   const ring=Array.from({length:37},(_,i)=>{const a=i*T/36,r=t.kind==='hop'?1.05:1.4;return project([t.x+Math.cos(a)*r,t.kind==='hop'?t.y+Math.sin(a)*r:height(t.x+Math.cos(a)*r,t.z+Math.sin(a)*r)+.12,t.kind==='hop'?t.z:t.z+Math.sin(a)*r])});line(ring,c,.9,3);
  }
  if(flash){const age=(now-flash.start)/1000;if(age>1.3)flash=null;else{let r=.5+age*7;const pts=Array.from({length:49},(_,i)=>{let a=i*T/48,x=flash.x+Math.cos(a)*r,z=flash.z+Math.sin(a)*r;return project([x,height(x,z)+.13,z])});line(pts,flash.color,clamp(1-age/1.3),3)}}
  ctx.restore()
 }
 function menu(){const list=$('worldQuestCards');if(!list)return;list.replaceChildren();let r=records(),xp=total();$('worldQuestRank').textContent=rank(xp)+' · '+xp+' Adventure XP';for(const d of defs){const b=document.createElement('button');b.className='adventureCard worldQuestCard';b.type='button';const icon=document.createElement('span'),txt=document.createElement('span'),title=document.createElement('strong'),meta=document.createElement('small');icon.className='adventureSymbol';icon.textContent=d.icon;title.textContent=d.name;meta.textContent=d.desc+(r[d.id]?.best?' · PB '+r[d.id].best+'s':'');txt.append(title,meta);b.append(icon,txt,document.createTextNode('›'));b.onclick=()=>start(d.id,{travel:true});list.append(b)}}
 return {defs,attach,start,stop,tick,targets,renderMap,draw,menu,records,total,rank,get active(){return !!run}}
})();
