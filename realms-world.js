'use strict';
window.AetheriaRealms=(()=>{
 const D=window.AetheriaRealmsData, CD=window.AetheriaChronicleData, solids=new Map(), TAU=Math.PI*2;
 let api,pos,preview=null,selected=0,last=0,renderKey="";
 const owner=()=>window.AetheriaOwner?.isOwner()===true;const access=(r,p)=>owner()||D.safeRealmAccess(r,p);const deep=D.REALMS.find(r=>r.id==='deep'),mouth={x:-40,z:8};let caveCooldown=0,torchOn=false;
 const state=()=>window.AetheriaChronicle?.state(), $=id=>document.getElementById(id);
 function addSolid(r,x,z,w,d){if(!solids.has(r.id))solids.set(r.id,[]);solids.get(r.id).push({x,z,w,d})}
 function build({decor,height,box,prism,crystal,face,limb,ellipsoid}){
  const B=(x,y,z,w,h,d,c)=>box(decor,x,y,z,w,h,d,c),P=(x,y,z,r,h,n,c,top=r)=>prism(decor,x,y,z,r,h,n,c,0,top),C=(x,y,z,r,h,c)=>crystal(decor,x,y,z,r,h,0,c),L=(a,b,r,c)=>limb(decor,a,b,r,r*.75,c);
  for(const r of D.REALMS){let {x,y,z,w,d}=r;const S=(dx,dz,ww,hh,dd,c,dy=0)=>{B(x+dx,y+dy,z+dz,ww,hh,dd,c);addSolid(r,x+dx,z+dz,ww,dd)};
   const floor=(dx,dz,ww,dd,c,dy=0)=>B(x+dx,y+dy-.10,z+dz,ww,.10,dd,c);
   B(x,y-1.6,z,w,1.6,d,r.color);
   for(let dx=-w/2+.5;dx<w/2;dx+=2)for(let dz=-d/2+.5;dz<d/2;dz+=2){if((Math.round(dx+dz)&3)===0)floor(dx,dz,1.8,1.8,r.id==='home'?'#bea987':r.id==='deep'?'#627681':r.id==='castle'?'#98a5a3':'#91b49b',.012)}
   // Low boundary creates a visible safe edge; collision bounds are identical on client/server.
   for(let side of [-1,1]){B(x+side*(w/2-.16),y,z,.32,.55,d,'#71867c');B(x,y,z+side*(d/2-.16),w,.55,.32,'#71867c')}
   const e=r.exit;P(x+e.x,y,z+e.z,1.2,.10,12,'#d7c391');for(let i=0;i<8;i++){let a=i*TAU/8;C(x+e.x+Math.cos(a)*1.1,y+.27,z+e.z+Math.sin(a)*1.1,.10,.23,'#9bfff2')}
   if(r.id==='sky'||r.id==='ship'){
    for(let i=0;i<12;i++){let a=i*TAU/12,xx=x+Math.cos(a)*(w*.37),zz=z+Math.sin(a)*(d*.34);P(xx,y-8-i%3,zz,.35,7+i%3,6,'#526e70',3.3)}
    for(let side of [-1,1])for(let i=0;i<5;i++){let dx=side*(w/2-2),dz=-8+i*4;P(x+dx,y, z+dz,.26,2.1,8,'#718984');C(x+dx,y+2.35,z+dz,.24,.42,'#b7e9fc')}
    // Airship at Wolkenhaven: walkable deck, tapered wooden hull, rigging, gondola and balloon.
    if(r.id==='ship'){
      B(x,y-.55,z-3,7,.55,13,'#936d4a');for(let i=0;i<7;i++)B(x,y-1.0-i*.22,z-3,7-i*.78,.24,13-i*1.35,'#75533c');
      for(let side of [-1,1]){S(side*3.35,-3,.18,1.0,12,'#a47b50');for(let a of [-7,1])L([x+side*2.7,y+1,z+a],[x+side*2.2,y+7,z-3],.035,'#c6b189')}
      ellipsoid(decor,x,y+9.3,z-3,4.0,3.0,7.0,'#e1ba7d',8,20);
      for(let i=0;i<8;i++){let a=i*TAU/8;L([x+Math.cos(a)*3.2,y+8,z-3+Math.sin(a)*5.5],[x+Math.cos(a)*2.1,y+1.3,z-3+Math.sin(a)*4.5],.045,'#a38862')}
      B(x,y+.10,z-7,1.6,.65,1.5,'#936d4a');P(x,y+.75,z-7,.26,1,8,'#b6a36e');addSolid(r,x,z-7,1.6,1.5)
    }else{
     for(let dx of [-8,8]){P(x+dx,y,z-4,.75,5.4,8,'#b0c2ba',.56);P(x+dx,y+5.4,z-4,1.1,.35,8,'#ddc58c');C(x+dx,y+6.6,z-4,.55,.9,'#a6f1ec');addSolid(r,x+dx,z-4,1.5,1.5)}
     for(let dx of [-7,7])for(let i=0;i<5;i++){let dz=2+i*1.3;C(x+dx,y+.4,z+dz,.30,.6,'#a0dcef')}
    }
   }else if(r.id==='tree'){
    for(let i=0;i<14;i++){let a=i*TAU/14,xx=x+Math.cos(a)*10.4,zz=z+Math.sin(a)*9.7;P(xx,y-.3,zz,1.0,13.2,9,'#725b3c',.60);ellipsoid(decor,xx,y+12,zz,4,3.1,4,'#7ba755',4,9);L([xx,y+5,zz],[x+Math.cos(a)*4,y+11,z+Math.sin(a)*4],.38,'#806746');addSolid(r,xx,zz,1.8,1.8)}
    P(x,y,z,2.6,16,14,'#74543a',1.65);for(let i=0;i<9;i++){let a=i*TAU/9;L([x+Math.cos(a)*4.8,y+.3,z+Math.sin(a)*4.8],[x+Math.cos(a)*1.6,y+3,z+Math.sin(a)*1.6],.42,'#977243');ellipsoid(decor,x+Math.cos(a)*4.5,y+15+Math.sin(i),z+Math.sin(a)*4.5,5,3.2,5,'#6e9950',4,10)}addSolid(r,x,z,5.7,5.7)
    for(let i=0;i<12;i++){let a=i*TAU/12;P(x+Math.cos(a)*6.8,y,z+Math.sin(a)*6.8,.45,.28,10,'#b2b18a');C(x+Math.cos(a)*6.8,y+.7,z+Math.sin(a)*6.8,.23,.50,'#c5f6b6')}
   }else if(r.id==='deep'){
    // Cavern walls and ceiling with columns, crystal arches and a throne dais.
    for(let side of [-1,1]){B(x+side*(w/2+.3),y,z,1.5,10,d+2,'#324753');B(x,y,z+side*(d/2+.3),w+2,10,1.5,'#344856')}
    B(x,y+9.5,z,w+2,1.2,d+2,'#2d4050');
    for(let i=0;i<7;i++){let zz=z-10+i*3.1;for(let side of [-1,1]){const xx=x+side*10;P(xx,y,zz,1.15,.45,8,'#a4a8a0');P(xx,y+.45,zz,.65,6.6,8,'#55727a');C(xx,y+2,zz+1,.4,.9,'#8bdcf9');addSolid(r,xx,zz,1.55,1.55)}}
    for(let i=0;i<9;i++){let a=i*TAU/9;C(x+Math.cos(a)*6.3,y+1.4,z-7+Math.sin(a)*2.5,.65,1.25,'#98ddff')}
    for(let i=0;i<3;i++)B(x,y+i*.25,z-8,8-i*1.7,.26,4-i*.6,'#879ca2');S(0,-8,2.4,2.6,1.1,'#64798b',.75)
   }else if(r.id==='waterfall'){
    for(let side of [-1,1]){B(x+side*(w/2+.2),y,z,1.2,9,d+1,'#36535c');B(x,y,z+side*(d/2+.2),w+1,9,1.2,'#36535c')}
    B(x,y+8.8,z,w,1.3,d,'#304650');
    for(let i=0;i<20;i++){let side=i%2?1:-1,xx=x+side*(6+i%5*2.5),zz=z-12+(i%10)*2.6;P(xx,y,zz,.6,.35,7,'#55757b');C(xx,y+.6,zz,.35+(i%3)*.16,1.2+(i%5)*.4,i%2?'#75e4ef':'#b2a1ff');addSolid(r,xx,zz,1.0,1.0)}
    floor(0,-8,7,5,'#65a5b7',.015);
    for(let j=0;j<6;j++){P(x-5+j*2,y,z-12,.50,2.5+j%3,6,'#658794');C(x-5+j*2,y+2.9+j%3,z-12,.40,.9,'#a7f3ff')}
   }else if(r.id==='home'){
    // Cutaway interior: two connected rooms, real-scale furniture, unobstructed door.
    floor(-6.5,-1,12,16,'#a48362',.04);
    S(-12.4,-1,.3,3.1,16,'#d8c6a9');S(-6.5,-9,12,.0+3.1,.3,'#d8c6a9');S(-.65,-4,.3,3.1,10,'#d8c6a9');S(-.65,5,.3,3.1,4,'#d8c6a9');
    S(-9.9,-1,5,2.8,.24,'#c6b397');S(-3.2,-1,3.3,2.8,.24,'#c6b397');
    // bed and soft furnishings, cabinets, kitchen and dining table
    S(-9,-6,2.3,.50,3.2,'#795438');B(x-9,y+.5,z-6,2.2,.38,3.0,'#b7c8b7');B(x-9,y+.88,z-7.1,1.9,.18,.65,'#efeee0');
    S(-3.6,-7.6,2.2,2.0,.62,'#94704c');for(let i=0;i<3;i++)B(x-3.6,y+.55+i*.52,z-7.1,2.1,.07,.45,'#9e7a54');
    S(-9,3,2.4,.74,1.3,'#8d674a');B(x-9,y+.74,z+3,2.55,.12,1.45,'#b28a60');S(-3.4,5.7,1.4,1.0,2.2,'#94704c');B(x-3.4,y+1,z+5.7,1.45,.12,2.25,'#c3c0ae');
    floor(11,0,14,24,'#93a681',.02);
    for(let i=0;i<=24;i++)B(x+11,y+.04,z-12+i,14,.012,.025,'#b6c4a0');for(let i=0;i<=14;i++)B(x+4+i,y+.04,z,.025,.012,24,'#b6c4a0')
   }else if(r.id==='castle'){
    for(let side of [-1,1])for(let dz of [-11,10]){let xx=x+side*14;P(xx,y,z+dz,2.3,6.8,12,'#8b989a',2.1);P(xx,y+6.8,z+dz,2.65,.45,12,'#bac0b7');for(let i=0;i<8;i++){let a=i*TAU/8;B(xx+Math.cos(a)*2.25,y+7.25,z+dz+Math.sin(a)*2.25,.65,.65,.65,'#aab5b0')}addSolid(r,xx,z+dz,4.6,4.6)}
    for(let side of [-1,1])S(side*14,0,.7,4.8,18,'#8b999d');S(0,-11,24,4.8,.7,'#8c9b9e');for(let side of [-1,1])S(side*8.4,10,11,4.8,.7,'#8b999d');
    for(let side of [-1,1]){S(side*3,-5,1.1,4.3,1.1,'#9aabaa');C(x+side*3,y+4.8,z-5,.38,.7,'#ffe3a0')}
   }
  }
  // World-tree landmark and gate on the original island.
  const g=D.REALMS.find(r=>r.id==='tree').gate,gy=height(g.x-5,g.z+2);let xx=g.x-5,zz=g.z+2;P(xx,gy-.15,zz,2,14,12,'#756044',1.05);for(let i=0;i<7;i++){let a=i*TAU/7;L([xx,gy+7,zz],[xx+Math.cos(a)*5,gy+12,zz+Math.sin(a)*5],.45,'#806645');ellipsoid(decor,xx+Math.cos(a)*4,gy+13,zz+Math.sin(a)*4,4,2.5,4,'#779e55',4,9)}
  for(const t of CD.temples)for(let i=0;i<2;i++){let p=D.plate(t,i),yy=height(p.x,p.z);const f=window.AetheriaPlacement.foundation({height},p.x,p.z,1.6,1.6);P(p.x,f.bottom,p.z,.86,Math.max(.09,f.top-f.bottom),12,'#7f8b86');P(p.x,f.top,p.z,.80,.08,12,i?'#b8a66a':'#779cb7')}
 }
 function regionMove(old,x,z){let r=D.realmAt(old.x,old.z);if(!r)return null;if(!D.bounds(r,x,z))return false;
  const P=window.AetheriaPlacement;return !(solids.get(r.id)||[]).some(h=>P.blocks(h,old.x,old.z,x,z))&&!(r.id==='home'&&(state()?.builds||[]).some(q=>P.blocks(D.pieceRect(q),old.x,old.z,x,z)));
 }
 function open(){if(!$('realmPanel')||!document.body.classList.contains('playing'))return;let p=$('realmPanel'),show=!p.classList.contains('show');document.querySelectorAll('.panel.show').forEach(q=>q.classList.remove('show'));p.classList.toggle('show',show);renderKey='';if(show)render();else preview=null}
 function go(r){if(!pos)return;const p=state();if(!access(r,p)){api.notify('Bouw eerst een huis of word lid van een gilde.');return}if(r.id==='deep'&&!owner()){api.travel(r.gate.x,r.gate.z);api.notify('Loop de kristalgrot in of druk F bij de ingang.');$('realmPanel').classList.remove('show');return}if(!D.near(pos,r.gate,4.8)){api.travel(r.gate.x,r.gate.z);api.notify('Je bent bij de toegang. Druk K om binnen te gaan.');$('realmPanel').classList.remove('show');return}api.travel(r.x+r.exit.x,r.exit.z,0);preview=null;$('realmPanel').classList.remove('show');api.notify('Welkom in '+r.name)}
 function exit(r){const g=r.gate;if(r.id==='deep')caveCooldown=performance.now()+2000;api.travel(g.x,g.z);preview=null;$('realmPanel').classList.remove('show')}
 function send(t,d={}){window.AetheriaChronicle.action(t,d);$('realmStatus').textContent='Actie wordt opgeslagen…'}
 function render(){const body=$('realmBody');if(!body||!pos||!$('realmPanel').classList.contains('show'))return;let r=D.realmAt(pos.x,pos.z),p=state();$('realmStatus').textContent=window.AetheriaChronicle.status?.()||'';const signature=JSON.stringify([r?.id,D.REALMS.map(q=>D.near(pos,q.gate,4.8)),CD.temples.map(t=>[0,1].map(i=>D.near(pos,D.plate(t,i),1.15))),p?.materials,p?.home,p?.builds,p?.visited,p?.coop,p?.plateStatus,p?.guild,preview,preview?D.near(pos,preview,8):false,D.seasonAt(Date.now())]);if(renderKey===signature)return;renderKey=signature;body.replaceChildren();
  const section=(title,desc)=>{let a=document.createElement('section');a.className='chronicleSection';let h=document.createElement('h3');h.textContent=title;a.append(h);let t=document.createElement('p');t.textContent=desc;a.append(t);body.append(a);return a},btn=(a,label,fn,disabled=false)=>{let b=document.createElement('button');b.textContent=label;b.type='button';b.disabled=disabled;b.onclick=fn;a.append(b)};
  $('realmTitle').textContent=r?.name||'Wereldatlas';$('realmSeason').textContent='Seizoen: '+D.SEASONS[D.seasonAt(Date.now())];
  if(r){let a=section(r.name,'Verken dit gebied te voet. Keer via de toegang terug.');btn(a,'Keer terug',()=>exit(r));if(p&&!p.visited?.includes(r.id))btn(a,'Ontdek gebied · 100 XP',()=>send('realmVisit',{key:r.id}));
   if(r.id==='sky')btn(a,'Aan boord naar Wolkenhaven',()=>go(D.REALMS[1]));
   if(r.id==='castle'&&p?.guild){let a=section('Gildeburcht',p.guild.name+' · niveau '+(p.guild.castle||0)+'/3');btn(a,'Verbeter burcht · '+([5,10,15][p.guild.castle||0]||0)+' materialen',()=>send('castleUpgrade'),p.guild.castle>=3)}
   if(r.id==='home'&&p?.home){let a=section('Bouwtuin',(p.builds?.length||0)+'/30 objecten · '+p.materials+' materialen. Kies een object, verschuif de preview en bevestig.');
    if(!preview)preview={x:Math.max(585,Math.min(597,Math.round(pos.x))),z:Math.max(-11,Math.min(11,Math.round(pos.z-2))),rot:0,item:selected};for(let [i,item] of D.ITEMS.entries())btn(a,(preview.item===i?'✓ ':'')+item.name+' · '+item.cost,()=>{preview.item=selected=i;render()});
    const aRect=D.pieceRect(preview),valid=D.validPiece(preview,p.builds||[])&&D.near(pos,preview,8)&&!(Math.abs(pos.x-aRect.x)<aRect.w/2+.4&&Math.abs(pos.z-aRect.z)<aRect.d/2+.4);let msg=document.createElement('p');msg.textContent=(valid?'Vrije plaats':'Ongeldige plaats / te ver')+' · '+preview.x+', '+preview.z; a.append(msg);
    for(let [label,dx,dz] of [['←',-1,0],['↑',0,-1],['↓',0,1],['→',1,0]])btn(a,label,()=>{preview.x=Math.max(584,Math.min(598,preview.x+dx));preview.z=Math.max(-12,Math.min(12,preview.z+dz));render()});
    btn(a,'Draai 90°',()=>{preview.rot=(preview.rot+1)%4;render()});btn(a,'Plaats object',()=>{send('build',{...preview});render()},!valid||p.materials<D.ITEMS[preview.item].cost);btn(a,'Ongedaan maken',()=>send('undoBuild'),!p.builds?.length)
   }
  }else{
   const a=section('Nieuwe werelden','Reis naar de toegangen en open K opnieuw om binnen te gaan.');for(let r of D.REALMS.filter(r=>r.id!=='ship'))btn(a,(D.near(pos,r.gate,4.8)?'Betreed ':'Reis naar ')+(r.id==='deep'?'Kristalgrot · '+r.name:r.name),()=>go(r),!access(r,p));
   let a2=section('Samenzegels',(p?.coop?.length||0)+'/7 · Twee spelers, twee drukplaten. Ga elk op een plaat staan en activeer het zegel.');for(let t of CD.temples){let i=[0,1].find(i=>D.near(pos,D.plate(t,i),1.15));let status=p?.plateStatus?.[t.id]||[0,0];btn(a2,t.name+' · '+status.map(n=>n?'●':'○').join(' ')+(p?.coop?.includes(t.id)?' ✓':''),()=>{if(i!==undefined)send('coop',{key:t.id});else{let q=D.plate(t,0);api.travel(q.x,q.z);$('realmPanel').classList.remove('show')}},!p)}
  }
 }
 function safePoint(r,x,z){const obstacles=[...(solids.get(r.id)||[]),...(r.id==='home'?(state()?.builds||[]).map(D.pieceRect):[])];const ok=(x,z)=>D.bounds(r,x,z,.55)&&!obstacles.some(o=>o&&Math.abs(x-o.x)<o.w/2+.5&&Math.abs(z-o.z)<o.d/2+.5);if(ok(x,z))return {x,z};for(let k=.5;k<=6;k+=.5)for(let i=0;i<24;i++){let a=i*TAU/24,xx=x+Math.cos(a)*k,zz=z+Math.sin(a)*k;if(ok(xx,zz))return {x:xx,z:zz}}return null}
 function cavePrompt(p){let r=D.realmAt(p.x,p.z);if(r?.id==='deep'&&D.near(p,{x:deep.x+deep.exit.x,z:deep.exit.z},2.4))return 'F · Verlaat kristalgrot';if(!r&&D.near(p,mouth,3.8))return 'F · Betreed kristalgrot';return ''}
 function enterCave(){caveCooldown=performance.now()+1600;api.travel(deep.x,deep.exit.z-2);api.notify('Kristalkoninkrijk · Fakkel uitgerust');$('realmPanel').classList.remove('show')}
 function caveInteract(p){if(!cavePrompt(p))return false;if(D.realmAt(p.x,p.z)?.id==='deep')exit(deep);else enterCave();return true}
 function torchPosition(p){if(!p||D.realmAt(p.x,p.z)?.id!=='deep')return null;const a=p.angle||0;return {x:p.x+Math.cos(a)*.48+Math.sin(a)*.20,y:p.y+1.05,z:p.z+Math.sin(a)*.48-Math.cos(a)*.20}}
 function caveShade(ctx,w,h,clock,three){if(!torchOn)return;ctx.save();let g=ctx.createRadialGradient(w*.50,h*.58,Math.min(w,h)*.15,w*.50,h*.58,Math.max(w,h)*.65);g.addColorStop(0,three?'rgba(15,18,24,0)':'rgba(255,157,60,.055)');g.addColorStop(.4,'rgba(9,13,22,.12)');g.addColorStop(1,three?'rgba(5,9,16,.50)':'rgba(5,9,16,.87)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.restore()}
 function tick(p,now){pos=p;const inDeep=D.realmAt(p.x,p.z)?.id==='deep';if(torchOn!==inDeep){torchOn=inDeep;$('caveTorchBadge').hidden=!torchOn}if(!D.realmAt(p.x,p.z)&&now>caveCooldown&&D.near(p,mouth,1.15)){enterCave();return}const r=D.realmAt(p.x,p.z);if(r&&!access(r,state())){exit(r);return}if(now-last>900){last=now;render()}let h=$('realmHint');if(h){let t=CD.temples.find(t=>[0,1].some(i=>D.near(pos,D.plate(t,i),1.15)));h.hidden=!r&&!t&&!D.REALMS.some(r=>D.near(pos,r.gate,4.8));h.textContent=t?'K · Samenpuzzel '+t.name:'K · '+(r?.name||'Wereldpoort')}}
 function previewPiece(){return preview&&$('realmPanel')?.classList.contains('show')?preview:null}
 // Shared geometry instructions for functional build objects (one geometry definition, two renderers).
 function piecesRender(p,B){let a=D.pieceRect(p),i=D.ITEMS[p.item],x=p.x,y=3,z=p.z;const b=(dx,dy,dz,w,h,d,c)=>{let rot=p.rot%4,cs=[1,0,-1,0][rot],sn=[0,1,0,-1][rot];B(x+dx*cs-dz*sn,y+dy,z+dx*sn+dz*cs,rot%2?d:w,h,rot%2?w:d,c)};
  if(p.item===0){b(0,.42,0,1.8,.12,.65,i.color);b(0,.55,-.28,1.8,.45,.12,i.color);for(let s of [-1,1])b(s*.72,0,0,.14,.42,.55,'#656b64')}
  else if(p.item===1){b(0,0,0,.12,1.4,.12,'#836c49');b(0,1.4,0,.36,.33,.36,'#ffe3a0');b(0,1.73,0,.48,.12,.48,'#89764f')}
  else if(p.item===2){b(0,0,0,1.8,2,.19,i.color);for(let s of [-1,1])b(s*.87,0,0,.12,2,.70,i.color);for(let j=0;j<4;j++){b(0,j*.48,0,1.8,.08,.72,i.color);for(let n=0;n<6;n++)b(-.7+n*.23,j*.48+.08,.06,.17,.31,.4,['#94705d','#4d7773','#c1aa75'][n%3])}}
  else if(p.item===3){b(0,0,0,1.85,.30,.75,'#947049');for(let n=0;n<5;n++)b(-.72+n*.36,.3,0,.2,.26,.2,i.color)}
  else if(p.item===4){b(0,0,0,1.9,2.3,.50,i.color);for(let j=0;j<4;j++)b(0,j*.55,0,1.92,.045,.53,'#a2aea9')}
  else {b(0,.82,0,1.75,.12,1.75,i.color);for(let s of [-1,1])for(let t of [-1,1])b(s*.68,0,t*.68,.13,.82,.13,i.color)}
 }
 function dynamic(B){const p=state(),r=pos&&D.realmAt(pos.x,pos.z);
  if(r?.id==='deep'){const t=torchPosition(pos);if(t){B(t.x,t.y-.22,t.z,.087,.57,.087,'#815333');B(t.x,t.y+.31,t.z,.15,.13,.15,'#cb8b47');B(t.x,t.y+.44,t.z,.19,.23,.19,'#ffb34e');B(t.x,t.y+.49,t.z,.10,.26,.10,'#ffe9a4')}}
  if(r?.id==='home'){for(let q of p?.builds||[])piecesRender(q,B);let q=previewPiece();if(q){let a=D.pieceRect(q),valid=D.validPiece(q,p?.builds||[])&&D.near(pos,q,8)&&!(Math.abs(pos.x-a.x)<a.w/2+.4&&Math.abs(pos.z-a.z)<a.d/2+.4);B(q.x,3.08,q.z,a.w,.075,a.d,valid?'#91edb0':'#e48282');piecesRender(q,(x,y,z,w,h,d)=>B(x,y,z,w,h,d,valid?'#8cbc9b':'#b96c69'))}}
  if(r?.id==='castle'){let n=p?.guild?.castle||0;for(let j=0;j<n;j++){let z=-3-j*2.4;for(let s of [-1,1]){B(670+s*5,4,z,.15,3.1,.15,'#997b49');B(670+s*5,6.05,z,.95,1.0,.12,['#9ec9be','#d5aa6b','#c4b1e6'][j])}}}
  if(!r&&p)for(let t of CD.temples)for(let i=0;i<2;i++){let q=D.plate(t,i);if(Math.hypot(pos.x-q.x,pos.z-q.z)>40)continue;let y=window.aetheriaGame.height(q.x,q.z);if(p.plateStatus?.[t.id]?.[i])B(q.x,y+.15,q.z,1.1,.10,1.1,'#e5f7c0')}
 }
 function create(T,G,scene){const group=new T.Group();scene.add(group);const mat=new Map(),geo=new T.BoxGeometry(1,1,1);let cache='',pool=[];return {update(p){let list=[];dynamic((x,y,z,w,h,d,c)=>list.push([x,y,z,w,h,d,c]));const key=JSON.stringify(list);if(key===cache)return;cache=key;while(pool.length<list.length){let m=new T.Mesh(geo,new T.MeshStandardMaterial());m.castShadow=true;m.receiveShadow=true;pool.push(m);group.add(m)}pool.forEach((m,i)=>{m.visible=i<list.length;if(!m.visible)return;let [x,y,z,w,h,d,c]=list[i];m.position.set(x,y+h/2,z);m.scale.set(w,h,d);m.material.color.set(c);m.material.roughness=.72})}}}
 function init(a){api=a;$('realmBtn').onclick=open;$('realmClose').onclick=open;$('realmHint').onclick=open;addEventListener('keydown',e=>{if(e.repeat||['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName))return;if(e.key.toLowerCase()==='k'){e.preventDefault();open()}if(e.key==='Escape'){preview=null;$('realmPanel').classList.remove('show')}})}
 function seasonFX(ctx,w,h,clock,quality){if(!pos||D.realmAt(pos.x,pos.z)?.id==='deep')return;let s=D.seasonAt(Date.now());if(s!==0&&s!==2&&s!==3)return;ctx.save();ctx.globalAlpha=s===3?.62:.43;ctx.fillStyle=s===3?'#edf7ff':s===2?'#dca56b':'#f1bfdc';let n=quality<.85?24:48;for(let i=0;i<n;i++){let x=((i*137.51+clock*(s===3?18:31))%w+w)%w,y=((i*83.27+clock*(s===3?28:17))%h+h)%h;ctx.beginPath();ctx.ellipse(x,y,1.3+(i%3)*.65,s===3?1.5:3.1,clock*.25+i,0,TAU);ctx.fill()}ctx.restore()}
 return {build,regionMove,init,tick,dynamic,create,open,seasonFX,safePoint,cavePrompt,caveInteract,torchPosition,caveShade};
})();
