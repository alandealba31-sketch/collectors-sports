const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const studio=readFileSync('studio.js','utf8');
const engine=readFileSync('pricing-engine.js','utf8');
const context={URL,num:Number};
runInNewContext(engine.slice(engine.indexOf('  function saleKey'),engine.indexOf('  function estimateFor')),context);
const parse=runInNewContext(studio.slice(studio.indexOf('  const normalize'),studio.indexOf('  function portfolio'))+
 studio.slice(studio.indexOf('  function parsePastedSales'),studio.indexOf('  function sales'))+'\nparsePastedSales',context);
const read=(input,original=[])=>JSON.parse(JSON.stringify(parse(input,original,'2026-12-25',context)));

test('Excel tabs support a header, calendar date, decimal comma, and comma inside the URL',()=>{
 const {records}=read('Fecha\tMoneda\tPrecio\tEnlace\r\n25/12/2026\tmxn\t40,50\thttps://example.test/a,b');
 assert.deepEqual(records,[{date:'2026-12-25',currency:'MXN',price:40.5,url:'https://example.test/a,b'}]);
});
test('CSV still works and tracked duplicates are omitted',()=>{
 const text='2026-12-23,USD,40.50,https://example.test/one\n2026-12-24,USD,41,https://example.test/one?utm_source=a';
 const {records,duplicates}=read(text);
 assert.equal(records.length,1);
 assert.equal(duplicates,1);
 assert.equal(read(text,records).records.length,0);
});
test('invalid rows do not produce a partial batch',()=>{
 const first='2026-12-23,USD,40.50,https://example.test/one';
 assert.deepEqual(read(first+'\n31/02/2026\tMXN\t80\thttps://example.test/two'),{error:2});
 assert.deepEqual(read(first+'\n2026-12-26,USD,41,https://example.test/two'),{error:2});
 assert.deepEqual(read('2026-12-23,USD,40,50,https://example.test/one'),{error:1});
});

test('pasted eBay search cannot be imported as a closed sale',()=>{
 assert.deepEqual(read('2026-12-23,USD,40.50,https://www.ebay.com/sch/i.html?LH_Sold=1'),{error:1});
});
