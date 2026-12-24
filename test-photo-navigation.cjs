const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');

function setup(file, name) {
  const src = readFileSync(file, 'utf8');
  const start = src.indexOf('async function '+name+'(');
  const end = src.indexOf(file === 'app-v05.js' ? '\n}' : '\n  }', start);
  const fn = src.slice(start, end + (file === 'app-v05.js' ? 2 : 4));
  const image = {hidden:true};
  const empty = {classList:{add(){}}};
  const slot = {isConnected:true, dataset:{}, classList:{add(){}}, querySelector:s=>s==='img'?image:empty};
  let currentSlot = slot;
  const card = {id:'a', player:'A', cardNumber:'101', parallel:'Gold', catalogCollectionId:'test'};
  const state = {view:'detail',selectedId:'a',cards:[card]};
  let finish;
  const context = {
    state, document:{querySelector:()=>currentSlot},
    getPhoto:()=>new Promise(resolve=>{finish=resolve}),
    URL:{createObjectURL:()=> 'blob:owned'},
    kindLabel:x=>x,kindClass:x=>x,
    window:{CSVisual:{resolve:(id,number,variant)=>({front:'https://example.test/'+variant,kind:'exact'})}}
  };
  const run = runInNewContext(fn+'\n'+name,context);
  return {run, state, slot, image, finish(value){finish(value)}, replace(){slot.isConnected=false;currentSlot={querySelector(){throw Error('Wrote to a replacement view')}}}};
}
test('slow personal photo cannot repaint the next card',async()=>{
  const app = setup('app-v05.js','hydrateDetailPhotos');
  const pending = app.run('a');
  app.state.selectedId='b';
  app.replace();
  app.finish({});
  await pending;
  assert.equal(app.image.src,undefined);
});
test('slow reference cannot paint a replaced view even when the same card is reopened',async()=>{
  const app = setup('app-v06-addon.js','hydrateReferenceOnDetail');
  const pending=app.run();
  app.replace();
  app.finish(null);
  await pending;
  assert.equal(app.image.src,undefined);
});
test('reference resolves using the selected parallel on the current view',async()=>{
  const app=setup('app-v06-addon.js','hydrateReferenceOnDetail');
  const pending=app.run();
  app.finish(null);
  await pending;
  assert.equal(app.image.src,'https://example.test/Gold');
});
