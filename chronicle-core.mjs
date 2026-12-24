import {craftState,craftingAction} from './craft-data.mjs';
import {SITES,nearSite} from './expedition-data.mjs';
import {HOUSE,definition,isHouse,togglable,supports,kindOf,worldRect,validWorld,withinHouse,hit} from './world-lots.mjs';
import {REALMS,ITEMS,realmAt,plate,validPiece,seasonAt,pieceRect} from './realms-data.mjs';
import {DATA} from './chronicle-data.mjs';
const DAY=86400000, near=(p,q,r=5)=>q&&Math.hypot(p.x-q.x,p.z-q.z)<=r;
const initial=()=>({xp:0,materials:2,expedition:[],temples:[],treasures:[],npcs:[],garden:0,cast:0,fish:0,home:0,style:0,furniture:{},builds:[],visited:[],coop:[],daily:{day:-1,types:[],claimed:false},finished:false,guild:null,acks:[]});
const bounded=(n,max=1000000)=>Number.isSafeInteger(n)&&n>=0?Math.min(n,max):0;
export const level=x=>Math.min(100,1+Math.floor(Math.sqrt(Math.max(0,x)/100)));
export class Chronicle{
 constructor(){this.profiles=new Map();this.guilds={};this.world={day:-1,contributions:{},village:0};this.queue=Promise.resolve()}
 hydrateGlobal(v){if(v&&typeof v==='object'){this.guilds=v.guilds||{};this.world=v.world||this.world}}
 hydrate(code,p){this.profiles.set(code,p?{...initial(),...p}:initial())}
 global(){return {guilds:this.guilds,world:this.world}}
 get(code){if(!this.profiles.has(code))this.hydrate(code,null);return this.profiles.get(code)}
 async ensure(code,storage){if(!this.profiles.has(code)){const p=await storage?.get('chronicle:'+code);if(!this.profiles.has(code))this.hydrate(code,p)}}
 // One queued, durable mutation at a time; rollback on a storage failure.
 async transact(peer,action,position,now,storage,peers=[]){
  const job=async()=>{const code=peer.account.code;await this.ensure(code,storage);const p=this.get(code);if(!action)return this.update(peer,null,position,now,peers);const old=structuredClone(p),glob=structuredClone(this.global());
   try{const state=this.update(peer,action,position,now,peers);if(state.ack&&storage?.put){await storage.put({['chronicle:'+code]:structuredClone(p),'chronicle-global':structuredClone(this.global())})}return state}
   catch(e){this.profiles.set(code,old);this.hydrateGlobal(glob);throw e}};
  const run=this.queue.then(job);this.queue=run.catch(()=>{});return run
 }
 // Staff grants share the same durable queue as ordinary gameplay.
 async grant(peer,action,target,amount,codes,now,storage){
  const job=async()=>{
   const role=peer.account.role,actor=peer.account.code,owner=role==='owner',xp=action==='grantxp',field=xp?'xp':'materials',cap=xp?10000000:10000;
   const bad=(error,status)=>({error,status});
   if(peer.account.restricted||!['owner','staff'].includes(role)||(!owner&&(xp||target==='ALL')))return bad('Niet genoeg rechten.',403);
   if(!['grantxp','grantmaterials'].includes(action)||!Number.isSafeInteger(amount)||amount<1||amount>(xp?100000:owner?10000:500)||!Array.isArray(codes)||!codes.length||codes.length>1000||new Set(codes).size!==codes.length||codes.some(c=>!/^[A-F0-9]{10}$/.test(c))||(target!=='ALL'&&(codes.length!==1||codes[0]!==target)))return bad('Ongeldig cadeau.',400);
   const auditKey='staff-grant:'+actor,previous=await storage.get(auditKey);
   if(previous&&now-previous.at<(owner?1500:8000))return bad('Even wachten tussen cadeaus.',429);
   const updates=new Map();let total=0;
   for(const code of codes){await this.ensure(code,storage);const p=structuredClone(this.get(code)),before=p[field];p[field]=bounded(before+amount,cap);total+=p[field]-before;updates.set(code,p)}
   // Atomic even for offline players and all-account grants.
   const audit={at:now,actor,action,target,amount,accounts:codes.length,total};
   await storage.transaction(async tx=>{let batch={};for(const [code,p] of updates){batch['chronicle:'+code]=p;if(Object.keys(batch).length===100){await tx.put(batch);batch={}}}if(Object.keys(batch).length)await tx.put(batch);await tx.put(auditKey,audit);await tx.put('staff-grant-log:'+now+':'+actor,audit)});
   for(const [code,p] of updates)this.profiles.set(code,p);
   return {status:200,notice:amount+' '+(xp?'XP':'materialen')+' cadeau aan '+codes.length+' account(s) · werkelijk toegevoegd: '+total,total,accounts:codes.length};
  };
  const run=this.queue.then(job);this.queue=run.catch(()=>{});return run;
 }
 update(peer,a,pos,now,peers=[]){const code=peer.account.code,p=this.get(code),s=DATA.sites;let note='',ack=null;
  const day=Math.floor(now/DAY);if(this.world.day!==day){this.world.day=day;this.world.contributions={}}
  if(p.daily.day!==day)p.daily={day,types:[],claimed:false};
  const award=(xp,mat=0)=>{if(["temple","npc","treasure","reel","harvest","house","village","event","furnish"].includes(a?.type)&&!p.daily.types.includes(a.type))p.daily.types.push(a.type);p.xp=bounded(p.xp+xp,10000000);p.materials=bounded(p.materials+mat,10000)};
  const fail=t=>{note=t};
  const activePlates={};for(const temple of DATA.temples){const occupants=[0,1].map(i=>peers.filter(q=>q.position&&((q.instance||"main")===(peer.instance||"main")&&(peer.baseInstance||"main")==="main")&&(!q.seen||now-q.seen<4500)&&!q.account.restricted&&Math.hypot(q.position.x-plate(temple,i).x,q.position.z-plate(temple,i).z)<1.15).map(q=>q.account.code));activePlates[temple.id]=occupants.map(a=>a.length); }
  if(a&&typeof a.id==='string'&&/^[a-zA-Z0-9_-]{8,50}$/.test(a.id)){
   ack=a.id;
   const prev=p.acks.find(x=>x.id===ack);
   if(prev)note=prev.note;
   else{
    const t=a.type,k=a.key,temple=DATA.temples.find(v=>v.id===k),treasure=DATA.treasures.find(v=>v.id===k),npc=DATA.npcs.find(v=>v.id===k);
    if(t==='gather'||t==='craft'){const result=craftingAction(p,a,pos,realmAt(pos.x,pos.z)?.id||'main',now,peer.account.restricted);note=result.note;if(result.ok)award(t==='gather'?5:15);}
    else if(t==='coop'){
     const idx=[0,1].find(i=>temple&&near(pos,plate(temple,i),1.15)),partner=idx!==undefined&&peers.find(q=>q.account.code!==code&&q.position&&((q.instance||"main")===(peer.instance||"main")&&(peer.baseInstance||"main")==="main")&&(!q.seen||now-q.seen<4500)&&!q.account.restricted&&!peer.blocks?.has(q.account.code)&&!q.blocks?.has(code)&&near(q.position,plate(temple,1-idx),1.15));
     if(!temple||idx===undefined||!partner)fail('Ga op een runeplaat staan terwijl een andere speler de tegenoverliggende plaat bezet.');
     else if(p.coop.includes(k))fail('Dit samenzegel is al verzameld.');
     else{p.coop.push(k);award(220,4);note='Samenzegel ontwaakt! +220 XP · +4 materialen'}
    }else if(t==='realmVisit'){
     const r=realmAt(pos.x,pos.z);if(!r||r.id!==k||r.id==='home'&&!p.home||r.id==='castle'&&!p.guild)fail('Ontdek eerst dit gebied.');
     else if(p.visited.includes(k))fail('Gebied al ontdekt.');
     else{p.visited.push(k);award(100,2);note='Nieuw gebied ontdekt: '+r.name}
    }else if(t==='explore'){
     const site=SITES.find(s=>s.id===k);if(!site||peer.baseInstance!=='main'||!nearSite(pos,site))fail('Loop naar de ontdekking.');
     else if((p.expedition||=[]).includes(k))fail('Deze plaats is al ontdekt.');
     else{p.expedition.push(k);award(85,1);note=site.name+' ontdekt! +85 XP · +1 materiaal'}
    }else if(t==='mystery'){
     const site=SITES.find(s=>s.id==='oracle'),scope=peer.instance||'main';
     if(peer.baseInstance!=='main'||!nearSite(pos,site,5))fail('Ga naar het stille observatorium.');
     else{if(this.world.mysteryDay!==day){this.world.mysteryDay=day;this.world.mystery={}}const scopes=this.world.mystery||={};if(!Object.hasOwn(scopes,scope)&&Object.keys(scopes).length>=256)fail('Probeer morgen opnieuw.');
      else{const m=scopes[scope]||={};if(Object.keys(m).length>=4)fail('Mysterie vandaag opgelost.');else if(m[code])fail('Je zegel is al geplaatst.');else{m[code]=true;award(90,2);note=Object.keys(m).length>=4?'Het gezamenlijke mysterie is opgelost!':'Sterrenzegel geactiveerd · '+Object.keys(m).length+'/4 spelers'}}}
    }else if(t==='worldBusiness'){
     const scope=peer.instance||'main',q=(this.world.constructions||[]).find(q=>q.id===k&&q.scope===scope&&['shop','cafe','stall'].includes(kindOf(q,ITEMS)));
     if(!q||peer.baseInstance!=='main'||!near(pos,q,3))fail('Loop naar de toonbank.');
     else if(p.businessDay===day)fail('Je hebt vandaag al een zaak bezocht.');
     else{p.businessDay=day;award(25);note=kindOf(q,ITEMS)==='cafe'?'Thee geserveerd · +25 XP':'Winkel bezocht · +25 XP'}
    }else if(['worldBuild','worldMove','worldRemove','worldUndo','worldToggle'].includes(t)){
     const all=this.world.constructions??=([]),scope=peer.instance||'main',list=all.filter(q=>q.scope===scope),mine=list.filter(q=>q.owner===code);
     const old=t==='worldBuild'?null:t==='worldUndo'?mine.at(-1):mine.find(q=>q.id===k),piece={id:old?.id||crypto.randomUUID(),owner:code,scope,item:t==='worldMove'?old?.item:a.item,x:a.x,z:a.z,rot:a.rot,on:old?.on===true,plantedAt:old?.plantedAt||0};
     const collisionPlayers=[pos,...peers.filter(q=>q.account?.code!==code&&q.position&&!q.account?.restricted&&(q.instance||'main')===scope&&now-q.seen<16000).map(q=>q.position)];
     const playerInside=q=>{const r=q&&worldRect(q,ITEMS);return !!r&&collisionPlayers.some(v=>hit(r,{x:v.x,z:v.z,w:.65,d:.65}))};
     const def=definition(piece.item,ITEMS),occupied=!!old&&(isHouse(old,ITEMS)&&list.some(q=>q!==old&&withinHouse(q,old,ITEMS))||list.some(q=>kindOf(q,ITEMS)==='roof'&&supports(q,list,ITEMS)&&!supports(q,list.filter(v=>v!==old),ITEMS)));
     if(peer.baseInstance!=='main'||realmAt(pos.x,pos.z))fail('Bouw op het hoofdeiland.');
     else if(t==='worldToggle'){if(!old||!near(pos,old,5)||!togglable(old,ITEMS))fail('Loop naar je eigen schakelaar.');else{const kind=kindOf(old,ITEMS);if(['farm','orchard'].includes(kind)){if(!old.on){old.on=true;old.plantedAt=now;note='Geplant · oogst na 60 seconden.'}else if(now-(old.plantedAt||now)<60000)fail('De gewassen groeien nog.');else if(now-(p.lastHarvest||0)<8000)fail('Wacht even tussen oogsten.');else{old.on=false;old.plantedAt=0;p.lastHarvest=now;award(12,1);note='Oogst verzameld · +1 materiaal · +12 XP'}}else if(old.on&&['door','fenceGate'].includes(kind)&&playerInside(old))fail('De doorgang is bezet.');else{old.on=!old.on;note=kind==='manorCastle'?(old.on?'Geheime deur open.':'Geheime deur dicht.'):(old.on?'Geactiveerd.':'Uitgeschakeld.')}}}
     else if(t==='worldBuild'||t==='worldMove'){
      const r=worldRect(piece,ITEMS),others=list.filter(q=>q!==old);
      if(t==='worldMove'&&(!old||!near(pos,old,9)||occupied||(isHouse(old,ITEMS)&&playerInside(old))))fail('Maak het huis eerst leeg of loop dichterbij.');
      else if(!def||!near(pos,piece,9)||!validWorld(piece,others,ITEMS,code)||(kindOf(piece,ITEMS)!=='roof'&&playerInside(piece))||(t==='worldBuild'&&(all.length>=1200||list.length>=180||mine.length>=72)))fail('Plaats niet vrij, buiten bouwgrond of bouwlimiet bereikt.');
      else if(def.ownerOnly&&(peer.account.role!=='owner'||peer.account.restricted))fail('Exclusief voor de owner.');
      else if(t==='worldBuild'&&def.sku&&!peer.marketOwned?.has(def.sku))fail('Koop dit bouwplan eerst in het Woonatelier.');
      else if(t==='worldBuild'&&p.materials<def.cost)fail('Niet genoeg materialen.');
      else{if(old&&t==='worldMove')all[all.indexOf(old)]=piece;else{all.push(piece);p.materials-=def.cost}note=def.name+' geplaatst.'}
     }else if(!old||!near(pos,old,9)||occupied||(isHouse(old,ITEMS)&&playerInside(old)))fail('Niet beschikbaar: loop dichterbij of maak het huis leeg.');
     else{all.splice(all.indexOf(old),1);p.materials=bounded(p.materials+definition(old.item,ITEMS).cost,10000);note='Object verwijderd.'}
    }else if(t==='build'){
     const piece={x:a.x,z:a.z,item:a.item,rot:a.rot,id:ack};const def=ITEMS[piece.item];
     if(!p.home||realmAt(pos.x,pos.z)?.id!=='home'||!near(pos,piece,8))fail('Ga naar je bouwtuin.');
     else if(p.builds.length>=60||!validPiece(piece,p.builds)||(()=>{let r=pieceRect(piece);return r&&Math.abs(pos.x-r.x)<r.w/2+.4&&Math.abs(pos.z-r.z)<r.d/2+.4})())fail('Bezet, buiten de bouwgrens of ongeldige plaatsing.');
     else if(p.materials<def.cost)fail('Onvoldoende materialen.');
     else{p.materials-=def.cost;p.builds.push(piece);note=def.name+' gebouwd.'}
    }else if(t==='removeBuild'){
     const idx=p.builds.findIndex(q=>q.id===a.key),q=p.builds[idx];
     if(!p.home||realmAt(pos.x,pos.z)?.id!=='home'||!q||!near(pos,q,8))fail('Ga dichter bij het object.');
     else{p.builds.splice(idx,1);p.materials=bounded(p.materials+ITEMS[q.item].cost,10000);note='Object verwijderd.'}
    }else if(t==='moveBuild'){
     const idx=p.builds.findIndex(q=>q.id===a.key),q=p.builds[idx],piece=q&&{...q,x:a.x,z:a.z,rot:a.rot};
     if(!p.home||realmAt(pos.x,pos.z)?.id!=='home'||!q||!near(pos,q,8)||!near(pos,piece,8)||!validPiece(piece,p.builds.filter((_,i)=>i!==idx))||(()=>{let r=pieceRect(piece);return Math.abs(pos.x-r.x)<r.w/2+.4&&Math.abs(pos.z-r.z)<r.d/2+.4})())fail('Ongeldige verplaatsing.');
     else{p.builds[idx]=piece;note='Object verplaatst.'}
    }else if(t==='undoBuild'){
     const last=p.builds.at(-1);if(!p.home||realmAt(pos.x,pos.z)?.id!=='home'||!last)fail('Geen bouwactie om ongedaan te maken.');
     else{p.builds.pop();p.materials=bounded(p.materials+ITEMS[last.item].cost,10000);note='Laatste bouwactie ongedaan gemaakt.'}
    }else if(t==='castleUpgrade'){
     const guild=this.guilds[p.guild],n=guild?.castle||0,cost=[5,10,15][n];
     if(!guild||realmAt(pos.x,pos.z)?.id!=='castle')fail('Ga naar je gildeburcht.');
     else if(n>=3)fail('De burcht is voltooid.');
     else if(p.materials<cost)fail('Je hebt '+cost+' materialen nodig.');
     else{p.materials-=cost;guild.castle=n+1;award(80);note='Gildeburcht niveau '+guild.castle+'/3'}
    }else if(t==='temple'){
     if(!temple||!near(pos,temple,6))fail('Ga naar de tempel om het zegel te openen.');
     else if(p.temples.includes(k))fail('Dit zegel is al verzameld.');
     else if(!p.npcs.includes('mira'))fail('Praat eerst met Mira bij het startgebied.');
     else if(a.answer!==temple.answer)fail('De rune blijft gesloten. Probeer opnieuw.');
     else{p.temples.push(k);award(180,3);note='Zegel ontwaakt! +180 XP · +3 materialen'}
    }else if(t==='npc'){
     if(!npc||!near(pos,npc))fail('Loop eerst naar dit personage.');
     else if(k==='lyra'&&p.temples.length===7&&!p.finished){p.finished=true;award(500,8);note='De Zeven Zegels voltooid! +500 XP'}
     else if(!p.npcs.includes(k)){p.npcs.push(k);award(60,2);note=npc.lore+' (+60 XP)'}else note=npc.lore;
    }else if(t==='treasure'){
     if(!treasure||!near(pos,treasure,3))fail('Zoek het reliek in de wereld.');
     else if(p.treasures.includes(k))fail('Dit reliek is al verzameld.');
     else{p.treasures.push(k);award(90,2);note=treasure.name+' gevonden! +90 XP'}
    }else if(t==='cast'){
     if(!near(pos,s.fish,4))fail('Ga naar de vissteiger.');
     else if(p.cast&&now-p.cast<15000)fail('Je lijn ligt al in het water.');
     else{p.cast=now;note='Lijn uitgeworpen. Haal in tussen 3 en 15 seconden.'}
    }else if(t==='reel'){
     if(!near(pos,s.fish,4))fail('Blijf bij de vissteiger.');
     else if(!p.cast)fail('Werp eerst je lijn uit.');
     else if(now-p.cast<3000)fail('Nog even wachten…');
     else if(now-p.cast>15000){p.cast=0;fail('De vis is weg. Werp opnieuw uit.')}
     else{p.cast=0;p.fish++;award(35,1);note='Vis gevangen! +35 XP · +1 materiaal'}
    }else if(t==='plant'){
     if(!near(pos,s.garden,4))fail('Ga naar de tuin.');
     else if(p.garden)fail('Je zaadje groeit al.');
     else if(p.materials<1)fail('Je hebt 1 materiaal nodig.');
     else{p.materials--;p.garden=now+45000;note='Geplant! Na 45 seconden kun je oogsten.'}
    }else if(t==='harvest'){
     if(!near(pos,s.garden,4)||!p.garden)fail('Plant eerst iets in de tuin.');
     else if(now<p.garden)fail('Je plant is nog niet klaar.');
     else{p.garden=0;award(80,4);note='Oogst binnen! +80 XP · +4 materialen'}
    }else if(t==='house'){
     let cost=[3,6,10][p.home];
     if(!near(pos,s.home))fail('Ga naar je woonkavel.');
     else if(p.home>=3)fail('Je huis is volledig verbeterd.');
     else if(p.materials<cost)fail('Je hebt '+cost+' materialen nodig.');
     else{p.materials-=cost;p.home++;award(60);note='Woonkavel ontwikkeld · niveau '+p.home}
    }else if(t==='style'){
     if(p.home&&near(pos,s.home)&&Number.isInteger(a.style)&&a.style>=0&&a.style<DATA.styles.length){p.style=a.style;note='Woonstijl aangepast.'}else fail('Bouw eerst een huis op je kavel.');
    }else if(t==='furnish'){
     const slot=a.slot,item=a.item,def=Number.isInteger(item)?DATA.furnishings[item]:null;
     if(!p.home||!near(pos,s.home))fail('Ga naar je eigen woonkavel.');
     else if(!Number.isInteger(slot)||slot<0||slot>=4||!def)fail('Ongeldige bouwplaats of decoratie.');
     else if(Object.hasOwn(p.furniture,slot))fail('Deze bouwplaats is bezet. Verwijder eerst de decoratie.');
     else if(p.materials<def.cost)fail('Niet genoeg materialen.');
     else{p.materials-=def.cost;p.furniture[slot]=item;award(0);note=def.name+' geplaatst.'}
    }else if(t==='unfurnish'){
     if(p.home&&near(pos,s.home)&&Number.isInteger(a.slot)&&Object.hasOwn(p.furniture,a.slot)){delete p.furniture[a.slot];note='Bouwplaats vrijgemaakt.'}else fail('Geen decoratie om te verwijderen.');
    }else if(t==='daily'){
     if(p.daily.claimed||p.daily.types.length<3)fail('Voltooi vandaag drie verschillende activiteiten.');
     else{p.daily.claimed=true;award(120,3);note='Daguitdaging voltooid! +120 XP · +3 materialen'}
    }else if(t==='village'){
     if(!near(pos,s.village))fail('Ga naar het dorpsplein.');
     else if(p.materials<2)fail('Je hebt 2 materialen nodig.');
     else if(this.world.village>=60)fail('Het dorp is volledig uitgebouwd.');
     else{p.materials-=2;this.world.village=Math.min(60,this.world.village+2);award(40);note='Bijdrage aan het gezamenlijke dorp!'}
    }else if(t==='event'){
     const c=this.world.contributions,own=c[code]||0,total=Object.values(c).reduce((a,b)=>a+b,0);
     if(!near(pos,s.event,6))fail('Ga naar het lichtaltaar.');
     else if(total>=6&&Object.keys(c).length>=2)fail('Het wereldritueel is vandaag voltooid.');
     else if(own>=3)fail('Je hebt vandaag drie keer bijgedragen.');
     else if(p.materials<1)fail('Je hebt 1 materiaal nodig.');
     else{p.materials--;c[code]=own+1;award(50);note=Object.values(c).reduce((a,b)=>a+b,0)>=6&&Object.keys(c).length>=2?'Samen het wereldritueel voltooid!':'Lichtbijdrage ontvangen!'}
    }else if(t==='guildCreate'){
     if(p.guild)fail('Verlaat eerst je huidige gilde.');
     else if(!Number.isInteger(a.name)||!DATA.guildNames[a.name]||Object.keys(this.guilds).length>=500)fail('Kies een geldige gildenaam.');
     else{let invite;do{invite=Array.from(crypto.getRandomValues(new Uint8Array(4)),x=>x.toString(16).padStart(2,'0')).join('').toUpperCase()}while(this.guilds[invite]);this.guilds[invite]={name:a.name,members:[code],owner:code};p.guild=invite;note='Gilde opgericht. Deel de uitnodigingscode met bekenden.'}
    }else if(t==='guildJoin'){
     const g=typeof k==='string'&&/^[A-F0-9]{8}$/.test(k)?this.guilds[k]:null;
     if(p.guild||!g||g.members.length>=12||g.members.some(m=>peer.blocks?.has(m)||peers.some(q=>q.account.code===m&&q.blocks?.has(code))))fail('Gilde niet beschikbaar.');
     else{g.members.push(code);p.guild=k;note='Gilde verbonden.'}
    }else if(t==='guildAlliance'){
     const g=this.guilds[p.guild],other=typeof k==='string'&&/^[A-F0-9]{8}$/.test(k)?this.guilds[k]:null;
     if(!g||g.owner!==code||!other||p.guild===k||g.members.some(m=>peer.blocks?.has(m))||other.members.some(m=>peer.blocks?.has(m)||peers.some(q=>q.account.code===m&&q.blocks?.has(code))))fail('Alleen de gildeleider kan een veilige alliantie voorstellen.');
     else if((g.allies||[]).includes(k))fail('Al verbonden.');
     else if((g.allies||[]).length>=6||(other.allies||[]).length>=6)fail('Maximaal zes verbonden gilden.');
     else if((other.allianceRequests||[]).includes(p.guild)){g.allies=[...(g.allies||[]),k];other.allies=[...(other.allies||[]),p.guild];other.allianceRequests=other.allianceRequests.filter(v=>v!==p.guild);g.allianceRequests=(g.allianceRequests||[]).filter(v=>v!==k);note='Alliantie gevormd!'}
     else if((g.allianceRequests||[]).length>=6)fail('Te veel open verzoeken.');
     else{g.allianceRequests=[...new Set([...(g.allianceRequests||[]),k])];note='Voorstel verstuurd · andere gildeleider moet jouw code bevestigen.'}
    }else if(t==='guildUnally'){
     const g=this.guilds[p.guild],other=typeof k==='string'&&/^[A-F0-9]{8}$/.test(k)?this.guilds[k]:null;
     if(!g||g.owner!==code||!other)fail('Alleen de leider kan de alliantie wijzigen.');else{g.allies=(g.allies||[]).filter(v=>v!==k);g.allianceRequests=(g.allianceRequests||[]).filter(v=>v!==k);other.allies=(other.allies||[]).filter(v=>v!==p.guild);other.allianceRequests=(other.allianceRequests||[]).filter(v=>v!==p.guild);note='Alliantie beëindigd.'}
    }else if(t==='guildExpedition'){
     const g=this.guilds[p.guild],site=SITES.find(s=>s.id==='oracle'),partner=g&&peers.find(q=>q.account.code!==code&&q.position&&q.instance===peer.instance&&now-q.seen<4500&&!q.account.restricted&&!peer.blocks?.has(q.account.code)&&!q.blocks?.has(code)&&near(q.position,site,6)&&[p.guild,...(g.allies||[])].includes(this.get(q.account.code).guild));
     if(!g||peer.baseInstance!=='main'||!near(pos,site,6)||!partner)fail('Kom samen met een gildegenoot naar het observatorium.');
     else if(p.guildExpeditionDay===day)fail('De expeditie is vandaag al voltooid.');
     else{p.guildExpeditionDay=day;award(140,3);note='Gilde-expeditie voltooid · +140 XP · +3 materialen'}
    }else if(t==='guildLeave'){
     const g=this.guilds[p.guild];if(g){g.members=g.members.filter(x=>x!==code);if(!g.members.length)delete this.guilds[p.guild];else if(g.owner===code)g.owner=g.members[0]}p.guild=null;note='Gilde verlaten.';
    }else fail('Onbekende actie.');
    p.acks.push({id:ack,note});p.acks=p.acks.slice(-24)
   }
  }
  const g=this.guilds[p.guild];const contributions=this.world.contributions,total=Object.values(contributions).reduce((a,b)=>a+b,0),participants=Object.keys(contributions).length;
  return {ack,note,now,craft:craftState(p),xp:p.xp,level:level(p.xp),materials:p.materials,temples:p.temples,treasures:p.treasures,npcs:p.npcs,finished:p.finished,fish:p.fish,cast:p.cast,garden:p.garden,home:p.home,style:p.style,builds:p.builds,expedition:p.expedition||[],mystery:this.world.mysteryDay===day?Object.keys(this.world.mystery?.[peer.instance||'main']||{}).length:0,worldBuilds:(this.world.constructions||[]).filter(q=>q.scope===(peer.instance||'main')).map(({scope,...q})=>q),visited:p.visited,coop:p.coop,plateStatus:activePlates,season:seasonAt(now),furniture:p.furniture,daily:p.daily,village:this.world.village,event:{total,participants,own:contributions[code]||0,done:total>=6&&participants>=2},guild:g?{code:p.guild,name:DATA.guildNames[g.name],count:g.members.length,owner:g.owner===code,castle:g.castle||0,allies:(g.allies||[]).filter(k=>!!this.guilds[k]).map(k=>({code:k,name:DATA.guildNames[this.guilds[k].name]})),requests:Object.keys(this.guilds).filter(k=>(this.guilds[k].allianceRequests||[]).includes(p.guild)).slice(0,12)}:null}
 }
}
