// ========================================
// Service Worker - XEVIOS
// バージョンを変えるだけで自動キャッシュ更新
// ========================================
const CACHE_VERSION = 'xevios-v8.40';
const ASSETS = [
    './',
    './index.html',
    './style.css',
    './src/audio.js',
    './src/graphics.js',
    './src/map.js',
    './src/entities.js',
    './src/main.js',
    './icon.png',
    './apple-touch-icon.png'
];

// インストール: 新バージョンのファイルをキャッシュに保存
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_VERSION).then((cache) => {
            return cache.addAll(ASSETS);
        }).then(() => {
            // 古いSWを即座に置き換える
            return self.skipWaiting();
        })
    );
});

// アクティベート: 古いバージョンのキャッシュを削除
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames
                    .filter((name) => name !== CACHE_VERSION)
                    .map((name) => {
                        console.log('[SW] 古いキャッシュを削除:', name);
                        return caches.delete(name);
                    })
            );
        }).then(() => {
            // 新しいSWを即座に全クライアントで有効化
            return self.clients.claim();
        })
    );
});

// フェッチ: ネットワーク優先（オンライン時は常に最新版を取得、オフライン時はキャッシュ利用）
self.addEventListener('fetch', (event) => {
    // ランキングAPIへのリクエストはキャッシュせずネットワーク直接
    if (event.request.url.includes('workers.dev') || event.request.url.includes('keyvalue.immanuel.co')) {
        event.respondWith(fetch(event.request));
        return;
    }

    event.respondWith(
        fetch(event.request)
            .then((response) => {
                if (response && response.status === 200 && event.request.method === 'GET') {
                    const copy = response.clone();
                    caches.open(CACHE_VERSION).then((cache) => cache.put(event.request, copy));
                }
                return response;
            })
            .catch(() => caches.match(event.request))
    );
});
