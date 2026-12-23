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
  assert.deepEqual(select('all').counts,{all:3,owned:1,reference:1,missing:2});
});
test('search finds accents and variants without changing original checklist indexes',()=>{
  assert.deepEqual(select('all','alex gold').rows.map(x=>x.index),[1]);
  assert.deepEqual(select('all','gold vault').rows.map(x=>x.index),[2]);
  assert.equal(select('owned','Bea').rows.length,0);
});
test('different collection starts with all entries',()=>{
  assert.equal(select('missing','','other').rows.length,3);
});
