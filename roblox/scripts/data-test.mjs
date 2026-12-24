import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {REALMS, ITEMS} from '../../realms-data.mjs';
import {DATA} from '../../chronicle-data.mjs';
import {CRAFT_RECIPES, RESOURCE_NODES, RESOURCE_NAMES} from '../../craft-data.mjs';
import {ALL_LOTS, EXTRAS, HOUSE} from '../../world-lots.mjs';
import {SITES} from '../../expedition-data.mjs';
const unique=(arr)=>assert.equal(new Set(arr).size,arr.length);
unique(REALMS.map(r=>r.id)); unique(DATA.temples.map(t=>t.id)); unique(RESOURCE_NODES.map(n=>n.id)); unique(CRAFT_RECIPES.map(r=>r.id));
assert.equal(DATA.temples.length,7);
assert.equal(ALL_LOTS.length,14);
assert.equal(RESOURCE_NODES.length,284);
assert.equal(CRAFT_RECIPES.length,11);
assert.equal(ITEMS.length+1+EXTRAS.length,54);
assert.equal(REALMS.length,7);
assert.equal(SITES.length,8);
for(const t of DATA.temples) assert.ok(t.choices[t.answer]);
for(const r of CRAFT_RECIPES) for(const [key,n] of Object.entries(r.cost)){assert.ok(RESOURCE_NAMES[key]);assert.ok(Number.isInteger(n)&&n>0);}
for(const n of RESOURCE_NODES){assert.ok(RESOURCE_NAMES[n.type]);assert.ok(Number.isFinite(n.x)&&Number.isFinite(n.z));}
for(const d of [...ITEMS,HOUSE,...EXTRAS]) assert.ok(d.w>0 && d.d>0 && d.h>0 && d.cost>=0);
const u=new URL('../src/ReplicatedStorage/Aetheria/Data.lua',import.meta.url);
const publicData=await fs.readFile(u,'utf8');
assert.ok(!publicData.includes('["answer"]'));
assert.ok(!publicData.includes('Resources ='));
const serverData=await fs.readFile(new URL('../src/ServerScriptService/Aetheria/Data.lua',import.meta.url),'utf8');
for(const n of RESOURCE_NODES) assert.ok(serverData.includes(JSON.stringify(n.id)),n.id);
for(const t of DATA.temples) assert.ok(serverData.includes(JSON.stringify(t.clue)),t.id);
console.log('PASS: canonical IDs, 284 resource definitions, 54 catalog items, 7 seals, 14 lots, valid recipes, public/private data separation.');
