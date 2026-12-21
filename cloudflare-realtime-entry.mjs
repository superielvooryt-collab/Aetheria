import {Chronicle} from './chronicle-core.mjs';
import {FrontierSocial} from './frontier-social.mjs';
import {localAuth,accountProgress} from './local-auth.mjs';
import game, {validMessage,verified,profileData} from './.aetheria-build/dist/server/index.js';

const encoder = new TextEncoder();
const decoder = new TextDecoder();
const valid = t => typeof t === 'string' && /^[A-Za-z0-9_-]{43}$/.test(t);
const base64url = a => btoa(String.fromCharCode(...new Uint8Array(a))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
const decode = s => Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/').padEnd(Math.ceil(s.length/4)*4,'=')),x=>x.charCodeAt(0));
const random = () => base64url(crypto.getRandomValues(new Uint8Array(32)));
const hashBytes = s => crypto.subtle.digest('SHA-256',encoder.encode(s));
const hash = async s => Array.from(new Uint8Array(await hashBytes(s)),n=>n.toString(16).padStart(2,'0')).join('');
const cookieNames = {session:'__Host-aetheria_session',state:'__Host-aetheria_oauth'};
const cookie = (n,v,age) => n+'='+v+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+age;
const readCookie = (r,n) => (r.headers.get('Cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(n+'='))?.slice(n.length+1);
const configured = e => Boolean(e.DB && e.GOOGLE_CLIENT_ID && e.GOOGLE_CLIENT_SECRET);
const headers = {'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
function json(value,status=200){return Response.json(value,{status,headers});}
function redirect(location,cookies=[]){
  const h=new Headers({...headers,Location:location});
  for(const c of cookies)h.append('Set-Cookie',c);
  return new Response(null,{status:303,headers:h});
}
const pagesOrigin = 'https://aetheria-emerald-reach.pages.dev';
const originFor = (env,url) => url.origin===pagesOrigin ? pagesOrigin : env.PUBLIC_ORIGIN || 'https://aetheria.noir-bookkeeping.workers.dev';
async function session(request,env){
  const t=readCookie(request,cookieNames.session);
  if(!env.DB||!valid(t))return null;
  const row=await env.DB.prepare('SELECT identity,email_hash FROM auth_sessions WHERE token_hash=? AND expires>?').bind(await hash(t),Date.now()).first();
  if(!row)return null;
  let owner=!!env.AETHERIA_OWNER_EMAIL && row.email_hash===await hash(env.AETHERIA_OWNER_EMAIL.trim().toLowerCase());
  // Native ownership is tied to the exact confirmed account, not to a reusable username.
  if(row.identity.startsWith('native:')&&(await hash('aetheria-account:'+row.identity)).slice(0,10).toUpperCase()==='A7EAD8845D'){
    const a=await env.DB.prepare('SELECT username FROM native_accounts WHERE identity=?').bind(row.identity).first();
    owner=a?.username==='superiel';
  }
  return {id:row.identity,sessionHash:await hash(t),owner};
}
let jwks, keysAt=0;
async function getJSON(url,options={}){
  const response=await fetch(url,{...options,redirect:'error',signal:AbortSignal.timeout(10000)});
  if(!response.ok)throw Error('OAuth request failed');
  return response.json();
}
async function claims(token,nonce,clientId){
  if(typeof token!=='string'||token.length>12000)throw Error('Invalid token');
  const parts=token.split('.'); if(parts.length!==3)throw Error('Invalid token');
  const head=JSON.parse(decoder.decode(decode(parts[0]))), c=JSON.parse(decoder.decode(decode(parts[1])));
  if(head.alg!=='RS256'||typeof head.kid!=='string')throw Error('Invalid signature algorithm');
  if(!jwks||Date.now()-keysAt>3600000||!jwks.some(k=>k.kid===head.kid)){
    jwks=(await getJSON('https://www.googleapis.com/oauth2/v3/certs')).keys;
    keysAt=Date.now();
  }
  const jwk=jwks.find(k=>k.kid===head.kid&&k.kty==='RSA'&&(!k.use||k.use==='sig'));
  if(!jwk)throw Error('Unknown key');
  const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,decode(parts[2]),encoder.encode(parts[0]+'.'+parts[1])))throw Error('Invalid signature');
  const now=Date.now()/1000;
  if(!['https://accounts.google.com','accounts.google.com'].includes(c.iss)||c.aud!==clientId||(c.azp&&c.azp!==clientId)||!Number.isFinite(c.exp)||!Number.isFinite(c.iat)||c.exp<=now||c.iat>now+60||c.nonce!==nonce||typeof c.sub!=='string'||!c.sub||c.sub.length>255||c.email_verified!==true||typeof c.email!=='string')throw Error('Invalid claims');
  return c;
}
async function auth(request,env,url){
  const origin=originFor(env,url), path=url.pathname;
  const googleConfigured=configured(env)&&origin!==pagesOrigin;
  if(path==='/auth/status')return json({configured:googleConfigured&&url.origin===origin});
  if(url.origin!==origin)return json({error:'Ongeldige herkomst'},403);
  const callback=origin+'/auth/google/callback';
  const clear=cookie(cookieNames.state,'',0);
  if(path==='/auth/google'){
    if(request.method!=='GET')return json({error:'Method not allowed'},405);
    if(!googleConfigured)return redirect('/?auth=setup');
    const state=random(),verifier=random(),nonce=random(),db=env.DB;
    await db.batch([db.prepare('DELETE FROM oauth_attempts WHERE expires<=?').bind(Date.now()),db.prepare('DELETE FROM auth_sessions WHERE expires<=?').bind(Date.now()),db.prepare('INSERT INTO oauth_attempts VALUES(?,?,?,?)').bind(await hash(state),verifier,nonce,Date.now()+600000)]);
    const u=new URL('https://accounts.google.com/o/oauth2/v2/auth');
    u.search=new URLSearchParams({client_id:env.GOOGLE_CLIENT_ID,redirect_uri:callback,response_type:'code',scope:'openid email',state,nonce,code_challenge:base64url(await hashBytes(verifier)),code_challenge_method:'S256',prompt:'select_account'}).toString();
    return redirect(u.href,[cookie(cookieNames.state,state,600)]);
  }
  if(path==='/auth/google/callback'){
    if(request.method!=='GET')return json({error:'Method not allowed'},405);
    const state=url.searchParams.get('state'),code=url.searchParams.get('code');
    if(!googleConfigured||!valid(state)||readCookie(request,cookieNames.state)!==state||!code||code.length>4096)return redirect('/?auth=failed',[clear]);
    const db=env.DB;
    try{
      const row=await db.prepare('DELETE FROM oauth_attempts WHERE state_hash=? AND expires>? RETURNING verifier,nonce').bind(await hash(state),Date.now()).first();
      if(!row)return redirect('/?auth=failed',[clear]);
      const token=await getJSON('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({code,client_id:env.GOOGLE_CLIENT_ID,client_secret:env.GOOGLE_CLIENT_SECRET,redirect_uri:callback,grant_type:'authorization_code',code_verifier:row.verifier})});
      const c=await claims(token.id_token,row.nonce,env.GOOGLE_CLIENT_ID),t=random(),old=readCookie(request,cookieNames.session);
      const statements=[];
      if(valid(old))statements.push(db.prepare('DELETE FROM auth_sessions WHERE token_hash=?').bind(await hash(old)));
      statements.push(db.prepare('INSERT INTO auth_sessions VALUES(?,?,?,?)').bind(await hash(t),await hash('google:'+c.sub),await hash(c.email.trim().toLowerCase()),Date.now()+604800000));
      await db.batch(statements);
      return redirect('/',[clear,cookie(cookieNames.session,t,604800)]);
    }catch{return redirect('/?auth=failed',[clear]);}
  }
  if(path==='/auth/logout'){
    if(request.method!=='POST'||request.headers.get('Origin')!==origin)return json({error:'Ongeldige herkomst'},403);
    const t=readCookie(request,cookieNames.session);
    if(env.DB&&valid(t))await env.DB.prepare('DELETE FROM auth_sessions WHERE token_hash=?').bind(await hash(t)).run();
    return redirect('/',[cookie(cookieNames.session,'',0)]);
  }
  return json({error:'Not found'},404);
}
async function boundedBody(request,limit=80000){
  const length=Number(request.headers.get('Content-Length')||0);
  if(length>limit)throw new RangeError('Body too large');
  if(!request.body)return undefined;
  const reader=request.body.getReader(), chunks=[]; let size=0;
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>limit){await reader.cancel();throw new RangeError('Body too large');}chunks.push(value);}
  const body=new Uint8Array(size);let offset=0;for(const c of chunks){body.set(c,offset);offset+=c.byteLength;}return body;
}
export default {async fetch(request,env){
  const url=new URL(request.url),path=url.pathname;
  try{
    if(path.startsWith('/auth/local/'))return await localAuth(request,env,url,originFor(env,url),session);
    if(path.startsWith('/auth/'))return await auth(request,env,url);
    const api=path.startsWith('/api/');
    if(!api&&!['GET','HEAD'].includes(request.method))return json({error:'Method not allowed'},405);
    if(api&&!['GET','HEAD'].includes(request.method)&&request.headers.get('Origin')!==originFor(env,url))return json({error:'Ongeldige herkomst'},403);
    const safeHeaders=new Headers(request.headers);
    for(const key of [...safeHeaders.keys()])if(key.startsWith('aetheria-authenticated-')||key.startsWith('oai-authenticated-')||key.startsWith('aetheria-realtime-'))safeHeaders.delete(key);
    const user=api?await session(request,env):null;
    if(user){safeHeaders.set('aetheria-authenticated-id',user.id);if(user.owner)safeHeaders.set('aetheria-authenticated-owner','1');}
    // Auth remains fail-closed until credentials are configured. Never trust client-supplied identity headers.
    if(api&&path!=='/api/profile'&&!user)return json({error:'Log in om online te spelen.',code:'signin'},401);
    if(path==='/api/private-progress')return await accountProgress(request,env,user);
    if(path==='/api/realtime'&&request.headers.get('Origin')!==originFor(env,url))return json({error:'Ongeldige herkomst'},403);
    const body=['GET','HEAD'].includes(request.method)?undefined:await boundedBody(request);
    if(['/api/realtime','/api/economy','/api/staff'].includes(path)){
      if(!env.ROOM||!user)return json({error:'Realtime lobby niet beschikbaar'},503);
      safeHeaders.set('aetheria-realtime-session',user.sessionHash);
      return env.ROOM.get(env.ROOM.idFromName('main-world')).fetch(new Request(request.url,{method:request.method,headers:safeHeaders,body}));
    }
    if(['/api/lobby','/api/public-voice'].includes(path))return json({error:'Vernieuw de game voor de realtime lobby.'},409);
    const result=await game.fetch(new Request(url,{method:request.method,headers:safeHeaders,body}),env);
    const h=new Headers(result.headers);h.set('X-Frame-Options','DENY');h.set('Referrer-Policy','strict-origin-when-cross-origin');
    return new Response(request.method==='HEAD'?null:result.body,{status:result.status,headers:h});
  }catch(e){if(e instanceof RangeError)return json({error:'Verzoek te groot'},413);return json({error:'Service tijdelijk niet beschikbaar'},503);}
}};


const response=(body,status=200)=>({body,status});
const dist=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2;
const present=(p,now)=>p.position&&now-p.seen<16000&&!p.account.restricted;
const voicePresent=(p,now)=>present(p,now)&&now-p.voiceAt<10000&&p.voiceAt>0&&p.timeout<=now;
const reply=(error,status)=>response({error},status);
const safeSend=(ws,x)=>{try{ws.send(JSON.stringify(x));}catch{}};
const sanitized=p=>({id:p.id,...p.position,code:p.account.code,role:p.account.role,cosmetic:p.cosmetic||'default'});
export class RoomCore {
  constructor(clock=()=>Date.now(),capacity=50){this.now=clock;this.capacity=capacity;this.peers=new Map();this.frames=[];this.serial=clock()*1000;this.event=null;this.social=new FrontierSocial();this.chronicle=new Chronicle();}
  add(peer){
    for(const [key,p] of this.peers)if(p.identity===peer.identity||this.now()-(p.seen||p.connectedAt)>45000){this.drop(key);try{p.socket.close(1000,'Nieuwe sessie');}catch{}}
    if(this.peers.size>=this.capacity)return false;
    Object.assign(peer,{connectedAt:this.now(),id:null,position:null,seen:0,voiceAt:0,timeout:peer.timeout||0,blocks:peer.blocks||new Set(),frameTimes:[],lastVoice:0,cosmetic:peer.cosmetic||'default'});
    this.peers.set(peer.socket,peer);return true;
  }
  drop(socket){const p=this.peers.get(socket);if(p){this.peers.delete(socket);this.frames=this.frames.filter(f=>f.sender!==p.id);}}
  clean(now){this.frames=this.frames.filter(f=>now-f.at<2500);}
  async lobby(p,data,storage){
    const now=this.now();
    if(!await verified(data)||![data.x,data.y,data.z,data.angle].every(Number.isFinite)||Math.abs(data.x)>108||Math.abs(data.z)>96||Math.abs(data.y)>30)return reply('Ongeldige speler',400);
    if(p.id&&p.id!==data.id)return reply('Ongeldige sessie',401);
    if(!p.id&&[...this.peers.values()].some(q=>q!==p&&q.id===data.id))return reply('Sessie al in gebruik',409);
    if(p.account.restricted)return response(p.account.restricted,403);
    if(p.seen&&now-p.seen<550)return reply('Even wachten',429);
    p.id=data.id;
    const prev=p.position||{message:'',message_at:0,ceremony_at:0};
    const shrines={aurora:[-48,-27],skyreach:[38,-42],petal:[-48,25],tide:[44,30],cascade:[-75,-38],sunspire:[72,-36],amber:[66,49],violet:[-70,45]};
    const site=typeof data.shrine==='string'&&Object.hasOwn(shrines,data.shrine)?shrines[data.shrine]:null;
    const shrine=site&&Math.hypot(data.x-site[0],data.z-site[1])<5&&now-(prev.shrine_at||0)>11000;

    const msg=p.account.mutedUntil<=now&&validMessage(data.message)&&now-prev.message_at>3500?data.message:'';
    const ceremony=data.ceremony===true&&Math.hypot(data.x,data.z+32)<5&&now-prev.ceremony_at>18000?now:prev.ceremony_at;
    p.position={x:data.x,y:data.y,z:data.z,angle:data.angle,moving:data.moving?1:0,run:Number.isFinite(data.run)?Math.max(0,Math.min(1,data.run)):0,air:Number.isFinite(data.air)?Math.max(0,Math.min(1,data.air)):0,crouch:data.crouch===true,swimming:data.swimming===true,diving:data.diving===true,rolling:data.rolling===true,climbing:data.climbing===true,appearance:typeof data.appearance==='string'&&/^[0-3]{3}$/.test(data.appearance)?data.appearance:'000',emote:['wave','dance','cheer','sit'].includes(data.emote)?data.emote:'',emoteAge:Number.isFinite(data.emoteAge)?Math.max(0,Math.min(20,data.emoteAge)):0,avatar:data.avatar==='girl'?'girl':'boy',message:msg||prev.message,message_at:msg?now:prev.message_at,ceremony_at:ceremony,shrine:shrine?data.shrine:prev.shrine||'',shrine_at:shrine?now:prev.shrine_at||0};
    p.seen=now;
    const players=[...this.peers.values()].filter(q=>present(q,now)).map(q=>{const r=sanitized(q);if(now-r.message_at>=11000)r.message='';return r;});
    const social=this.social.update(p,data.social,[...this.peers.values()].filter(q=>present(q,now)),now);
    const chronicle=await this.chronicle.transact(p,data.chronicle,p.position,now,storage,[...this.peers.values()]);
    return response({account:p.account,players,now,social,chronicle,worldEvent:this.event&&this.event.expires>now?this.event:null,chatAccepted:data.message?!!msg:null});
  }
  async voice(p,data,moderate){
    const now=this.now();
    if(!p.id||p.id!==data.id||!await verified(data)||!present(p,now))return reply('Verbind eerst met de lobby.',409);
    if(p.account.restricted)return response(p.account.restricted,403);
    if(data.action==='leave'){p.voiceAt=0;this.frames=this.frames.filter(f=>f.sender!==p.id);return response({ok:true});}
    if(['block','unblock','report'].includes(data.action)){
      const target=[...this.peers.values()].find(q=>q.id===data.target&&q!==p&&present(q,now));
      if(!target)return reply('Speler is niet meer online.',404);
      if(data.action==='unblock')p.blocks.delete(target.account.code);else p.blocks.add(target.account.code);
      return response(await moderate(p,target,data.action,now));
    }
    if(data.action!=='tick')return reply('Ongeldige actie',400);
    if(p.timeout>now){p.voiceAt=0;return response({timeout:p.timeout,now},403);}
    if(p.lastVoice&&now-p.lastVoice<450)return reply('Even wachten',429);
    p.lastVoice=now;p.voiceAt=now;this.clean(now);
    const nearby=[...this.peers.values()].filter(q=>q!==p&&voicePresent(q,now)&&dist(p.position,q.position)<=1764).map(q=>({q,d:dist(p.position,q.position)})).sort((a,b)=>a.d-b.d).slice(0,12);
    const allowed=nearby.filter(({q})=>!p.blocks.has(q.account.code)&&!q.blocks.has(p.account.code)).slice(0,4);
    // Keep ASMR proximity and bound server bandwidth: no more than four simultaneous audible neighbours.
    if(allowed.length&&p.account.mutedUntil<=now&&Array.isArray(data.chunks)){
      p.frameTimes=p.frameTimes.filter(t=>now-t<3000);
      for(const payload of data.chunks.slice(0,2)){
        if(p.frameTimes.length>=5||typeof payload!=='string'||payload.length!==32000||!/^[A-Za-z0-9+/]+$/.test(payload))continue;
        this.serial=Math.max(this.serial+1,now*1000);this.frames.push({id:this.serial,sender:p.id,payload,at:now});p.frameTimes.push(now);
      }
    }
    const ids=new Set(allowed.map(({q})=>q.id));
    const cursor=Number.isSafeInteger(data.cursor)&&data.cursor>=0?data.cursor:0;
    const frames=this.frames.filter(f=>f.id>cursor&&ids.has(f.sender)).slice(-12).map(({id,sender,payload})=>({id,sender,payload}));
    return response({now,staffMuted:p.account.mutedUntil>now,nearby:nearby.map(({q,d})=>({id:q.id,x:q.position.x,z:q.position.z,distance2:d,blocked:p.blocks.has(q.account.code)||q.blocks.has(p.account.code)})),frames});
  }
}
export class AetheriaRoom {
  constructor(ctx,env){this.ctx=ctx;this.env=env;this.core=new RoomCore();this.refreshed=0;this.refreshing=null;this.socialReady=ctx.storage?.get?Promise.all([ctx.storage.get('frontier-friends').then(v=>this.core.social.hydrate(v)).catch(()=>{}),ctx.storage.get('chronicle-global').then(v=>this.core.chronicle.hydrateGlobal(v))]):Promise.resolve();}
  async gameCall(path,request,body){
    const h=new Headers(request.headers);h.set('Content-Type','application/json');
    // Preserve the validated public origin; the inner game checks CSRF against this URL.
    const req=new Request(new URL(path,request.url),{method:body===undefined?'GET':'POST',headers:h,body:body===undefined?undefined:JSON.stringify(body)});
    return game.fetch(req,this.env);
  }
  async refresh(force=false){
    if(this.refreshing)return this.refreshing;
    if(!force&&Date.now()-this.refreshed<15000)return;
    this.refreshing=(async()=>{
      const now=Date.now(),db=this.env.DB,peers=[...this.core.peers.values()];
      if(peers.length){
        const ph=peers.map(()=>'?').join(',');
        const [accounts,sessions,timeoutRows,event]=await Promise.all([
          db.prepare('SELECT a.*,w.equipped FROM game_accounts a LEFT JOIN wallets w ON w.id=a.id WHERE a.code IN ('+ph+')').bind(...peers.map(p=>p.account.code)).all(),
          db.prepare('SELECT token_hash FROM auth_sessions WHERE expires>? AND token_hash IN ('+ph+')').bind(now,...peers.map(p=>p.sessionHash)).all(),
          db.prepare('SELECT id,until FROM vc_timeouts WHERE until>? AND id IN ('+ph+')').bind(now,...peers.map(p=>p.account.code)).all(),
          db.prepare('SELECT kind,started,expires FROM world_event WHERE slot=1 AND expires>?').bind(now).first()
        ]);
        const active=new Set(sessions.results.map(r=>r.token_hash)),a=new Map(accounts.results.map(r=>[r.code,r])),t=new Map(timeoutRows.results.map(r=>[r.id,r.until]));
        for(const p of peers){
          const row=a.get(p.account.code);
          if(!row||!active.has(p.sessionHash)){this.core.drop(p.socket);try{p.socket.close(1008,'Sessie verlopen');}catch{}continue;}
          p.account=profileData(row);p.cosmetic=row.equipped||'default';p.timeout=t.get(row.code)||0;
          if(p.account.restricted||p.account.mutedUntil>now||p.timeout>now){this.core.frames=this.core.frames.filter(f=>f.sender!==p.id);if(p.account.restricted||p.timeout>now)p.voiceAt=0;if(p.position){p.position.message='';p.position.message_at=0;}}
        }
        this.core.event=event;
      }
      this.refreshed=now;
    })().finally(()=>{this.refreshing=null;});
    return this.refreshing;
  }
  async moderate(p,q,action,now){
    const d=this.env.DB,owner=p.account.code,target=q.account.code;
    if(action==='unblock'){await d.prepare('DELETE FROM vc_blocks WHERE owner=? AND target=?').bind(owner,target).run();return {ok:true};}
    await d.prepare('INSERT OR REPLACE INTO vc_blocks(owner,target,created) VALUES(?,?,?)').bind(owner,target,now).run();
    if(action!=='report')return {ok:true};
    const recent=await d.prepare('SELECT COUNT(*) AS n FROM vc_reports WHERE reporter=? AND created>?').bind(owner,now-300000).first();
    if(recent.n>=5)return {ok:true,reportLimited:true};
    await d.prepare('INSERT INTO vc_reports(reporter,target,created) VALUES(?,?,?) ON CONFLICT(reporter,target) DO UPDATE SET created=excluded.created WHERE vc_reports.created<=?').bind(owner,target,now,now-600000).run();
    const count=await d.prepare('SELECT COUNT(*) AS n FROM vc_reports WHERE target=? AND created>?').bind(target,now-600000).first();
    if(count.n>=2){const until=now+600000;await d.prepare('INSERT INTO vc_timeouts(id,until) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET until=MAX(until,excluded.until)').bind(target,until).run();q.timeout=until;q.voiceAt=0;this.core.frames=this.core.frames.filter(f=>f.sender!==q.id);}
    return {ok:true};
  }
  async syncPlayers(peers){
    const now=Date.now(),stmts=[];
    for(const p of peers){if(!present(p,now)||!p.id)continue;const x=p.position;
      stmts.push(this.env.DB.prepare('INSERT INTO players(id,x,y,z,angle,moving,message,message_at,last_seen,ceremony_at,avatar,cosmetic,account_id) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,(SELECT id FROM game_accounts WHERE code=?)) ON CONFLICT(id) DO UPDATE SET x=excluded.x,y=excluded.y,z=excluded.z,angle=excluded.angle,moving=excluded.moving,last_seen=excluded.last_seen,avatar=excluded.avatar,cosmetic=excluded.cosmetic,account_id=excluded.account_id').bind(p.id,x.x,x.y,x.z,x.angle,x.moving,'',0,now,x.ceremony_at,x.avatar,p.cosmetic,p.account.code));}
    if(stmts.length)await this.env.DB.batch(stmts);
  }
  async fetch(request){
    const path=new URL(request.url).pathname, identity=request.headers.get('aetheria-authenticated-id'),sessionHash=request.headers.get('aetheria-realtime-session');
    if(!identity||!sessionHash)return new Response('Unauthorized',{status:401});
    if(path==='/api/realtime'){
      if(request.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response('WebSocket required',{status:426});
      const profile=await (await this.gameCall('/api/profile',request)).json();
      if(!profile.signedIn||profile.account.restricted)return new Response('Account restricted',{status:403});
      const [pairClient,pairServer]=Object.values(new WebSocketPair());
      const [b,t,w]=await Promise.all([this.env.DB.prepare('SELECT target FROM vc_blocks WHERE owner=?').bind(profile.account.code).all(),this.env.DB.prepare('SELECT until FROM vc_timeouts WHERE id=? AND until>?').bind(profile.account.code,Date.now()).first(),this.env.DB.prepare('SELECT w.equipped FROM wallets w JOIN game_accounts a ON a.id=w.id WHERE a.code=?').bind(profile.account.code).first()]);
      const p={identity,sessionHash,account:profile.account,socket:pairServer,blocks:new Set(b.results.map(r=>r.target)),timeout:t?.until||0,cosmetic:w?.equipped||'default'};
      if(!this.core.add(p))return new Response('Lobby vol (50 spelers)',{status:503});
      pairServer.accept();
      const close=()=>this.core.drop(pairServer);
      pairServer.addEventListener('close',close);pairServer.addEventListener('error',close);
      let busy=false;
      pairServer.addEventListener('message',async event=>{
        if(!this.core.peers.has(pairServer))return;
        if(typeof event.data!=='string'||event.data.length>80000){pairServer.close(1009,'Te groot');close();return;}
        let m;try{m=JSON.parse(event.data);}catch{return;}
        if(!Number.isSafeInteger(m.rid)||!m.data||typeof m.data!=='object')return;
        if(busy){safeSend(pairServer,{rid:m.rid,...reply('Even wachten',429)});return;}
        busy=true;
        try{
          await this.refresh();await this.socialReady;
          if(!this.core.peers.has(pairServer))return;
          const result=m.path==='/api/lobby'?await this.core.lobby(p,m.data,this.ctx.storage):m.path==='/api/public-voice'?await this.core.voice(p,m.data,(a,b,c,n)=>this.moderate(a,b,c,n)):reply('Onbekend verzoek',404);
          if(m.path==='/api/lobby'&&['accept','remove'].includes(m.data.social?.type)&&this.ctx.storage?.put)await this.ctx.storage.put('frontier-friends',this.core.social.dump());
          safeSend(pairServer,{rid:m.rid,...result});
        }catch{safeSend(pairServer,{rid:m.rid,...reply('Verbinding tijdelijk onderbroken',503)});}
        finally{busy=false;}
      });
      return new Response(null,{status:101,webSocket:pairClient});
    }
    if(!['/api/economy','/api/staff'].includes(path)||request.method!=='POST')return new Response('Not found',{status:404});
    const p=[...this.core.peers.values()].find(x=>x.identity===identity&&x.sessionHash===sessionHash);
    const data=await request.json();if(!p||!present(p,Date.now()))return Response.json({error:'Verbind eerst met de lobby.'},{status:409});
    if(path==='/api/economy'){
      if(p.id!==data.session?.id||!await verified(data.session))return Response.json({error:'Ongeldige sessie'},{status:401});
      await this.syncPlayers([p]);
    }else if(['list','warn','kick','mute','ban','unmute','unban','promote','demote'].includes(data.action)&&['staff','owner'].includes(p.account.role))await this.syncPlayers([...this.core.peers.values()]);
    const result=await this.gameCall(path,request,data);
    if(result.ok){if(path==='/api/staff'||data.action!=='balance'){if(this.refreshing)await this.refreshing;await this.refresh(true);}else await this.refresh();}
    return result;
  }
}
