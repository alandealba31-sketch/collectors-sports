// Run from the root with node --test test-portfolio.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('MEW EN: sequential checklist and distinct variants', () => {
  const catalog = {collections:[],checklists:{}};
  vm.runInNewContext(fs.readFileSync('catalog-pokemon.js','utf8'),{window:{CS_CATALOG:catalog}});
  const rows = catalog.checklists['pokemon-mew-en'];
  assert.equal(rows.length,207);
  assert.equal(new Set(rows.map(r=>r[7])).size,207);
  rows.forEach((r,i)=>assert.equal(+r[0],i+1));
  assert.equal(rows[5][1],'Charizard ex');
  assert.equal(rows[198][1],'Charizard ex');
  assert.equal(rows[198][4],'Special Illustration Rare');
  assert.equal(rows[206][4],'Hyper Rare');
});
test('Offline cache includes scripts and styles with current versions',()=>{
  const html=fs.readFileSync('index.html','utf8');
  const sw=fs.readFileSync('sw.js','utf8');
  for(const [,url] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
    assert.ok(sw.includes('./'+url+"'"),url);
  }
});
test('Tin checklists keep parallel records and support repeat loading',()=>{
  for(const club of ['arsenal','psg']){
    const id='topps-'+club+'-collector-tin-2026-27';
    const catalog={collections:[{id}],checklists:{[id]:[['16','Test','',false,'Pink','parallel']]}};
    for(let i=0;i<2;i++)vm.runInNewContext(fs.readFileSync('catalog-tins-12.js','utf8'),{window:{CS_CATALOG:catalog}});
    const rows=catalog.checklists[id];
    assert.equal(rows.length,50);
    assert.equal(new Set(rows.slice(1).map(r=>r[0])).size,49);
    assert.equal(rows.filter(r=>r[5]==='base').length,29);
    assert.equal(rows.filter(r=>r[5]==='autograph').length,10);
    assert.equal(rows.filter(r=>r[5]==='insert').length,10);
  }
});

test('Official tins create independent editions with stable entries and Rookie flags',()=>{
  const prior={id:'topps-real-madrid-collector-tin-2025-26',year:'2025/26'};
  const catalog={collections:[prior],checklists:{[prior.id]:[['1','Previous edition']]}};
  for(let i=0;i<2;i++)vm.runInNewContext(fs.readFileSync('catalog-tins-12.js','utf8'),{window:{CS_CATALOG:catalog}});
  assert.equal(catalog.collections.length,6);
  assert.equal(catalog.checklists[prior.id].length,1);
  for(const [club,rookies] of [['real-madrid',4],['liverpool',1],['barcelona',5]]){
    const id='topps-'+club+'-collector-tin-2026-27';
    const rows=catalog.checklists[id];
    assert.equal(rows.length,49);
    assert.equal(rows.filter(r=>r[5]==='base').length,29);
    assert.equal(rows.filter(r=>r[5]==='insert').length,10);
    assert.equal(rows.filter(r=>r[5]==='autograph').length,10);
    assert.equal(rows.filter(r=>r[3]).length,rookies);
    assert.equal(new Set(rows.map(r=>r[7])).size,49);
    assert.match(catalog.collections.find(c=>c.id===id).checklistUrl,/\.pdf/);
  }
});

test('Bayern AU and Juventus BC entries are autographs with original codes',()=>{
  const catalog={collections:[],checklists:{}};
  const context={window:{CS_CATALOG:catalog}};
  for(let i=0;i<2;i++) vm.runInNewContext(fs.readFileSync('catalog-tins-12.js','utf8'),context);
  for(const [club,firstTeam,signaturePrefix,signatureCount] of [['bayern',24,'AU-',18],['juventus',23,'BC-',9]]){
    const id='topps-'+club+'-collector-tin-2026-27';
    const rows=catalog.checklists[id];
    assert.equal(rows.length,39+signatureCount);
    assert.equal(new Set(rows.map(r=>r[7])).size,rows.length);
    assert.equal(rows.filter(r=>r[4]==='First Team').length,firstTeam);
    assert.equal(rows.filter(r=>r[4]==='For The Badge').length,29-firstTeam);
    assert.equal(rows.filter(r=>r[5]==='insert').length,10);
    assert.equal(rows.filter(r=>r[0].startsWith(signaturePrefix)&&r[5]==='autograph').length,signatureCount);
  }
  assert.equal(catalog.checklists['topps-bayern-collector-tin-2026-27'].find(r=>r[0]==='AU-MC')[3],true);
});

test('official team sets contain all 50 base codes and preserve pre-existing parallels',()=>{
 const prior={id:'topps-barcelona-team-set-2026-27'};
 const parallel=['31','Raphinha','FC Barcelona',false,'Gold Parallel','parallel','Gold','catalog-old'];
 const catalog={collections:[prior],checklists:{[prior.id]:[parallel]}};
 for(let i=0;i<2;i++)vm.runInNewContext(fs.readFileSync('catalog-teamsets-2026-27.js','utf8'),{window:{CS_CATALOG:catalog}});
 assert.equal(catalog.collections.length,2);
 for(const [club,insertCount,autoCount] of [['barcelona',25,47],['manchester-united',25,43]]){
  const rows=catalog.checklists['topps-'+club+'-team-set-2026-27'];
  assert.deepEqual(Array.from(rows.filter(r=>r[5]==='base'),r=>Number(r[0])),Array.from({length:50},(_,i)=>i+1));
  assert.equal(rows.filter(r=>r[5]==='insert').length,insertCount);
  assert.equal(rows.filter(r=>r[5]==='autograph').length,autoCount);
  assert.equal(new Set(rows.map(r=>r[7])).size,rows.length);
 }
 assert.equal(catalog.checklists[prior.id][0],parallel);
});


test('conflicting Barcelona parallel remains available for review but cannot be matched as #26',()=>{
 const id='topps-barcelona-team-set-2026-27';
 const disputed=['26','Raphinha','FC Barcelona',false,'Gold Parallel','parallel','Gold','old-market-entry'];
 const catalog={collections:[{id}],checklists:{[id]:[disputed]}};
 const script=fs.readFileSync('catalog-teamsets-2026-27.js','utf8');
 vm.runInNewContext(script,{window:{CS_CATALOG:catalog}});
 catalog.checklists[id].push(disputed);
 vm.runInNewContext(script,{window:{CS_CATALOG:catalog}});
 assert.equal(catalog.checklistConflicts[id].length,1);
 assert.equal(catalog.checklistConflicts[id][0].row,disputed);
 assert.equal(catalog.checklists[id].some(row=>row[7]==='old-market-entry'),false);
 assert.equal(catalog.checklists[id].find(row=>row[0]==='26')[1],'Rodri');
 assert.equal(catalog.checklists[id].find(row=>row[0]==='31')[1],'Raphinha');
});

test('Destined Rivals EN has the numbered checklist and stable entries', () => {
  const id = 'pokemon-dri-en';
  const catalog = {collections:[],checklists:{}};
  const code = fs.readFileSync('catalog-pokemon.js','utf8');
  for (let i = 0; i < 2; i++) vm.runInNewContext(code,{window:{CS_CATALOG:catalog}});
  const collections = catalog.collections.filter(collection => collection.id === id);
  assert.equal(collections.length,1);
  assert.equal(collections[0].baseCount,182);
  const all = catalog.checklists[id];
  const rows = all.filter(row => row[5] === 'base');
  assert.equal(all.length,409);
  assert.equal(new Set(all.map(row => row[7])).size,409);
  const reverse = all.filter(row => row[5] === 'parallel');
  assert.equal(reverse.length,165);
  assert.equal(reverse[0][0],'001');
  assert.ok(reverse.every(row => row[6] === 'Reverse Holo' && Number(row[0]) <= 182));
  assert.ok(!reverse.some(row => row[0] === '003' || row[1].endsWith(' ex')));
  assert.equal(rows.length,244);
  assert.equal(new Set(rows.map(row => row[7])).size,244);
  rows.forEach((row,index)=>assert.equal(Number(row[0]),index+1));
  assert.equal(rows[181][1],"Team Rocket's Energy");
  assert.equal(rows[182][4],'Illustration Rare');
  assert.equal(rows[230][1],"Team Rocket's Mewtwo ex");
  assert.equal(rows[243][4],'Hyper Rare');
});

test('Destined Rivals references match numbered entries and preserve existing images', () => {
  const id = 'pokemon-dri-en';
  const saved = {front:'existing'};
  const images = {cards:{[id + '|230']:saved}};
  const catalog = {collections:[],checklists:{}};
  vm.runInNewContext(fs.readFileSync('catalog-pokemon.js','utf8'),{window:{CS_CATALOG:catalog,CS_IMAGE_CATALOG:images}});
  const refs = Object.entries(images.cards).filter(([key])=>key.startsWith(id + '|'));
  assert.equal(refs.length,18);
  assert.equal(images.cards[id + '|230'],saved);
  for (const [key, entry] of refs) {
    if (entry === saved) continue;
    assert.ok(entry.front.includes('-destined-rivals-' + key.split('|')[1] + '-'));
  }
  assert.match(images.cards[id + '|231'].label,/Mewtwo ex · 231\/182 · Special Illustration Rare/);
  assert.equal(images.cards[id + '|240'],undefined);
});

test('Black Bolt English checklist is sequential and preserves distinct Zekrom printings',()=>{
 const id='pokemon-blk-en';
 const catalog={collections:[],checklists:{}};
 const code=fs.readFileSync('catalog-pokemon.js','utf8');
 for(let i=0;i<2;i++)vm.runInNewContext(code,{window:{CS_CATALOG:catalog}});
 assert.equal(catalog.collections.filter(c=>c.id===id).length,1);
 assert.equal(catalog.collections.find(c=>c.id===id).baseCount,86);
 const rows=catalog.checklists[id];
 assert.equal(rows.length,172);
 assert.equal(new Set(rows.map(r=>r[7])).size,172);
 rows.forEach((row,index)=>assert.equal(Number(row[0]),index+1));
 assert.equal(rows[85][1],'Prism Energy');
 assert.equal(rows[33][1],'Zekrom ex');
 assert.equal(rows[171][1],'Zekrom ex');
 assert.equal(rows[171][4],'Black White Rare');
});

test('White Flare en inglés tiene sus 173 números y límites de rareza',()=>{
 const id='pokemon-wht-en';
 const catalog={collections:[],checklists:{}};
 const code=fs.readFileSync('catalog-pokemon.js','utf8');
 for(let i=0;i<2;i++)vm.runInNewContext(code,{window:{CS_CATALOG:catalog}});
 assert.equal(catalog.collections.filter(c=>c.id===id).length,1);
 assert.equal(catalog.collections.find(c=>c.id===id).baseCount,86);
 const rows=catalog.checklists[id];
 assert.equal(rows.length,173);
 rows.forEach((row,index)=>assert.equal(Number(row[0]),index+1));
 assert.equal(new Set(rows.map(row=>row[7])).size,173);
 assert.equal(rows[155][4],'Illustration Rare');
 assert.equal(rows[156][4],'Ultra Rare');
 assert.equal(rows[164][4],'Special Illustration Rare');
 assert.equal(rows[172][4],'Black White Rare');
 assert.equal(rows[172][1],'Reshiram ex');
});
