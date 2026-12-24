'use strict';
// Small original resource meshes, placed at sampled terrain height.
window.AetheriaResourceModels=(()=>{
 const tau=Math.PI*2;
 function draw(B,G,n,cool){
  const g=(dx,dz)=>G.height(n.x+dx,n.z+dz),point=(x,y,z)=>[n.x+x,g(x,z)+y,n.z+z],box=(x,y,z,w,h,d,c)=>B(n.x+x,g(x,z)+y,n.z+z,w,h,d,c);
  const face=(pts,c,mat)=>B.face?.(pts,c,mat);
  function pebble(dx,dz,r,h,col,highlight){
   if(!B.face){box(dx,0,dz,r*2,h,r*2,col);return}
   const ring=(radius,y)=>Array.from({length:7},(_,i)=>{let a=tau*i/7,rr=radius*(.86+.13*Math.cos(i*3.1+dx));return point(dx+Math.cos(a)*rr,y,dz+Math.sin(a)*rr)});
   const a=ring(r,0),b=ring(r*.81,h*.56),c=ring(r*.44,h);
   for(let i=0;i<7;i++){let j=(i+1)%7;face([a[i],b[i],b[j],a[j]],i%2?col:highlight,'limestone');face([b[i],c[i],c[j],b[j]],i%2?highlight:col,'limestone')}
   face(c,highlight,'limestone');
  }
  if(n.type==='clay'){for(let i=0;i<(cool?1:4);i++)pebble(Math.sin(i*2.39)*.31,Math.cos(i*2.39)*.28,.27+i*.035,cool?.06:.16+i*.045,'#9b6551','#c78f6c');return}
  if(n.type==='shell'){for(let i=0;i<(cool?1:5);i++){let dx=Math.sin(i*2.39)*.45,dz=Math.cos(i*2.39)*.36,r=.10+i*.014,center=point(dx,0,dz);if(!B.face){box(dx,0,dz,r*2,.09,r*2,'#e1ba91');continue}const tip=point(dx,.09,dz);for(let j=0;j<7;j++){let a=j*Math.PI/7,b=(j+1)*Math.PI/7;face([center,point(dx+Math.cos(a)*r,.015,dz+Math.sin(a)*r),tip,point(dx+Math.cos(b)*r,.015,dz+Math.sin(b)*r)],j%2?'#f1d9b8':'#c3a281','limestone')}}return}
  const berry=n.type==='berry';
  for(let i=0;i<(cool?2:6);i++){let a=i*2.39,dx=Math.sin(a)*.25,dz=Math.cos(a)*.25,h=(berry?.43:.34)+.06*(i%3);
   if(!B.face){box(dx,0,dz,.06,h,.06,'#496c3b');box(dx,h*.6,dz,.24,.14,.20,berry?'#a34d63':'#94ad58');continue}
   let p=point(dx,0,dz),q=point(dx+.04,h,dz-.04);
   face([point(dx-.018,0,dz),point(dx+.018,0,dz),q],'#48643a');
   face([point(dx,0,dz-.018),point(dx,0,dz+.018),q],'#526f40');
   for(let j=0;j<3;j++){let t=(j+1)/4,aa=a+j*2.2,ex=dx+Math.cos(aa)*.17,ez=dz+Math.sin(aa)*.17,base=point(dx,h*t,dz),end=point(ex,h*t+.09,ez),mid=point((dx+ex)/2,h*t+.07,(dz+ez)/2);face([base,point((dx+ex)/2+Math.sin(aa)*.07,h*t+.04,(dz+ez)/2-Math.cos(aa)*.07),end,mid],j%2?'#8aab58':'#5f914b');face([base,mid,end,point((dx+ex)/2-Math.sin(aa)*.07,h*t+.04,(dz+ez)/2+Math.cos(aa)*.07)],'#709b4e')}
   if(!cool){if(berry){for(let j=0;j<3;j++)box(dx+Math.sin(j*2.4)*.06,h-.04,dz+Math.cos(j*2.4)*.06,.075,.08,.075,j%2?'#b84d56':'#762f59')}else{for(let j=0;j<4;j++)box(dx+Math.sin(j*1.57)*.035,h,dz+Math.cos(j*1.57)*.035,.055,.035,.055,'#d7c878')}}
  }
 }
 return {draw};
})();
