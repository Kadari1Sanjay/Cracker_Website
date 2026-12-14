import { getMessaging, getToken, onMessage, isSupported } from 'firebase/messaging';
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  updateDoc,
  getDocs,
  onSnapshot,
  query,
  where,
  orderBy,
  limit,
} from 'firebase/firestore';
import app, { db, auth } from '../firebase/config';
import { AdminDeviceToken, Order } from '../types';
import { isAuthorizedAdminEmail } from '../context/AuthContext';
import { ORDERS_COLLECTION } from './storeService';

export const ADMIN_FCM_TOKENS_COLLECTION = 'admin_fcm_tokens';
export const NOTIFICATION_LOGS_COLLECTION = 'notification_logs';

export type NotificationStatus = 'granted' | 'denied' | 'default' | 'unsupported';

/**
 * High-fidelity, multi-tone festive audio chime for new order alerts.
 * Implemented using Web Audio API so it plays reliably on mobile and desktop
 * with zero external asset dependencies.
 */
export function playOrderNotificationSound(): void {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    const now = ctx.currentTime;

    // Three rising festive chime tones: D5 (587Hz) -> A5 (880Hz) -> D6 (1174Hz)
    const notes = [
      { freq: 587.33, start: now + 0.0, dur: 0.18 },
      { freq: 880.0, start: now + 0.15, dur: 0.22 },
      { freq: 1174.66, start: now + 0.32, dur: 0.45 },
    ];

    notes.forEach(({ freq, start, dur }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.35, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + dur);
    });
  } catch (err) {
    console.warn('Could not play web audio notification chime:', err);
  }
}

/**
 * Detects device and OS for human-readable device labelling.
 */
export function getDeviceInfo(): {
  deviceType: 'Android' | 'iOS' | 'Windows' | 'Mac' | 'Linux' | 'Other';
  deviceName: string;
} {
  const ua = navigator.userAgent || '';
  let deviceType: 'Android' | 'iOS' | 'Windows' | 'Mac' | 'Linux' | 'Other' = 'Other';
  let browser = 'Browser';

  if (/Android/i.test(ua)) deviceType = 'Android';
  else if (/iPhone|iPad|iPod/i.test(ua)) deviceType = 'iOS';
  else if (/Windows/i.test(ua)) deviceType = 'Windows';
  else if (/Macintosh|Mac OS/i.test(ua)) deviceType = 'Mac';
  else if (/Linux/i.test(ua)) deviceType = 'Linux';

  if (/Chrome/i.test(ua) && !/Edg/i.test(ua)) browser = 'Chrome';
  else if (/Edg/i.test(ua)) browser = 'Edge';
  else if (/Firefox/i.test(ua)) browser = 'Firefox';
  else if (/Safari/i.test(ua) && !/Chrome/i.test(ua)) browser = 'Safari';

  const isMobile = /Mobi|Android/i.test(ua);
  const deviceName = `${deviceType} ${isMobile ? 'Mobile' : 'Desktop'} (${browser})`;

  return { deviceType, deviceName };
}

/**
 * Gets the current Notification permission status.
 */
export function getNotificationPermissionStatus(): NotificationStatus {
  if (typeof window === 'undefined' || !('Notification' in window) || !('serviceWorker' in navigator)) {
    return 'unsupported';
  }
  return Notification.permission as NotificationStatus;
}

/**
 * Enables browser order notifications for an authorized admin on this device.
 * Pure browser Web Notification API + Service Worker + Firestore real-time listener.
 * NO FCM getToken(), NO FCM registration API, and NO VAPID key required.
 */
export async function registerAdminDeviceToken(
  adminUid: string,
  adminEmail: string,
  _customVapidKey?: string
): Promise<{ success: boolean; token?: string; error?: string }> {
  // 1. Security Gate: Ensure only authorized admin emails can enable notifications
  if (!(await isAuthorizedAdminEmail(adminEmail))) {
    return {
      success: false,
      error: `Unauthorized: ${adminEmail} is not in the list of authorized administrators.`,
    };
  }

  // 2. Check browser support for Notification API
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return {
      success: false,
      error: 'Browser notifications are not supported in this environment.',
    };
  }

  try {
    // 3. Request native browser notification permission
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      return {
        success: false,
        error: `Notification permission was ${permission}. Please allow notifications in your browser settings.`,
      };
    }

    // 4. Register the service worker for background banner handling (if supported)
    if ('serviceWorker' in navigator) {
      try {
        await navigator.serviceWorker.register('/firebase-messaging-sw.js', {
          scope: '/',
        });
        await navigator.serviceWorker.ready;
      } catch (swErr) {
        console.warn('Service worker registration note (falling back to window Notification):', swErr);
      }
    }

    // 5. Generate a stable device identifier without calling FCM APIs
    const { deviceType, deviceName } = getDeviceInfo();
    let localDeviceId = localStorage.getItem('admin_browser_device_id');
    if (!localDeviceId) {
      localDeviceId = `browser_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      localStorage.setItem('admin_browser_device_id', localDeviceId);
    }
    const tokenId = `${adminUid}_${localDeviceId}`;

    // Store device session record in Firestore for admin dashboard visibility
    const deviceRecord: AdminDeviceToken = {
      tokenId,
      token: `browser_sub_${localDeviceId}`,
      adminUid,
      adminEmail: adminEmail.toLowerCase().trim(),
      deviceType,
      deviceName,
      userAgent: navigator.userAgent.slice(0, 200),
      enabled: true,
      lastSeenAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    await setDoc(doc(db, ADMIN_FCM_TOKENS_COLLECTION, tokenId), deviceRecord);

    // Save active token locally
    localStorage.setItem('fcm_admin_token', deviceRecord.token);
    localStorage.setItem('fcm_admin_token_id', tokenId);
    localStorage.setItem('admin_notifications_enabled', 'true');

    // Play welcome chime
    playOrderNotificationSound();

    return { success: true, token: deviceRecord.token };
  } catch (err: any) {
    console.error('Error in registerAdminDeviceToken:', err);
    return {
      success: false,
      error: err.message || 'An error occurred while enabling notifications.',
    };
  }
}

/**
 * Real-time listener for all registered admin devices for authorized administrators.
 */
export function subscribeToAdminDevices(
  callback: (devices: AdminDeviceToken[]) => void
): () => void {
  const colRef = collection(db, ADMIN_FCM_TOKENS_COLLECTION);
  return onSnapshot(
    colRef,
    async (snapshot) => {
      const rawItems: AdminDeviceToken[] = [];
      snapshot.forEach((d) => {
        rawItems.push(d.data() as AdminDeviceToken);
      });
      const checks = await Promise.all(
        rawItems.map(async (item) => ({
          item,
          authorized: await isAuthorizedAdminEmail(item.adminEmail),
        }))
      );
      const devices = checks
        .filter((entry) => entry.authorized)
        .map((entry) => entry.item)
        .sort((a, b) => new Date(b.lastSeenAt).getTime() - new Date(a.lastSeenAt).getTime());
      callback(devices);
    },
    (err) => {
      console.warn('Error reading admin FCM tokens:', err);
      callback([]);
    }
  );
}

/**
 * Toggles a device token active or disabled.
 */
export async function toggleDeviceNotificationStatus(
  tokenId: string,
  enabled: boolean
): Promise<void> {
  const docRef = doc(db, ADMIN_FCM_TOKENS_COLLECTION, tokenId);
  await updateDoc(docRef, {
    enabled,
    lastSeenAt: new Date().toISOString(),
  });
}

/**
 * Deletes a registered device token from Firestore.
 */
export async function removeAdminDeviceToken(tokenId: string): Promise<void> {
  const docRef = doc(db, ADMIN_FCM_TOKENS_COLLECTION, tokenId);
  await deleteDoc(docRef);
  if (localStorage.getItem('fcm_admin_token_id') === tokenId) {
    localStorage.removeItem('fcm_admin_token');
    localStorage.removeItem('fcm_admin_token_id');
  }
}

/**
 * Subscribes to foreground push notifications (no-op fallback since real-time Firestore listener handles in-app events).
 */
export function setupForegroundMessageListener(
  _onNotification: (title: string, body: string, data?: any) => void
): () => void {
  // Foregound orders are handled via subscribeToRealtimeNewOrders with zero external API dependencies.
  return () => {};
}

// Global set to track notified order IDs across listener re-mounts and navigations
// Persists for the lifecycle of the browser session to prevent duplicate chimes
const notifiedOrderIds = new Set<string>();

// Track the active Firestore unsubscribe handle and subscriber callbacks
type OrderCallback = (order: Order) => void;
let activeOrderUnsubscribe: (() => void) | null = null;
const orderSubscribers = new Set<OrderCallback>();
let isListenerConnecting = false;
let hasInitializedSnapshot = false;

/**
 * Formats standard notification body for a new order.
 * Example: "Order #ORD-1025 from Rahul — ₹1,250 — COD"
 */
export function formatOrderNotificationBody(order: {
  orderNumber?: string;
  customerName?: string;
  total?: number;
  paymentMethod?: string;
}): string {
  let num = (order.orderNumber || 'ORD-000').trim();
  if (num.startsWith('#')) {
    num = num.substring(1);
  }
  const name = (order.customerName || 'Customer').trim();
  const amount = Number(order.total || 0).toLocaleString('en-IN');
  const method = (order.paymentMethod || 'COD').trim();
  return `Order #${num} from ${name} — ₹${amount} — ${method}`;
}

/**
 * Triggers a browser/service-worker system notification and audio chime for a new order.
 * Runs reliably on the free Firebase Spark plan without requiring Cloud Functions or Blaze billing.
 */
export async function showSystemOrderNotification(order: Order): Promise<void> {
  if (!order || !order.id) return;
  if (notifiedOrderIds.has(order.id)) return;
  notifiedOrderIds.add(order.id);

  // Play audio chime immediately
  playOrderNotificationSound();

  const title = '🔔 New Order Booked!';
  const body = formatOrderNotificationBody(order);
  const targetUrl = `/admin?orderId=${encodeURIComponent(order.id)}`;

  try {
    const perm = getNotificationPermissionStatus();
    if (perm !== 'granted') {
      return;
    }

    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      try {
        const reg = await navigator.serviceWorker.ready;
        if (reg && reg.showNotification) {
          await reg.showNotification(title, {
            body,
            icon: '/icon-192.png',
            badge: '/icon-192.png',
            tag: `order-${order.id}`,
            renotify: true,
            requireInteraction: true,
            vibrate: [250, 100, 250, 100, 250],
            data: {
              orderId: order.id,
              url: targetUrl,
            },
            actions: [
              {
                action: 'open_order',
                title: '👁️ Open Order',
              },
              {
                action: 'open_dashboard',
                title: '📋 Admin Dashboard',
              },
            ],
          } as any);
          return;
        }
      } catch (swErr) {
        console.warn('Service worker showNotification fallback:', swErr);
      }
    }

    if (typeof window !== 'undefined' && 'Notification' in window) {
      const n = new Notification(title, {
        body,
        icon: '/icon-192.png',
        tag: `order-${order.id}`,
        data: { orderId: order.id, url: targetUrl },
      });
      n.onclick = () => {
        window.focus();
        window.location.href = targetUrl;
      };
    }
  } catch (err) {
    console.warn('Error showing system notification:', err);
  }
}

/**
 * Starts the shared singleton Firestore orders listener.
 * Connecting once ensures that page transitions between Admin tabs or storefront
 * do not tear down and re-create listeners or miss incoming orders in the window.
 */
function startSingletonOrderListener(): void {
  if (activeOrderUnsubscribe || isListenerConnecting) {
    return;
  }
  isListenerConnecting = true;

  try {
    const q = query(
      collection(db, ORDERS_COLLECTION),
      orderBy('createdAt', 'desc'),
      limit(25)
    );

    activeOrderUnsubscribe = onSnapshot(
      q,
      (snapshot) => {
        isListenerConnecting = false;

        // First snapshot upon establishing the listener:
        // Record all existing documents so we do not notify for pre-existing orders
        if (!hasInitializedSnapshot) {
          snapshot.docs.forEach((d) => {
            notifiedOrderIds.add(d.id);
          });
          hasInitializedSnapshot = true;
          return;
        }

        // Process additions and modifications in real time
        snapshot.docChanges().forEach((change) => {
          if (change.type === 'added') {
            const data = change.doc.data() as Partial<Order>;
            const order: Order = {
              id: change.doc.id,
              orderNumber: data.orderNumber || change.doc.id,
              customerId: data.customerId || 'guest',
              customerName: data.customerName || 'Customer',
              phone: data.phone || '',
              email: data.email || '',
              address: data.address || {
                houseNumber: '',
                street: '',
                city: '',
                state: '',
                pincode: '',
              },
              items: data.items || [],
              subtotal: Number(data.subtotal) || 0,
              deliveryCharge: Number(data.deliveryCharge) || 0,
              total: Number(data.total) || 0,
              paymentMethod: (data.paymentMethod as any) || 'COD',
              paymentStatus: (data.paymentStatus as any) || 'pending',
              orderStatus: (data.orderStatus as any) || 'Pending',
              statusNotes: data.statusNotes || '',
              createdAt: data.createdAt || new Date().toISOString(),
              updatedAt: data.updatedAt || new Date().toISOString(),
            };

            // Only trigger alert if this order ID has never been notified in this session
            if (!notifiedOrderIds.has(order.id)) {
              showSystemOrderNotification(order);
              // Dispatch to all active in-app callbacks
              orderSubscribers.forEach((cb) => {
                try {
                  cb(order);
                } catch (cbErr) {
                  console.error('Error in orderSubscriber callback:', cbErr);
                }
              });
            }
          }
        });
      },
      (err) => {
        isListenerConnecting = false;
        console.warn('Realtime order listener reconnecting after warning:', err);
        // Automatically attempt reconnection after a brief delay
        if (activeOrderUnsubscribe) {
          activeOrderUnsubscribe();
          activeOrderUnsubscribe = null;
        }
        setTimeout(() => {
          if (orderSubscribers.size > 0) {
            startSingletonOrderListener();
          }
        }, 3000);
      }
    );
  } catch (err) {
    isListenerConnecting = false;
    console.error('Failed to initialize singleton order listener:', err);
  }
}

/**
 * Real-time order listener for logged-in administrators.
 * Multiple components (App.tsx and AdminLayout.tsx) can register without
 * spawning duplicate Firestore sockets or creating race conditions.
 * Idempotent, duplicate-safe, and runs natively on Firebase Spark plan.
 */
export function subscribeToRealtimeNewOrders(
  onNewOrder: (order: Order) => void
): () => void {
  orderSubscribers.add(onNewOrder);
  startSingletonOrderListener();

  return () => {
    orderSubscribers.delete(onNewOrder);
    // If no subscribers remain, keep the listener active for a short grace window
    // so rapid route switches don't thrash the Firestore connection
    if (orderSubscribers.size === 0) {
      setTimeout(() => {
        if (orderSubscribers.size === 0 && activeOrderUnsubscribe) {
          activeOrderUnsubscribe();
          activeOrderUnsubscribe = null;
          // Note: we do NOT reset hasInitializedSnapshot so that re-subscribing in the same session
          // doesn't re-trigger existing orders
        }
      }, 5000);
    }
  };
}

/**
 * Triggers a local test order notification on the current device to verify
 * sound, vibration, and system notification banner display.
 */
export async function triggerTestOrderNotification(): Promise<{
  success: boolean;
  message: string;
}> {
  const status = getNotificationPermissionStatus();
  if (status !== 'granted') {
    return {
      success: false,
      message: `Notification permission is "${status}". Please click "Enable Order Notifications" first.`,
    };
  }

  // Play audio chime
  playOrderNotificationSound();

  const title = '🔔 New Order Booked!';
  const body = 'Order #ORD-TEST from Priya Sharma — ₹2,450 — COD';

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      await (reg as any).showNotification(title, {
        body,
        icon: '/icon-192.png',
        badge: '/icon-192.png',
        tag: 'order-test-' + Date.now(),
        renotify: true,
        vibrate: [250, 100, 250, 100, 250],
        data: {
          orderId: 'test-order-sample',
          url: '/admin?orderId=test-order-sample',
        },
      });
    } else {
      new Notification(title, {
        body,
        icon: '/icon-192.png',
      });
    }
    return {
      success: true,
      message: 'Test notification triggered! Check your notification bar.',
    };
  } catch (err: any) {
    return {
      success: false,
      message: err.message || 'Could not display test notification.',
    };
  }
}

