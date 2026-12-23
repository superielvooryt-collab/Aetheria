'use strict';
// Six neighbouring temperate habitats. Deterministic plan, shared by every browser.
window.AetheriaBiomes=(()=>{
const X=150,Z=133,TX=160,TZ=144,clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)},bell=(x,z,a,b,sx,sz)=>Math.exp(-(((x-a)/sx)**2+((z-b)/sz)**2));
const biomes=[
 {id:'meadow',name:'Lindevlakte',x:0,z:13,color:[.48,.61,.32],tree:.16,grass:.86,flora:'Gras, bloemrijke weiden, verspreide eiken',fauna:'Hazen, zangvogels'},
 {id:'forest',name:'Eikenwoud',x:-68,z:-13,color:[.30,.46,.25],tree:.79,grass:.50,flora:'Eiken en beuken',fauna:'Herten, bosvogels'},
 {id:'alpine',name:'Sneeuwkam',x:-49,z:-93,color:[.46,.49,.43],tree:.24,grass:.20,flora:'Lage bergdennen, rotsen en alpenweiden',fauna:'Bergvogels, hazen op lagere hellingen'},
 {id:'pine',name:'Dennenhoogte',x:69,z:-62,color:[.35,.48,.30],tree:.71,grass:.45,flora:'Sparren, dennen en lariksen',fauna:'Herten en bosvogels'},
 {id:'heath',name:'Paarse Heide',x:-68,z:72,color:[.49,.38,.38],tree:.09,grass:.35,flora:'Heide, brem en verspreide berken',fauna:'Hazen en heidevogels'},
 {id:'wetland',name:'Rietdelta',x:75,z:70,color:[.40,.53,.35],tree:.18,grass:.66,flora:'Riet, elzen en wilgen',fauna:'Watervogels, vissen bij het meer'}
];
const villages=[{name:'Lindehaven',x:-14,z:18,theme:'Bloemendorp',houses:[[-25,15],[-21,27]],y:null},{name:'Dennenwacht',x:76,z:-77,theme:'Bergdorp',houses:[[68,-81],[84,-81],[68,-70]],y:8.2},{name:'Rietdam',x:77,z:82,theme:'Waterdorp',houses:[[69,75],[85,75],[85,87]],y:2.5}];
const houses=villages.flatMap((v,i)=>v.houses.map(([x,z],j)=>({x,z,roof:[['#7c7562','#a06c4e'],['#596a72','#566257'],['#658687','#8f795e']][i][j%2]})));
const allHouses=[{x:-14,z:13},{x:25,z:8},{x:-8,z:-17},...houses];
const trails=[[[38,-32],[50,-45],[60,-61],[76,-77]],[[66,41],[70,55],[75,68],[77,82]],[[-7,18],[-14,18],[-21,21],[-25,15]],[[76,-77],[63,-88],[36,-92],[8,-95],[-22,-94],[-49,-93]],[[77,82],[57,91],[18,96],[-23,97],[-55,80],[-70,45]]];
function dist(b,x,z){return Math.hypot((x-b.x)*.97,z-b.z)}
function biome(x,z){return biomes.reduce((a,b)=>dist(b,x,z)<dist(a,x,z)?b:a)}
function color(x,z,h){
 if(h<.38)return [.49,.52,.45];
 const fine=.5+.5*Math.sin(x*1.23+Math.sin(z*.73))*Math.cos(z*1.52-x*.23),macro=.5+.5*Math.sin(x*.075+z*.10)*Math.cos(z*.092),damp=smooth(2.2,.65,h);
 if(h<.9){const t=smooth(.38,.9,h);return [.49+.14*t+.025*fine,.50+.105*t+.02*fine,.43+.025*t]}
 let c=[0,0,0],total=0;for(let b of biomes){let d=dist(b,x,z),w=1/(1+(d/27)**4);total+=w;for(let i=0;i<3;i++)c[i]+=w*b.color[i]}c=c.map(v=>v/total);
 const alpine=biome(x,z).id==='alpine',snow=alpine?smooth(15.8+1.4*macro,22.2+1.2*macro,h):0,rock=smooth(9+2*macro,20,h)*(1-snow)*.77;
 const tint=.025*Math.sin(x*.31)*Math.cos(z*.27)+.018*(fine-.5)+.035*(macro-.5);return c.map((v,i)=>clamp((v*(1-rock)+[.47,.47,.44][i]*rock)*(1-snow)+[.88,.91,.93][i]*snow+tint-damp*.02))
}
function shape(x,z){return Math.hypot(x/144.25,z/127.28)+.035*Math.sin(x*.028)*Math.cos(z*.031)}
function ground(x,z,base){let f=smooth(.46,.79,Math.hypot(x/102,z/90)),mountain=22*bell(x,z,-48,-91,30,22)+12*bell(x,z,-84,-73,20,20)+15*bell(x,z,63,-76,34,25)+6*bell(x,z,-107,-19,20,40),h=base+(mountain+2.25)*f;
 // Small lowland marsh pools, outside the existing lake and temple sites.
 h-=f*(6.2*bell(x,z,105,66,14,12)+5.5*bell(x,z,88,103,14,10));
 for(let v of villages){if(v.y==null)continue;const w=1-smooth(11,24,Math.hypot(x-v.x,z-v.z));h=h*(1-w)+v.y*w}
 for(let [ix,iz,r] of [[97,29,8],[-94,35,7]]){let w=1-smooth(r*1.35,r*1.85,Math.hypot(x-ix,z-iz));h=h*(1-w)-.35*w}h-=9*Math.max(0,shape(x,z)-.84)/.26; for(const l of window.AetheriaWorldLots.LOTS){const d=Math.max(Math.abs(x-l.x)-l.w/2,Math.abs(z-l.z)-l.d/2);const w=1-smooth(0,6,d);h=h*(1-w)+l.y*w}return h;
}
function cottage(x,z,p=0){return allHouses.some(h=>Math.abs(x-h.x)<3.15+p&&Math.abs(z-h.z)<3.65+p)}
function settlement(x,z,p=0){return !!window.AetheriaWorldLots.lotAt(x,z,p)||villages.some(v=>Math.hypot(x-v.x,z-v.z)<11+p)||cottage(x,z,p)}
function hash(x,z){let a=Math.sin(x*127.1+z*311.7)*43758.5453;return a-Math.floor(a)}
function tree(x,z,h){let b=biome(x,z);if(h<1.2||h>15.5||settlement(x,z,1.3)||hash(x,z)>b.tree)return null;return {pine:b.id==='pine'||b.id==='alpine',bloom:false,size:b.id==='alpine'?.65:b.id==='heath'?.75:1,kind:b.id==='wetland'?'willow':b.id==='heath'?'birch':b.id==='pine'?'conifer':'broadleaf'}}
function grass(x,z,h){let b=biome(x,z);return h<17&&!settlement(x,z,.1)&&hash(x+71,z-13)<b.grass}
const habitats=[
 {type:'rabbit',x:7,z:30,biome:'meadow'},{type:'rabbit',x:10,z:39,biome:'meadow'},{type:'bird',x:12,z:33,biome:'meadow'},
 {type:'deer',x:-65,z:-5,biome:'forest'},{type:'deer',x:-80,z:-20,biome:'forest'},{type:'bird',x:-65,z:5,biome:'forest'},
 {type:'rabbit',x:-36,z:-72,biome:'alpine'},{type:'bird',x:-53,z:-93,biome:'alpine'},{type:'bird',x:-75,z:-83,biome:'alpine'},
 {type:'deer',x:61,z:-50,biome:'pine'},{type:'deer',x:82,z:-43,biome:'pine'},{type:'bird',x:70,z:-51,biome:'pine'},
 {type:'rabbit',x:-58,z:64,biome:'heath'},{type:'rabbit',x:-88,z:76,biome:'heath'},{type:'bird',x:-67,z:82,biome:'heath'},
 {type:'bird',x:99,z:61,biome:'wetland'},{type:'bird',x:89,z:93,biome:'wetland'},{type:'bird',x:72,z:64,biome:'wetland'}
];
function animal(i){const h=habitats[i%habitats.length],n=Math.floor(i/habitats.length);return {...h,x:h.x+(n%2?3:-2)*n,z:h.z+(n%2?-1:2)*n}}
function decor({height,box,prism,crystal,limb,ellipsoid,decor,obstacles}){
 const B=(x,y,z,w,h,d,c)=>box(decor,x,y,z,w,h,d,c),P=(x,y,z,r,h,n,c)=>prism(decor,x,y,z,r,h,n,c),L=(a,b,r,c)=>limb(decor,a,b,r,r*.75,c),E=(x,y,z,a,b,c,k)=>ellipsoid(decor,x,y,z,a,b,c,k,4,8);
 // Three village squares: wells, benches, covered market stalls and markers. Footprints remain clear.
 for(let [i,v] of villages.entries()){let x=v.x,z=v.z,y=height(x,z);P(x,y-.05,z,1.05,.48,12,'#8e9080');P(x,y+.43,z,.92,.07,12,'#8eb7bf');obstacles.push({x,z,r:1.04,top:y+.55});for(let s of [-1,1]){let xx=x+s*3.1,zz=z+1.6,h=height(xx,zz);B(xx,h,zz,1.85,.13,.61,'#93734f');for(let k of [-1,1])B(xx+k*.68,h-.14,zz,.16,.22,.46,'#675441');B(xx,h+.12,zz-.28,1.85,.41,.13,'#93734f');obstacles.push({x:xx,z:zz,r:1.0,top:h+.55})}
 for(let s of [-1,1]){let xx=x+s*4.2,zz=z-3.1,h=height(xx,zz);for(let dx of [-.85,.85])for(let dz of [-.52,.52])B(xx+dx,h,zz+dz,.10,2.1,.10,'#725845');B(xx,h+.7,zz,1.8,.12,1.2,'#97744e');B(xx,h+2.10,zz,2.1,.13,1.4,['#b49170','#79948c','#6a9ca8'][i]);for(let k=0;k<4;k++)B(xx-.63+k*.42,h+.82,zz,.22,.25,.25,'#b39a67');obstacles.push({x:xx,z:zz,r:1.0,top:h+2.23})}
 }
 // Low shrub clusters on heath, rather than a second dense forest.
 for(let i=0;i<105;i++){let x=-113+hash(i,8)*82,z=43+hash(i,19)*60,h=height(x,z);if(biome(x,z).id!=='heath'||h<1.2||settlement(x,z,4)||shape(x,z)>.90)continue;for(let k=0;k<3;k++){let a=x+(k-1)*.31,b=z+Math.sin(k*2)*.19,yy=height(a,b);E(a,yy+.16,b,.35,.21,.33,['#846581','#987397','#a77c9d'][i%3])}}
 // Reeds only grow in wet ground near marsh pools. No random palms or alpine trees on shore.
 for(let i=0;i<145;i++){let x=74+hash(i,44)*49,z=46+hash(i,81)*65,h=height(x,z);if(biome(x,z).id!=='wetland'||h<.25||h>1.75||settlement(x,z,3)||shape(x,z)>.96)continue;for(let k=0;k<3;k++){let xx=x+(k-1)*.14,zz=z+Math.sin(k)*.12,yy=height(xx,zz),hh=.55+hash(k,i)*.6;L([xx,yy,zz],[xx+.08,yy+hh,zz+.05],.029,'#7c8b49');P(xx+.08,yy+hh-.14,zz+.05,.045,.16,6,'#755b41')}}
 // Lower alpine rocks, with ridged snow above the tree line.
 for(let i=0;i<38;i++){let x=-90+hash(i,15)*74,z=-112+hash(i,20)*41,h=height(x,z);if(biome(x,z).id!=='alpine'||h<7||shape(x,z)>.95)continue;let r=.5+hash(i,31)*1.1;P(x,h-.16,z,r,.7+r*.45,7,h>18?'#aab5bc':'#777f80');obstacles.push({x,z,r:r*.75,top:h+.7+r*.45})}
}
return {X,Z,TX,TZ,biomes,villages,houses,trails,biome,color,shape,ground,cottage,settlement,tree,grass,animal,habitats,decor}
})();
