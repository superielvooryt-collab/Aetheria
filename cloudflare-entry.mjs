import game from './.aetheria-build/dist/server/index.js';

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
const originFor = env => env.PUBLIC_ORIGIN || 'https://aetheria.noir-bookkeeping.workers.dev';
async function session(request,env){
  const t=readCookie(request,cookieNames.session);
  if(!configured(env)||!valid(t))return null;
  const row=await env.DB.prepare('SELECT identity,email_hash FROM auth_sessions WHERE token_hash=? AND expires>?').bind(await hash(t),Date.now()).first();
  return row?{id:row.identity,owner:!!env.AETHERIA_OWNER_EMAIL && row.email_hash===await hash(env.AETHERIA_OWNER_EMAIL.trim().toLowerCase())}:null;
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
  const origin=originFor(env), path=url.pathname;
  if(path==='/auth/status')return json({configured:configured(env)&&url.origin===origin});
  if(url.origin!==origin)return json({error:'Ongeldige herkomst'},403);
  const callback=origin+'/auth/google/callback';
  const clear=cookie(cookieNames.state,'',0);
  if(path==='/auth/google'){
    if(request.method!=='GET')return json({error:'Method not allowed'},405);
    if(!configured(env))return redirect('/?auth=setup');
    const state=random(),verifier=random(),nonce=random(),db=env.DB;
    await db.batch([db.prepare('DELETE FROM oauth_attempts WHERE expires<=?').bind(Date.now()),db.prepare('DELETE FROM auth_sessions WHERE expires<=?').bind(Date.now()),db.prepare('INSERT INTO oauth_attempts VALUES(?,?,?,?)').bind(await hash(state),verifier,nonce,Date.now()+600000)]);
    const u=new URL('https://accounts.google.com/o/oauth2/v2/auth');
    u.search=new URLSearchParams({client_id:env.GOOGLE_CLIENT_ID,redirect_uri:callback,response_type:'code',scope:'openid email',state,nonce,code_challenge:base64url(await hashBytes(verifier)),code_challenge_method:'S256',prompt:'select_account'}).toString();
    return redirect(u.href,[cookie(cookieNames.state,state,600)]);
  }
  if(path==='/auth/google/callback'){
    if(request.method!=='GET')return json({error:'Method not allowed'},405);
    const state=url.searchParams.get('state'),code=url.searchParams.get('code');
    if(!configured(env)||!valid(state)||readCookie(request,cookieNames.state)!==state||!code||code.length>4096)return redirect('/?auth=failed',[clear]);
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
    if(path.startsWith('/auth/'))return await auth(request,env,url);
    const api=path.startsWith('/api/');
    if(!api&&!['GET','HEAD'].includes(request.method))return json({error:'Method not allowed'},405);
    if(api&&!['GET','HEAD'].includes(request.method)&&request.headers.get('Origin')!==originFor(env))return json({error:'Ongeldige herkomst'},403);
    const safeHeaders=new Headers(request.headers);
    for(const key of [...safeHeaders.keys()])if(key.startsWith('aetheria-authenticated-')||key.startsWith('oai-authenticated-'))safeHeaders.delete(key);
    const user=api?await session(request,env):null;
    if(user){safeHeaders.set('aetheria-authenticated-id',user.id);if(user.owner)safeHeaders.set('aetheria-authenticated-owner','1');}
    // Auth remains fail-closed until credentials are configured. Never trust client-supplied identity headers.
    if(api&&path!=='/api/profile'&&!user)return json({error:'Log in om online te spelen.',code:'signin'},401);
    const body=['GET','HEAD'].includes(request.method)?undefined:await boundedBody(request);
    const result=await game.fetch(new Request(url,{method:request.method,headers:safeHeaders,body}),env);
    const h=new Headers(result.headers);h.set('X-Frame-Options','DENY');h.set('Referrer-Policy','strict-origin-when-cross-origin');
    return new Response(request.method==='HEAD'?null:result.body,{status:result.status,headers:h});
  }catch(e){if(e instanceof RangeError)return json({error:'Verzoek te groot'},413);return json({error:'Service tijdelijk niet beschikbaar'},503);}
}};
