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
