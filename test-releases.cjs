const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const catalog={collections:[],checklists:{}},ctx=vm.createContext({window:{CS_CATALOG:catalog}});
for(let i=0;i<2;i++)vm.runInContext(fs.readFileSync(__dirname+'/catalog-releases-26.js','utf8'),ctx);
assert.equal(catalog.collections.length,4)
const [fx,barca,panini,topps]=catalog.collections.map(c=>catalog.checklists[c.id]);
assert.deepEqual([fx.length,barca.length,panini.length,topps.length],[1167,585,123,170]);
for(let list of [fx,barca,panini,topps]){
 assert.equal(new Set(list.map(r=>r[0]+'|'+r[1]+'|'+r[4])).size,list.length)
 assert.ok(list.every(r=>r[0]&&r[1]&&r[4]&&r[5]))
}
assert.equal(fx.find(r=>r[0]==='VS11')[1],'Lionel Messi / Cristiano Ronaldo')
assert.equal(barca.find(r=>r[0]==='FCB41')[1],'Lionel Messi')
assert.equal(barca.filter(r=>r[5]==='autograph').length,147)
assert.equal(panini.filter(r=>r[5]==='base').length,60)
assert.equal(topps.filter(r=>r[4]==='Synergy Dual Autograph').length,8)
console.log('2045 cards OK')
