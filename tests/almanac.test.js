import test from 'node:test';
import assert from 'node:assert/strict';
import {seed,randomNames,normalizeResult,toText} from '../modules/almanac/model.js';
test('offline filters and empty result',()=>{assert.equal(randomNames(seed,{query:'жемчужина',culture:'Китай',gender:'female'}).length,1);assert.equal(randomNames(seed,{query:'несуществующее слово'}).length,0);assert.equal(randomNames(seed,{race:'демон',gender:'female',culture:'Фэнтези'}).length,1)});
test('normalized labels and safe text',()=>{const a=normalizeResult({names:[{name:'X',meaning:'Y',status:'bogus'}]},'nomina');assert.equal(a.names[0].status,'uncertain');assert.match(toText(a),/Y/);assert.throws(()=>normalizeResult({sections:[]},'lexicon'));assert.equal(normalizeResult({sections:[{text:'X',status:'fiction'}]},'encyclopedia').sections[0].status,'fiction')});
