// Fixed, flat construction districts in the mainland, shared by renderer and server.
export const LOTS=[{name:'Lindehaven · weide',x:-8,z:49,w:20,d:18,y:3.1},{name:'Dennenwacht · bergterras',x:97,z:-57,w:20,d:18,y:7.5},{name:'Rietdam · oever',x:50,z:78,w:20,d:18,y:3.0}];
export const HOUSE={name:'Houten woonhuis',w:6,d:5,h:3.8,cost:2,color:'#bd986e'};
export const lotAt=(x,z,p=0)=>LOTS.find(l=>Math.abs(x-l.x)<=l.w/2+p&&Math.abs(z-l.z)<=l.d/2+p);
export const worldRect=(p,items)=>{const a=p.item===items.length?HOUSE:items[p.item];return a?{x:p.x,z:p.z,w:p.rot%2?a.d:a.w,d:p.rot%2?a.w:a.d}:null};
export const hit=(a,b,p=.12)=>Math.abs(a.x-b.x)<(a.w+b.w)/2+p&&Math.abs(a.z-b.z)<(a.d+b.d)/2+p;
export function withinHouse(p,h,items){const a=worldRect(p,items),b=worldRect(h,items);if(!a||!b||p.item===items.length||[4,13,14,15,16].includes(p.item))return false;
 const dx=p.x-h.x,dz=p.z-h.z,c=[1,0,-1,0][h.rot],s=[0,1,0,-1][h.rot],x=dx*c+dz*s,z=-dx*s+dz*c,w=h.rot%2?a.d:a.w,d=h.rot%2?a.w:a.d;
 return Math.abs(x)+w/2<=2.65&&Math.abs(z)+d/2<=2.17&&!(Math.abs(x)<.85+w/2&&z+d/2>-.2);
}
export function validWorld(p,all,items,owner){if(!p||![p.x,p.z,p.item,p.rot].every(Number.isInteger)||p.rot<0||p.rot>3)return false;const a=worldRect(p,items),l=lotAt(p.x,p.z);if(!a||!l||Math.abs(a.x-l.x)+a.w/2>l.w/2-.2||Math.abs(a.z-l.z)+a.d/2>l.d/2-.2)return false;
 return !all.some(q=>{const b=worldRect(q,items);if(!b||!hit(a,b))return false;return !(q.item===items.length&&q.owner===owner&&withinHouse(p,q,items));});
}
export function houseWalls(p){const c=[1,0,-1,0][p.rot],s=[0,1,0,-1][p.rot];return [[0,-2.39,6,.22],[-2.89,0,.22,5],[2.89,0,.22,5],[-1.95,2.39,2.1,.22],[1.95,2.39,2.1,.22]].map(([x,z,w,d])=>({x:p.x+x*c-z*s,z:p.z+x*s+z*c,w:p.rot%2?d:w,d:p.rot%2?w:d}));}
