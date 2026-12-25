const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

const source=fs.readFileSync('studio.js','utf8');
const code=source.slice(source.indexOf('  const normalize'),source.indexOf('  function portfolio'))+
 source.slice(source.indexOf('  function scanCandidates'),source.indexOf('  function scanner'))+
 '\nscanCandidates';
const find=vm.runInNewContext(code);
const catalog={collections:[],checklists:{}};
vm.runInNewContext(fs.readFileSync('catalog-pokemon.js','utf8'),{window:{CS_CATALOG:catalog}});

test('English 151 suggestions require the printed name or set alongside the fraction',()=>{
 for(const text of ['Charizard ex 199/165','MEW EN 199/165','Pokémon 151 199/165']){
  const [match]=find(text,catalog,()=>[]);
  assert.equal(match.collection.id,'pokemon-mew-en');
  assert.equal(match.index,198);
 }
 assert.equal(find('199/165',catalog,()=>[]).length,0);
 assert.equal(find('Mew ex 199/165',catalog,()=>[]).length,0);
 assert.equal(find('Unrelated athlete\n10/165',catalog,()=>[]).length,0);
 assert.equal(find('MEW EN 999/165',catalog,()=>[]).length,0);
});
test('serial fractions leave catalog codes intact and do not suppress other search results',()=>{
 const received=[];
 const other={collection:{id:'team'},index:0};
 const result=find('Charizard ex 199/165\nGV-9 07/99\n007/165',catalog,line=>{
  received.push(line);
  return line==='GV-9'?[other,other]:[];
 });
 assert.deepEqual(received,['Charizard ex','GV-9']);
 assert.equal(result.length,2);
 assert.equal(result[1],other);
});
