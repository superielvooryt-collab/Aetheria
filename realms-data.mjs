// Canonical realm bounds and snap grid shared by client and server.
export const REALMS=[
 {id:'sky',name:'Hemelkroon',x:220,z:0,y:22,w:28,d:24,gate:{x:38,z:-37},exit:{x:0,z:9},color:'#7aab8f'},
 {id:'ship',name:'Wolkenhaven',x:310,z:0,y:18,w:30,d:22,gate:{x:220,z:-9},exit:{x:0,z:8},color:'#b8a980'},
 {id:'tree',name:'Het hart van Yggra',x:400,z:0,y:7,w:30,d:26,gate:{x:-48,z:25},exit:{x:0,z:10},color:'#729b66'},
 {id:'deep',name:'Kristalkoninkrijk',x:490,z:0,y:-9,w:34,d:28,gate:{x:-40,z:12},exit:{x:0,z:11},color:'#526d78'},
 {id:'home',name:'Jouw landhuis',x:580,z:0,y:3,w:40,d:32,gate:{x:-14,z:16},exit:{x:0,z:13},color:'#b2a080'},
 {id:'castle',name:'Gildeburcht',x:670,z:0,y:4,w:36,d:30,gate:{x:0,z:-28},exit:{x:0,z:12},color:'#7f9094'}
];
export const ITEMS=[
 {name:'Bank',w:2,d:1,h:.8,cost:2,color:'#8b6549'},
 {name:'Lantaarn',w:1,d:1,h:1.75,cost:2,color:'#b9a268'},
 {name:'Boekenrek',w:2,d:1,h:2.1,cost:3,color:'#82644b'},
 {name:'Bloembak',w:2,d:1,h:.65,cost:1,color:'#719667'},
 {name:'Stenen muur',w:2,d:1,h:2.5,cost:3,color:'#839398'},
 {name:'Tafel',w:2,d:2,h:.95,cost:3,color:'#986c47'}
];
export const realmAt=(x,z)=>REALMS.find(r=>Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2)||null;
export const near=(a,b,r=3)=>a&&b&&Math.hypot(a.x-b.x,a.z-b.z)<=r;
export const seasonAt=now=>((Math.floor(now/86400000)%28+28)%28/7)|0;
export const SEASONS=['Lente','Zomer','Herfst','Winter'];
export const bounds=(r,x,z,p=.42)=>Math.abs(x-r.x)<=r.w/2-p&&Math.abs(z-r.z)<=r.d/2-p;
export const plate=(t,i)=>({x:t.x+(i===0?-3.8:3.8),z:t.z+3.4});
export function pieceRect(p){const i=ITEMS[p.item];if(!i)return null;return {x:p.x,z:p.z,w:p.rot%2?i.d:i.w,d:p.rot%2?i.w:i.d}}
export const overlap=(a,b,pad=.15)=>Math.abs(a.x-b.x)<(a.w+b.w)/2+pad&&Math.abs(a.z-b.z)<(a.d+b.d)/2+pad;
// The courtyard is an open, flat, editable area. Keep main doorway and paths free.
export function validPiece(p,all=[]){
 if(!p||![p.x,p.z,p.item,p.rot].every(Number.isInteger)||p.rot<0||p.rot>3||!ITEMS[p.item])return false;
 const a=pieceRect(p);if(a.x-a.w/2<584||a.x+a.w/2>598||a.z-a.d/2< -12||a.z+a.d/2>12)return false;
 return !all.some(q=>overlap(a,pieceRect(q)));
}
export const safeRealmAccess=(r,p)=>!r||r.id==='home'?(r?!!p?.home:true):r.id==='castle'?!!p?.guild:true;
export function instanceKey(r,p,code){return r?.id==='home'?'home:'+code:r?.id==='castle'?'castle:'+p.guild:r?.id||'main'}
