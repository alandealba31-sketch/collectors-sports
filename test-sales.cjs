const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const code=require('node:fs').readFileSync('pricing-engine.js','utf8');
const ctx={URL,num:Number};
vm.runInNewContext(code.slice(code.indexOf('  function saleKey'),code.indexOf('  function estimateFor')),ctx);
const sale={date:'2025-02-28',price:10,currency:'USD',url:'https://www.ebay.com/itm/123456789012'};
const count=(...changes)=>ctx.usableSales(changes.map(x=>({...sale,...x})),'2025-03-02').length;
test('same sale with tracking or title counts once',()=>{
 assert.equal(count({},{url:'https://m.ebay.com/itm/title/123456789012?_trk=3'}),1);
 assert.equal(count({url:'https://example.org/a?utm_source=a'},{url:'https://example.org/a'}),1);
});
test('different items or variants remain separate',()=>{
 assert.equal(count({},{url:sale.url+'?var=123'},{url:sale.url+'1'}),3);
});
test('invalid evidence cannot influence prices',()=>{
 for(const x of [{date:'2025-02-29'},{date:'2025-03-03'},{url:''},{url:'http://example.org'},{currency:'EUR'},{price:0}])assert.equal(count(x),0);
 assert.equal(count({price:0},{}),1);
});
