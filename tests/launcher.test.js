import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../ui/launcher-model.js';
test('defaults are unobtrusive',()=>{const s=m.normalizePrefs({});assert.equal(s.size,32);assert.equal(s.visible,true);assert.equal(s.opacity,.65);assert.equal(s.mode,'list');assert.equal(s.position,null)});
test('settings validate and hidden survives',()=>{const s=m.normalizePrefs({visible:false,size:1000,opacity:-1,mode:'bad',position:{x:-1,y:2},pins:['almanac','almanac','missing','core']});assert.equal(s.visible,false);assert.equal(s.size,40);assert.equal(s.opacity,.25);assert.equal(s.mode,'list');assert.equal(s.position,null);assert.deepEqual(s.pins,['almanac','core'])});
test('clamp to safe viewport',()=>{assert.deepEqual(m.clampPosition(-8,900,320,600,32),{x:8,y:560});assert.deepEqual(m.clampPosition(200,200,20,20,40),{x:8,y:8})});
test('unavailable modules excluded from dock',()=>{assert.deepEqual(m.visiblePins(['almanac','core'],['core']),['core'])});
