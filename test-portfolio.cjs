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
