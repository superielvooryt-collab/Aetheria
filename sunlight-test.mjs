import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';import * as T from './.aetheria-build/src/vendor/three.module.js';
const window={};vm.runInNewContext(fs.readFileSync('.aetheria-build/src/sunlight.js','utf8'),{window,Math});
const canopy=Array.from({length:20},(_,i)=>({x:i-10,y:2,z:5,s:1.6,pine:false}));
const scene=new T.Scene(),rig=window.AetheriaSunlight.create(T,scene,canopy),camera=new T.PerspectiveCamera();camera.position.set(1,4,10);
let state={player:{x:0,z:0},atmosphere:{day:1,gold:.7,night:0,rain:0},quality:1.4,clock:1,sunDirection:[-.5,.6,.4]};
rig.update(state,camera);assert.equal(rig.pool.filter(m=>m.visible).length,12);for(const m of rig.pool){assert(m.position.toArray().every(Number.isFinite));assert(m.quaternion.toArray().every(Number.isFinite));assert(m.material.uniforms.uStrength.value>0);assert.equal(m.material.depthWrite,false)}
rig.update({...state,quality:1},camera);assert.equal(rig.pool.filter(m=>m.visible).length,5);
rig.update({...state,quality:.7},camera);assert.equal(rig.pool.filter(m=>m.visible).length,0);
rig.update({...state,atmosphere:{day:0,gold:0,night:1,rain:0}},camera);assert.equal(rig.pool.filter(m=>m.visible).length,0);
rig.update({...state,atmosphere:{day:1,gold:0,night:0,rain:1}},camera);assert.equal(rig.pool.filter(m=>m.visible).length,0);
rig.update({...state,sunDirection:[0,-1,0]},camera);assert.equal(rig.pool.filter(m=>m.visible).length,0);
rig.update({...state,clock:3,player:{x:1000,z:1000}},camera);assert.equal(rig.pool.filter(m=>m.visible).length,0);
const src=fs.readFileSync('.aetheria-build/src/engine.js','utf8');assert(src.includes('leaf-depth-wind-v2'));assert(src.includes('leaf-transmission-v2'));assert(src.includes('gamePortrait'));assert(src.includes('avatar(false,button.dataset.avatar'));assert(T.ShaderLib.standard.fragmentShader.includes('#include <emissivemap_fragment>'));assert(T.ShaderLib.depth.vertexShader.includes('#include <begin_vertex>'));
const anime=fs.readFileSync('.aetheria-build/src/anime.js','utf8');assert(!anime.includes('animePortrait'));const html=fs.readFileSync('.aetheria-build/src/index.html','utf8');assert(html.indexOf('sunlight.js')<html.indexOf('game.js'));
console.log('PASS: 12 bounded shafts, adaptive graphics cost, night/rain/low quality culling, finite transforms, matching leaf-depth shader, actual 3D portrait path and no startup anime portrait');
