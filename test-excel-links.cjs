const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const context={render(){},filteredCards(){return []},state:{},document:{querySelector(){return null}}};
vm.runInNewContext(fs.readFileSync('archive.js','utf8').replace('function linkPanel(){','globalThis.find=excelCandidates;function linkPanel(){'),context);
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
