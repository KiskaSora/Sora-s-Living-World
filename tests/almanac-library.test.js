import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../modules/almanac/model.js';
test('import sanitizes valid entries and rejects bad rows without importing old IDs',()=>{const r=m.importEntries([{id:'old',kind:'nomina',title:'Names',names:[{name:'Pearl',status:'invented'}],favorite:true},{kind:'oops'},{kind:'encyclopedia',title:'A',sections:[{title:'T',text:'B',status:'historical'}],setting:'China'}]);assert.equal(r.items.length,2);assert.equal(r.rejected,1);assert.equal(r.items[0].id,undefined);assert.equal(r.items[0].favorite,true);assert.equal(r.items[1].setting,'China')});
test('library filter matches keywords and category',()=>{const a={title:'A',kind:'encyclopedia',keywords:['жемчуг'],sections:[{title:'B',text:'C'}]};assert.equal(m.matchesArticle(a,'жемчуг','encyclopedia'),true);assert.equal(m.matchesArticle(a,'жемчуг','nomina'),false)});
test('duplicate saved content is recognized independently of id',()=>{const a={title:'A',kind:'nomina',names:[{name:'X'}]};assert.equal(m.articleKey(a),m.articleKey({...a,id:'new',favorite:true}));assert.equal(m.articleKey(a)===m.articleKey({...a,names:[{name:'Y'}]}),false)});
