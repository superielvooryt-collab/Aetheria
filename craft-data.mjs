// Canonical, original Aetherian gathering sites and crafting recipes.
export const RESOURCE_NAMES={wood:'Hout',stone:'Steen',fiber:'Vezels',crystal:'Kristal'};
export const RESOURCE_NODES=[
 {id:'wood-start',type:'wood',x:13,z:18},{id:'stone-start',type:'stone',x:10,z:24},{id:'fiber-start',type:'fiber',x:1,z:21},
 {id:'wood-meadow',type:'wood',x:-18,z:35},{id:'stone-meadow',type:'stone',x:4,z:35},{id:'fiber-meadow',type:'fiber',x:-1,z:34},
 {id:'wood-forest',type:'wood',x:-79,z:-8},{id:'fiber-forest',type:'fiber',x:-80,z:-17},{id:'stone-forest',type:'stone',x:-94,z:-18},
 {id:'wood-north',type:'wood',x:21,z:-62},{id:'stone-north',type:'stone',x:25,z:-65},{id:'fiber-north',type:'fiber',x:17,z:-58},
 {id:'wood-coast',type:'wood',x:84,z:16},{id:'stone-coast',type:'stone',x:87,z:11},{id:'fiber-coast',type:'fiber',x:86,z:20},
 {id:'crystal-west',type:'crystal',x:-166,z:12,realm:'deep'},{id:'crystal-west2',type:'crystal',x:-181,z:9,realm:'deep'},
 {id:'crystal-east',type:'crystal',x:166,z:59,realm:'waterfall'},{id:'crystal-east2',type:'crystal',x:181,z:61,realm:'waterfall'}
];
export const CRAFT_RECIPES=[
 {id:'axe',name:'Bosbijl',cost:{wood:3,stone:2,fiber:1},tool:'axe',desc:'Verzamel 2 extra hout per oogst.'},
 {id:'pick',name:'Bergbeitel',cost:{wood:2,stone:4,fiber:1},tool:'pick',desc:'Verzamel 2 extra steen of kristal.'},
 {id:'planks',name:'Houten bouwpakket',cost:{wood:3},materials:4,desc:'+4 bouwmaterialen'},
 {id:'masonry',name:'Steenbouwpakket',cost:{stone:3},materials:4,desc:'+4 bouwmaterialen'},
 {id:'woven',name:'Versterkt bouwpakket',cost:{wood:2,stone:2,fiber:2},materials:9,desc:'+9 bouwmaterialen'},
 {id:'astral',name:'Kristallen bouwpakket',cost:{stone:2,crystal:2},materials:12,desc:'+12 bouwmaterialen'}
];
export const freshCraft=()=>({bag:{wood:0,stone:0,fiber:0,crystal:0},tools:{axe:false,pick:false},cooldowns:{},last:0});
export function craftState(p){if(!p.craft||typeof p.craft!=='object')p.craft=freshCraft();return p.craft}
export function craftingAction(p,a,pos,realm,now,restricted=false){
 const s=craftState(p),fail=note=>({ok:false,note});if(restricted)return fail('Actie niet beschikbaar.');
 if(a.type==='gather'){
  const n=RESOURCE_NODES.find(v=>v.id===a.key);if(!n||!pos||!Number.isFinite(pos.x)||!Number.isFinite(pos.z)||(n.realm||'main')!==realm||Math.hypot(pos.x-n.x,pos.z-n.z)>3.2)return fail('Loop dichter bij een grondstof.');
  if(now-s.last<1250||now<(s.cooldowns[n.id]||0))return fail('De grondstof groeit weer aan. Wacht even of zoek een andere.');
  const bonus=n.type==='wood'&&a.tool==='axe'&&s.tools.axe||['stone','crystal'].includes(n.type)&&a.tool==='pick'&&s.tools.pick;
  const amount=Math.min(999-s.bag[n.type],(n.type==='crystal'?1:2)+(bonus?2:0));if(amount<=0)return fail('Je rugzak is vol voor deze grondstof.');
  s.bag[n.type]+=amount;s.cooldowns[n.id]=now+25000;s.last=now;return {ok:true,note:'+'+amount+' '+RESOURCE_NAMES[n.type]+' verzameld.'};
 }
 if(a.type==='craft'){
  const r=CRAFT_RECIPES.find(v=>v.id===a.key);if(!r)return fail('Onbekend recept.');
  if(r.tool&&s.tools[r.tool])return fail('Dit gereedschap heb je al.');
  if(Object.entries(r.cost).some(([k,n])=>s.bag[k]<n))return fail('Niet genoeg grondstoffen.');
  if(r.materials&&p.materials+r.materials>10000)return fail('Je bouwmaterialen zitten vol.');
  for(const [k,n] of Object.entries(r.cost))s.bag[k]-=n;
  if(r.tool)s.tools[r.tool]=true;
  if(r.materials)p.materials+=r.materials;
  return {ok:true,note:r.name+' gemaakt!'+(r.materials?' +'+r.materials+' bouwmaterialen.':' Kies het gereedschap in je hotbar.')};
 }
 return fail('Onbekende actie.');
}
