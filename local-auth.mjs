import {generateRegistrationOptions,verifyRegistrationResponse,generateAuthenticationOptions,verifyAuthenticationResponse} from '@simplewebauthn/server';
const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
const bytes=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/').padEnd(Math.ceil(s.length/4)*4,'=')),x=>x.charCodeAt(0));
const rand=()=>b64(crypto.getRandomValues(new Uint8Array(32)));
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),n=>n.toString(16).padStart(2,'0')).join('');
const tokenOK=t=>typeof t==='string'&&/^[A-Za-z0-9_-]{43}$/.test(t);
const userName=x=>typeof x==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_-]{2,19}$/.test(x.trim())?x.trim().toLowerCase():null;
const accessHash=(name,key)=>hash('aetheria-key-v1:'+name+':'+key);
const recoveryHash=(name,key)=>hash('aetheria-recovery-v1:'+name+':'+key);
const recoveryTable='CREATE TABLE IF NOT EXISTS native_recovery (identity TEXT PRIMARY KEY NOT NULL, token_hash TEXT NOT NULL, expires INTEGER NOT NULL)';
const ATTEMPT='__Host-aetheria_native',SESSION='__Host-aetheria_session';
const cookie=(n,v,age)=>`${n}=${v}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`;
const getCookie=(r,n)=>(r.headers.get('Cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(n+'='))?.slice(n.length+1);
const FAIL='Inloggen is niet gelukt. Controleer je gegevens of probeer opnieuw.';
const response=(body,status=200,cookies=[])=>{const h=new Headers({'Cache-Control':'no-store','Content-Type':'application/json; charset=utf-8','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});cookies.forEach(c=>h.append('Set-Cookie',c));return new Response(JSON.stringify(body),{status,headers:h})};
const denial=(msg=FAIL,status=400)=>response({error:msg},status);
async function readBody(request,max=24000){if(Number(request.headers.get('Content-Length')||0)>max)throw Error('body');const reader=request.body?.getReader();if(!reader)throw Error('body');const decoder=new TextDecoder();let data='',size=0;while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();throw Error('body')}data+=decoder.decode(value,{stream:true})}data+=decoder.decode();return JSON.parse(data)}
async function rate(db,request,kind){const now=Date.now(),span=600000,expiry=(Math.floor(now/span)+1)*span,ip=request.headers.get('CF-Connecting-IP')||'unknown';const key=await hash('native-rate:'+kind+':'+expiry+':'+ip);const r=await db.prepare('INSERT INTO native_auth_rate(bucket,count,expires) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET count=count+1 RETURNING count').bind(key,expiry).first();if(r.count===1)await db.prepare('DELETE FROM native_auth_rate WHERE expires<=?').bind(now).run();return r.count<=(kind==='register'?12:60)}
async function attempt(db,request,kind,challenge,name=null,identity=null){const now=Date.now(),t=rand(),prev=getCookie(request,ATTEMPT);const ops=[db.prepare('DELETE FROM native_auth_attempts WHERE expires<=?').bind(now)];if(tokenOK(prev))ops.push(db.prepare('DELETE FROM native_auth_attempts WHERE token_hash=?').bind(await hash(prev)));ops.push(db.prepare('INSERT INTO native_auth_attempts VALUES(?,?,?,?,?,?)').bind(await hash(t),kind,name,identity,challenge,now+300000));await db.batch(ops);return cookie(ATTEMPT,t,300)}
async function takeAttempt(db,request,kind){const t=getCookie(request,ATTEMPT);if(!tokenOK(t))return null;return db.prepare('DELETE FROM native_auth_attempts WHERE token_hash=? AND kind=? AND expires>? RETURNING username,identity,challenge').bind(await hash(t),kind,Date.now()).first()}
async function issue(db,request,identity,setup=null){const t=rand(),old=getCookie(request,SESSION),now=Date.now(),ops=[];if(setup)ops.push(...(Array.isArray(setup)?setup:[setup]));if(tokenOK(old))ops.push(db.prepare('DELETE FROM auth_sessions WHERE token_hash=?').bind(await hash(old)));ops.push(db.prepare('DELETE FROM auth_sessions WHERE expires<=?').bind(now));ops.push(db.prepare('INSERT INTO auth_sessions VALUES(?,?,?,?)').bind(await hash(t),identity,'native',now+604800000));await db.batch(ops);return [cookie(SESSION,t,604800),cookie(ATTEMPT,'',0)]}
async function register(db,request,identity,name,credential=null,deviceType=null,backedUp=false,password=null){const key=rand();const insert=db.prepare('INSERT INTO native_accounts(identity,username,access_hash,credential_id,public_key,counter,device_type,backed_up,created) VALUES(?,?,?,?,?,?,?,?,?)').bind(identity,name,await accessHash(name,key),credential?.id??null,credential?b64(credential.publicKey):null,credential?.counter??0,deviceType,backedUp?1:0,Date.now());try{const setup=[insert];if(password)setup.push(db.prepare('INSERT INTO native_passwords(identity,salt,verifier) VALUES(?,?,?)').bind(identity,password.salt,password.verifier));const cookies=await issue(db,request,identity,setup);return response({ok:true,username:name,accessKey:key},201,cookies)}catch{return denial('Account aanmaken is niet gelukt. Kies een andere gebruikersnaam en probeer opnieuw.',409)}}
// The browser uses PBKDF2-SHA256 with 600,000 iterations and a username-specific salt.
 // The server adds a unique random salt and a further PBKDF2 step. Never store or log the submitted proof.
 const passwordTable='CREATE TABLE IF NOT EXISTS native_passwords (identity TEXT PRIMARY KEY NOT NULL, salt TEXT NOT NULL, verifier TEXT NOT NULL)';
 async function passwordRecord(proof,salt=rand()){
  const km=await crypto.subtle.importKey('raw',bytes(proof),'PBKDF2',false,['deriveBits']);
  const digest=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:bytes(salt),iterations:10000},km,256);
  return {salt,verifier:b64(digest)};
 }
 function equalProof(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0}
export async function localAuth(request,env,url,origin,session){
 const db=env.DB,path=url.pathname.slice('/auth/local/'.length);if(!db||url.origin!==origin)return denial('Niet beschikbaar',503);
 if(path==='status'&&request.method==='GET'){await db.prepare('SELECT 1 FROM native_accounts LIMIT 1').first();return response({configured:true,passkey:true,accessKey:true})}
 if(path==='me'&&request.method==='GET'){const u=await session(request,env);if(!u)return response({signedIn:false});const a=await db.prepare('SELECT username FROM native_accounts WHERE identity=?').bind(u.id).first();return response({signedIn:true,username:a?.username??null})}
 if(request.method!=='POST'||request.headers.get('Origin')!==origin)return denial('Ongeldige herkomst',403);
 if(!['register/options','register/verify','register/key','login/options','login/verify','login/key','register/password','login/password','password/set','recovery/prepare','recovery/complete'].includes(path))return denial('Niet gevonden',404);
 const kind=path.startsWith('register/')?'register':'login';if(!await rate(db,request,kind))return denial('Te veel pogingen. Probeer het over enkele minuten opnieuw.',429);
 const rpID=new URL(origin).hostname,clear=cookie(ATTEMPT,'',0);let p;try{p=await readBody(request)}catch{return denial('Ongeldig verzoek')}
 try{
 if(path==='register/options'||path==='register/key'||path==='register/password'){
   const name=userName(p.username);if(!name)return denial('Kies 3–20 letters, cijfers, een streepje of underscore. Gebruik geen echte naam.');
   if(await db.prepare('SELECT identity FROM native_accounts WHERE username=?').bind(name).first())return denial('Kies een andere gebruikersnaam.',409);
   const identity='native:'+rand(),userID=bytes(identity.slice(7));
   if(path==='register/key')return await register(db,request,identity,name);
   if(path==='register/password'){if(!tokenOK(p.proof))return denial('Ongeldig wachtwoord');await db.prepare(passwordTable).bind().run();return await register(db,request,identity,name,null,null,false,await passwordRecord(p.proof));}
   const options=await generateRegistrationOptions({rpName:'Aetheria',rpID,userName:name,userDisplayName:name,userID,attestationType:'none',authenticatorSelection:{residentKey:'required',userVerification:'required'},supportedAlgorithmIDs:[-7,-257],timeout:90000});
   return response(options,200,[await attempt(db,request,'register',options.challenge,name,identity)]);
 }
 if(path==='register/verify'){
   const a=await takeAttempt(db,request,'register');if(!a)return response({error:'Registratie verlopen. Probeer opnieuw.'},400,[clear]);
   const result=await verifyRegistrationResponse({response:p.credential,expectedChallenge:a.challenge,expectedOrigin:origin,expectedRPID:rpID,requireUserVerification:true,supportedAlgorithmIDs:[-7,-257]});
   if(!result.verified)return denial('Passkey kon niet worden gecontroleerd.');
   const info=result.registrationInfo;return await register(db,request,a.identity,a.username,info.credential,info.credentialDeviceType,info.credentialBackedUp);
 }
 if(path==='login/options'){
   const options=await generateAuthenticationOptions({rpID,userVerification:'required',timeout:90000});return response(options,200,[await attempt(db,request,'login',options.challenge)]);
 }
 if(path==='login/verify'){
   const a=await takeAttempt(db,request,'login'),c=p.credential;if(!a||typeof c?.id!=='string'||c.id.length>1500)return denial(FAIL,401);
   const row=await db.prepare('SELECT * FROM native_accounts WHERE credential_id=?').bind(c.id).first();if(!row||!row.public_key)return denial(FAIL,401);
   if(c.response?.userHandle!==row.identity.slice(7))return denial(FAIL,401);
   const result=await verifyAuthenticationResponse({response:c,expectedChallenge:a.challenge,expectedOrigin:origin,expectedRPID:rpID,requireUserVerification:true,credential:{id:row.credential_id,publicKey:bytes(row.public_key),counter:row.counter}});
   if(!result.verified)return denial(FAIL,401);const info=result.authenticationInfo;
   const update=db.prepare('UPDATE native_accounts SET counter=?,device_type=?,backed_up=? WHERE identity=? AND counter=?').bind(info.newCounter,info.credentialDeviceType,info.credentialBackedUp?1:0,row.identity,row.counter);
   // Consume challenge before verifying; cloned/stale nonzero counters cannot be reused.
   const changed=await update.run();if(!changed.meta?.changes)return denial(FAIL,401);
   return response({ok:true},200,await issue(db,request,row.identity));
 }
 if(path==='recovery/prepare'){
   // No account lookup or recovery grant is made by this public endpoint.
   await db.prepare(recoveryTable).bind().run();
   await db.prepare('DELETE FROM native_recovery WHERE expires<=?').bind(Date.now()).run();
   return response({ok:true});
 }
 if(path==='recovery/complete'){
   const name=userName(p.username);if(!name||!tokenOK(p.recoveryKey)||!tokenOK(p.proof))return denial(FAIL,401);
   await db.prepare(recoveryTable).bind().run();await db.prepare(passwordTable).bind().run();
   const now=Date.now(),digest=await recoveryHash(name,p.recoveryKey);
   // Only an administrator with direct D1 database access can insert an approval.
   // Atomically consume the exact approved account-bound token, preventing replay.
   const approved=await db.prepare('DELETE FROM native_recovery WHERE identity=(SELECT identity FROM native_accounts WHERE username=?) AND token_hash=? AND expires>? AND expires<=? RETURNING identity').bind(name,digest,now,now+900000).first();
   if(!approved)return denial('Herstel niet goedgekeurd of verlopen. Maak een nieuw herstelverzoek of controleer de Cloudflare-goedkeuring.',401);
   const pw=await passwordRecord(p.proof),newKey=rand();
   await db.batch([
     db.prepare('UPDATE native_accounts SET access_hash=? WHERE identity=? AND username=?').bind(await accessHash(name,newKey),approved.identity,name),
     db.prepare('INSERT INTO native_passwords(identity,salt,verifier) VALUES(?,?,?) ON CONFLICT(identity) DO UPDATE SET salt=excluded.salt,verifier=excluded.verifier').bind(approved.identity,pw.salt,pw.verifier),
     db.prepare('DELETE FROM auth_sessions WHERE identity=?').bind(approved.identity)
   ]);
   return response({ok:true,username:name,accessKey:newKey},200,await issue(db,request,approved.identity));
 }
 if(path==='login/password'||path==='password/set'){
   const name=userName(p.username);if(!name||!tokenOK(p.proof))return denial(FAIL,401);
   await db.prepare(passwordTable).bind().run();
   if(path==='password/set'){
     if(!tokenOK(p.accessKey))return denial(FAIL,401);
     const account=await db.prepare('SELECT identity FROM native_accounts WHERE username=? AND access_hash=?').bind(name,await accessHash(name,p.accessKey)).first();
     if(!account)return denial(FAIL,401);
     const password=await passwordRecord(p.proof);
     await db.prepare('INSERT INTO native_passwords(identity,salt,verifier) VALUES(?,?,?) ON CONFLICT(identity) DO UPDATE SET salt=excluded.salt,verifier=excluded.verifier').bind(account.identity,password.salt,password.verifier).run();
     return response({ok:true},200,await issue(db,request,account.identity));
   }
   const row=await db.prepare('SELECT a.identity,p.salt,p.verifier FROM native_accounts a JOIN native_passwords p ON a.identity=p.identity WHERE a.username=?').bind(name).first();
   const record=await passwordRecord(p.proof,row?.salt??rand());
   if(!row||!equalProof(record.verifier,row.verifier))return denial(FAIL,401);
   return response({ok:true},200,await issue(db,request,row.identity));
 }
 if(path==='login/key'){
   const name=userName(p.username),key=typeof p.accessKey==='string'?p.accessKey.trim():'';if(!name||!tokenOK(key))return denial(FAIL,401);
   const row=await db.prepare('SELECT identity FROM native_accounts WHERE username=? AND access_hash=?').bind(name,await accessHash(name,key)).first();if(!row)return denial(FAIL,401);
   return response({ok:true},200,await issue(db,request,row.identity));
 }
 }catch{return denial(kind==='register'?'Registratie is niet gelukt. Probeer opnieuw.':FAIL,400)}
 return denial('Niet gevonden',404);
}
export async function accountProgress(request,env,user){
 const db=env.DB;if(!user)return denial('Log in om voortgang op te slaan.',401);
 if(request.method==='GET'){const a=await db.prepare('SELECT progress FROM account_progress WHERE identity=?').bind(user.id).first();return response({progress:a?JSON.parse(a.progress):null})}
 if(request.method!=='POST')return denial('Ongeldig verzoek',405);
 let p;try{p=await readBody(request,2048)}catch{return denial('Ongeldige voortgang')}
 if(!Array.isArray(p?.got)||p.got.length!==8||p.got.some(v=>typeof v!=='boolean')||typeof p.completed!=='boolean'||!['boy','girl'].includes(p.avatar)||![p.x,p.z].every(Number.isFinite)||Math.abs(p.x)>152||Math.abs(p.z)>135)return denial('Ongeldige voortgang');
 const progress={got:p.got,completed:p.completed,x:p.x,z:p.z,avatar:p.avatar};await db.prepare('INSERT INTO account_progress(identity,progress,updated) VALUES(?,?,?) ON CONFLICT(identity) DO UPDATE SET progress=excluded.progress,updated=excluded.updated').bind(user.id,JSON.stringify(progress),Date.now()).run();return response({ok:true});
}
