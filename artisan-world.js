'use strict';
// Hand-authored procedural architecture and karst, shared between both renderers.
window.AetheriaArtisan=(()=>{
 const pi=Math.PI,fract=x=>x-Math.floor(x),rnd=n=>fract(Math.sin(n*127.1+31.7)*43758.5453);
 const stone=['#77736c','#8b8376','#9a8b79','#696d66','#857d70','#aaa08a'];
 function cave(r,D,emit){
  const m=D.caveMouth(r),dir=Math.sign(r.x),at=(depth,side,y)=>[m.x+dir*depth,y,r.z+side],floor=t=>D.realmFloor(r,m.x+dir*t,r.z);
  // One continuous swept limestone shell, no upright rectangular corridor walls.
  const rings=[],length=r.w,depths=[...Array.from({length:13},(_,i)=>i*2),24.12,...Array.from({length:28},(_,i)=>26+i*2)],seg=depths.length-1,n=24;
  for(let i=0;i<=seg;i++){
   let t=depths[i],base=floor(t),u=t>24?1:0,wide=2.48+(r.d/2-.6)*u,high=4.5+(7.6+1.6*Math.sin(t*.16))*u;
   let ring=[];for(let j=0;j<=n;j++){let a=pi*j/n,wobble=(.13*Math.sin(t*.63+j*2.7)+.11*Math.sin(t*1.41-j*.81))*Math.sin(a),z=Math.cos(a)*(wide+wobble),y=base-.38+Math.sin(a)*(high+wobble*2);ring.push(at(t,z,y))}
   rings.push(ring)
  }
  for(let i=0;i<seg;i++)for(let j=0;j<n;j++){let q=[rings[i][j],rings[i+1][j],rings[i+1][j+1],rings[i][j+1]],c=stone[(Math.floor(j/3)+Math.floor(i/4))%stone.length];emit(q,c,'limestone')}
  // Close the distant end, leaving the mouth open at depth zero.
  let end=rings.at(-1),center=at(length,0,floor(length));for(let j=0;j<n;j++)emit([end[j],end[j+1],center],'#77736c','limestone');
  // Ramp matches the canonical walkable slope, split into irregular mineral bands.
  for(let i=0;i<24;i++)for(let j=0;j<4;j++){let a=-2.48+j*1.24,b=a+1.24;emit([at(i,a,floor(i)+.016),at(i+1,a,floor(i+1)+.016),at(i+1,b,floor(i+1)+.016),at(i,b,floor(i)+.016)],stone[(i+j*3)%stone.length],'limestone')}
  // Calcite draperies and stalactites attached to the ceiling; no obstruction in the walkable corridor.
  function drip(depth,z,top,len,rad,up=false){
   let rings=[],steps=5,sides=8;for(let i=0;i<=steps;i++){let f=i/steps,p=rad*(.045+.955*(1-f)**.70),ring=[];for(let j=0;j<sides;j++){let a=j*2*pi/sides,rr=p*(.82+.30*rnd(i*13+j+depth));ring.push(at(depth+Math.cos(a)*rr,z+Math.sin(a)*rr+.12*f*Math.sin(depth),top+(up?1:-1)*len*f))}rings.push(ring)}
   for(let i=0;i<steps;i++)for(let j=0;j<sides;j++)emit([rings[i][j],rings[i][(j+1)%sides],rings[i+1][(j+1)%sides],rings[i+1][j]],i%2?'#b4a48b':'#9a8b75','calcite');
  }
  for(let i=0;i<28;i++){let t=2+i*2.68,u=t>24?1:0,wide=2.48+(r.d/2-.6)*u,high=4.5+(7.6+1.6*Math.sin(t*.16))*u,z=(i%2?1:-1)*wide*(.35+.23*rnd(i)),top=floor(t)-.38+high*Math.sqrt(1-(z/wide)**2);drip(t,z,top,.45+rnd(i+41)*(u?3:1.02),.23+rnd(i+9)*.61);if(u&&Math.abs(z)>r.d/2-5)drip(t,z,r.y,.5+rnd(i+54)*1.1,.4,true)}
 }
 function roof({x,y,z,w,d,rot=0,base=2.66,rise=1.48,color='#746052',emit}){
  let c=[1,0,-1,0][rot],s=[0,1,0,-1][rot],v=(a,h,b)=>[x+a*c-b*s,y+h,z+a*s+b*c],half=w/2+.24,L=d/2+.25;
  // Actual pitched roof with continuous surfaces and individual courses, never stairs.
  for(let side of [-1,1]){
   const at=(f,b,offset=0)=>v(side*half*f,base+rise*(1-f)+offset,b);
   emit([at(0,-L),at(1,-L),at(1,L),at(0,L)],color,'slate');
   const rows=9,cols=Math.ceil(d/.58);
   for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){let f=i/rows,g=(i+1)/rows,b=-L+2*L*j/cols,e=-L+2*L*(j+1)/cols-.013, palette=color==='#526d69'?['#536760','#62796e','#445d59','#6a8175']:color==='#98634c'?['#98634c','#a9795c','#885843','#bc8b6c']:color==='#657d61'?['#657d61','#829174','#546c53','#748b67']:color==='#67646b'?['#67646b','#77717a','#54515a','#807983']:['#766455','#66574e','#887567','#64584e'];emit([at(f,b,.035),at(g,b,.06),at(g,e,.06),at(f,e,.035)],palette[Math.floor(rnd(i*91+j)*4)],'slate')}
  }
  for(let side of [-1,1])emit([v(-w/2,base,side*d/2),v(w/2,base,side*d/2),v(0,base+rise,side*d/2)],'#c4aa85','plaster')
 }
 function rock(T,detail,seed){let g=new T.IcosahedronGeometry(1,detail),a=g.attributes.position;for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i),z=a.getZ(i),n=.87+.19*Math.sin(x*5+z*2+seed)*Math.cos(y*4-z*3)+.09*Math.sin(z*12+x*9+seed);a.setXYZ(i,x*n+.12*y,y*n+.10*Math.sin(x*6+z*4),z*n+.08*x)}g.computeVertexNormals();return g}
 function facade({x,y,z,w,d,rot=0,index=0,sideWindows=false,emit}){
  let c=[1,0,-1,0][rot],s=[0,1,0,-1][rot],v=(a,h,b)=>[x+a*c-b*s,y+h,z+a*s+b*c],palette=index%3===0?['#a79a83','#8d8270','#b9ac94','#928571']:['#c9b797','#b9a98b','#d3c4a8','#a99b80'];
  // Irregular hand-cut masonry courses across foundation, never through doorway.
  for(let side of [-1,1])for(let row=0;row<3;row++){
   let h=.12+row*.16,limit=w/2;
   for(let j=0;j<Math.ceil(w/.46);j++){let a=-limit+j*.46+(row%2)*.13,b=Math.min(limit,a+.43);if(side===1&&a<.91&&b>-.91||b-a<.08)continue;let zz=side*(d/2+.018),k=palette[(j+row*2)%4];emit([v(a,h,zz),v(b,h+.012,zz),v(b-.015,h+.14,zz),v(a+.018,h+.15,zz)],k,'masonry')}
  }
  if(sideWindows)for(let side of [-1,1])for(let q of [-1,1]){
   const at=(u,h,off)=>v(side*(w/2+off),h,q*d*.22+u),glass='#bca378',frame='#76583f',mid=1.49,width=.47;
   emit([at(-width,.85,.023),at(width,.85,.023),at(width,mid,.023),at(-width,mid,.023)],glass,'plaster');
   for(let j=0;j<12;j++){let a=pi*j/12,b=pi*(j+1)/12,p=(t,r)=>at(Math.cos(t)*r,mid+Math.sin(t)*r,.025);emit([at(0,mid,.025),p(a,width),p(b,width)],glass,'plaster');emit([p(a,width),p(b,width),p(b,width+.08),p(a,width+.08)],frame,'wood')}
   for(let a of [-1,1])emit([at(a*width,.84,.04),at(a*(width+.08),.84,.04),at(a*(width+.08),mid,.04),at(a*width,mid,.04)],frame,'wood');
   emit([at(-.59,.80,.05),at(.59,.80,.05),at(.59,.88,.05),at(-.59,.88,.05)],frame,'wood');
   emit([at(-.026,.86,.04),at(.026,.86,.04),at(.026,1.9,.04),at(-.026,1.9,.04)],frame,'wood');
   emit([at(-width,1.27,.04),at(width,1.27,.04),at(width,1.32,.04),at(-width,1.32,.04)],frame,'wood');
  }
 }
 return {cave,roof,rock,facade};
})();
