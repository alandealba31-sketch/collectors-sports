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

test('Pokémon search results keep rarity labels and respect the printed finish',()=>{
 const {window}=fixture();
 const collection={id:'demo',sport:'Pokémon',name:'Demo'};
 const entry={collection,number:'10',player:'Player Test',subset:'Special Illustration Rare'};
 const numbered=window.CSVisual.searchResult({...entry,row:['10','Player Test','',false,entry.subset,'base']},0);
 assert.match(numbered,/Special Illustration Rare/);
 assert.match(numbered,/assets\/base\.png/);
 const reverse=window.CSVisual.searchResult({...entry,subset:'Base',row:['10','Player Test','',false,'Base','parallel','Reverse Holo']},1);
 assert.match(reverse,/Reverse Holo/);
 assert.match(reverse,/Imagen exacta pendiente/);
 assert.doesNotMatch(reverse,/assets\/base\.png/);
});

test('Black Bolt visual references separate both Zekrom ex prints',()=>{
 const {window,document}=fixture();
 window.CS_CATALOG={collections:[],checklists:{}};
 runInNewContext(readFileSync('catalog-pokemon.js','utf8'),{window,document});
 const resolve=window.CSVisual.resolve;
 assert.match(resolve('pokemon-blk-en','034','Base','','Zekrom ex').front,/BLK_034_R_EN/);
 assert.match(resolve('pokemon-blk-en','172','Base','','Zekrom ex').front,/BLK_172_R_EN/);
 assert.match(resolve('pokemon-blk-en','171','Base','','Victini').front,/BLK_171_R_EN/);
 assert.equal(resolve('pokemon-blk-en','172','Reverse Holo','','Zekrom ex'),null);
 assert.equal(resolve('pokemon-blk-en','158','Base','','Zekrom ex'),null);
});

test('a catalog reverso needs explicit verification and its own source',()=>{
 const context={window:{},document:{addEventListener(){}}};
 const source=readFileSync('card-visuals.js','utf8').replace('  window.CSVisual=', '  globalThis.readBack=verifiedBack;\n  window.CSVisual=');
 runInNewContext(source,context);
 const entry={back:'https://example.test/back.png',backSourcePage:'https://example.test/card'};
 assert.equal(context.readBack(entry),null);
 assert.equal(context.readBack({...entry,backVerified:true,backSourcePage:''}),null);
 assert.equal(context.readBack({...entry,backVerified:true}).url,entry.back);
});

test('White Flare fronts use the exact edition and do not substitute for a reverse holo',()=>{
 const {window,document}=fixture();
 window.CS_CATALOG={collections:[],checklists:{}};
 runInNewContext(readFileSync('catalog-pokemon.js','utf8'),{window,document});
 const resolve=window.CSVisual.resolve;
 assert.match(resolve('pokemon-wht-en','033','Base','','Joltik').front,/WHT_033_R_EN/);
 assert.match(resolve('pokemon-wht-en','171','Base','','Hilda').front,/WHT_171_R_EN/);
 assert.match(resolve('pokemon-wht-en','172','Base','','Victini').front,/WHT_172_R_EN/);
 assert.match(resolve('pokemon-wht-en','173','Base','','Reshiram ex').front,/WHT_173_R_EN/);
 assert.equal(resolve('pokemon-wht-en','033','Reverse Holo','','Joltik'),null);
});

test('preview distinguishes a sourced reverse from a pending reverse',()=>{
 const fragments=[];
 const dialog={setAttribute(){},insertAdjacentHTML(_,html){fragments.push(html);},querySelector:()=>({addEventListener(){}}),addEventListener(){},showModal(){}};
 const document={addEventListener(){},querySelector:()=>null,createElement:()=>dialog,body:{appendChild(){}}};
 const context={window:{},document};
 const source=readFileSync('card-visuals.js','utf8').replace('  window.CSVisual=', '  globalThis.showPreview=preview;\n  window.CSVisual=');
 runInNewContext(source,context);
 const visual={front:'https://example.test/front',back:'https://example.test/back',backSourcePage:'https://example.test/card'};
 context.showPreview(visual,'Player','10');
 assert.match(fragments.pop(),/Reverso exacto pendiente/);
 context.showPreview({...visual,backVerified:true},'Player','10');
 const back=fragments.pop();
 assert.match(back,/Cargando reverso/);
 assert.match(back,/https:\/\/example\.test\/card/);
});

test('preview photo status uses the load result of each side',()=>{
 const callbacks={};
 class FakeImage {}
 const document={addEventListener:(type,fn)=>{(callbacks[type] ||= []).push(fn);},createElement:()=>({})};
 runInNewContext(readFileSync('card-visuals.js','utf8'),{window:{},document,HTMLImageElement:FakeImage});
 for(const [type,back,label] of [
   ['load',false,'Frente exacto verificado'],['load',true,'Reverso exacto verificado'],
   ['error',false,'Foto no disponible'],['error',true,'Foto no disponible']
 ]){
   const status={};
   const target=Object.assign(new FakeImage(),{matches:()=>true,hasAttribute:()=>back,
     closest:()=>({querySelector:()=>status}),parentElement:{querySelector:()=>null,appendChild(){}}});
   callbacks[type].forEach(fn=>fn({type,target}));
   assert.equal(status.textContent,label);
 }
});
