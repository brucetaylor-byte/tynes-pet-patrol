import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
import {DATES,TASKS,PETS,emptyState,setTask,badges,champion,parseState,defaultDate} from '../model.js';

test('feeds on one day cannot unlock another day or a full-day badge',()=>{
  let s=emptyState();
  for(const task of TASKS.filter(t=>t.meal))s=setTask(s,DATES[0],task.id,true);
  assert.deepEqual(badges(s,DATES[0]),{breakfast:true,dinner:true,daily:false});
  assert.deepEqual(badges(s,DATES[1]),{breakfast:false,dinner:false,daily:false});
  assert.equal(champion(s),false);
});
test('repeat feed completion is idempotent and undo revokes the correct badges',()=>{
  let s=emptyState();
  for(const task of TASKS)s=setTask(s,DATES[0],task.id,true,'2026-12-24T00:00:00Z');
  const repeated=setTask(s,DATES[0],'am-monte',true,'2026-12-24T01:00:00Z');
  assert.deepEqual(repeated,s);
  s=setTask(repeated,DATES[0],'am-monte',false);
  assert.deepEqual(badges(s,DATES[0]),{breakfast:false,dinner:true,daily:false});
  assert.equal(repeated.days[DATES[0]].tasks['am-monte'],'2026-12-24T00:00:00Z');
});
test('Monte’s after-dinner toilet trip is required for the daily badge',()=>{
  let s=emptyState();
  for(const task of TASKS.filter(t=>t.id!=='pm-out'))s=setTask(s,DATES[0],task.id,true);
  assert.equal(badges(s,DATES[0]).daily,false);
  assert.equal(badges(setTask(s,DATES[0],'pm-out',true),DATES[0]).daily,true);
});
test('five complete days unlock champion, and undoing one task revokes it',()=>{
  let s=emptyState();
  for(const date of DATES)for(const task of TASKS)s=setTask(s,date,task.id,true);
  assert.equal(champion(s),true);
  assert.equal(champion(setTask(s,DATES[4],'pm-out',false)),false);
});
test('saved progress survives roundtrip; malformed data is rejected without resetting it',()=>{
  const s=setTask(emptyState(),DATES[0],'am-muji',true);
  s.days[DATES[0]].note='Muji is snoozing.';
  s.muji={status:'inside',at:'2026-12-24T00:00:00Z'};
  s.contacts={bruce:'+61 400 000 000'};
  assert.deepEqual(parseState(JSON.stringify(s)),s);
  assert.throws(()=>parseState('{bad JSON'));
  assert.throws(()=>parseState('{"version":2,"days":{}}'));
});
test('calendar chooses Melbourne’s date at midnight and clamps to the care period',()=>{
  assert.equal(defaultDate(new Date('2026-12-24T13:30:00Z')),'2026-12-25');
  assert.equal(defaultDate(new Date('2026-12-22T00:00:00Z')),DATES[0]);
  assert.equal(defaultDate(new Date('2026-12-30T00:00:00Z')),DATES.at(-1));
});
test('outside tasks are only for Monte and Muji',()=>{
  assert.ok(TASKS.filter(t=>/out$/.test(t.id)).every(t=>['monte','muji'].includes(t.pet)));
  assert.throws(()=>setTask(emptyState(),'2027-01-01','am-monte',true));
  assert.throws(()=>setTask(emptyState(),DATES[0],'not-a-task',true));
});
test('service worker caches every required file, serves it offline and preserves unrelated caches',async()=>{
  const root=new URL('../',import.meta.url);
  const listeners={};
  const cacheData=new Map();
  const removed=[];
  const cache={addAll:async files=>{for(const request of files){assert.equal(request.cache,'reload');const f='./'+new URL(request.url).pathname.replace('/patrol/','');assert.ok(existsSync(new URL(f==='./'?'./index.html':f,root)),`Missing offline resource ${f}`);cacheData.set(request.url,{ok:true,file:f});}},match:async (req,options={})=>{const url=new URL(typeof req==='string'?req:req.url,'https://example.test/patrol/');if(!options.ignoreSearch)return cacheData.get(url.href);return [...cacheData].find(([key])=>new URL(key).pathname===url.pathname)?.[1];}};
  const self={location:{origin:'https://example.test'},registration:{scope:'https://example.test/patrol/'},clients:{claim:async()=>{}},addEventListener:(name,fn)=>listeners[name]=fn};
  const caches={open:async()=>cache,keys:async()=>['tynes-pet-patrol-v0','unrelated-app-cache'],delete:async key=>removed.push(key)};
  vm.runInNewContext(readFileSync(new URL('../sw.js',import.meta.url),'utf8'),{self,caches,URL,Request,Response,fetch:async()=>{throw Error('offline');}});
  await new Promise((resolve,reject)=>listeners.install({waitUntil:p=>p.then(resolve,reject)}));
  await new Promise((resolve,reject)=>listeners.activate({waitUntil:p=>p.then(resolve,reject)}));
  assert.deepEqual(removed,['tynes-pet-patrol-v0']);
  for(const file of ['index.html','app.js','model.js','styles.css',...PETS.map(p=>'assets/'+p.image)]){
    const response=await new Promise(resolve=>listeners.fetch({request:{url:'https://example.test/patrol/'+file,method:'GET'},respondWith:resolve}));
    assert.equal(response.ok,true,`${file} unavailable offline`);
  }
  const fallback=await new Promise(resolve=>listeners.fetch({request:{url:'https://example.test/patrol/another-path',method:'GET',mode:'navigate'},respondWith:resolve}));
  assert.equal(fallback.file,'./index.html');
});
