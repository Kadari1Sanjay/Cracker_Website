// Firebase Cloud Messaging (FCM) & Progressive Web App (PWA) Service Worker
// Friends Crackers - Diwali Festive Fireworks & Authorized Administrator Push Notifications

importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js');

const CACHE_NAME = 'friends-crackers-v1';
const STATIC_SHELL_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-maskable-512.png',
  '/apple-touch-icon.png',
  '/icon.svg'
];

// Dynamically initialize Firebase messaging when public client config is provided
// by the same-origin app window (avoids duplicating API keys in static public files).
let messagingInitialized = false;

function initFirebaseMessaging(config) {
  if (messagingInitialized || !config || !config.apiKey || !config.projectId) {
    return;
  }
  try {
    if (!firebase.apps || !firebase.apps.length) {
      firebase.initializeApp({
        apiKey: config.apiKey,
        authDomain: config.authDomain,
        projectId: config.projectId,
        storageBucket: config.storageBucket,
        messagingSenderId: config.messagingSenderId,
        appId: config.appId,
      });
    }

    const messaging = firebase.messaging();
    messagingInitialized = true;

    // Handle background push messages from FCM
    messaging.onBackgroundMessage((payload) => {
      const title = payload.notification?.title || payload.data?.title || '🔔 New Order Booked!';
      const body = payload.notification?.body || payload.data?.body || 'A new Diwali cracker order has been booked.';
      const orderId = payload.data?.orderId || '';

      const notificationOptions = {
        body: body,
        icon: '/icon-192.png',
        badge: '/icon-192.png',
        tag: orderId ? `order-${orderId}` : 'diwali-new-order',
        renotify: true,
        requireInteraction: true,
        vibrate: [250, 100, 250, 100, 250],
        data: {
          orderId: orderId,
          url: payload.data?.url || (orderId ? `/admin?orderId=${encodeURIComponent(orderId)}` : '/admin'),
          receivedAt: Date.now()
        },
        actions: [
          {
            action: 'open_order',
            title: '👁️ Open Order'
          },
          {
            action: 'open_dashboard',
            title: '📋 Admin Dashboard'
          }
        ]
      };

      return self.registration.showNotification(title, notificationOptions);
    });
  } catch (fbInitErr) {
    console.warn('[firebase-messaging-sw.js] Firebase messaging initialization skipped in current scope:', fbInitErr);
  }
}

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'INIT_FIREBASE_CONFIG' && event.data.config) {
    initFirebaseMessaging(event.data.config);
  }
});

// Handle notification interaction (tap / click)
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const data = event.notification.data || {};
  const orderId = data.orderId || '';
  const targetUrl = data.url || (orderId ? `/admin?orderId=${encodeURIComponent(orderId)}` : '/admin');

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      // If an existing store window or admin tab is open, focus it and navigate
      for (const client of windowClients) {
        if (client.url.includes(self.location.origin)) {
          client.focus();
          // Inform the open client page about the target order
          if (orderId) {
            client.postMessage({
              type: 'OPEN_FCM_ORDER',
              orderId: orderId,
              url: targetUrl
            });
          }
          return client.navigate(targetUrl);
        }
      }

      // If no window is open, launch a new window
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});

// Service Worker install lifecycle: Precache application shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_SHELL_ASSETS).catch((err) => {
        console.warn('[SW] Precache asset failure ignored:', err);
      });
    }).then(() => {
      return self.skipWaiting();
    })
  );
});

// Service Worker activate lifecycle: Clean stale caches and claim clients
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => {
      return clients.claim();
    })
  );
});

// Service Worker fetch lifecycle: Safe PWA offline support
// Explicit security rules:
// 1. Only process GET requests.
// 2. NEVER cache Firebase Auth, Firestore, Google APIs, checkout, tokens, or customer data.
// 3. Fallback to cached shell on network disconnection.
self.addEventListener('fetch', (event) => {
  const request = event.request;

  // Only handle HTTP GET requests
  if (request.method !== 'GET') {
    return;
  }

  const url = new URL(request.url);

  // Bypass third-party services and dynamic backend endpoints
  // Specifically bypass Firebase Auth, Firestore, Google APIs, and external CDNs
  if (
    url.hostname.includes('googleapis.com') ||
    url.hostname.includes('firebaseio.com') ||
    url.hostname.includes('gstatic.com') ||
    url.pathname.startsWith('/api/') ||
    url.protocol.startsWith('chrome-extension')
  ) {
    return;
  }

  // Handle navigation requests (page loads)
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => {
        return caches.match('/index.html').then((cached) => {
          return cached || caches.match('/');
        });
      })
    );
    return;
  }

  // Handle static assets (images, icons, fonts, scripts, stylesheets)
  if (
    url.origin === self.location.origin &&
    (url.pathname.startsWith('/images/') ||
     url.pathname.endsWith('.png') ||
     url.pathname.endsWith('.svg') ||
     url.pathname.endsWith('.jpg') ||
     url.pathname.endsWith('.jpeg') ||
     url.pathname.endsWith('.webp') ||
     url.pathname.endsWith('.js') ||
     url.pathname.endsWith('.css') ||
     url.pathname.endsWith('.woff2'))
  ) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        if (cachedResponse) {
          // Return cached response and refresh cache in background
          fetch(request).then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              caches.open(CACHE_NAME).then((cache) => cache.put(request, networkResponse));
            }
          }).catch(() => {/* Ignore background fetch failure */});
          return cachedResponse;
        }

        // Fetch from network and cache
        return fetch(request).then((networkResponse) => {
          if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
            return networkResponse;
          }
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, responseToCache));
          return networkResponse;
        });
      })
    );
  }
});
