// 돈내기 연습게임: 앱으로 설치하고, 인터넷이 없어도 열리도록 파일을 기기에 저장해 둡니다.
const CACHE = 'money-game-v4';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png','./snacks/shrimp.webp','./snacks/potato.webp','./snacks/wave.webp','./snacks/banana2.webp','./snacks/honey.webp','./snacks/grape.webp','./snacks/chewy.webp','./snacks/bears.webp','./snacks/sticks.webp','./snacks/ghana.webp','./snacks/nutbar.webp','./snacks/crispy.webp','./snacks/puffs.webp','./snacks/oreo.webp','./snacks/drops.webp'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('money-game') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  // 게임 파일: 인터넷이 되면 새 버전을 받고, 안 되면 저장된 것을 씁니다.
  if (url.origin === location.origin) {
    e.respondWith(
      fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
        .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
    );
    return;
  }
  // 글꼴과 물건 사진: 한 번 받으면 저장해 두고 씁니다.
  if (/fonts\.(googleapis|gstatic)\.com|images\.unsplash\.com/.test(url.hostname)) {
    e.respondWith(
      caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }))
    );
  }
});
