'use strict';
window.AetheriaExpedition=(()=>{
 const E=window.AetheriaExpeditionData,D=window.AetheriaRealmsData,$=id=>document.getElementById(id);
 let api,player,activeSite,local=new Set(),last=0,ride=null;try{local=new Set(JSON.parse(localStorage.getItem('aetheria-expedition-v1')||'[]'))}catch{}
 const near=p=>E.SITES.find(s=>E.nearSite(p,s,4));
 function build({decor,height,box,prism,crystal,limb,ellipsoid,obstacles}){
  const B=(x,y,z,w,h,d,c)=>box(decor,x,y,z,w,h,d,c),P=(x,y,z,r,h,n,c)=>prism(decor,x,y,z,r,h,n,c),C=(x,y,z,r,h,c)=>crystal(decor,x,y,z,r,h,0,c),L=(a,b,r,c)=>limb(decor,a,b,r,r*.75,c);
  for(const s of E.SITES){const {x,z,kind}=s,y=height(x,z);
   if(kind==='ruin'){for(let i of [-1,1]){for(let j of [-1,1]){const xx=x+i*5,zz=z+j*5;P(xx,y-.3,zz,1.15,3.8+(i===j?1.7:0),10,'#788787');obstacles.push({x:xx,z:zz,r:1.2,top:y+5.4})}for(let j=0;j<7;j++){let xx=x+i*5,zz=z-3+j;B(xx,y-.1,zz,.65,1.2+Math.sin(j*2.7)*.4,1.02,'#8e998a');obstacles.push({x:xx,z:zz,r:.55,top:y+1.6})}}for(let j=0;j<8;j++){let xx=x-4+j,zz=z-5;B(xx,y-.1,zz,.95,1.9+(j%3)*.65,.7,'#738078');obstacles.push({x:xx,z:zz,r:.55,top:y+3})}P(x,y,z,.75,.22,10,'#bdad78');C(x,y+.4,z,.3,.8,'#d7b76b')}
   if(kind==='glow'){for(let i=0;i<34;i++){let a=i*2.399,r=2.3+(i%7)*.55,xx=x+Math.cos(a)*r,zz=z+Math.sin(a)*r,yy=height(xx,zz);P(xx,yy,zz,.065,.36,5,'#4e795e');ellipsoid(decor,xx,yy+.41,zz,.22,.11,.22,i%2?'#8fead6':'#b8a2eb',4,8)}}
   if(kind==='falls'){for(let i of [-1,1])for(let j=0;j<4;j++){let xx=x+i*(2.6+j*.8),zz=z-3-j*.18;P(xx,y-.3,zz,1.3,5.6-j*.85,8,'#738986');obstacles.push({x:xx,z:zz,r:1,top:y+5.2})}B(x,y+5.2,z-3,5,.65,2,'#829b93');B(x,y-.04,z-2.8,5,.075,2.4,'#7cbbbb');for(let j=0;j<7;j++)B(x-2.4+j*.8,y-.05,z+1.8,.65,.1,.7,'#819d92')}
   if(kind==='lift'||kind==='summit'){for(let i of [-1,1]){B(x+i*2.2,y-.1,z-2,.35,5,.35,'#736d67');B(x+i*2.2,y+4.8,z-2,1.1,.25,1,'#a8b7b7')}B(x,y+4.8,z-2,5,.25,.35,'#a8b7b7');B(x,y-.1,z,4,.28,3,'#9b8a74');for(let i of [-1,1])B(x+i*1.95,y+.18,z,.14,.95,3,'#8a979a')}
   if(kind==='camp'){P(x,y,z,.8,.24,10,'#8c8d7e');for(let i=0;i<8;i++){let a=i*Math.PI/4;P(x+Math.cos(a)*.75,y,z+Math.sin(a)*.75,.22,.18,6,'#a6a59a')}for(let i of [-1,1]){B(x+i*2.7,y,z,1.9,.45,.65,'#846747');for(let j of [-1,1]){B(x+i*3.1,y,z+j*2.7,.18,1.8,.18,'#8b7055');L([x+i*3.1,y+1.8,z+j*2.7],[x+i*4.2,y,z+j*2.7],.07,'#bba583')}}}
   if(kind==='festival'){for(let i of [-1,1])for(let j=0;j<3;j++){let xx=x+i*4.8,zz=z-4+j*4;B(xx,y,zz,2.4,.15,1.8,'#ac8c68');for(let dx of [-1,1])for(let dz of [-.7,.7])B(xx+dx,y,zz+dz,.1,2.2,.1,'#725845');B(xx,y+2.2,zz,2.6,.15,2,'#b36574');for(let a=0;a<4;a++)B(xx-.8+a*.5,y+2.35,zz, .25,.08,2,'#e9c79e')}for(let i=0;i<7;i++)C(x-3+i,y+2.9,z-2,.13,.25,'#ffc980')}
   if(kind==='oracle'){P(x,y-.1,z,2.2,.25,16,'#7f9695');for(let i=0;i<4;i++){let a=i*Math.PI/2,xx=x+Math.cos(a)*2.6,zz=z+Math.sin(a)*2.6;P(xx,y,zz,.34,2,8,'#819d9b');C(xx,y+2,zz,.35,.85,'#b0e9fa')}C(x,y+.5,z,.45,1.3,'#b7dafa')}
  }
 }
 function init(a){api=a;const panel=$('expeditionPanel');$('expeditionBtn').onclick=()=>{const show=!panel.classList.contains('show');document.querySelectorAll('.panel.show').forEach(p=>p.classList.remove('show'));panel.classList.toggle('show',show);render()};$('expeditionClose').onclick=()=>panel.classList.remove('show');$('expeditionAction').onclick=()=>{if(player)interact(player)};for(const s of E.SITES){const b=document.createElement('button');b.textContent=s.name+' · '+s.x+', '+s.z;b.onclick=()=>{panel.classList.remove('show');api.travel(s.x,s.z+2);api.notify(s.name)};$('expeditionSites').append(b)}}
 function discover(s){if(window.AetheriaSolo){if(!local.has(s.id)){local.add(s.id);try{localStorage.setItem('aetheria-expedition-v1',JSON.stringify([...local]))}catch{}api.notify('Ontdekt · '+s.name)}}else if(!window.AetheriaChronicle.state()?.expedition?.includes(s.id))window.AetheriaChronicle.action('explore',{key:s.id})}
 function interact(p){const r=D.realmAt(p.x,p.z);if(r?.id==='waterfall'&&D.near(p,{x:r.x,z:r.exit.z},3)){api.travel(36,61);return true}if(r||ride)return false;const s=near(p);if(!s)return false;
  if(s.kind==='falls'){api.travel(760,10);api.notify('Saffiergrot · verborgen wereld');return true}
  if(s.kind==='lift'||s.kind==='summit'){const dest=E.SITES.find(v=>v.id===(s.kind==='lift'?'summit':'frost'));ride={from:{x:p.x,z:p.z,y:p.y},to:dest,start:performance.now()};api.notify('Berglift · onderweg');return true}
  if(s.kind==='festival'){window.AetheriaWorldQuests.start('festival',{travel:true});return true}
  if(s.kind==='oracle'){if(window.AetheriaSolo)api.notify('Dit mysterie vereist vier online spelers.');else window.AetheriaChronicle.action('mystery');render();return true}
  if(s.kind==='camp'){p.emote='sit';p.emoteAge=0;api.notify('Rust bij het kampvuur');return true}
  discover(s);return true;
 }
 function tick(p,now){player=p;if(ride){const t=Math.min(1,(now-ride.start)/6500),k=t*t*(3-2*t),{from,to}=ride;p.x=from.x+(to.x-from.x)*k;p.z=from.z+(to.z-from.z)*k;p.y=from.y+(to.y-from.y)*k+1.8*Math.sin(t*Math.PI);p.vy=0;if(t===1){ride=null;api.travel(to.x,to.z+1);api.notify(to.name)}}if(now-last>500){last=now;let s=near(p);if(s&&s!==activeSite){activeSite=s;if(!['falls','oracle'].includes(s.kind))discover(s)}else if(!s)activeSite=null;render()}}
 function prompt(p){if(ride)return 'Berglift · onderweg';let r=D.realmAt(p.x,p.z);if(r?.id==='waterfall'&&D.near(p,{x:r.x,z:r.exit.z},3))return 'F · Verlaat Saffiergrot';if(r)return '';let s=near(p);return s?'F · '+({falls:'Ga achter de waterval',lift:'Neem de berglift',summit:'Neem de berglift',camp:'Ga zitten bij het vuur',festival:'Start de sterrenrun',oracle:'Activeer sterrenzegel'}[s.kind]||s.name):''}
 function render(){if(!$('expeditionPanel')?.classList.contains('show'))return;let s=player&&near(player);$('expeditionInfo').textContent=s?s.name+' · '+s.text:'Kies een locatie op het hoofdeiland.';$('expeditionAction').hidden=!s;$('expeditionProgress').textContent='Ontdekt: '+(window.AetheriaSolo?local.size:window.AetheriaChronicle.state()?.expedition?.length||0)+' / '+E.SITES.length+' · Sterrenzegels: '+(window.AetheriaChronicle.state()?.mystery||0)+'/4'}
 return {build,init,tick,prompt,interact,get riding(){return !!ride}};
})();
