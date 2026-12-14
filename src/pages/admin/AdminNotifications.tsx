import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { AdminDeviceToken } from '../../types';
import {
  getNotificationPermissionStatus,
  registerAdminDeviceToken,
  subscribeToAdminDevices,
  toggleDeviceNotificationStatus,
  removeAdminDeviceToken,
  triggerTestOrderNotification,
  playOrderNotificationSound,
  NotificationStatus,
} from '../../services/notificationService';
import {
  Bell,
  BellOff,
  CheckCircle2,
  AlertTriangle,
  Smartphone,
  Laptop,
  Trash2,
  Volume2,
  ShieldCheck,
  RefreshCw,
  ExternalLink,
  Info,
  Sparkles,
  Users,
} from 'lucide-react';

export const AdminNotifications: React.FC = () => {
  const { currentUser } = useAuth();

  const [permissionStatus, setPermissionStatus] = useState<NotificationStatus>('default');
  const [registeredDevices, setRegisteredDevices] = useState<AdminDeviceToken[]>([]);
  const [loadingAction, setLoadingAction] = useState(false);
  const [actionMessage, setActionMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Check current browser permission
  const checkStatus = () => {
    setPermissionStatus(getNotificationPermissionStatus());
  };

  useEffect(() => {
    checkStatus();
    // Subscribe to registered admin devices
    const unsub = subscribeToAdminDevices((devices) => {
      setRegisteredDevices(devices);
    });
    return () => unsub();
  }, []);

  const currentDeviceToken = typeof window !== 'undefined' ? localStorage.getItem('fcm_admin_token') : null;
  const isCurrentDeviceRegistered = registeredDevices.some(
    (d) => d.token === currentDeviceToken && d.enabled
  );

  // Enable Browser Order Notifications Handler
  const handleEnableNotifications = async () => {
    if (!currentUser || !currentUser.email) return;

    setLoadingAction(true);
    setActionMessage(null);

    const result = await registerAdminDeviceToken(
      currentUser.uid,
      currentUser.email
    );

    setLoadingAction(false);
    checkStatus();

    if (result.success) {
      setActionMessage({
        type: 'success',
        text: 'Browser order notifications enabled! You will receive instant alerts whenever a new order is placed while this website remains open or active in the background.',
      });
    } else {
      setActionMessage({
        type: 'error',
        text: result.error || 'Failed to enable notifications.',
      });
    }
  };

  // Test Notification & Chime Handler
  const handleTestNotification = async () => {
    playOrderNotificationSound();
    const res = await triggerTestOrderNotification();
    setActionMessage({
      type: res.success ? 'success' : 'error',
      text: res.message,
    });
  };

  // Compute status presentation
  const getStatusBadge = () => {
    if (permissionStatus === 'unsupported') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-zinc-800 text-zinc-300 border border-zinc-700">
          <span className="w-2 h-2 rounded-full bg-zinc-400"></span>
          Notifications Not Supported
        </span>
      );
    }
    if (permissionStatus === 'denied') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-950/80 text-rose-300 border border-rose-500/40">
          <span className="w-2 h-2 rounded-full bg-rose-500"></span>
          Permission Denied
        </span>
      );
    }
    if (permissionStatus === 'granted' && isCurrentDeviceRegistered) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-500/40">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          Notifications Enabled
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-950/80 text-amber-300 border border-amber-500/40">
        <span className="w-2 h-2 rounded-full bg-amber-400"></span>
        Notifications Disabled
      </span>
    );
  };

  // Group registered devices dynamically by admin account (always include current signed-in admin)
  const adminAccountEmails = Array.from(
    new Set([
      ...(currentUser?.email ? [currentUser.email.toLowerCase()] : []),
      ...registeredDevices.map((d) => d.adminEmail.toLowerCase()),
    ])
  );

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Top Header Card */}
      <div className="bg-[#14121D] border border-[#F59E0B]/30 rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-b from-[#F59E0B]/10 to-transparent rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-[#FBBF24] font-semibold uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>Firebase Cloud Messaging (FCM) System</span>
            </div>
            <h1 className="font-serif-diwali text-2xl sm:text-3xl font-bold text-white flex items-center gap-3">
              <span>Order Push Notifications</span>
            </h1>
            <p className="text-xs text-[#D8C3AD] max-w-2xl leading-relaxed">
              Whenever a customer places an order, an automated instant notification{' '}
              <strong className="text-white">"🔔 New Order Booked!"</strong> with sound and vibration is dispatched to ALL registered devices of BOTH authorized store administrators.
            </p>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-3 shrink-0">
            {getStatusBadge()}
            <span className="text-[11px] text-[#857F9B]">
              Active Devices: <strong className="text-white">{registeredDevices.filter((d) => d.enabled).length}</strong> / {registeredDevices.length}
            </span>
          </div>
        </div>

        {/* Feedback Message */}
        {actionMessage && (
          <div
            className={`mt-6 p-4 rounded-xl border text-xs flex items-center justify-between gap-3 ${
              actionMessage.type === 'success'
                ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                : 'bg-rose-950/60 border-rose-500/40 text-rose-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {actionMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
              )}
              <span>{actionMessage.text}</span>
            </div>
            <button
              onClick={() => setActionMessage(null)}
              className="text-gray-400 hover:text-white text-xs font-bold"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Action Controls */}
        <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center gap-3">
          <button
            onClick={handleEnableNotifications}
            disabled={loadingAction || permissionStatus === 'unsupported'}
            className="py-3 px-6 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#EA580C] hover:from-[#FBBF24] hover:to-[#F97316] text-[#0B0A10] font-extrabold text-xs shadow-lg transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            <span>
              {loadingAction
                ? 'Requesting Device Token...'
                : isCurrentDeviceRegistered
                ? 'Re-Sync Current Device Token'
                : 'Enable Order Notifications'}
            </span>
          </button>

          <button
            onClick={handleTestNotification}
            className="py-3 px-5 rounded-xl bg-[#1C1829] hover:bg-[#27223B] border border-[#F59E0B]/30 hover:border-[#F59E0B]/60 text-[#FBBF24] font-bold text-xs transition-all flex items-center gap-2 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            <span>Test Notification & Chime</span>
          </button>

          <button
            onClick={checkStatus}
            className="p-3 rounded-xl bg-[#1C1829] hover:bg-[#27223B] border border-white/10 text-gray-300 hover:text-white transition-all"
            title="Refresh Permission Status"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Authorized Admins Delivery Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {adminAccountEmails.map((adminEmail, idx) => {
          const accountDevices = registeredDevices.filter(
            (d) => d.adminEmail.toLowerCase() === adminEmail
          );
          const initial = (adminEmail[0] || 'A').toUpperCase();
          const isCurrentAccount = currentUser?.email?.toLowerCase() === adminEmail;

          return (
            <div key={adminEmail} className="bg-[#14121D] border border-white/10 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm border ${
                      idx % 2 === 0
                        ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                        : 'bg-orange-500/20 border-orange-500/40 text-orange-400'
                    }`}
                  >
                    {initial}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white">{adminEmail}</h3>
                    <span
                      className={`text-[10px] font-medium ${
                        idx % 2 === 0 ? 'text-amber-400' : 'text-orange-400'
                      }`}
                    >
                      {isCurrentAccount ? 'Signed-in Administrator' : 'Authorized Administrator'}
                    </span>
                  </div>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-gray-300 font-mono">
                  {accountDevices.filter((d) => d.enabled).length} active devices
                </span>
              </div>

              {accountDevices.length === 0 ? (
                <p className="text-xs text-gray-400 italic py-2">
                  No devices registered yet for this account. Sign in on Android/PC and click "Enable Order Notifications".
                </p>
              ) : (
                <div className="space-y-2">
                  {accountDevices.map((dev) => (
                    <div
                      key={dev.tokenId}
                      className="bg-[#1C1829] border border-white/5 rounded-xl p-3 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        {dev.deviceType === 'Android' ? (
                          <Smartphone className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <Laptop className="w-4 h-4 text-sky-400 shrink-0" />
                        )}
                        <div>
                          <p className="text-white font-semibold">{dev.deviceName}</p>
                          <p className="text-[10px] text-gray-400">
                            Last Active:{' '}
                            {new Date(dev.lastSeenAt).toLocaleDateString('en-IN', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleDeviceNotificationStatus(dev.tokenId, !dev.enabled)}
                          className={`px-2 py-1 rounded text-[10px] font-bold ${
                            dev.enabled
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                              : 'bg-zinc-800 text-zinc-400 border border-zinc-700'
                          }`}
                        >
                          {dev.enabled ? 'Enabled' : 'Paused'}
                        </button>
                        <button
                          onClick={() => removeAdminDeviceToken(dev.tokenId)}
                          className="p-1 text-gray-500 hover:text-rose-400"
                          title="Remove device"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Browser Notification Operational Notice */}
      <div className="bg-[#14121D] border border-white/10 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2.5 pb-2 border-b border-white/10">
          <Info className="w-4 h-4 text-[#F59E0B]" />
          <h2 className="text-sm font-bold text-white">Browser Notification Requirements & Guidelines</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#D8C3AD]">
          <div className="bg-[#1C1829] p-4 rounded-xl space-y-2 border border-white/5">
            <h4 className="font-bold text-white flex items-center gap-1.5">
              <Smartphone className="w-4 h-4 text-emerald-400" />
              <span>How to Enable on Android / Desktop:</span>
            </h4>
            <ol className="list-decimal pl-4 space-y-1.5 text-gray-300">
              <li>Open Chrome or your preferred browser and sign in with an authorized store administrator account.</li>
              <li>Tap <strong className="text-amber-400">"Enable Order Notifications"</strong> above and tap <strong className="text-white">"Allow"</strong> when prompted.</li>
              <li>Keep this website open or running in a browser tab / active in background.</li>
              <li>When a customer books any order, your device will immediately chime and display the order notification banner!</li>
            </ol>
          </div>

          <div className="bg-[#1C1829] p-4 rounded-xl space-y-2 border border-white/5">
            <h4 className="font-bold text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>Free Plan Direct Architecture (No FCM / No VAPID Required):</span>
            </h4>
            <ul className="list-disc pl-4 space-y-1.5 text-gray-300 text-[11px]">
              <li><strong>Zero Cloud Functions & Zero Billing:</strong> Runs 100% on the Firebase free plan without requiring FCM registration, Cloud Run, credit cards, or VAPID keys.</li>
              <li><strong>Real-Time Firestore Synchronization:</strong> Detects new incoming orders instantaneously as soon as a customer confirms checkout.</li>
              <li><strong>Important Note:</strong> Browser notifications require the store session to remain open or running in the background. Notifications cannot be delivered if the browser is completely closed/quit or the device is powered off.</li>
            </ul>
            <div className="pt-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-950/60 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold">
                ✓ Free Browser Notification System Active
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
