// Canonical points shared between multiplayer validation and client world generation.
export const SITES=[
 {id:'ruin',name:'Vergeten burcht',x:-89,z:29,y:4.7,r:9,kind:'ruin',text:'Vind het oude wapenschild tussen de ruïnes.'},
 {id:'glow',name:'Lichtwoud',x:-83,z:-32,y:4.3,r:7,kind:'glow',text:'Ontdek de lichtbloemen en de nachtmot.'},
 {id:'falls',name:'Sluierwaterval',x:145,z:59,y:3,r:5,kind:'falls',text:'Loop langs het water en ontdek de verborgen kristalkamer.'},
 {id:'frost',name:'Sneeuwkam-lift',x:-48,z:-69,y:7,r:6,kind:'lift',text:'Neem de berglift naar het uitzichtpunt.'},
 {id:'summit',name:'Sterrenkam',x:-48,z:-94,y:23,r:5,kind:'summit',text:'Keer met de lift terug naar de vallei.'},
 {id:'camp',name:'Avondkamp',x:24,z:44,y:3.5,r:6,kind:'camp',text:'Rust bij het kampvuur en kijk naar de sterren.'},
 {id:'festival',name:'Maanmarkt',x:15,z:-51,y:4.3,r:8,kind:'festival',text:'Speel de sterrenrun en ontmoet andere reizigers.'},
 {id:'oracle',name:'Het stille observatorium',x:20,z:85,y:3.5,r:6,kind:'oracle',text:'Activeer het mysterie samen met andere spelers.'}
];
export const siteAt=(x,z,p=0)=>SITES.find(s=>Math.hypot(x-s.x,z-s.z)<s.r+p);
export const nearSite=(pos,s,r=5)=>!!s&&Math.hypot(pos.x-s.x,pos.z-s.z)<=r;
export const SECRET={id:'waterfall',name:'Saffiergrot',x:190,z:59,y:-5,entryY:3,w:80,d:56,gate:{x:145,z:59},exit:{x:-38,z:0},color:'#385b69'};
