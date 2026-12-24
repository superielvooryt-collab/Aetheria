import {HOME_ITEMS} from './market-data.mjs';
// Fixed, flat construction districts in the mainland, shared by renderer and server.
export const LOTS=[{name:'Lindehaven · weide',x:-8,z:49,w:26,d:22,y:3.1},{name:'Dennenwacht · bergterras',x:97,z:-57,w:28,d:22,y:7.5},{name:'Rietdam · oever',x:50,z:78,w:26,d:22,y:3.0},{name:'Eikenwoud · bosrand',x:-105,z:-30,w:24,d:20,y:4.5},{name:'Paarse Heide · hof',x:-36,z:72,w:26,d:22,y:4},{name:'Smaragdkust · uitzicht',x:103,z:15,w:26,d:22,y:4.2}];
// Small protected wilderness parcels outside the six town districts. Existing landmarks
// and private-world/owner validation remain authoritative on the server.
export const WILDS=[
 {name:'Vrije grond · Eikenrand',x:-91,z:-5,w:14,d:12,y:3.6},
 {name:'Vrije grond · Noordweide',x:8,z:-67,w:14,d:12,y:4.7},
 {name:'Vrije grond · Bergweide',x:45,z:-62,w:14,d:12,y:6.5},
 {name:'Vrije grond · Zilvervlakte',x:63,z:8,w:14,d:12,y:3.8},
 {name:'Vrije grond · Westweide',x:-67,z:32,w:14,d:12,y:4},
 {name:'Vrije grond · Zuiderheide',x:-17,z:102,w:14,d:12,y:3.1},
 {name:'Vrije grond · Oeverbos',x:103,z:72,w:14,d:12,y:2.8},
 {name:'Vrije grond · Dennenrand',x:65,z:-105,w:14,d:12,y:7}
];
export const ALL_LOTS=[...LOTS,...WILDS];
export const HOUSE={name:'Houten woonhuis',w:6,d:5,h:3.8,cost:2,color:'#bd986e'};
export const EXTRAS=[
 {name:'Woonhuis met verdieping en balkon',w:8,d:6,h:6.5,cost:8,color:'#bd986e',kind:'towerHouse'},
 {name:'Winkel met toonbank',w:6,d:5,h:3.8,cost:5,color:'#9ec2b1',kind:'shop'},
 {name:'Theehuis / restaurant',w:6,d:5,h:3.8,cost:5,color:'#c69e80',kind:'cafe'},
 {name:'Losse houten wand',w:4,d:.24,h:2.6,cost:2,color:'#bb9670',kind:'wall'},
 {name:'Deurwand · open/dicht',w:4,d:.24,h:2.6,cost:2,color:'#9b7553',kind:'door'},
 {name:'Raamwand · open/dicht',w:4,d:.24,h:2.6,cost:2,color:'#9dc4cb',kind:'window'},
 {name:'Los dak · vier wanden nodig',w:4.5,d:4.5,h:.6,cost:3,color:'#806550',kind:'roof'},
 {name:'Kampvuur · aan/uit',w:2,d:2,h:.7,cost:1,color:'#f5b569',kind:'fire'},
 {name:'Tuinlamp · aan/uit',w:1,d:1,h:1.75,cost:1,color:'#ffdaa1',kind:'lamp'},
 {name:'Tapijt',w:2,d:2,h:.04,cost:1,color:'#a985b6',kind:'rug'},
 {name:'Sofa',w:3,d:1,h:1,cost:3,color:'#7f9d99',kind:'sofa'},
 {name:'Servieskast',w:2,d:1,h:2,cost:3,color:'#bfa182',kind:'cupboard'},
 {name:'Tuinpergola',w:3,d:3,h:2.5,cost:3,color:'#96734a',kind:'pergola'},
 {name:'Eettafel met stoelen',w:3,d:3,h:1,cost:3,color:'#ad8b63',kind:'dining'},
 ...HOME_ITEMS,
 {name:'Kasteel met geheime kamer',w:10,d:9,h:8,cost:12,color:'#8b9290',kind:'manorCastle'},
 {name:'Boerderij · akker',w:4,d:4,h:1,cost:3,color:'#83a365',kind:'farm'},
 {name:'Boomgaard',w:4,d:4,h:3,cost:4,color:'#82a45c',kind:'orchard'},
 {name:'Marktkraam',w:3,d:2,h:2.7,cost:3,color:'#bd995d',kind:'stall'},
 {name:'Decoratieve vleugelpiano',w:2,d:2,h:1.2,cost:4,color:'#343038',kind:'grandPiano'},
 {name:'Grote wandklok',w:1,d:1,h:2.2,cost:2,color:'#83664b',kind:'clock'},
 {name:'Kristallen vitrinekast',w:2,d:1,h:2.1,cost:3,color:'#739b9d',kind:'displayCase'},
 {name:'Owner · Hemeltroon',w:2.4,d:2.2,h:2.8,cost:0,color:'#e2bf79',kind:'ownerThrone',ownerOnly:true},
 {name:'Owner · Astrale kristalspits',w:3,d:3,h:5.2,cost:0,color:'#9edff0',kind:'ownerSpire',ownerOnly:true},
 {name:'Owner · Zonsfontein',w:4,d:4,h:3,cost:0,color:'#e6cd9b',kind:'ownerFountain',ownerOnly:true},
 {name:'Owner · Koninklijk lichtmonument',w:4,d:3,h:4.7,cost:0,color:'#b7d5e0',kind:'ownerMonument',ownerOnly:true},
 {name:'Houten tuinpoort · open/dicht',w:2,d:.32,h:1.04,cost:2,color:'#987b50',kind:'fenceGate'},
 {name:'Lage natuurstenen omheining',w:2,d:.46,h:.84,cost:2,color:'#8e9185',kind:'stoneFence'}
];
export const definition=(item,items)=>!Number.isInteger(item)||item<0?undefined:item===items.length?HOUSE:item>items.length?EXTRAS[item-items.length-1]:items[item];
export const kindOf=(p,items)=>p?.item===items.length?'house':definition(p?.item,items)?.kind;
export const isHouse=(p,items)=>['house','towerHouse','shop','cafe','manorCastle'].includes(kindOf(p,items));
export const togglable=(p,items)=>['door','window','fire','lamp','manorCastle','farm','orchard','fenceGate'].includes(kindOf(p,items));
export const supports=(p,all,items)=>{let kind=q=>kindOf(q,items);return [[0,-2,0],[0,2,0],[-2,0,1],[2,0,1]].every(([dx,dz,rot])=>all.some(q=>['wall','door','window'].includes(kind(q))&&q.x===p.x+dx&&q.z===p.z+dz&&q.rot%2===rot))};
export const lotAt=(x,z,p=0)=>ALL_LOTS.find(l=>Math.abs(x-l.x)<=l.w/2+p&&Math.abs(z-l.z)<=l.d/2+p);
// Conservative visual envelope, including eaves and shop awnings. Shared by server and preview.
export const worldRect=(p,items)=>{const a=definition(p.item,items);if(!a)return null;const house=isHouse(p,items),width=a.w+(house&&a.kind!=='manorCastle'?.52:0),depth=a.d+(a.kind==='towerHouse'?1.4:['shop','cafe'].includes(a.kind)?1.65:house&&a.kind!=='manorCastle'?.52:0);return {x:p.x,z:p.z,w:p.rot%2?depth:width,d:p.rot%2?width:depth}};
const wallKind=k=>['wall','door','window'].includes(k);
const fenceKind=k=>['fence','fenceGate','stoneFence'].includes(k);
export const linearKind=(p,items)=>fenceKind(kindOf(p,items))?'fence':wallKind(kindOf(p,items))?'wall':null;
export function linearJoin(a,b,items){const group=linearKind(a,items);if(!group||group!==linearKind(b,items))return false;const d=definition(a.item,items),e=definition(b.item,items),dx=Math.abs(a.x-b.x),dz=Math.abs(a.z-b.z);
 if(a.rot%2===b.rot%2)return a.rot%2?dx===0&&dz===(d.w+e.w)/2:dz===0&&dx===(d.w+e.w)/2;
 return dx===(a.rot%2?e.w:d.w)/2&&dz===(a.rot%2?d.w:e.w)/2;
}
export function snapLinear(p,all,items,owner,max=1.5){
 const group=linearKind(p,items);if(!group)return null;let best=null,distance=max+1e-8;
 for(const other of all){if(linearKind(other,items)!==group)continue;
  const a=definition(p.item,items).w/2,b=definition(other.item,items).w/2;
  for(const sign of [-1,1]){const x=other.x+(other.rot%2?0:sign*b),z=other.z+(other.rot%2?sign*b:0);
   for(const direction of [-1,1]){const q={...p,x:x+(p.rot%2?0:direction*a),z:z+(p.rot%2?direction*a:0)},dist=Math.hypot(p.x-q.x,p.z-q.z);
    if(dist<distance&&linearJoin(q,other,items)&&validWorld(q,all,items,owner)){best=q;distance=dist}
   }
  }
 }
 return best;
}
const roofWall=(roof,wall,items)=>wallKind(kindOf(wall,items))&&[[0,-2,0],[0,2,0],[-2,0,1],[2,0,1]].some(([dx,dz,rot])=>wall.x===roof.x+dx&&wall.z===roof.z+dz&&wall.rot%2===rot);
export const hit=(a,b,p=.12)=>Math.abs(a.x-b.x)<(a.w+b.w)/2+p&&Math.abs(a.z-b.z)<(a.d+b.d)/2+p;
export function withinHouse(p,h,items){const a=worldRect(p,items),b=worldRect(h,items);if(!a||!b||isHouse(p,items)||[4,13,14,15,16].includes(p.item)||['wall','door','window','roof','pergola','farm','orchard','stall','fire','starGarden','ownerSpire','ownerFountain','ownerMonument','ownerThrone','fence','fenceGate','stoneFence'].includes(kindOf(p,items)))return false;
 const dx=p.x-h.x,dz=p.z-h.z,c=[1,0,-1,0][h.rot],s=[0,1,0,-1][h.rot],x=dx*c+dz*s,z=-dx*s+dz*c,w=h.rot%2?a.d:a.w,d=h.rot%2?a.w:a.d;
 const def=definition(h.item,items);if(houseWalls(h,items).some(w=>hit(a,w,.16)))return false;return Math.abs(x)+w/2<=def.w/2-.35&&Math.abs(z)+d/2<=def.d/2-.35&&!(Math.abs(x)<.85+w/2&&z+d/2>-.2);
}
export function validWorld(p,all,items,owner){if(!p||![p.x,p.z,p.item,p.rot].every(Number.isInteger)||p.rot<0||p.rot>3)return false;const a=worldRect(p,items),l=lotAt(p.x,p.z);if(!a||!l||Math.abs(a.x-l.x)+a.w/2>l.w/2-.2||Math.abs(a.z-l.z)+a.d/2>l.d/2-.2)return false;
 const kind=kindOf(p,items);if(kind==='roof'&&!supports(p,all,items))return false;
 return !all.some(q=>{const b=worldRect(q,items),qk=kindOf(q,items);if(!b||!hit(a,b))return false;if(kind==='roof'&&roofWall(p,q,items)&&supports(p,all,items))return false;if(qk==='roof'&&roofWall(q,p,items)&&supports(q,[...all,p],items))return false;if(linearJoin(p,q,items))return false;return !(isHouse(q,items)&&q.owner===owner&&withinHouse(p,q,items));});
}
export function houseWalls(p,items=[]){let def=definition(p.item,items)||HOUSE,w=def.w,d=def.d;const c=[1,0,-1,0][p.rot],s=[0,1,0,-1][p.rot];const walls=[[0,-d/2+.11,w,.22],[-w/2+.11,0,.22,d],[w/2-.11,0,.22,d],[-(w+1.8)/4,d/2-.11,(w-1.8)/2,.22],[(w+1.8)/4,d/2-.11,(w-1.8)/2,.22]];if(def.kind==='manorCastle'){walls.push([-2.7,-1.7,4.6,.24],[2.7,-1.7,4.6,.24]);if(!p.on)walls.push([0,-1.7,1.1,.24])}return walls.map(([x,z,w,d])=>({x:p.x+x*c-z*s,z:p.z+x*s+z*c,w:p.rot%2?d:w,d:p.rot%2?w:d}));}
