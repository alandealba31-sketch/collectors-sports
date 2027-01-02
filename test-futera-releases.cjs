const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const test = require('node:test');
const {runInNewContext} = require('node:vm');

const source = readFileSync('catalog-releases-26.js','utf8');
const catalog = {collections:[],checklists:{}};
for (let i = 0; i < 2; i++) runInNewContext(source,{window:{CS_CATALOG:catalog}});

const editions = [
  ['futera-fx-world-2026-s3',1167,300,'FXB001','Oliver Baumann','Blue /15','MDA01'],
  ['futera-barcelona-unique-2025-26',585,44,'FCB01','Joan García','/99','FCBLGA01']
];

for (const [id,total,base,firstCode,firstPlayer,portraitRun,autographCode] of editions) {
  test(id + ' keeps checklist identities and print runs within the edition', () => {
    const collections = catalog.collections.filter(collection => collection.id === id);
    assert.equal(collections.length,1);
    const [collection] = collections;
    assert.equal(new URL(collection.sourceUrl).hostname,'www.futera.com');
    assert.equal(new URL(collection.checklistUrl).hostname,'docs.google.com');
    const rows = catalog.checklists[id];
    assert.equal(rows.length,total);
    assert.equal(rows.filter(row => row[5] === 'base').length,base);
    assert.equal(new Set(rows.map(row => row[7])).size,total);
    assert.ok(rows.every(row => row[7].startsWith(id + ':')));
    assert.equal(rows[0][0],firstCode);
    assert.equal(rows[0][1],firstPlayer);
    assert.equal(rows[0][4],'Portrait');
    assert.ok(collection.variantRuns.Portrait.includes(portraitRun));
    assert.ok(rows.some(row => row[0] === autographCode && row[5] === 'autograph'));
  });
}

test('owning an explicitly named Futera parallel leaves the base card pending',()=>{
 const fxId='futera-fx-world-2026-s3';
 const [base]=catalog.checklists[fxId];
 const source=readFileSync('app-v05.js','utf8');
 const state={cards:[{id:'owned',catalogCollectionId:fxId,cardNumber:base[0],player:base[1],catalogEntryKey:base[7],parallel:' Blue /15 '}]};
 const context={state,collectionById:id=>catalog.collections.find(c=>c.id===id)};
 runInNewContext(source.slice(source.indexOf('function findOwnedCatalogCard'),source.indexOf('function openMediaDb')),context);
 assert.equal(context.findOwnedCatalogCard(fxId,base),undefined);
 state.cards.push({...state.cards[0],id:'base',parallel:''});
 assert.equal(context.findOwnedCatalogCard(fxId,base).id,'base');
});

test('official Futera Portrait codes support exact search, missing status and prefilled additions',()=>{
 const app=readFileSync('app-v05.js','utf8');
 for(const [id,code,name,runs] of [
   ['futera-fx-world-2026-s3','FXB017','Pau Cubarsí',['Gold sin numerar','Green /29','Blue /15','Pink /6','Red /3','Diamond 1/1']],
   ['futera-barcelona-unique-2025-26','FCB03','Pau Cubarsí',['Gold sin numerar','/99','/75','/60','/25','/5','1/1']]
 ]){
   const collection=catalog.collections.find(item=>item.id===id);
   const checklist=catalog.checklists[id];
   assert.deepEqual(Array.from(collection.variantRuns.Portrait),runs);
   const context={
     state:{catalogChecklistFilter:{collectionId:id,value:'unowned'}},
     collection,checklist,query:'#'+code+' Cubarsi',window:{},
     findOwnedCatalogCard:()=>undefined,collectionById:()=>collection,
     checklistFor:()=>checklist,seedFromCollection:()=>({catalogCollectionId:id})
   };
   const result=runInNewContext(
     app.slice(app.indexOf('function catalogReference('),app.indexOf('function catalogDetail('))+
     app.slice(app.indexOf('function seedFromCatalogCard('),app.indexOf('function add()'))+
     'const matches=catalogChecklistRows(collection,checklist,query).rows;'+
     'JSON.stringify({count:matches.length,seed:seedFromCatalogCard(collection.id,matches[0].index)})',context);
   const {count,seed}=JSON.parse(result);
   assert.equal(count,1);
   assert.equal(seed.player,name);
   assert.equal(seed.cardNumber,code);
   assert.equal(seed.catalogSubset,'Portrait');
   assert.equal(seed.catalogEntryKey,checklist.find(row=>row[0]===code)[7]);
 }
});

test('Futera checklist displays each base section’s own print runs',()=>{
 const script=readFileSync('app-v08-catalog.js','utf8').split('  function parallelMetaFor')[0];
 const context={catalogCardRow:()=>'<em>Club</em>',esc:String};
 runInNewContext(script+'})();',context);
 const fx=catalog.collections.find(c=>c.id==='futera-fx-world-2026-s3');
 const barca=catalog.collections.find(c=>c.id==='futera-barcelona-unique-2025-26');
 const row=c=>catalog.checklists[c.id][0];
 assert.match(context.catalogCardRow(fx,row(fx),0),/Blue \/15/);
 assert.match(context.catalogCardRow(barca,row(barca),0),/\/99/);
 assert.doesNotMatch(context.catalogCardRow(barca,row(barca),0),/Blue \/15/);
 assert.doesNotMatch(context.catalogCardRow(fx,['X','Test','',false,'Portrait','parallel','Blue /15'],0),/Tiradas de la sección/);
});
