
const CACHE_NAME = "school-guide-v2";

const CORE_FILES = [
  "./tsugakusei.html",
  "./gasshuku.html",
  "./pdf-viewer.html",
  "./manifest-tsugakusei.json",
  "./manifest-gasshuku.json",
  "./images/kitanihon_logo.png",
  "./icon-tsugakusei-192.png",
  "./icon-tsugakusei-512.png",
  "./icon-gasshuku-192.png",
  "./icon-gasshuku-512.png",
  "./pdfjs/pdf.min.js",
  "./pdfjs/pdf.worker.min.js"
];

// インストール時に基本ファイルを保存
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(CORE_FILES);
    })
  );
  self.skipWaiting();
});

// 古いキャッシュを整理
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys
          .filter(key => key.startsWith("school-guide-") && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

// 同じサイト内のファイルを保存
self.addEventListener("fetch", event => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;

      return fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(request, copy);
          });
        }
        return response;
      }).catch(() => {
        if (request.mode === "navigate") {
          const pageUrl = new URL(request.url);
          return caches.match(pageUrl.pathname);
        }
        return Response.error();
      });
    })
  );
});

