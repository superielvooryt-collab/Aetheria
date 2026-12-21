'use strict';
// A cosmetic layer may fail without preventing subsequent layers or the next game frame.
window.AetheriaFXGuard=(()=>{
 const failed=new Set();
 function run(name,fn,cleanup){if(failed.has(name))return false;try{fn();return true}catch(error){failed.add(name);try{cleanup?.()}catch{}console.warn('Aetheria effect stopped:',name,error);return false}}
 function reset(...names){if(names.length)for(const n of names)failed.delete(n);else failed.clear()}
 return {run,reset}
})();
