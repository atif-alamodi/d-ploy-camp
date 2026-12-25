function safeNotificationDestination(raw) {
  const base = self.registration.scope;
  try {
    const requested = String(raw || '');
    const url = new URL(requested.startsWith('/?') ? './' + requested.slice(1) : requested, base);
    const scope = new URL(base);
    if (url.origin === scope.origin && url.pathname.startsWith(scope.pathname)) return url.href;
    if (url.origin === 'https://liwpqggtvstqwxobhsfs.supabase.co' && url.pathname === '/functions/v1/notification-redirect') return url.href;
  } catch (_) {}
  return base;
}
self.addEventListener('push', function(event){
  var data = {};
  try { data = event.data ? event.data.json() : {}; }
  catch (e) { data = { title: 'D-Ploy Camp', body: event.data ? event.data.text() : '' }; }
  var title = data.title || 'D-Ploy Camp';
  var options = {
    body: data.body || '',
    tag: data.tag || 'dploy-push',
    renotify: true,
    requireInteraction: !!data.requireInteraction,
    dir: 'rtl',
    lang: 'ar',
    data: { url: (data.data && data.data.url) || 'https://atif-alamodi.github.io/d-ploy-camp/' }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', function(event){
  event.notification.close();
  var url = safeNotificationDestination(event.notification.data?.url);
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(list){
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (c.url.startsWith(self.registration.scope) && 'focus' in c) {
          if ('navigate' in c) { try { c.navigate(url); } catch (e) {} }
          return c.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(url);
    })
  );
});

self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(event){ event.waitUntil(self.clients.claim()); });
