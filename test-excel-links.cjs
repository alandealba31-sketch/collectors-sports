const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const context={render(){},filteredCards(){return []},state:{},document:{querySelector(){return null}}};
vm.runInNewContext(fs.readFileSync('archive.js','utf8').replace('function linkPanel(){','globalThis.find=excelCandidates;globalThis.plan=planMerge;globalThis.review=reviewGroups;function linkPanel(){'),context);
const card={player:'María Test',sport:'Tennis',year:'2026',product:'Series Alpha 2026',cardNumber:'#AB-1'};
const catalog={collections:[{id:'alpha',sport:'Tennis',name:'Series Alpha',year:'2026'}],checklists:{alpha:[['AB-10','Maria Test'],['AB-1','Maria Test'],['AB-1','Maria Test','',false,'Gold'],['AB-1','Maria Test Jr']]}};
test('preserves distinct variants and matches full numbers and names',()=>{
 const matches=context.find(Object.freeze(card),catalog);
 assert.equal(matches.length,2);
 assert.equal(matches[1].subset,'Gold');
});
test('rejects other years, sports and numbers',()=>{
 for(const patch of [{sport:'NFL'},{year:'2025'},{cardNumber:'AB1'}])assert.equal(context.find({...card,...patch},catalog).length,0);
});
test('missing number requires product overlap',()=>{
 assert.equal(context.find({...card,cardNumber:'',product:'Other'},catalog).length,0);
});

test('stable Excel IDs preserve edited records and reject repeats within a batch',()=>{
 const original={...card,id:'old',excelId:'ABC-1',currentValue:123};
 const incoming=[{...card,id:'new',excelId:'abc-1'},{...card,id:'new-2',excelId:'ABC-2',cardNumber:'XY-9'},
   {...card,id:'new-3',excelId:'ABC-2',cardNumber:'XY-10'}];
 const report=context.plan([Object.freeze(original)],incoming);
 assert.equal(report.existing,2);
 assert.equal(report.extra.length,1);
 assert.equal(report.extra[0].id,'new-2');
 assert.equal(original.currentValue,123);
});
test('serial numbers do not merge different products, editions, codes or variants',()=>{
 const base={...card,id:'old',serial:'01/99',parallel:'Green'};
 const different=[{product:'Other Season'},{year:'2025'},{cardNumber:'AB-2'},{parallel:'Blue'}];
 for(const patch of different)assert.equal(context.plan([base],[{...base,...patch,id:'new'}]).extra.length,1);
 assert.equal(context.plan([base],[{...base,id:'new'}]).possible,1);
});
test('detects an identical record within a single import',()=>{
 assert.equal(context.plan([],[{...card,id:'abc'},{...card,id:'abc-copy'}]).possible,1);
});

test('review separates unique, ambiguous and missing suggestions without linking cards',()=>{
 const cards=[
  {...card,id:'ambiguous',excelId:'x1'},
  {...card,id:'unique',excelId:'x2',cardNumber:'AB-10'},
  {...card,id:'missing',excelId:'x3',cardNumber:'AB-11'},
  {...card,id:'linked',excelId:'x4',catalogCollectionId:'alpha'},
  {...card,id:'manual'}
 ].map(Object.freeze);
 const result=context.review(cards,catalog);
 assert.deepEqual([...result.one],['unique']);
 assert.deepEqual([...result.multiple],['ambiguous']);
 assert.deepEqual([...result.none],['missing']);
 assert.equal(cards[0].catalogCollectionId,undefined);
});
