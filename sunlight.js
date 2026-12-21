'use strict';
// Bounded, depth-tested sunlight shafts: use nearby canopy gaps, never follow the camera.
window.AetheriaSunlight={
 create(T,scene,canopy){
  const pool=[],geometry=new T.PlaneGeometry(1,1),v=new T.Vector3(),axis=new T.Vector3(),side=new T.Vector3(),normal=new T.Vector3(),center=new T.Vector3(),basis=new T.Matrix4(),color=new T.Color();
  const candidates=canopy.filter(t=>!t.pine&&t.s>.65).map((t,i)=>({t,phase:(i*2.399)%6.283}));
  for(let i=0;i<12;i++){
   const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{uColor:{value:new T.Color()},uStrength:{value:0},uPhase:{value:0},uTime:{value:0}},vertexShader:`varying vec2 vUV;void main(){vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 vUV;uniform vec3 uColor;uniform float uStrength,uPhase,uTime;void main(){float y=vUV.y;float width=mix(.47,.13,y);float d=abs(vUV.x-.5);float edge=1.-smoothstep(width*.18,width,d);float fade=smoothstep(0.,.20,y)*(1.-smoothstep(.76,1.,y));float texture=.79+.21*sin(vUV.x*39.+uPhase+uTime*.22);gl_FragColor=vec4(uColor,edge*fade*texture*uStrength);}`});
   const mesh=new T.Mesh(geometry,mat);mesh.visible=false;mesh.renderOrder=2;scene.add(mesh);pool.push(mesh);
  }
  let selected=[],last=-100;
  function update(s,camera){
   const {player,atmosphere:a,quality,clock,sunDirection}=s;
   const strength=Math.max(0,Math.min(1,(a.day*.6+a.gold*.75)*(1-a.night)*(1-a.rain)));
   const count=quality<.85?0:quality<1.2?5:12;
   if(clock-last>.8||!selected.length){last=clock;selected=candidates.map(c=>({c,d:Math.hypot(c.t.x-player.x,c.t.z-player.z)})).filter(o=>o.d<26).sort((a,b)=>a.d-b.d).slice(0,12).map(o=>o.c)}
   axis.fromArray(sunDirection).normalize();if(axis.y<.12||strength<.02){pool.forEach(m=>m.visible=false);return}
   color.set(0xfff3cf).lerp(new T.Color(0xffbf65),a.gold*.85);
   pool.forEach((m,i)=>{
    const c=selected[i];m.visible=!!c&&i<count;if(!m.visible)return;
    const t=c.t,phase=c.phase,top=t.y+t.s*2.65,length=Math.min(12,Math.max(3,(top-t.y-.30)/axis.y));
    center.set(t.x+Math.cos(phase)*t.s*.58,top,t.z+Math.sin(phase)*t.s*.58).addScaledVector(axis,-length*.5);
    v.copy(camera.position).sub(center).normalize();side.crossVectors(axis,v);if(side.lengthSq()<.0001)side.set(1,0,0).cross(axis);if(side.lengthSq()<.0001)side.set(0,0,1).cross(axis);side.normalize();normal.crossVectors(side,axis).normalize();basis.makeBasis(side,axis,normal);
    m.quaternion.setFromRotationMatrix(basis);m.position.copy(center);m.scale.set(t.s*.92,length,1);
    m.material.uniforms.uColor.value.copy(color);m.material.uniforms.uTime.value=clock;m.material.uniforms.uPhase.value=phase;m.material.uniforms.uStrength.value=strength*.19*(.85+.15*Math.sin(clock*.38+phase));
   })
  }
  return {update,pool};
 }
};
