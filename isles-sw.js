'use strict';
const release=121,hashes={"index.html":"65cee40003b6b1de1b584b092788a04a2f26e271d362dcd86a5de975fa09fc16","core-gz.bin?id=e722df581ceeb64d5945":"e722df581ceeb64d5945f7b4032a48f769ab47796f912572bceb9ffe7181b9a2","core-raw.bin?id=9ae32da86e865f855110":"9ae32da86e865f855110091317813a753ee50c509bb739f5eae5557ae6161f21"};
const root=new URL(self.registration.scope),name='abc.shell.'+root.pathname;
const address=n=>new URL(n,root).href;
const digest=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),n=>n.toString(16).padStart(2,'0')).join('');
const doc=address('index.html?sealed='+release);
const core=Object.keys(hashes)[typeof DecompressionStream==='function'?1:2];
async function ensure(c,n,k){
 const current=await c.match(k);
 if(current&&await digest(await current.arrayBuffer())===hashes[n])return;
 const res=await fetch(address(n)+(n==='index.html'?'?v='+release:''),{mode:'same-origin',credentials:'omit',redirect:'error',cache:'no-store'});
 if(!res.ok||await digest(await res.clone().arrayBuffer())!==hashes[n])throw Error('Incomplete update');
 await c.put(k,res)
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(name);
 await Promise.all([ensure(c,'index.html',doc),ensure(c,core,address(core))]);
 await self.skipWaiting()
})()));
function ours(src){
 if(!src?.url)return false;
 const u=new URL(src.url);return u.origin===root.origin&&[root.pathname,root.pathname+'index.html'].includes(u.pathname)
}
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim();
 const c=await caches.open(name);
 if(await c.match(doc)&&await c.match(address(core))){
  const prior='abc-english-static-v1:'+root.pathname;
  if(await caches.has(prior)){
   const old=await caches.open(prior);
   for(const q of await old.keys())if(new URL(q.url).pathname===root.pathname+'index.html')await old.delete(q);
  }
  const ok=new Set([doc,...Object.keys(hashes).slice(1).map(address)]);
  for(const q of await c.keys())if(!ok.has(q.url))await c.delete(q)
 }
 for(const page of await self.clients.matchAll({type:'window'}))
  if(ours(page))page.postMessage({kind:'abc-release',version:release});
})()));
self.addEventListener('message',e=>{
 if(ours(e.source)&&e.data?.kind==='abc-version'&&e.ports[0])e.ports[0].postMessage({release})
});
self.addEventListener('fetch',e=>{
 const q=e.request;if(q.method!=='GET'||q.mode!=='navigate'||!ours(q))return;
 e.respondWith((async()=>{
  const c=await caches.open(name),saved=await c.match(doc);
  if(saved&&await digest(await saved.clone().arrayBuffer())===hashes['index.html'])return saved;
  await ensure(c,'index.html',doc);return await c.match(doc)
 })())
});
