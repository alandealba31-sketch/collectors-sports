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
 for(const x of [{date:'2025-02-29'},{date:'2025-03-03'},{url:''},{url:'http://example.org'},{currency:'JPY'},{price:0}])assert.equal(count(x),0);
 assert.equal(count({price:0},{}),1);
});

function pricing(guide){
 const context={...ctx,MARKET:{guides:{'set|001|base|ungraded':guide}},FX_USD_MXN:20,DAY:86400000};
 const body=code.slice(code.indexOf('  function norm'),code.indexOf('  function confidenceLabel'));
 vm.runInNewContext(body,context);
 return context;
}
const defaultCard={catalogCollectionId:'set',cardNumber:'001'};
function estimate(comps, guide={estimateUsd:100}, extra={}){
 return pricing(guide).estimateFor({...defaultCard,marketComps:comps,...extra});
}
function comparable(price,quality,date,id=1){
 return {...sale,price,currency:'MXN',quality,date,url:'https://example.org/sold/'+id};
}
test('separates exact comparables from guides, related sales and manual overrides',()=>{
 const date=new Date(Date.now()-86400000).toISOString().slice(0,10);
 const exact=comparable(500,'exact',date), close=comparable(6000,'close',date,2);
 const result=estimate([exact,close],{estimateUsd:100,estimateMxn:2400});
 assert.equal(result.estimateMxn,500);
 assert.equal(result.usedSales.length,1);
 assert.equal(estimate([close],{estimateUsd:100,estimateMxn:2400}).estimateMxn,2400);
 assert.equal(estimate([close],null).basis,'similar-sales');
 assert.equal(estimate([exact],null,{marketOverrideMxn:200}).estimateMxn,200);
 assert.equal(estimate([],null,{currentValue:124,currency:'MXN'}).estimateMxn,124);
});
test('old exact sales and recent loose matches do not raise confidence',()=>{
 const date=new Date(Date.now()-86400000).toISOString().slice(0,10);
 const rows=Array.from({length:5},(_,i)=>comparable(500+i,'exact','2020-01-01',i));
 assert.equal(estimate(rows).confidence,'low');
 assert.equal(estimate(rows.map(x=>({...x,date}))).confidence,'high');
 assert.equal(estimate(rows.map(x=>({...x,date,quality:'broad'})),null).confidence,'low');
});

test('asking prices, lots and unconfirmed closures do not enter the estimate',()=>{
 for(const evidenceType of ['asking','lot','unconfirmed','invalid']){
  assert.equal(count({evidenceType}),0);
 }
 assert.equal(count({evidenceType:'asking'},{evidenceType:'sold'}),1);
 assert.equal(count({}),1);
});
test('a high advertised price leaves the exact sale estimate unchanged',()=>{
 const date=new Date(Date.now()-86400000).toISOString().slice(0,10);
 const exact=comparable(500,'exact',date);
 const advertised={...comparable(9000,'exact',date,2),evidenceType:'asking'};
 const result=estimate([advertised,exact],null);
 assert.equal(result.estimateMxn,500);
 assert.equal(result.usedSales.length,1);
});

test('comparables stay in history when card identity changes and qualify again after restoration',()=>{
 const {comparableCardKey,estimateFor}=pricing(null);
 const card={...defaultCard,product:'Example',player:'Player',parallel:'Gold',serial:'01/50',condition:'PSA 9'};
 const record={...sale,quality:'exact',cardKey:comparableCardKey(card)};
 card.marketComps=[record];
 assert.equal(estimateFor(card).usedSales[0],record);
 for(const edit of [
  {catalogCollectionId:'other'}, {catalogSubset:'Insert'}, {cardNumber:'002'},
  {player:'Another'}, {parallel:'Silver'}, {serial:'01/99'}, {condition:'PSA 10'}, {auto:true}
 ]){
  const edited={...card,...edit};
  assert.equal(estimateFor(edited),null);
  assert.equal(edited.marketComps[0],record);
 }
 assert.equal(estimateFor({...card,parallel:' GOLD ',serial:'25/50',notes:'Updated'}).usedSales[0],record);
});

test('old backups remain readable and a stale sale does not mask a matching sale with the same link',()=>{
 const {comparableCardKey,estimateFor}=pricing(null);
 const card={...defaultCard,parallel:'Gold'};
 const current={...sale,quality:'exact',cardKey:comparableCardKey(card)};
 const stale={...current,price:900,cardKey:comparableCardKey({...card,parallel:'Silver'})};
 const result=estimateFor({...card,marketComps:[stale,current]});
 assert.equal(result.usedSales.length,1);
 assert.equal(result.usedSales[0],current);
 assert.equal(estimate([{...sale,quality:'exact'}],null).basis,'exact-sales');
});

test('old exact sales stay in history and do not widen a recent price range',()=>{
 const recent=new Date(Date.now()-86400000).toISOString().slice(0,10);
 const older=comparable(2000,'exact','2020-01-01');
 const current=comparable(500,'exact',recent,2);
 const result=estimate([older,current],null);
 assert.equal(result.comps.length,2);
 assert.equal(result.usedSales.length,1);
 assert.equal(result.highMxn,500);
 assert.equal(result.historicalExact,false);
 const historical=estimate([older],null);
 assert.equal(historical.estimateMxn,2000);
 assert.equal(historical.confidence,'low');
 assert.equal(historical.historicalExact,true);
});

test('conflicting records for one sale are omitted without suppressing unrelated sales',()=>{
 const duplicate='https://m.ebay.com/itm/card/123456789012?_trk=3';
 for(const field of [{price:11},{currency:'MXN'},{date:'2025-03-01'}]){
  const different={url:duplicate,...field};
  assert.equal(count({},different,{}),0);
  assert.equal(count(different,{}, {url:sale.url+'1'}),1);
 }
 assert.equal(count({},{url:duplicate,price:'10'}),1);
});

test('Pokémon sold searches use printed set fractions and keep explicit finishes',()=>{
 const context=pricing(null);
 context.window={CS_CATALOG:{collections:[{id:'blk',sport:'Pokémon',name:'Black Bolt (EN)',baseCount:86}]}};
 vm.runInNewContext(code.slice(code.indexOf('  function searchText'),code.indexOf('  function cardSourceSummary')),context);
 const card={catalogCollectionId:'blk',player:'Zekrom ex',cardNumber:'# 34'};
 const result=new URL(context.ebaySoldUrl(card));
 assert.equal(result.searchParams.get('_nkw'),'Black Bolt (EN) Zekrom ex 034/086');
 assert.equal(result.searchParams.get('LH_Sold'),'1');
 assert.equal(result.searchParams.get('LH_Complete'),'1');
 assert.match(context.searchText({...card,cardNumber:'172/086',parallel:'Reverse Holo'}),/172\/086 Reverse Holo$/);
 assert.match(context.searchText({...card,catalogCollectionId:'sports',cardNumber:'34',serial:'1/50'}),/#34 Base 1\/50$/);
});

test('Futera search includes the linked series and searches the print run instead of the individual serial',()=>{
 const context=pricing(null);
 context.window={CS_CATALOG:{collections:[{id:'fx3',manufacturer:'Futera',name:'Futera World Football FX Series 3',year:'2026'}]}};
 vm.runInNewContext(code.slice(code.indexOf('  function searchText'),code.indexOf('  function cardSourceSummary')),context);
 const card={catalogCollectionId:'fx3',player:'Test Player',cardNumber:'# FXB001',catalogSubset:'Portrait',parallel:'Blue',serial:'02/15'};
 const url=new URL(context.ebaySoldUrl(card));
 assert.equal(url.searchParams.get('_nkw'),'2026 Futera World Football FX Series 3 Test Player FXB001 Portrait Blue /15');
 assert.equal(url.searchParams.get('LH_Sold'),'1');
 assert.match(context.searchText({...card,parallel:'Blue /15'}),/Blue \/15$/);
});

test('eBay search, category and store pages cannot count as sales',()=>{
 for(const path of ['/sch/i.html?LH_Sold=1&LH_Complete=1','/b/cards/1','/str/cardstore','/itm/not-a-listing']){
  const url='https://www.ebay.com.mx'+path;
  assert.equal(count({url}),0);
  assert.equal(ctx.validEvidence({...sale,url,evidenceType:'unconfirmed'},'2025-03-02'),true);
 }
 assert.equal(count({url:'https://www.ebay.com.mx/itm/title/123456789012'}),1);
});

test('GBP and EUR sales can be recorded but stay out of the estimate without conversion',()=>{
 for(const currency of ['GBP','EUR']){
  assert.equal(ctx.validEvidence({...sale,currency},'2025-03-02'),true);
  assert.equal(count({currency}),0);
 }
});
