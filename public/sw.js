/* Sunucu uyurken de açılsın: sayfa dosyalarının son sağlam takımı tarayıcıda durur. Fiyatlar (/veri/) saklanmaz. */
const K='sayfa-1',D=['/','/app.js','/bist.js','/kod.js','/icon-192.png','/icon-512.png','/icon.png','/manifest.webmanifest'],ANA=4;
const al=async(y,ms)=>{const a=new AbortController,t=setTimeout(()=>a.abort(),ms);try{const r=await fetch(y,{signal:a.signal,cache:'no-store',credentials:'same-origin'});if(!r.ok||!r.headers.get('x-terminal'))throw Error('yok');const b=await r.blob();return new Response(b,{headers:{'content-type':r.headers.get('content-type')}})}finally{clearTimeout(t)}};
/* takım birlikte yenilenir, eski sayfa yeni betikle karışmaz */
const takim=async(L,ms)=>{const R=await Promise.all(L.map(y=>al(y,ms))),c=await caches.open(K);await Promise.all(L.map((y,i)=>c.put(y,R[i])))};
self.addEventListener('install',e=>e.waitUntil(takim(D,60000).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(L=>Promise.all(L.filter(k=>k!==K).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;const y=u.pathname==='/index.html'?'/':u.pathname;if(!D.includes(y))return;
  e.respondWith((async()=>{const c=await caches.open(K);if(e.request.mode==='navigate'&&!u.searchParams.has('p'))try{await takim(D.slice(0,ANA),4000)}catch{}return await c.match(y)||fetch(e.request)})())});
/* bir pencerede güncelleme yapılınca aynı bilgisayardaki diğer açık pencereler de yenilenir */
self.addEventListener('message',e=>{if(e.data!=='hepsini-yenile')return;e.waitUntil(self.clients.matchAll({type:'window'}).then(L=>Promise.all(L.filter(c=>c.frameType==='top-level'&&c.id!==e.source?.id).map(c=>c.navigate(c.url).then(()=>1,()=>0)))).then(R=>e.source?.postMessage({yenilenen:R.reduce((a,b)=>a+b,0),pencere:R.length})))});
