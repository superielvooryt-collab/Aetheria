'use strict';
window.AetheriaFrontier=(()=>{
const C=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2;
const islands=[{x:97,z:29,r:8,name:'Smaragdeiland'},{x:-94,z:35,r:7,name:'Maanrif'}];
const cave={x:-40,z:8},climb={x:24,z:-3},portals=[{x:3,z:-22,tx:97,tz:29,name:'Smaragdeiland'},{x:97,z:29,tx:3,tz:-22,name:'Centraal eiland'},{x:-40,z:8,tx:-94,tz:35,name:'Maanrif'},{x:-94,z:35,tx:-40,tz:8,name:'Kristalgrot'}];
const routes={race:{name:'Emerald Sprint',points:[[4,14],[1,6],[-4,-3],[3,-12],[4,-23]],limit:100},parkour:{name:'Sky Steps',points:[[24,-6],[24,-3],[24,0],[24,3],[24,6]],limit:95}};
function terrain(x,z,h){for(const i of islands){let d=Math.hypot(x-i.x,z-i.z)/i.r; if(d<1.6){let v=.25+3.1*Math.exp(-d*d*3)-.7*Math.max(0,d-.78);h=Math.max(h,v)}}return h}
function water(x,z,h,l){if(l.onDock(x,z))return null;if(l.distance(x,z)<1.23&&h<l.lake.y-.15)return l.lake.y;if(h<.24&&Math.abs(x)<106&&Math.abs(z)<94)return .38;return null}
function surface(x,z,h){for(let j=0;j<5;j++){let zz=-6+j*3;if(Math.abs(x-climb.x)<1.05&&Math.abs(z-zz)<1.08)return Math.max(h,h+.28+j*.36)}return h}
function allowed(x,z,h,l,shape){return Math.abs(x)<106&&Math.abs(z)<94&&(shape<.98||water(x,z,h,l)!==null||islands.some(i=>Math.hypot(x-i.x,z-i.z)<i.r*1.25))}
function climbable(p){return Math.abs(p.x-climb.x)<1.1&&Math.abs(p.z-climb.z)<1.3}
function portal(p){return portals.find(q=>Math.hypot(p.x-q.x,p.z-q.z)<2.7)}
let race=null,api=null;
function attach(a){api=a;const $=id=>document.getElementById(id);$('frontierRace').onclick=()=>start('race');$('frontierParkour').onclick=()=>start('parkour');$('frontierStop').onclick=()=>{race=null;$('frontierHud').hidden=true};$('frontierCave').onclick=()=>a.travel(-40,11);$('frontierLake').onclick=()=>a.travel(5,12);$('frontierPortal').onclick=()=>a.travel(3,-19)}
function start(id){let q=routes[id];if(!q||!api)return;api.travel(...q.points[0]);race={id,n:1,start:performance.now()};document.getElementById('frontierHud').hidden=false;document.getElementById('adventurePanel').classList.remove('show');api.notify(q.name+' gestart! Volg de lichtpoorten.')}
function tick(p,now){if(!race)return;let r=routes[race.id],t=(now-race.start)/1000,pt=r.points[race.n];let h=document.getElementById('frontierHud');if(t>r.limit){h.hidden=true;race=null;api.notify('Tijd voorbij – probeer opnieuw');return}if(Math.hypot(p.x-pt[0],p.z-pt[1])<1.5&&(! (race.id==='parkour')||p.y>=api.height(...pt)-.12)){race.n++;if(race.n>=r.points.length){let k='aetheria-best-'+race.id,b=Infinity;try{b=Number(localStorage.getItem(k))||Infinity;if(t<b)localStorage.setItem(k,t.toFixed(2))}catch{}api.notify(r.name+' voltooid in '+t.toFixed(1)+'s'+(t<b?' · nieuw persoonlijk record!':''));race=null;h.hidden=true;return}}h.textContent=r.name+' · '+race.n+'/'+(r.points.length-1)+' · '+t.toFixed(1)+'s'}
function target(){return race?routes[race.id].points[race.n]:null}
function build({decor,height,box,prism,crystal,face}){for(const i of islands){let y=height(i.x,i.z);prism(decor,i.x,y-.25,i.z,1.8,.29,12,'#637d79');crystal(decor,i.x+2,height(i.x+2,i.z)+1,i.z,.37,.75,0,'#a8f4e2')}
for(let j=0;j<5;j++){let z=-6+j*3,y=height(24,z),h=.28+j*.36;box(decor,24,y-.10,z,2.1,h+.1,2.1,'#667d87');box(decor,24,y+h-.05,z,2.12,.05,2.12,'#b1cbc5')}
for(let j=0;j<9;j++){let z=cave.z-5+j*.75;for(let s of [-1,1]){let x=cave.x+s*2.7,y=height(x,z);prism(decor,x,y-.15,z,1.35,3.8,7,'#40535b',j*.7,.9);crystal(decor,x-s*.85,y+1,z,.16,.42,j*.3,'#7ae8f0')}let y=Math.max(height(cave.x-2.7,z),height(cave.x+2.7,z));box(decor,cave.x,y+3.05,z,5.6,.9,.95,'#43565e')}
for(let p of portals){let y=height(p.x,p.z);for(let j=0;j<12;j++){let a=j*TAU/12;crystal(decor,p.x+Math.cos(a)*1.6,y+1.9+Math.sin(a)*1.6,p.z,.12,.19,a,'#9bdbff')}}
}
function draw(ctx,project,G,t,p){for(const q of portals){let a=project([q.x,G.height(q.x,q.z)+1.85,q.z]);if(!a||a[2]<.6||a[2]>85)continue;let r=C(380/a[2],4,120),g=ctx.createRadialGradient(a[0],a[1],0,a[0],a[1],r);g.addColorStop(0,'#a6d9fcaa');g.addColorStop(.6,'#5274c966');g.addColorStop(1,'#a3ebff00');ctx.fillStyle=g;ctx.fillRect(a[0]-r,a[1]-r,r*2,r*2);ctx.strokeStyle='#a5dfff';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(a[0],a[1],r*.55,r,0,0,TAU);ctx.stroke()}
let q=target();if(q){let a=project([q[0],G.walkHeight(...q)+1.3,q[1]]);if(a&&a[2]>.5){let r=C(210/a[2],6,90);ctx.strokeStyle='#ffe0a2';ctx.lineWidth=3;ctx.beginPath();ctx.arc(a[0],a[1],r,0,TAU);ctx.stroke()}}
if(p.swimming){ctx.fillStyle=p.diving?'#064a7650':'#3e94ad12';ctx.fillRect(0,0,innerWidth,innerHeight)}
}
function create(T,G,scene){const group=new T.Group();scene.add(group);const rings=[];for(let p of portals){let g=new T.Group();g.position.set(p.x,G.height(p.x,p.z)+1.85,p.z);group.add(g);let mat=new T.MeshStandardMaterial({color:0x9fd9ff,emissive:0x4d95ff,emissiveIntensity:1.9,metalness:.45,roughness:.27});let ring=new T.Mesh(new T.TorusGeometry(1.6,.085,10,64),mat);g.add(ring);let inner=new T.Mesh(new T.TorusGeometry(1.39,.035,8,48),mat);g.add(inner);rings.push({g,inner})}
const lake=G.landscape.lake,fish=[];for(let i=0;i<30;i++){const g=new T.Group(),mat=new T.MeshStandardMaterial({color:[0xadc9a6,0xcba363,0x719cb8][i%3],metalness:.25,roughness:.43}),body=new T.Mesh(new T.SphereGeometry(1,12,8),mat);body.scale.set(.09,.13,.31);g.add(body);const tail=new T.Mesh(new T.ConeGeometry(.15,.23,3),mat);tail.rotation.x=-Math.PI/2;tail.position.z=-.31;g.add(tail);scene.add(g);fish.push({g,tail})}
const falls=new T.Group();falls.position.set(-75,G.height(-75,-38),-36.1);scene.add(falls);const drops=[];for(let i=0;i<40;i++){let d=new T.Mesh(new T.SphereGeometry(1,6,4),new T.MeshBasicMaterial({color:0xc2edff,transparent:true,opacity:.63}));d.scale.set(.04,.26,.04);falls.add(d);drops.push(d)}
const raceRing=new T.Mesh(new T.TorusGeometry(1.2,.07,8,32),new T.MeshBasicMaterial({color:0xffe6a3}));scene.add(raceRing);
return {update(s){const t=s.clock,tar=target();raceRing.visible=!!tar;if(tar){raceRing.position.set(tar[0],G.walkHeight(...tar)+1.25,tar[1]);raceRing.rotation.y=t*.27}rings.forEach(({g,inner},i)=>{g.rotation.y=t*.17+i;inner.rotation.z=t*.65;inner.rotation.y=Math.sin(t*.8)*.35});fish.forEach(({g,tail},i)=>{let a=t*.3+i*2.4,r=.17+(i%6)*.105,x=lake.x+Math.cos(a)*lake.rx*r,z=lake.z+Math.sin(a)*lake.rz*r,y=G.height(x,z)+.19+.12*Math.sin(t+i);g.visible=Math.hypot(x-s.player.x,z-s.player.z)<26&&y<lake.y-.10;g.position.set(x,y,z);g.rotation.y=-a;tail.rotation.y=Math.sin(t*7+i)*.45});falls.visible=Math.hypot(s.player.x+75,s.player.z+38)<45;drops.forEach((d,i)=>d.position.set((i%8-3.5)*.24,5.7-((t*1.5+i*.087)%1)*5.7,.1*Math.sin(i+t)));}}
}
return {islands,cave,climb,portals,routes,terrain,water,surface,allowed,climbable,portal,attach,tick,target,build,draw,create}
})();
