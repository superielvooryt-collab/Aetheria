// Canonical realm bounds and snap grid shared by client and server.
export const REALMS=[
 {id:'sky',name:'Hemelkroon',x:220,z:0,y:22,w:64,d:48,gate:{x:38,z:-37},exit:{x:0,z:9},color:'#7aab8f'},
 {id:'ship',name:'Wolkenhaven',x:310,z:0,y:18,w:66,d:54,gate:{x:220,z:-9},exit:{x:0,z:8},color:'#b8a980'},
 {id:'tree',name:'Het hart van Yggra',x:400,z:0,y:7,w:72,d:62,gate:{x:-48,z:25},exit:{x:0,z:10},color:'#729b66'},
 {id:'deep',name:'Kristalkoninkrijk',x:-190,z:12,y:-6,entryY:3,w:80,d:58,gate:{x:-145,z:12},exit:{x:38,z:0},color:'#526d78'},
 {id:'home',name:'Oud landhuis (archief)',x:580,z:0,y:3,w:40,d:32,gate:{x:-14,z:16},exit:{x:0,z:13},color:'#b2a080'},
 {id:'castle',name:'Gildeburcht',x:-94,z:91,y:5,w:50,d:44,gate:{x:-94,z:65},exit:{x:0,z:-19},color:'#7f9094'},
 {id:'waterfall',name:'Saffiergrot',x:190,z:59,y:-5,entryY:3,w:80,d:56,gate:{x:145,z:59},exit:{x:-38,z:0},color:'#385b69'}
];
export const ITEMS=[
 {name:'Bank',w:2,d:1,h:.8,cost:2,color:'#8b6549'},
 {name:'Lantaarn',w:1,d:1,h:1.75,cost:2,color:'#b9a268'},
 {name:'Boekenrek',w:2,d:1,h:2.1,cost:3,color:'#82644b'},
 {name:'Bloembak',w:2,d:1,h:.65,cost:1,color:'#719667'},
 {name:'Stenen muur',w:2,d:1,h:2.5,cost:3,color:'#839398'},
 {name:'Tafel',w:2,d:2,h:.95,cost:3,color:'#986c47'},
 {name:'Bed',w:2,d:3,h:1,cost:3,color:'#74999b'},
 {name:'Fauteuil',w:1,d:1,h:1,cost:2,color:'#b88d69'},
 {name:'Keukenblok',w:3,d:1,h:1,cost:4,color:'#a2ac93'},
 {name:'Kledingkast',w:2,d:1,h:2.2,cost:3,color:'#977456'},
 {name:'Open haard',w:2,d:1,h:2.2,cost:4,color:'#95897f'},
 {name:'Werkbank',w:2,d:1,h:1,cost:2,color:'#8b6947'},
 {name:'Piano',w:2,d:1,h:1.2,cost:4,color:'#473c38'},
 {name:'Houten muur',w:2,d:1,h:2.6,cost:2,color:'#b49167'},
 {name:'Raamwand',w:2,d:1,h:2.6,cost:3,color:'#a9c5bf'},
 {name:'Houten hek',w:2,d:.24,h:1.04,cost:1,color:'#8e7855',kind:'fence'},
 {name:'Fontein',w:2,d:2,h:1.5,cost:4,color:'#729baf'},
 {name:'Plant',w:1,d:1,h:1.2,cost:1,color:'#648b50'}
];
export const realmAt=(x,z)=>REALMS.find(r=>Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2)||null;
export const isLandRealm=r=>r?.id==='castle';
export const isCave=r=>r?.id==='deep'||r?.id==='waterfall';
export const caveMouth=r=>({x:r.x-Math.sign(r.x)*r.w/2,z:r.z});
export const caveDepth=(r,x)=>Math.sign(r.x)*(x-caveMouth(r).x);
export const realmFloor=(r,x,z)=>!isCave(r)?r.y:Math.abs(z-r.z)<2.7?r.y+(r.entryY-r.y)*Math.max(0,1-caveDepth(r,x)/24):r.y;
export const cavePass=(r,x,z)=>!isCave(r)||caveDepth(r,x)>=24||Math.abs(z-r.z)<2.12;
export const caveApproach=(x,z)=>REALMS.find(r=>isCave(r)&&Math.sign(x)===Math.sign(r.x)&&Math.abs(x)>=77&&Math.abs(x)<=150&&Math.abs(z-r.z)<5);
export const near=(a,b,r=3)=>a&&b&&Math.hypot(a.x-b.x,a.z-b.z)<=r;
export const seasonAt=now=>((Math.floor(now/86400000)%28+28)%28/7)|0;
export const SEASONS=['Lente','Zomer','Herfst','Winter'];
export const bounds=(r,x,z,p=.42)=>(isLandRealm(r)&&Math.abs(x-r.x)<=r.w/2||Math.abs(x-r.x)<=r.w/2-p||isCave(r)&&Math.abs(x-caveMouth(r).x)<=p+1e-6&&Math.abs(z-r.z)<2.05)&&Math.abs(z-r.z)<=r.d/2-(isLandRealm(r)?0:p);
export const plate=(t,i)=>({x:t.x+(i===0?-3.8:3.8),z:t.z+3.4});
export function pieceRect(p){const i=ITEMS[p.item];if(!i)return null;return {x:p.x,z:p.z,w:p.rot%2?i.d:i.w,d:p.rot%2?i.w:i.d}}
export const overlap=(a,b,pad=.15)=>Math.abs(a.x-b.x)<(a.w+b.w)/2+pad&&Math.abs(a.z-b.z)<(a.d+b.d)/2+pad;
// The courtyard is an open, flat, editable area. Keep main doorway and paths free.
export function validPiece(p,all=[]){
 if(!p||![p.x,p.z,p.item,p.rot].every(Number.isInteger)||p.rot<0||p.rot>3||!ITEMS[p.item])return false;
 const a=pieceRect(p);const within=(l,r,b,t)=>a.x-a.w/2>=l&&a.x+a.w/2<=r&&a.z-a.d/2>=b&&a.z+a.d/2<=t;
 // Two rooms, garden, and permanent unbuildable corridor/doorways.
 const inside=within(568,579,-8.5,-2.5)||within(568,579,.5,6.5);
 if(!inside&&!within(584,598,-12,12))return false;
 if(inside&&[15,16].includes(p.item))return false;
 return !all.some(q=>overlap(a,pieceRect(q))&&!(ITEMS[p.item]?.kind==='fence'&&ITEMS[q.item]?.kind==='fence'&&((p.rot%2===q.rot%2&&(p.rot%2?Math.abs(p.z-q.z)===2&&p.x===q.x:Math.abs(p.x-q.x)===2&&p.z===q.z))||(p.rot%2!==q.rot%2&&Math.abs(p.x-q.x)===1&&Math.abs(p.z-q.z)===1))));
}
export const safeRealmAccess=(r,p)=>!r||r.id==='home'?(r?!!p?.home:true):r.id==='castle'?!!p?.guild:true;
export function instanceKey(r,p,code){return r?.id==='home'?'home:'+code:r?.id==='castle'?'castle:'+p.guild:r?.id||'main'}
