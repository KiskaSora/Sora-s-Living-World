import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../core/profiles.js';
const ctx={extensionSettings:{connectionManager:{selectedProfile:'a',profiles:[{id:'a',name:'Fast',model:'m',api:'openai','secret-id':'secret'},{id:'b',name:'Quality',model:'q'}]}},ConnectionManagerRequestService:{getSupportedProfiles(){return ctx.extensionSettings.connectionManager.profiles},sendRequest(){}}};
test('profile display strips secret fields',()=>{const p=m.profileOptions(ctx);assert.equal(p.length,2);assert.equal(p[0].id,'a');assert.equal(p[0]['secret-id'],undefined)});
test('active and inherited choices resolve to explicit IDs',()=>{assert.equal(m.resolveProfile(ctx,'active','b'),'a');assert.equal(m.resolveProfile(ctx,'inherit','b'),'b');assert.equal(m.resolveProfile(ctx,'inherit','current'),'a');assert.equal(m.resolveProfile(ctx,'b','a'),'b')});
test('removed or unavailable profile fails without silent fallback',()=>{assert.throws(()=>m.resolveProfile(ctx,'missing','a'));assert.throws(()=>m.resolveProfile({extensionSettings:{disabledExtensions:['connection-manager']}},'active','a'));assert.throws(()=>m.resolveProfile({...ctx,extensionSettings:{connectionManager:{profiles:[],selectedProfile:null}}},'active','current'))});
test('unsupported service profiles are excluded',()=>{const c={...ctx,ConnectionManagerRequestService:{getSupportedProfiles:()=>[ctx.extensionSettings.connectionManager.profiles[1]],sendRequest(){}}};assert.equal(m.profileOptions(c).length,1);assert.throws(()=>m.resolveProfile(c,'a','b'))});
