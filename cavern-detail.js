'use strict';
// Deterministic karst geometry; not a collection of cones. The exterior encloses the
// existing walkable cave coordinates without exposing the underground chamber at sea.
window.AetheriaCavern=(()=>{
 const tau=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rand=n=>{let v=Math.sin(n*127.1+17.9)*43758.5453;return v-Math.floor(v)},stone=['#6c685e','#7c7568','#857e71','#625f56','#938977','#767365'],mineral=['#72cde9','#9ce9f5','#559cce','#a7b6f3','#b7f4e3','#ccd8ff'];
 const mix=(a,b,t)=>a+(b-a)*t;
 function column(x,y,z,r,h,seed,emit,up=true){
  const n=10,steps=9,rings=[],palette=up?stone:['#807468','#a2967c','#998878','#726a5c'];
  for(let i=0;i<=steps;i++){let f=i/steps,taper=up?.52+.48*Math.cos(f*Math.PI*.5):.08+.92*(1-f)**.62,bulge=1+.14*Math.sin(f*25+seed)+.08*Math.sin(f*49+seed);
   const ring=[];for(let j=0;j<n;j++){let a=tau*j/n,rr=r*taper*bulge*(.8+.28*rand(seed+j*2.7));ring.push([x+rr*Math.cos(a)+.13*r*Math.sin(f*3+seed),y+(up?1:-1)*h*f,z+rr*Math.sin(a)+.18*r*Math.sin(f*5+seed)])}rings.push(ring)}
  for(let i=0;i<steps;i++)for(let j=0;j<n;j++)emit([rings[i][j],rings[i][(j+1)%n],rings[i+1][(j+1)%n],rings[i+1][j]],palette[(i+Math.floor(j/3))%palette.length],up?'limestone':'calcite');
  emit(rings.at(-1),palette[1],up?'limestone':'calcite')
 }
 function crystal(x,y,z,rad,h,seed,emit,theme=0){
  // Six-sided prismatic crystals with asymmetric bevelled terminations and smaller satellite growth.
  const count=h>.8?4:2;
  for(let k=0;k<count;k++){const a=seed+k*2.399,rr=rad*(k===0?.8:(.32+.25*rand(seed+k))),hh=h*(k===0?1:(.40+.25*rand(seed+k+8))),spread=k===0?0:rad*.73;
   const cx=x+Math.cos(a)*spread,cz=z+Math.sin(a)*spread,lean=k===0?.13:.36,dx=Math.cos(a)*hh*lean,dz=Math.sin(a)*hh*lean;
   const ring=(f,r)=>Array.from({length:6},(_,j)=>{let b=j*tau/6+a;return [cx+dx*f+Math.cos(b)*r,y+hh*f,cz+dz*f+Math.sin(b)*r]});
   const bottom=ring(0,rr*.76),body=ring(.24,rr),top=ring(.76,rr*.87),tip=[cx+dx+rr*.13,y+hh,cz+dz-rr*.12];
   for(let j=0;j<6;j++){let n=(j+1)%6,col=mineral[(j+theme*3+k)%mineral.length];emit([bottom[j],bottom[n],body[n],body[j]],col,'glowCrystal');emit([body[j],body[n],top[n],top[j]],col,'glowCrystal');emit([top[j],top[n],tip],mineral[(j+theme+k+2)%mineral.length],'glowCrystal')}
  }
 }
 function interior(r,D,emit){
  const m=D.caveMouth(r),dir=Math.sign(r.x),at=(t,z,y)=>[m.x+dir*t,y,r.z+z],floor=t=>D.realmFloor(r,m.x+dir*t,r.z);
  // Undulating wet floor mineral seams, kept just above the canonical walk layer.
  for(let t=24;t<80;t+=2)for(let z=-r.d/2;z<r.d/2;z+=2){const f=(a,b)=>at(a,b,r.y+.014+.008*Math.sin(a*.71+b*.53));const c=stone[Math.floor(rand(t*13+z*2)*stone.length)];emit([f(t,z),f(t+2,z),f(t+2,Math.min(z+2,r.d/2)),f(t,Math.min(z+2,r.d/2))],c,'limestone')}
  for(let i=0;i<12;i++){let t=29+i*4.05,z=(i%2?1:-1)*(r.d*.32+rand(i+9)*2),x=m.x+dir*t,zz=r.z+z;crystal(x,r.y+.035,zz,.52+rand(i+1)*.43,1.4+rand(i+6)*1.95,i*4.4,emit,r.id==='waterfall'?1:0)}
  // Fluted, naturally curved calcite curtains hang outside the central walking lane.
  for(let j=0;j<9;j++){let t=28+j*5.7,z=(j%2?1:-1)*(r.d*.25+rand(j)*3),width=2.4+rand(j+1)*1.3,ceil=floor(t)+7.1,low=ceil-2.7-rand(j+17)*1.8;
   let a=[],b=[];for(let i=0;i<=14;i++){const u=i/14,x=t+(u-.5)*width,zz=z+Math.sin(u*11+j)*.31;a.push(at(x,zz,ceil+.18*Math.sin(u*6)));b.push(at(x,zz,low+.70*Math.sin(u*10+j)+.17*Math.sin(u*37)))}for(let i=0;i<14;i++)emit([a[i],a[i+1],b[i+1],b[i]],i%2?'#b4a58c':'#918273','calcite')
  }
 }
 function exterior(r,D,emit){
  const m=D.caveMouth(r),sign=Math.sign(r.x),w=r.d/2+10;
  // Mesh starts around the coastal mouth, extends beyond the cavern and descends
  // beneath sea level on every outer edge. The entrance remains an open arch.
  const pt=(t,s,y)=>[m.x+sign*t,y,r.z+s],depths=Array.from({length:24},(_,i)=>i*4),sides=Array.from({length:25},(_,i)=>-w+2*w*i/24);
  const surface=(t,s)=>{let u=clamp(1-Math.abs(s)/w,0,1),v=clamp((92-t)/13,0,1),rise=8.5+5*Math.sin(Math.PI*clamp(t/92,0,1))+.7*Math.sin(t*.25+s*.19)+.65*Math.cos(s*.46-t*.17);return -3+(rise+3)*Math.pow(u,.57)*Math.pow(v,.65)};
  for(let i=0;i<depths.length-1;i++)for(let j=0;j<sides.length-1;j++){let a=depths[i],b=depths[i+1],c=sides[j],d=sides[j+1],p=(t,s)=>pt(t,s,surface(t,s)),mid=(surface(a,c)+surface(b,d))/2,col=mid>5.5?['#737768','#78816d','#858775','#65715d'][Math.floor(rand(i*24+j)*4)]:stone[Math.floor(rand(i*41+j)*stone.length)];emit([p(a,c),p(b,c),p(b,d),p(a,d)],col,'limestone')}
  // Entrance headwall: irregular sections on the left and right, open air below arch.
  const n=24,inner=[],outer=[];for(let j=0;j<=n;j++){let a=Math.PI*j/n,zz=Math.cos(a)*2.48,yy=r.entryY-.38+Math.sin(a)*4.5;inner.push(pt(0,zz,yy));let s=w-2*w*j/n;outer.push(pt(0,s,Math.max(-3,surface(0,s))))}
  // Avoid a narrow arch being blocked: headwall is radial outside the opening.
  for(let j=0;j<n;j++)emit([inner[j],inner[j+1],outer[j+1],outer[j]],stone[j%stone.length],'limestone');
  for(let side of [-1,1])emit([pt(0,side*2.48,r.entryY-.38),pt(0,side*w,-3),pt(0,side*2.48,-3)],'#68665c','limestone');
  // No visible platform edge at the waterline; all long sides terminate under the water.
 }
 return {column,crystal,interior,exterior};
})();
