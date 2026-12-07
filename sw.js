const C="dozers-v25";
const FILES=["./","index.html","legal.js","manifest.json","icon-192.png","icon-512.png","icon-180.png","ocr/tesseract.min.js","ocr/worker.min.js","ocr/deu.traineddata.gz","ocr/tesseract-core-lstm.wasm.js","ocr/tesseract-core-simd-lstm.wasm.js","ocr/tesseract-core-relaxedsimd-lstm.wasm.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET"||e.request.url.includes("/api/"))return;e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request)))});

self.addEventListener("push",e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={title:"Dozers Athletic",body:e.data?e.data.text():""}}
 e.waitUntil(self.registration.showNotification(d.title||"Dozers Athletic",{body:d.body||"",icon:"icon-192.png",badge:"icon-192.png",tag:d.tag||"dozers",renotify:true,data:{url:d.url||"./"}}))});
self.addEventListener("notificationclick",e=>{e.notification.close();const url=new URL((e.notification.data&&e.notification.data.url)||"./",self.registration.scope).href;
 e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{for(const c of cs){if("focus" in c){c.navigate&&c.navigate(url).catch(()=>{});return c.focus()}}return clients.openWindow(url)}))});
