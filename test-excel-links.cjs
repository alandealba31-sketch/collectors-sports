const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const context={render(){},filteredCards(){return []},state:{},document:{querySelector(){return null}},Blob,atob};
vm.runInNewContext(fs.readFileSync('archive.js','utf8').replace('function linkPanel(){','globalThis.find=excelCandidates;globalThis.plan=planMerge;globalThis.review=reviewGroups;globalThis.csv=reviewCsv;globalThis.hasLink=hasCatalogLink;globalThis.photos=planBackupPhotos;globalThis.fill=fillBackupPhotos;function linkPanel(){'),context);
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

const fixturePhoto='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==';
test('an existing Excel ID recovers photos under the local app ID and preserves edits',()=>{
 const local=Object.freeze({...card,id:'local',excelId:'ABC-1',notes:'Edited',currentValue:220});
 const incoming={...card,id:'backup',excelId:'abc-1',currentValue:40};
 const {writes}=context.photos([local],[incoming],[],{'backup:front':fixturePhoto});
 assert.deepEqual(Array.from(writes,w=>w.key),['local:front']);
 assert.equal(local.currentValue,220);
 assert.equal(local.notes,'Edited');
});
test('ambiguous identifiers and fuzzy matches cannot transfer photos',()=>{
 const local={...card,id:'local',excelId:'ABC-1'};
 const incoming={...card,id:'backup',excelId:'abc-1'};
 const photos={'backup:front':fixturePhoto,'local:front':fixturePhoto};
 assert.equal(context.photos([local,{...local,id:'another'}],[incoming],[],photos).writes.length,0);
 assert.equal(context.photos([local],[incoming,{...local,excelId:''}],[],photos).writes.length,0);
 assert.equal(context.photos([local],[{...incoming,excelId:'different'}],[],photos).writes.length,0);
 assert.equal(context.photos([local],[{...local,excelId:'different'}],[],photos).writes.length,0);
});
test('photo restore fills missing sides and repeated imports preserve local photos',async()=>{
 const oldPhoto=new Blob(['local']);
 const database=new Map([['local:front',oldPhoto]]);
 let closes=0;
 context.MEDIA_STORE='photos';
 context.openMediaDb=async()=>({
  close(){closes++},
  transaction(){
   const queue=[];
   const tx={objectStore(){return {
    get(key){const req={};queue.push(()=>{req.result=database.get(key);req.onsuccess()});return req;},
    add(blob,key){assert.equal(database.has(key),false);const req={};queue.push(()=>{database.set(key,blob);req.onsuccess()});return req;}
   }}};
   queueMicrotask(()=>{for(const action of queue)action();tx.oncomplete()});
   return tx;
  }
 });
 const local={...card,id:'local'};
 const {writes}=context.photos([local],[local],[],{'local:front':fixturePhoto,'local:back':fixturePhoto});
 assert.equal(await context.fill(writes),1);
 assert.equal(database.get('local:front'),oldPhoto);
 assert.equal(database.get('local:back').type,'image/png');
 assert.equal(await context.fill(writes),0);
 assert.equal(closes,2);
});

function backupScenario(saved, incoming, photos={}){
 const alerts=[];
 const value={cards:[saved]};
 const local={
  render(){},filteredCards(){return []},
  document:{querySelector(){return null}},Blob,atob,
  state:{cards:[saved]},alert:message=>alerts.push(message),confirm:()=>true,
  loadCards:()=>value.cards,
  STORAGE_KEY:'cards',MEDIA_STORE:'photos',
  localStorage:{setItem(key,cards){assert.equal(key,'cards');value.cards=JSON.parse(cards);}},
  openMediaDb:async()=>{throw Error('Storage failure');}
 };
 vm.runInNewContext(fs.readFileSync('archive.js','utf8'),local);
 const file={text:async()=>JSON.stringify({app:'Collectors Sports',cards:incoming,photos})};
 return {local,alerts,value,file};
}

test('invalid photo encodings are skipped individually before saving the rest of a backup',async()=>{
 const saved={...card,id:'local'};
 const next={...card,id:'backup',cardNumber:'AB-2'};
 for(const invalid of ['data:image/png;base64,A', 'data:image/jpeg;base64,'+fixturePhoto.split(',')[1], 'invalid']){
  const photos={'backup:front':fixturePhoto,'backup:back':invalid};
  const plan=context.photos([saved],[next],[next],photos);
  assert.equal(plan.invalid,1);
  assert.deepEqual(Array.from(plan.writes,w=>w.key),['backup:front']);
 }
 const scenario=backupScenario(saved,[next],{'backup:front':'invalid'});
 await scenario.local.importBackup(scenario.file);
 assert.deepEqual(scenario.value.cards.map(c=>c.id),['local','backup']);
 assert.match(scenario.alerts[0],/formato inválido/);
});

test('a stale tab or changes during confirmation cannot overwrite saved cards',async()=>{
 const saved={...card,id:'local',notes:'old'};
 const later={...saved,notes:'new'};
 const next={...card,id:'backup',cardNumber:'AB-2'};
 for(const duringConfirm of [false,true]){
  const scenario=backupScenario(saved,[next],{'backup:front':fixturePhoto});
  if(duringConfirm)scenario.local.confirm=()=>{scenario.value.cards=[later];return true;};
  else scenario.value.cards=[later];
  await scenario.local.importBackup(scenario.file);
  assert.deepEqual(scenario.value.cards,[later]);
  assert.match(scenario.alerts[0],/otra pestaña/);
 }
});

test('a photo storage failure leaves saved cards ready for a retry without duplicates',async()=>{
 const saved={...card,id:'local'};
 const next={...card,id:'backup',cardNumber:'AB-2'};
 const scenario=backupScenario(saved,[next],{'backup:front':fixturePhoto});
 await scenario.local.importBackup(scenario.file);
 await scenario.local.importBackup(scenario.file);
 assert.deepEqual(scenario.value.cards.map(c=>c.id),['local','backup']);
 assert.equal(scenario.alerts.length,2);
 assert.match(scenario.alerts[1],/0 nuevas/);
 assert.match(scenario.alerts[1],/Las fotos no se pudieron guardar/);
});

test('review separates unique, ambiguous and missing suggestions without linking cards',()=>{
 const cards=[
  {...card,id:'ambiguous',excelId:'x1'},
  {...card,id:'unique',excelId:'x2',cardNumber:'AB-10'},
  {...card,id:'missing',excelId:'x3',cardNumber:'AB-11'},
  {...card,id:'linked',excelId:'x4',catalogCollectionId:'alpha',cardNumber:'AB-10'},
  {...card,id:'manual'}
 ].map(Object.freeze);
 const result=context.review(cards,catalog);
 assert.deepEqual([...result.one],['unique']);
 assert.deepEqual([...result.multiple],['ambiguous']);
 assert.deepEqual([...result.none],['missing']);
 assert.equal(cards[0].catalogCollectionId,undefined);
});

test('review lists broken and ambiguous links while keeping original card data',()=>{
 const edited={...card,id:'gone',excelId:'z1',catalogCollectionId:'deleted',currentValue:92};
 const legacy={...card,id:'legacy',excelId:'z2',catalogCollectionId:'alpha'};
 const pending=context.review([Object.freeze(edited),Object.freeze(legacy)],catalog);
 assert.deepEqual([...pending.multiple],['gone','legacy']);
 assert.equal(edited.catalogCollectionId,'deleted');
 assert.equal(edited.currentValue,92);
});
test('a stable link must match the saved code and entry key',()=>{
 const linked={...card,catalogCollectionId:'alpha',cardNumber:'AB-10',catalogEntryKey:'stable'};
 const before={...catalog,checklists:{alpha:[['AB-10','Maria Test','',false,'Base','base','','stable']]}};
 assert.equal(context.hasLink(linked,before),true);
 assert.equal(context.hasLink(linked,catalog),false);
 assert.equal(context.hasLink({...linked,cardNumber:'AB-1'},before),false);
});

test('failed link save restores the original card and its metadata',()=>{
 const saved={...card,id:'saved',excelId:'x1',catalogCollectionId:'removed',currentValue:300,notes:'original'};
 const search={};
 const status={};
 const panel={querySelector:s=>s==='button'?search:status,append(button){this.unlink=button}};
 const document={
  querySelector:s=>s==='.detail-title'?{after(){}}:null,
  createElement:tag=>tag==='details'?panel:{}
 };
 const state={selectedId:'saved',cards:[Object.freeze(saved)]};
 const alerts=[];
 const local={render(){},filteredCards(){return[]},state,document,CATALOG:catalog,esc:String,
  collectionById:()=>null,saveCards(){throw Error('quota')},alert:msg=>alerts.push(msg)};
 vm.runInNewContext(fs.readFileSync('archive.js','utf8').replace('const prior=render;','globalThis.open=linkPanel;const prior=render;'),local);
 local.open();
 panel.unlink.onclick();
 assert.equal(state.cards[0],saved);
 assert.equal(saved.currentValue,300);
 assert.equal(alerts.length,1);
});

test('season-aware candidates separate overlapping editions and accept equivalent season notation',()=>{
 const editions={
  collections:[
   {id:'tin-25-26',sport:'Tennis',year:'2025/26',name:'Series Alpha'},
   {id:'tin-26-27',sport:'Tennis',year:'2026–2027',name:'Series Alpha'}
  ],
  checklists:{'tin-25-26':[['AB-1','Maria Test']],'tin-26-27':[['AB-1','Maria Test']]}
 };
 const ids=input=>Array.from(context.find(input,editions),x=>x.collection.id);
 assert.deepEqual(ids({...card,year:'26-27'}),['tin-26-27']);
 assert.deepEqual(ids({...card,year:'2026',product:'Series Alpha 25/26'}),['tin-25-26']);
 assert.deepEqual(ids({...card,year:'2026'}).sort(),['tin-25-26','tin-26-27']);
});

test('a matching entry key cannot mask an edited player',()=>{
 const set={...catalog,checklists:{alpha:[['AB-1','Maria Test','',false,'Base','base','','stable']]}};
 const linked={...card,catalogCollectionId:'alpha',catalogEntryKey:'stable'};
 assert.equal(context.hasLink(linked,set),true);
 assert.equal(context.hasLink({...linked,player:'Another Player'},set),false);
});
test('confirmed aliases remain valid until their player or explicit parallel changes',()=>{
 const row=['AB-1','Maria Test','',false,'First Team','parallel','Gold','stable'];
 const set={...catalog,checklists:{alpha:[row]}};
 const linked={...card,player:'M. Test',catalogCollectionId:'alpha',catalogEntryKey:'stable',parallel:'Gold',
  catalogLinkIdentity:{ownedPlayer:'m test',catalogPlayer:'maria test',ownedParallel:'gold',catalogParallel:'gold'}};
 assert.equal(context.hasLink(linked,set),true);
 assert.equal(context.hasLink({...linked,parallel:'Silver'},set),false);
 assert.equal(context.hasLink({...linked,player:'A. Test'},set),false);
 assert.equal(context.hasLink(linked,{...set,checklists:{alpha:[row.map((v,i)=>i===6?'Silver':v)]}}),false);
});

test('a missing card number needs product evidence beyond brand and year',()=>{
 const source={...card,cardNumber:'',year:'',product:'Topps 2026'};
 const target={collections:[{...catalog.collections[0],name:'Topps Series Alpha',manufacturer:'Topps'}],checklists:catalog.checklists};
 assert.equal(context.find(source,target).length,0);
 assert.equal(context.find({...source,product:'Topps Series Alpha 2026'},target).length,3);
 assert.equal(context.find({...source,product:'Topps Series Alpha 2025'},target).length,0);
 assert.equal(context.find({...source,cardNumber:'AB-10'},target).length,1);
});

test('the preview shows the photo upper bound and cancellation saves nothing',async()=>{
 const saved={...card,id:'local'};
 const next={...card,id:'backup',cardNumber:'AB-2'};
 const scenario=backupScenario(saved,[next],{'backup:front':fixturePhoto});
 let preview='';
 scenario.local.confirm=message=>{preview=message;return false;};
 scenario.local.openMediaDb=async()=>assert.fail('Cancelled preview opened photo storage');
 await scenario.local.importBackup(scenario.file);
 assert.match(preview,/1 nuevas/);
 assert.match(preview,/Hasta 1 fotos del respaldo/);
 assert.deepEqual(scenario.value.cards,[saved]);
 assert.equal(scenario.alerts.length,0);
});

test('missing and numeric app IDs cannot be coerced into photo storage keys',async()=>{
 const saved={...card,id:'local'};
 const valid={...card,id:'backup',cardNumber:'AB-2'};
 for (const id of [undefined,null,123,'','bad id']) {
  const invalid={...card,id,cardNumber:'AB-3'};
  const scenario=backupScenario(saved,[valid,invalid],{'backup:front':fixturePhoto});
  scenario.local.confirm=()=>assert.fail('Malformed backup reached confirmation');
  scenario.local.openMediaDb=async()=>assert.fail('Malformed backup opened photo storage');
  await scenario.local.importBackup(scenario.file);
  assert.deepEqual(scenario.value.cards,[saved]);
  assert.match(scenario.alerts[0],/No pude completar la importación/);
 }
});

test('Destined Rivals suggestions distinguish explicit finishes and preserve ambiguity when absent',()=>{
 const id='pokemon-dri-en';
 const local={collections:[],checklists:{}};
 vm.runInNewContext(fs.readFileSync('catalog-pokemon.js','utf8'),{window:{CS_CATALOG:local}});
 const collection=local.collections.find(c=>c.id===id);
 const rows={collections:[collection],checklists:local.checklists};
 const input={sport:'Pokémon',player:"Ethan's Pinsir",cardNumber:'001',year:'2025'};
 const suggestions=parallel=>Array.from(context.find({...input,parallel},rows),result=>result.row[5]);
 assert.deepEqual(suggestions('Reverse Holo'),['parallel']);
 assert.deepEqual(suggestions('Holo inversa'),['parallel']);
 assert.deepEqual(suggestions('Base'),['base']);
 assert.deepEqual(suggestions(''),['base','parallel']);
});

test('a space after the printed number marker does not hide an exact candidate',()=>{
 assert.equal(context.find({...card,cardNumber:'# AB-10'},catalog).length,1);
 assert.equal(context.find({...card,cardNumber:'# AB-100'},catalog).length,0);
});

test('pending CSV includes review status while keeping prices, notes, and formulas out',()=>{
 const cards=[{...card,id:'pending',excelId:'X1',player:'  =2+2',product:'Example "Edition"',notes:'private note',currentValue:54321},
   {...card,id:'linked',excelId:'X2'}];
 const csv=context.csv(cards,{one:new Set(['pending']),multiple:new Set(),none:new Set()});
 assert.match(csv,/"'  =2\+2"/);
 assert.match(csv,/"Example ""Edition"""/);
 assert.match(csv,/"Una candidata"/);
 assert.doesNotMatch(csv,/private note|54321|X2/);
});

test('Futera series numbers distinguish matching card codes in the same year',()=>{
 const makeCollection=number=>({id:'fx-'+number,manufacturer:'Futera',name:'Futera World Football FX Series '+number,year:'2026',sport:'Soccer'});
 const rows=[['FXB001','Test Player','',false,'Portrait','base']];
 const editions={collections:[makeCollection(2),makeCollection(3)],checklists:{'fx-2':rows,'fx-3':rows}};
 const input={sport:'Soccer',player:'Test Player',cardNumber:'FXB001',product:'Futera FX Serie 03'};
 assert.deepEqual(Array.from(context.find(input,editions),hit=>hit.collection.id),['fx-3']);
 assert.equal(context.hasLink({...input,catalogCollectionId:'fx-2'},editions),false);
 assert.equal(context.hasLink({...input,catalogCollectionId:'fx-3'},editions),true);
 assert.equal(context.find({...input,product:'Futera World Football FX'},editions).length,2);
});
