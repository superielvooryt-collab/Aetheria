import {HOME_ITEMS} from './market-data.mjs';
const schema=[
 `CREATE TABLE IF NOT EXISTS market_licenses(account_id TEXT NOT NULL,sku TEXT NOT NULL,PRIMARY KEY(account_id,sku))`,
 `CREATE TABLE IF NOT EXISTS market_receipts(account_id TEXT NOT NULL,req TEXT NOT NULL,sku TEXT NOT NULL,cost INTEGER NOT NULL CHECK(cost>0),PRIMARY KEY(account_id,req))`,
 `CREATE TABLE IF NOT EXISTS market_offers(id TEXT PRIMARY KEY,seller TEXT NOT NULL,buyer TEXT NOT NULL,seller_code TEXT NOT NULL,buyer_code TEXT NOT NULL,sku TEXT NOT NULL,bit INTEGER NOT NULL CHECK(bit>=0),price INTEGER NOT NULL CHECK(price BETWEEN 1 AND 2000),status TEXT NOT NULL DEFAULT 'pending',created INTEGER NOT NULL,expires INTEGER NOT NULL,CHECK(seller<>buyer))`,
 `CREATE INDEX IF NOT EXISTS market_seller ON market_offers(seller,status,expires)`,
 `CREATE INDEX IF NOT EXISTS market_buyer ON market_offers(buyer,status,expires)`,
 `CREATE TRIGGER IF NOT EXISTS market_buy_guard BEFORE INSERT ON market_receipts BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM wallets WHERE id=NEW.account_id AND balance>=NEW.cost) THEN RAISE(ABORT,'market funds') END;
 SELECT CASE WHEN EXISTS(SELECT 1 FROM market_licenses WHERE account_id=NEW.account_id AND sku=NEW.sku) THEN RAISE(ABORT,'market owned') END; END`,
 `CREATE TRIGGER IF NOT EXISTS market_buy_apply AFTER INSERT ON market_receipts BEGIN
 UPDATE wallets SET balance=balance-NEW.cost WHERE id=NEW.account_id;
 INSERT INTO market_licenses VALUES(NEW.account_id,NEW.sku); END`,
 `CREATE TRIGGER IF NOT EXISTS market_trade_guard BEFORE UPDATE OF status ON market_offers WHEN NEW.status='accepted' BEGIN
 SELECT CASE WHEN OLD.status<>'pending' THEN RAISE(ABORT,'market closed') END;
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM wallets WHERE id=OLD.buyer AND balance>=OLD.price) OR NOT EXISTS(SELECT 1 FROM wallets WHERE id=OLD.seller AND balance<=99999-OLD.price) THEN RAISE(ABORT,'market funds') END;
 SELECT CASE WHEN OLD.bit=0 AND (NOT EXISTS(SELECT 1 FROM market_licenses WHERE account_id=OLD.seller AND sku=OLD.sku) OR EXISTS(SELECT 1 FROM market_licenses WHERE account_id=OLD.buyer AND sku=OLD.sku)) THEN RAISE(ABORT,'market owned') END;
 SELECT CASE WHEN OLD.bit>0 AND (NOT EXISTS(SELECT 1 FROM wallets WHERE id=OLD.seller AND (owned&OLD.bit)!=0) OR EXISTS(SELECT 1 FROM wallets WHERE id=OLD.buyer AND (owned&OLD.bit)!=0)) THEN RAISE(ABORT,'market owned') END; END`,
 `CREATE TRIGGER IF NOT EXISTS market_trade_apply AFTER UPDATE OF status ON market_offers WHEN OLD.status='pending' AND NEW.status='accepted' BEGIN
 UPDATE wallets SET balance=balance-OLD.price,owned=owned|OLD.bit WHERE id=OLD.buyer;
 UPDATE wallets SET balance=balance+OLD.price,owned=owned&~OLD.bit,equipped=CASE WHEN OLD.bit>0 AND equipped=OLD.sku THEN 'default' ELSE equipped END WHERE id=OLD.seller;
 DELETE FROM market_licenses WHERE OLD.bit=0 AND account_id=OLD.seller AND sku=OLD.sku;
 INSERT INTO market_licenses SELECT OLD.buyer,OLD.sku WHERE OLD.bit=0; END`
];
const ready=new WeakMap();
export async function initMarket(db){if(!ready.has(db))ready.set(db,(async()=>{for(const sql of schema)await db.prepare(sql).bind().run()})().catch(e=>{ready.delete(db);throw e}));await ready.get(db)}
export async function ownsHome(db,id,sku){await initMarket(db);return !!await db.prepare('SELECT sku FROM market_licenses WHERE account_id=? AND sku=?').bind(id,sku).first()}
const error=(msg,status=400)=>({status,body:{error:msg}});
export async function market(db,id,code,data,cosmetics,canTrade,now=Date.now()){
 await initMarket(db);
 await db.batch([db.prepare('INSERT OR IGNORE INTO wallets(id,balance,owned,equipped) SELECT ?,w.balance,w.owned,w.equipped FROM wallets w JOIN wallet_migrations m ON m.old_id=w.id WHERE m.account_id=?').bind(id,id),db.prepare('INSERT OR IGNORE INTO wallets(id) VALUES(?)').bind(id)]);
 const {action,sku}=data,home=HOME_ITEMS.find(v=>v.sku===sku),outfit=typeof sku==='string'&&Object.hasOwn(cosmetics,sku)?cosmetics[sku]:null;
 let notice='';
 try{
 if(action==='buy'){
  if(!home||typeof data.req!=='string'||!/^[a-zA-Z0-9_-]{8,50}$/.test(data.req))return error('Ongeldig artikel of aankoopnummer.');
  const result=await db.prepare('INSERT INTO market_receipts(account_id,req,sku,cost) SELECT ?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM market_receipts WHERE account_id=? AND req=?)').bind(id,data.req,sku,home.price,id,data.req).run();
  notice=result.meta.changes?home.name+' gekocht!':'Aankoop is al verwerkt.';
 }else if(action==='offer'){
  await db.prepare('DELETE FROM market_offers WHERE seller=? AND expires<?').bind(id,now-86400000).run();
  if(!home&&!outfit?.bit||!Number.isSafeInteger(data.price)||data.price<1||data.price>2000||typeof data.target!=='string'||!/^[A-F0-9]{10}$/.test(data.target)||data.target===code)return error('Ongeldig artikel, prijs of spelerscode.');
  const target=await canTrade(data.target);if(!target||target===id)return error('Speler niet beschikbaar in jouw wereld.',409);
  const bit=outfit?.bit||0;
  if(bit?!((await db.prepare('SELECT owned FROM wallets WHERE id=?').bind(id).first()).owned&bit):!await ownsHome(db,id,sku))return error('Je bezit dit artikel niet.',409);
  const result=await db.prepare("INSERT INTO market_offers(id,seller,buyer,seller_code,buyer_code,sku,bit,price,created,expires) SELECT ?,?,?,?,?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM market_offers WHERE seller=? AND status='pending' AND expires>?)<10 AND NOT EXISTS(SELECT 1 FROM market_offers WHERE seller=? AND buyer=? AND sku=? AND status='pending' AND expires>?)").bind(crypto.randomUUID(),id,target,code,data.target,sku,bit,data.price,now,now+600000,id,now,id,target,sku,now).run();
  if(!result.meta.changes)return error('Er staat al een aanbod open of je hebt tien aanbiedingen.',409);
  notice='Aanbod verzonden. De andere speler beslist zelf.';
 }else if(action==='accept'||action==='cancel'){
  if(typeof data.offer!=='string'||!/^[-a-f0-9]{36}$/.test(data.offer))return error('Ongeldig aanbod.');
  const row=await db.prepare("SELECT * FROM market_offers WHERE id=? AND status='pending' AND expires>? AND (seller=? OR buyer=?)").bind(data.offer,now,id,id).first();
  if(!row)return error('Aanbod verlopen of al afgehandeld.',409);
  if(action==='accept'&&(row.buyer!==id||await canTrade(row.seller_code)!==row.seller))return error('Alleen de ontvanger kan accepteren, in dezelfde wereld.',403);
  const result=await db.prepare("UPDATE market_offers SET status=? WHERE id=? AND status='pending' AND expires>? AND (seller=? OR buyer=?)").bind(action==='accept'?'accepted':'cancelled',row.id,now,id,id).run();
  if(!result.meta.changes)return error('Aanbod al afgehandeld.',409);
  notice=action==='accept'?'Ruil voltooid!':'Aanbod gesloten.';
 }else if(action!=='list')return error('Onbekende actie.');
 }catch(e){if(/market funds|market owned/.test(String(e)))return error('Niet genoeg munten, saldo te hoog of artikel niet (meer) beschikbaar.',409);throw e}
 const [wallet,licenses,offers]=await Promise.all([
 db.prepare('SELECT balance,owned,equipped FROM wallets WHERE id=?').bind(id).first(),
 db.prepare('SELECT sku FROM market_licenses WHERE account_id=?').bind(id).all(),
 db.prepare("SELECT id,seller_code,buyer_code,sku,price,expires FROM market_offers WHERE (seller=? OR buyer=?) AND status='pending' AND expires>? ORDER BY created DESC LIMIT 50").bind(id,id,now).all()
 ]);
 return {status:200,body:{wallet,licenses:licenses.results.map(v=>v.sku),offers:offers.results,notice}};
}
