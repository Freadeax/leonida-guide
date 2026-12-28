import test from 'node:test';
import assert from 'node:assert/strict';
import {assertReleaseHead,parseRemoteRef} from '../scripts/release-guard.mjs';
const head='a'.repeat(40),other='b'.repeat(40),state={branch:'main',head,remoteMain:head,dirty:false};
test('only clean current main can be published',()=>{
 assert.equal(assertReleaseHead(state),true);
 for(const patch of [{branch:'draft'},{dirty:true},{remoteMain:other},{remoteMain:null},{head:'a'},{dirty:undefined}])assert.throws(()=>assertReleaseHead({...state,...patch}));
});
test('remote references use exact name and full SHA',()=>{
 assert.equal(parseRemoteRef(`${head}\trefs/heads/main\n${other}\trefs/heads/gh-pages`,'refs/heads/main'),head);
 for(const input of ['',`${head}\trefs/heads/main-2`,`${head}\trefs/heads/main\n${other}\trefs/heads/main`,'short refs/heads/main'])assert.throws(()=>parseRemoteRef(input,'refs/heads/main'));
});
