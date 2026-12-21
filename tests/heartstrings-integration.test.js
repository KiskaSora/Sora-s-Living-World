import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,prefixes,append,replay,publicContext} from '../core/engine.js';
import {heartModule} from '../modules/heartstrings/model.js';
const h={actor:'a',target:'b',feelings:{love:'strong'},summary:'SECRET EMOTION',quote:'text'};
test('heart follows swipes and retains history after disabling',()=>{const d=defaults(),a=prefixes([{mes:'a'},{mes:'b'}]),b=prefixes([{mes:'a'},{mes:'c'}]);append(d,a,{heart:[h]},'ai');assert.equal(replay(d,a,[heartModule]).modules.heartstrings.length,1);assert.equal(replay(d,b,[heartModule]).modules.heartstrings,undefined);assert.doesNotMatch(publicContext(replay(d,a,[heartModule])),/SECRET EMOTION/);d.settings.modules.heartstrings=false;assert.equal(replay(d,a,[heartModule]).modules.heartstrings,undefined);d.settings.modules.heartstrings=true;assert.equal(replay(d,a,[heartModule]).modules.heartstrings.length,1)});
test('manual heart correction and later observation replay in order',()=>{const d=defaults(),k=prefixes([{mes:'a'}]);append(d,k,{heart:[{...h,locked:true}]});append(d,k,{heart:[{...h,feelings:{love:'absent'}}]},'heart-ai');assert.equal(replay(d,k,[heartModule]).modules.heartstrings[0].feelings.love,'strong')});
