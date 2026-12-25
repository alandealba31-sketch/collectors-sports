const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');

const entries = {
  'demo|10': {kind:'exact', exactVerified:true, variant:'Base', label:'Player Test',front:'https://example.test/base'},
  'demo|10|wave': {kind:'exact', exactVerified:true, variant:'Gold Wave /50', label:'Player Test',front:'https://example.test/wave'}
};
function fixture(){
 const window={CS_IMAGE_CATALOG:{cards:entries},CS_IMAGE_CACHE:{'demo|10':'./assets/base.png'}};
 const context={window,document:{addEventListener(){}}};
 runInNewContext(readFileSync('card-visuals.js','utf8'),context);
 const legacy=readFileSync('app-v06-fix.js','utf8').split('  // Every card')[0];
 runInNewContext(legacy+'globalThis.cached=cachedFrontFor;})();',context);
 return context;
}
test('a Gold Wave front cannot identify Gold or the base edition',()=>{
 const {window}=fixture();
 const {resolve}=window.CSVisual;
 assert.equal(resolve('demo','10','Gold','wave','Player Test'),null);
 assert.equal(resolve('demo','10','Gold Wave /50','wave','Player Test').front,'https://example.test/wave');
 assert.equal(resolve('demo','10','Base','wave','Player Test').front,'./assets/base.png');
 assert.equal(resolve('demo','10','Gold Wave /25','wave','Player Test'),null);
});
test('legacy cache fallback cannot replace an identified parallel with a base photo',()=>{
 const {cached}=fixture();
 const card={catalogCollectionId:'demo',cardNumber:'10',player:'Player Test'};
 assert.equal(cached({...card,parallel:'Gold Wave /50',catalogEntryKey:'wave'}),'');
 assert.equal(cached({...card,parallel:'Base'}),'./assets/base.png');
 assert.equal(cached({...card,parallel:'Base',player:'Other Person'}),'');
});
