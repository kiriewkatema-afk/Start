self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
if(!(u.origin===location.origin||u.host==="www.gstatic.com"||u.host==="fonts.googleapis.com"||u.host==="fonts.gstatic.com"))return;
e.respondWith(caches.open("sklad-v1").then(async c=>{const hit=await c.match(r);const net=fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x}).catch(()=>hit);return hit||net}))});
