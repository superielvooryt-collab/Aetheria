'use strict';
// A single celestial direction for the sky, water and world shadows.
window.AetheriaNatural=(()=>{
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)},unit=v=>{let l=Math.hypot(...v)||1;return v.map(x=>x/l)};
 function sun(hour){const a=(hour-6)*Math.PI/12;return unit([-Math.cos(a),Math.sin(a)*.88,-Math.sin(a)*.48]);}
 function moon(hour){let s=sun(hour);return unit([-s[0],Math.max(.05,-s[1]),-s[2]])}
 function screen(dir,yaw,pitch,w,h){const c=Math.cos(pitch),s=Math.sin(pitch),x=Math.sin(yaw),z=-Math.cos(yaw),dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0),d=dot(dir,[x*c,-s,z*c]);if(d<=.03)return null;const f=Math.min(w,h)*1.03,px=w*.5+dot(dir,[-z,0,x])*f/d,py=h*.46-dot(dir,[x*s,c,z*s])*f/d;return Math.abs(px-w*.5)<w*.5+h*.35&&Math.abs(py-h*.5)<h*.85?{x:px,y:py,depth:d}:null}
 function light(a,underground=false){const alt=Number.isFinite(a.alt)?a.alt:1,night=clamp(a.night||0),rain=clamp(a.rain||0),warm=(1-smooth(.03,.55,Math.max(0,alt)))*(1-night),sunUp=smooth(-.035,.13,alt),direct=underground?0:(2.55+1.9*smooth(.06,.68,alt))*sunUp*(1-.83*rain),moonlight=underground?0:.18*night*(1-.75*rain);
  return {direct:direct+moonlight,sky:underground?.13:mix(.25,1.25,smooth(-.18,.72,alt))*(1-.16*warm)+rain*.32*(1-night),warm,rain,night,exposure:underground?1.07:mix(1.05,.94,smooth(.05,.70,alt)),fog:underground?.025:.0045+night*.004+rain*.018+warm*.002,moon:direct<moonlight,shadow:!underground&&direct>.08}
 }
 // Analytic uninterrupted cross sections: rounded, anisotropic and anatomically tapered.
 function shell(T,rings,n=24){const points=[],uv=[],tri=[];for(let i=0;i<rings.length;i++){const [y,rx,rz,cz=0]=rings[i];for(let j=0;j<=n;j++){let a=j/n*Math.PI*2;points.push(Math.sin(a)*rx,y,cz+Math.cos(a)*rz);uv.push(j/n,i/(rings.length-1))}}
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<n;j++){let a=i*(n+1)+j,b=a+n+1;tri.push(a,a+1,b,b,a+1,b+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(tri);g.computeVertexNormals();let normals=g.attributes.normal;for(let i=0;i<rings.length;i++){let a=i*(n+1),b=a+n,v=new T.Vector3().fromBufferAttribute(normals,a).add(new T.Vector3().fromBufferAttribute(normals,b)).normalize();normals.setXYZ(a,v.x,v.y,v.z);normals.setXYZ(b,v.x,v.y,v.z)}g.computeBoundingSphere();return g}
 function makeGeometry(T){return {
 torso:shell(T,[[ -.53,.006,.008],[-.50,.68,.78],[-.40,.85,.85],[-.20,.86,.92],[0,.91,1],[.22,1,.95],[.34,1.04,.89],[.44,.83,.80],[.50,.52,.62],[.53,.008,.01]]),
 head:shell(T,[[-.155,.005,.005,.04],[-.145,.076,.054,.045],[-.12,.112,.084,.032],[-.085,.137,.113,.015],[-.035,.155,.137,.004],[.025,.168,.143,0],[.07,.174,.149,-.005],[.115,.172,.145,-.009],[.17,.145,.131,-.016],[.21,.101,.092,-.018],[.23,.007,.008,-.02]],32),
 hand:shell(T,[[-.5,.04,.06],[-.44,.61,.45],[-.21,.85,.62],[0,1,.78],[.22,.81,.76],[.45,.64,.65],[.5,.02,.02]],16),
 boot:shell(T,[[-.5,.04,.08,.04],[-.48,.93,1,.10],[-.31,1,1,.10],[.02,.92,.92,.07],[.27,.68,.67,-.16],[.48,.59,.56,-.22],[.5,.04,.06,-.22]],18)
 }}
 // Small shared normal maps give fabric/fur texture without large image assets.
 function texture(T,kind){let n=64,data=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let i=(y*n+x)*4,a=x/n*Math.PI*2,b=y/n*Math.PI*2;let nx,ny;if(kind==='cloth'){nx=Math.sin(a*16)*.16+Math.sin(b*4+a*2)*.07;ny=Math.sin(b*16)*.16+Math.cos(a*3-b*3)*.06}else if(kind==='hair'){nx=Math.sin(a*15+b*2)*.23;ny=Math.cos(b*8+a*2)*.05}else if(kind==='fur'){nx=Math.sin(a*12+b*4)*.20;ny=Math.cos(b*18+a*4)*.08}else{nx=Math.sin(a*9+b*13)*.045;ny=Math.sin(b*11-a*7)*.045}let nz=Math.sqrt(Math.max(.01,1-nx*nx-ny*ny));data[i]=128+nx*127;data[i+1]=128+ny*127;data[i+2]=128+nz*127;data[i+3]=255}const t=new T.DataTexture(data,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
 function textures(T){return Object.fromEntries(['cloth','hair','fur','skin'].map(k=>[k,texture(T,k)]))}
 function materialDetail(T,m,normal,roughness,strength=.65){m.normalMap=normal;m.normalScale=new T.Vector2(strength,strength);m.roughness=roughness;m.metalness=0;return m}
 // Quantize the directional shadow target in its actual light-space plane.
 function shadowTarget(T,target,dir,p,mapSize,span=48){const normal=new T.Vector3(...dir).normalize(),right=new T.Vector3().crossVectors(new T.Vector3(0,1,0),normal);if(right.lengthSq()<.001)right.set(1,0,0);else right.normalize();const up=new T.Vector3().crossVectors(normal,right).normalize(),v=new T.Vector3(p.x,p.y,p.z),step=span/Math.max(256,mapSize);v.addScaledVector(right,Math.round(v.dot(right)/step)*step-v.dot(right));v.addScaledVector(up,Math.round(v.dot(up)/step)*step-v.dot(up));target.copy(v)}
 return {sun,moon,screen,light,shell,makeGeometry,textures,materialDetail,shadowTarget};
})();
