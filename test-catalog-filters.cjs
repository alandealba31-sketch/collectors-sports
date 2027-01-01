const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const assert = require('node:assert/strict');
const test = require('node:test');

const source = readFileSync('app-v05.js','utf8');
const collection = {id:'demo'};
const checklist = [
  ['001','Aléx','Club',false,'First Team','base','', 'base-1'],
  ['001','Aléx','Club',false,'First Team','parallel','Gold','gold-1'],
  ['GV-1','Bea','Club',false,'Gold Vault','insert','', 'insert-1']
];
function select(value, query='', collectionId='demo'){
  const context = {
    state:{catalogChecklistFilter:{collectionId,value}},
    window:{CSVisual:{resolve:(id,number,variant,key)=>key==='base-1' && !variant
      ? {kind:'exact',front:'reference'} : key==='insert-1' ? {kind:'reference',front:'promo'} : null}},
    findOwnedCatalogCard:(id,row)=>row[7]==='gold-1',
    collection, checklist, query
  };
  const scope = source.slice(source.indexOf('function catalogReference('),source.indexOf('function catalogDetail('));
  return JSON.parse(runInNewContext(scope+'JSON.stringify(catalogChecklistRows(collection,checklist,query))',context));
}
test('exact references exclude promotional photos and preserve distinct variants',()=>{
  assert.deepEqual(select('reference').rows.map(x=>x.index),[0]);
  assert.deepEqual(select('missing').rows.map(x=>x.index),[1,2]);
  assert.deepEqual(select('owned').rows.map(x=>x.index),[1]);
  assert.deepEqual(select('all').counts,{all:3,owned:1,unowned:2,reference:1,missing:2});
});
test('search finds accents and variants without changing original checklist indexes',()=>{
  assert.deepEqual(select('all','alex gold').rows.map(x=>x.index),[1]);
  assert.deepEqual(select('all','gold vault').rows.map(x=>x.index),[2]);
  assert.equal(select('owned','Bea').rows.length,0);
});
test('different collection starts with all entries',()=>{
  assert.equal(select('missing','','other').rows.length,3);
});

test('catalog rendering keeps the selected variant and repairs unambiguous legacy indexes',()=>{
  const runtime = readFileSync('catalog-runtime.js', 'utf8');
  function button(number, player, index) {
    return {
      dataset: {useCatalogCard:'demo', catalogCardIndex:index},
      querySelector: selector => ({textContent: selector === '.catalog-number' ? '#'+number : player})
    };
  }
  const gold = button('001', 'Aléx', '1');
  const ambiguous = button('001', 'Aléx', undefined);
  const insert = button('GV-1', 'Bea', undefined);
  const document = {querySelectorAll:()=>[gold,ambiguous,insert],documentElement:{}};
  runInNewContext(runtime,{
    document,window:{CS_CATALOG:{checklists:{demo:checklist}}},
    MutationObserver: class { observe(){} }
  });
  assert.equal(gold.dataset.catalogCardIndex,'1');
  assert.equal(ambiguous.dataset.catalogCardIndex,undefined);
  assert.equal(insert.dataset.catalogCardIndex,'2');
});

test('missing from my inventory is distinct from missing a reference image',()=>{
 assert.deepEqual(select('unowned').rows.map(item=>item.index),[0,2]);
 assert.deepEqual(select('unowned','alex').rows.map(item=>item.index),[0]);
 assert.deepEqual(select('unowned','alex gold').rows,[]);
});

test('printed numbers prefixed with # match exactly and combine with name, variant and ownership',()=>{
  assert.deepEqual(select('all','#001 alex gold').rows.map(x=>x.index),[1]);
  assert.deepEqual(select('unowned','#gv-1').rows.map(x=>x.index),[2]);
  assert.deepEqual(select('owned','#GV-1').rows,[]);
  assert.deepEqual(select('all','#00').rows,[]);
});

test('opening a global result clears a stale checklist filter and searches the printed code',()=>{
  const home = readFileSync('app-v11-home-search.js','utf8');
  const state = {catalogChecklistFilter:{collectionId:'demo',value:'owned'}};
  const scope = home.slice(home.indexOf('  function openEntry'),home.indexOf('  function injectHomeSearch'));
  runInNewContext(scope+"openEntry({collection:{id:'demo'},player:'Bea',number:'GV-1',index:2})",
    {state,render:()=>{},setTimeout:()=>{}});
  assert.equal(state.view,'catalog-detail');
  assert.equal(state.catalogChecklistFilter.value,'all');
  assert.equal(state.catalogCardQuery,'#GV-1');
  assert.deepEqual(select(state.catalogChecklistFilter.value,state.catalogCardQuery).rows.map(x=>x.index),[2]);
});
