const C='wild-v1',F=["./", "app.js", "icon.png", "index.html", "lib/deu.traineddata.gz", "lib/jsQR.js", "lib/qrcode.js", "lib/tesseract-core-lstm.wasm.js", "lib/tesseract-core-simd-lstm.wasm.js", "lib/tesseract.min.js", "lib/worker.min.js", "manifest.json"];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request))));
