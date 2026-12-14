import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Order, Product } from '../../types';
import { getAllOrders, getProducts } from '../../services/storeService';
import { AdminProducts } from './AdminProducts';
import { AdminOrders } from './AdminOrders';
import { AdminCustomers } from './AdminCustomers';
import { AdminSettings } from './AdminSettings';
import { AdminNotifications } from './AdminNotifications';
import {
  subscribeToRealtimeNewOrders,
  getNotificationPermissionStatus,
  formatOrderNotificationBody,
  NotificationStatus,
} from '../../services/notificationService';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Settings,
  ShieldAlert,
  ArrowLeft,
  Bell,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Sparkles,
  RefreshCw,
  Volume2,
} from 'lucide-react';

interface AdminLayoutProps {
  onExitAdmin: () => void;
  products: Product[];
  onRefreshProducts: () => void;
  initialOrderId?: string | null;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  onExitAdmin,
  products,
  onRefreshProducts,
  initialOrderId,
}) => {
  const { currentUser, isAdmin, claimAdminAccess } = useAuth();
  const [activeTab, setActiveTab] = useState<
    'overview' | 'products' | 'orders' | 'customers' | 'settings' | 'notifications'
  >(initialOrderId ? 'orders' : 'overview');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [permissionStatus, setPermissionStatus] = useState<NotificationStatus>('default');
  const [newOrderToast, setNewOrderToast] = useState<Order | null>(null);

  const fetchOrders = async () => {
    setLoadingOrders(true);
    try {
      const data = await getAllOrders();
      setOrders(data);
    } catch (e) {
      console.warn('Error loading admin orders:', e);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    setPermissionStatus(getNotificationPermissionStatus());
  }, []);

  // If initialOrderId arrives or changes, auto-switch to orders tab
  useEffect(() => {
    if (initialOrderId) {
      setActiveTab('orders');
    }
  }, [initialOrderId]);

  // Subscribe to realtime orders for foreground audio & toast alerts
  useEffect(() => {
    if (!isAdmin) return;
    const unsub = subscribeToRealtimeNewOrders((newOrder) => {
      setOrders((prev) => [newOrder, ...prev.filter((o) => o.id !== newOrder.id)]);
      setNewOrderToast(newOrder);
      setTimeout(() => {
        setNewOrderToast((cur) => (cur?.id === newOrder.id ? null : cur));
      }, 9000);
    });
    return () => unsub();
  }, [isAdmin]);

  // Security Gate: Check Admin Access
  if (!currentUser || !isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-16 h-16 mx-auto rounded-full bg-rose-950/80 border border-rose-500/50 flex items-center justify-center">
          <ShieldAlert className="w-8 h-8 text-rose-400" />
        </div>
        <div className="space-y-2">
          <h1 className="font-serif-diwali text-2xl font-bold text-white">
            Admin Access Restricted
          </h1>
          <p className="text-xs text-[#D8C3AD]">
            {currentUser
              ? `Your account (${currentUser.email}) does not have administrative privileges for the Diwali Crackers Store.`
              : 'You must be signed in with an authorized administrator account to access the store dashboard.'}
          </p>
        </div>

        {currentUser && (
          <div className="bg-[#14121D] p-4 rounded-xl border border-white/10 space-y-3">
            <p className="text-xs text-[#FBBF24]">
              Are you an authorized store administrator? Click below to verify and activate administrator permissions.
            </p>
            <button
              onClick={async () => {
                const ok = await claimAdminAccess();
                if (ok) fetchOrders();
              }}
              className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-[#0B0A10] font-bold text-xs"
            >
              Verify Admin Credentials
            </button>
          </div>
        )}

        <div>
          <button
            onClick={onExitAdmin}
            className="py-2 px-4 rounded-xl bg-[#1C1829] text-xs font-semibold text-[#D8C3AD] hover:text-white flex items-center gap-2 mx-auto"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Storefront</span>
          </button>
        </div>
      </div>
    );
  }

  // Dashboard Overview Calculations
  const totalOrdersCount = orders.length;
  const pendingOrdersCount = orders.filter((o) => o.orderStatus === 'Pending').length;
  const confirmedOrdersCount = orders.filter((o) => o.orderStatus === 'Confirmed').length;
  const deliveredOrdersCount = orders.filter((o) => o.orderStatus === 'Delivered').length;
  const cancelledOrdersCount = orders.filter((o) => o.orderStatus === 'Cancelled').length;
  const totalSalesRevenue = orders
    .filter((o) => o.orderStatus !== 'Cancelled')
    .reduce((sum, o) => sum + o.total, 0);

  const lowStockProducts = products.filter((p) => p.stock <= 5 && p.isActive);

  return (
    <div className="min-h-screen bg-[#0B0A10] text-[#E6E0F0] flex flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-[#14121D] border-b md:border-b-0 md:border-r border-[#F59E0B]/20 p-4 space-y-6 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#F59E0B]/20 border border-[#F59E0B]/40 flex items-center justify-center font-bold text-[#FBBF24]">
              🪔
            </div>
            <div>
              <h2 className="font-serif-diwali text-sm font-bold text-white">Store Admin</h2>
              <span className="text-[10px] text-emerald-400 font-semibold block">
                ● Live Firestore Mode
              </span>
            </div>
          </div>
          <button
            onClick={onExitAdmin}
            title="Exit to customer site"
            className="text-xs text-gray-400 hover:text-white p-1"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <nav className="space-y-1 text-xs">
          <button
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-semibold transition-all ${
              activeTab === 'overview'
                ? 'bg-[#F59E0B]/20 text-[#FBBF24] border border-[#F59E0B]/40'
                : 'text-[#D8C3AD] hover:bg-[#1C1829] hover:text-white'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard Overview</span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-semibold transition-all ${
              activeTab === 'orders'
                ? 'bg-[#F59E0B]/20 text-[#FBBF24] border border-[#F59E0B]/40'
                : 'text-[#D8C3AD] hover:bg-[#1C1829] hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-4 h-4" />
              <span>Orders Management</span>
            </div>
            {pendingOrdersCount > 0 && (
              <span className="bg-rose-600 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                {pendingOrdersCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-semibold transition-all ${
              activeTab === 'products'
                ? 'bg-[#F59E0B]/20 text-[#FBBF24] border border-[#F59E0B]/40'
                : 'text-[#D8C3AD] hover:bg-[#1C1829] hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Package className="w-4 h-4" />
              <span>Cracker Catalog</span>
            </div>
            <span className="text-[10px] text-gray-400 font-mono">
              {products.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('customers')}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-semibold transition-all ${
              activeTab === 'customers'
                ? 'bg-[#F59E0B]/20 text-[#FBBF24] border border-[#F59E0B]/40'
                : 'text-[#D8C3AD] hover:bg-[#1C1829] hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Customers & CRM</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-semibold transition-all ${
              activeTab === 'settings'
                ? 'bg-[#F59E0B]/20 text-[#FBBF24] border border-[#F59E0B]/40'
                : 'text-[#D8C3AD] hover:bg-[#1C1829] hover:text-white'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Store Settings</span>
          </button>

          {/* FCM Order Notifications Tab */}
          <button
            onClick={() => setActiveTab('notifications')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-semibold transition-all ${
              activeTab === 'notifications'
                ? 'bg-[#F59E0B]/20 text-[#FBBF24] border border-[#F59E0B]/40'
                : 'text-[#D8C3AD] hover:bg-[#1C1829] hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Bell className="w-4 h-4 text-[#FBBF24]" />
              <span>Order Notifications (FCM)</span>
            </div>
            <span
              className={`w-2 h-2 rounded-full ${
                permissionStatus === 'granted' ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            ></span>
          </button>
        </nav>

        {/* Admin identity badge */}
        <div className="pt-4 border-t border-white/10 text-[11px] text-[#857F9B]">
          <span className="block text-white font-semibold truncate">
            {currentUser.email}
          </span>
          <span className="text-[#FBBF24]">Super Administrator</span>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-h-screen space-y-6">
        {/* Realtime Order Alert Banner / Toast */}
        {newOrderToast && (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-950/90 to-orange-950/90 border border-amber-400/50 shadow-2xl flex items-center justify-between gap-4 animate-bounce">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-black flex items-center justify-center font-bold">
                <Volume2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>🔔 New Order Booked!</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono">
                    {newOrderToast.orderNumber}
                  </span>
                </h4>
                <p className="text-xs text-amber-200">
                  {formatOrderNotificationBody(newOrderToast)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setActiveTab('orders');
                  setNewOrderToast(null);
                }}
                className="py-1.5 px-3 rounded-lg bg-amber-400 text-black text-xs font-bold hover:bg-amber-300"
              >
                View Order
              </button>
              <button
                onClick={() => setNewOrderToast(null)}
                className="text-gray-400 hover:text-white text-xs font-bold px-2 py-1"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Top bar with quick refresh */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div>
            <h1 className="font-serif-diwali text-xl sm:text-2xl font-bold text-white capitalize">
              {activeTab === 'overview' && 'Store Performance & Orders Overview'}
              {activeTab === 'orders' && 'Orders Fulfillment Dashboard'}
              {activeTab === 'products' && 'Product Inventory & Pricing Manager'}
              {activeTab === 'customers' && 'Customer Intelligence & Address Insights'}
              {activeTab === 'settings' && 'Store Settings & Business Information'}
              {activeTab === 'notifications' && 'Order Push Notifications (FCM)'}
            </h1>
            <p className="text-xs text-[#857F9B]">
              Changes persist instantly across Cloud Firestore and customer storefront.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Notification Status Button */}
            <button
              onClick={() => setActiveTab('notifications')}
              className={`py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-colors ${
                permissionStatus === 'granted'
                  ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40 hover:bg-emerald-900/60'
                  : 'bg-amber-950/60 text-amber-300 border-amber-500/40 hover:bg-amber-900/60'
              }`}
            >
              <Bell className="w-3.5 h-3.5" />
              <span>
                {permissionStatus === 'granted' ? 'Alerts Enabled' : 'Alerts Setup'}
              </span>
            </button>
            <button
              onClick={() => {
                fetchOrders();
                onRefreshProducts();
              }}
              className="py-1.5 px-3 rounded-lg bg-[#1C1829] hover:bg-[#27223B] border border-white/10 text-xs font-semibold text-[#D8C3AD] hover:text-white flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Refresh Data</span>
            </button>

            <button
              onClick={onExitAdmin}
              className="py-1.5 px-3 rounded-lg bg-[#F59E0B] text-[#0B0A10] font-bold text-xs flex items-center gap-1.5"
            >
              <span>View Storefront</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Top Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#14121D] border border-[#F59E0B]/20 rounded-2xl p-5 space-y-1">
                <div className="flex items-center justify-between text-xs text-[#857F9B]">
                  <span>Total Sales</span>
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                </div>
                <h3 className="text-2xl font-extrabold text-[#FBBF24]">
                  ₹{totalSalesRevenue.toLocaleString('en-IN')}
                </h3>
                <span className="text-[11px] text-[#D8C3AD]">
                  From {totalOrdersCount} total orders
                </span>
              </div>

              <div className="bg-[#14121D] border border-[#F59E0B]/20 rounded-2xl p-5 space-y-1">
                <div className="flex items-center justify-between text-xs text-[#857F9B]">
                  <span>Pending Orders</span>
                  <Clock className="w-4 h-4 text-amber-400" />
                </div>
                <h3 className="text-2xl font-extrabold text-amber-300">
                  {pendingOrdersCount}
                </h3>
                <span className="text-[11px] text-[#D8C3AD]">
                  Awaiting review/packing
                </span>
              </div>

              <div className="bg-[#14121D] border border-[#F59E0B]/20 rounded-2xl p-5 space-y-1">
                <div className="flex items-center justify-between text-xs text-[#857F9B]">
                  <span>Delivered Orders</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </div>
                <h3 className="text-2xl font-extrabold text-emerald-300">
                  {deliveredOrdersCount}
                </h3>
                <span className="text-[11px] text-[#D8C3AD]">
                  {confirmedOrdersCount} currently in transit
                </span>
              </div>

              <div className="bg-[#14121D] border border-[#F59E0B]/20 rounded-2xl p-5 space-y-1">
                <div className="flex items-center justify-between text-xs text-[#857F9B]">
                  <span>Catalog Size</span>
                  <Package className="w-4 h-4 text-purple-400" />
                </div>
                <h3 className="text-2xl font-extrabold text-purple-300">
                  {products.length}
                </h3>
                <span className="text-[11px] text-amber-400">
                  {lowStockProducts.length} low stock warnings
                </span>
              </div>
            </div>

            {/* Low stock alerts panel if any */}
            {lowStockProducts.length > 0 && (
              <div className="bg-amber-950/40 border border-amber-500/40 rounded-2xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Low Inventory Alert ({lowStockProducts.length} Products):</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {lowStockProducts.map((p) => (
                    <span
                      key={p.id}
                      onClick={() => setActiveTab('products')}
                      className="bg-[#1C1829] border border-amber-500/30 text-amber-200 text-xs px-2.5 py-1 rounded-lg cursor-pointer hover:bg-[#27223B]"
                    >
                      {p.name} (Stock: {p.stock})
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Orders Overview */}
            <div className="bg-[#14121D] border border-[#F59E0B]/20 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-[#F59E0B]" />
                  <span>Recent Customer Orders</span>
                </h3>
                <button
                  onClick={() => setActiveTab('orders')}
                  className="text-xs text-[#FBBF24] hover:underline font-semibold"
                >
                  Manage All Orders →
                </button>
              </div>

              {orders.length === 0 ? (
                <p className="text-xs text-[#857F9B] py-6 text-center">
                  No orders have been submitted yet. Test placing an order from the customer shop!
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="text-[#857F9B] border-b border-white/5 pb-2">
                        <th className="py-2">Order ID</th>
                        <th>Customer</th>
                        <th>Phone</th>
                        <th>Amount</th>
                        <th>Payment</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {orders.slice(0, 5).map((ord) => (
                        <tr key={ord.id} className="hover:bg-[#1C1829]/40">
                          <td className="py-2.5 font-bold text-[#FBBF24]">
                            {ord.orderNumber}
                          </td>
                          <td className="text-white font-medium">{ord.customerName}</td>
                          <td className="text-[#D8C3AD]">+91 {ord.phone}</td>
                          <td className="font-bold text-white">₹{ord.total}</td>
                          <td className="text-[#857F9B]">{ord.paymentMethod}</td>
                          <td>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-950/80 text-amber-300 border border-amber-500/40">
                              {ord.orderStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Orders */}
        {activeTab === 'orders' && (
          <AdminOrders
            orders={orders}
            onRefreshOrders={fetchOrders}
            initialOrderId={initialOrderId}
          />
        )}

        {/* Tab 3: Products */}
        {activeTab === 'products' && (
          <AdminProducts products={products} onRefreshProducts={onRefreshProducts} />
        )}

        {/* Tab 4: Customers */}
        {activeTab === 'customers' && (
          <AdminCustomers orders={orders} />
        )}

        {/* Tab 5: Settings */}
        {activeTab === 'settings' && <AdminSettings />}

        {/* Tab 6: FCM Push Notifications */}
        {activeTab === 'notifications' && <AdminNotifications />}
      </main>
    </div>
  );
};
