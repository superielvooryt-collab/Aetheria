from pathlib import Path
def apply(root):
 s=root/'src'
 def edit(name,fn):
  p=s/name;p.write_text(fn(p.read_text()))
 import re
 data=Path('market-data.mjs').read_text().replace('export const ','const ')
 (s/'market-data.js').write_text('(()=>{'+data+';window.AetheriaHomeItems=HOME_ITEMS;globalThis.AetheriaCatalog.push(...OUTFITS)})();')
 (s/'market-ui.js').write_text(Path('market-ui.js').read_text())
 def html(t):
  t=t.replace('<script src="catalog.js"></script>','<script src="catalog.js"></script><script src="market-data.js"></script>')
  t=t.replace('<script src="economy.js"></script>','<script src="economy.js"></script><script src="market-ui.js"></script>')
  t=t.replace('id="shopItems"','id="shopItems"') # insert before shop item container
  t=re.sub(r'(<[^>]+id="shopItems"[^>]*>)','<button id="marketOpen" type="button">✦ Woonatelier &amp; ruilen</button>\\1',t,count=1)
  panel='''<section class="panel" id="marketPanel"><header><h2>Woonatelier &amp; ruilen</h2><button id="marketClose" aria-label="Sluiten">×</button></header><p id="marketBalance"></p><div id="marketNotice" role="status"></div><div id="marketHomes"></div><h3>Verkoop aan een speler</h3><label>Spelerscode<input id="marketTarget" maxlength="10" autocomplete="off"></label><label>Artikel<select id="marketItem"></select></label><label>Lichtmunten<input id="marketPrice" type="number" min="1" max="2000" step="1" value="50"></label><button id="marketOffer">Verstuur aanbod</button><h3>Open aanbiedingen</h3><button id="marketReload">Vernieuw</button><div id="marketOffers"></div></section>'''
  t=t.replace('<script src="performance.js"></script>',panel+'<script src="performance.js"></script>')
  t=t.replace('</head>','<style>#marketPanel{position:fixed;top:76px;right:10px;width:min(470px,calc(100vw - 20px));max-height:calc(100dvh - 90px);overflow:auto;overscroll-behavior:contain;z-index:145;padding:15px;background:#11282ef8;border:1px solid #729b8f;border-radius:16px;color:#f0f9f0}#marketPanel header{display:flex;align-items:center;justify-content:space-between}#marketPanel h2{font-size:19px}#marketPanel h3{margin:12px 0 6px}#marketPanel label{display:grid;gap:4px;margin:6px 0}#marketPanel input,#marketPanel select{width:100%;padding:8px;color:white;background:#203d40;border:1px solid #74968c;border-radius:7px}#marketHomes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}#marketHomes article,#marketOffers article{background:#203e40;border-radius:10px;padding:8px;display:grid;gap:6px}#marketHomes .art{font-size:36px;text-align:center;border-radius:8px;background:linear-gradient(145deg,#172e35,var(--item));color:#fff4d0}#marketHomes small{font-size:11px}#marketPanel button{padding:7px}#marketNotice{color:#f3d9a1;min-height:1.2em;margin:8px 0}#marketOpen{width:100%;margin:7px 0}body:not(.playing) #marketPanel{display:none!important}@media(max-width:850px){#marketPanel{top:8px;max-height:calc(100dvh - 16px)}} </style></head>')
  return t
 edit('index.html',html)
 def worker(t):
  # existing account-bound migration only, never accept fresh client-selected claims
  t=re.sub(r"db.prepare\('INSERT OR IGNORE INTO wallet_migrations\(old_id,account_id\).*?\.bind\(p.wallet.id,id,p.wallet.id,id\),","",t,count=1)
  # same canonical catalog for game and server, with appended outfits
  return t
 edit('worker.mjs',worker)
 # server catalog built separately; append outfits directly to the shared catalog source
 edit('catalog.js',lambda t:t+'\nglobalThis.AetheriaCatalog.push(...'+data.split('const OUTFITS=')[1].rstrip().rstrip(';')+');\n')
 # client must not append twice
 (s/'market-data.js').write_text('(()=>{'+data.split('const OUTFITS=')[0]+';window.AetheriaHomeItems=HOME_ITEMS;})();')
