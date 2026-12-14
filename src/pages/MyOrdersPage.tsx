import React, { useState, useEffect } from 'react';
import { Order, OrderStatus } from '../types';
import { useAuth } from '../context/AuthContext';
import { getCustomerOrders, getOrderById } from '../services/storeService';
import {
  Package,
  Calendar,
  MapPin,
  Clock,
  Search,
  CheckCircle2,
  Truck,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface MyOrdersPageProps {
  onNavigate: (view: string) => void;
}

export const MyOrdersPage: React.FC<MyOrdersPageProps> = ({ onNavigate }) => {
  const { currentUser } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // Guest lookup state
  const [searchOrderNumber, setSearchOrderNumber] = useState('');
  const [guestOrder, setGuestOrder] = useState<Order | null>(null);
  const [guestLookupError, setGuestLookupError] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);

  useEffect(() => {
    if (currentUser) {
      getCustomerOrders(currentUser.uid)
        .then((res) => {
          setOrders(res);
          setLoading(false);
        })
        .catch((err) => {
          console.warn('Failed to fetch customer orders:', err);
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [currentUser]);

  const handleGuestLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchOrderNumber.trim()) return;

    setLookupLoading(true);
    setGuestLookupError('');
    setGuestOrder(null);

    try {
      // In a real app we can query by orderNumber, here we search directly
      const allOrders = await (await import('../services/storeService')).getAllOrders();
      const match = allOrders.find(
        (o) => o.orderNumber.toLowerCase() === searchOrderNumber.trim().toLowerCase()
      );
      if (match) {
        setGuestOrder(match);
      } else {
        setGuestLookupError('No order found matching this booking ID. Please check the number.');
      }
    } catch {
      setGuestLookupError('Could not locate order details. Please try again.');
    } finally {
      setLookupLoading(false);
    }
  };

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'Delivered':
        return 'bg-emerald-950/80 text-emerald-300 border-emerald-500/50';
      case 'Shipped':
      case 'Out for Delivery':
        return 'bg-sky-950/80 text-sky-300 border-sky-500/50';
      case 'Packed':
      case 'Processing':
      case 'Confirmed':
        return 'bg-amber-950/80 text-amber-300 border-amber-500/50';
      case 'Cancelled':
        return 'bg-rose-950/80 text-rose-300 border-rose-500/50';
      default:
        return 'bg-purple-950/80 text-purple-300 border-purple-500/50';
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Title */}
      <div>
        <h1 className="font-serif-diwali text-2xl md:text-3xl font-bold text-[#FFFDF7]">
          My Diwali Cracker Orders
        </h1>
        <p className="text-xs md:text-sm text-[#D8C3AD] mt-1">
          Track the live packaging, dispatch, and delivery status of your festive orders.
        </p>
      </div>

      {/* Guest Order Lookup Box */}
      <div className="bg-[#13111C] border border-[#F59E0B]/30 rounded-2xl p-6 shadow-lg">
        <h3 className="text-sm font-bold text-[#FFFDF7] flex items-center gap-2 mb-2">
          <Search className="w-4 h-4 text-[#F59E0B]" />
          <span>Track Order by Booking ID (e.g. DWS-2026-XXXXX)</span>
        </h3>
        <p className="text-xs text-[#857F9B] mb-4">
          Placed an order as a guest? Enter your Booking ID below to retrieve immediate status updates.
        </p>

        <form onSubmit={handleGuestLookup} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            required
            placeholder="Enter Booking ID (e.g. DWS-2026-12345)"
            value={searchOrderNumber}
            onChange={(e) => setSearchOrderNumber(e.target.value)}
            className="flex-1 bg-[#1C1829] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-[#FFFDF7] placeholder-[#857F9B] focus:border-[#F59E0B] focus:outline-hidden"
          />
          <button
            type="submit"
            disabled={lookupLoading}
            className="py-2.5 px-6 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-[#0B0A10] text-xs font-bold transition-all disabled:opacity-50"
          >
            {lookupLoading ? 'Locating...' : 'Track Booking'}
          </button>
        </form>

        {guestLookupError && (
          <p className="text-xs text-rose-400 mt-3">{guestLookupError}</p>
        )}

        {/* Found Guest Order Details */}
        {guestOrder && (
          <div className="mt-6 pt-6 border-t border-white/10 bg-[#0F0D18] p-4 rounded-xl border border-[#F59E0B]/20 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-xs text-[#857F9B]">Booking Number:</span>
                <h4 className="text-base font-extrabold text-[#FBBF24]">
                  {guestOrder.orderNumber}
                </h4>
              </div>
              <span
                className={`text-xs font-bold px-3 py-1 rounded-full border ${getStatusBadge(
                  guestOrder.orderStatus
                )}`}
              >
                ● {guestOrder.orderStatus}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#D8C3AD]">
              <div>
                <span className="text-[#857F9B]">Customer:</span>
                <p className="font-semibold text-white">{guestOrder.customerName}</p>
              </div>
              <div>
                <span className="text-[#857F9B]">Amount:</span>
                <p className="font-semibold text-[#FBBF24]">
                  ₹{guestOrder.total} ({guestOrder.paymentMethod})
                </p>
              </div>
              <div>
                <span className="text-[#857F9B]">Delivery City:</span>
                <p className="font-semibold text-white">
                  {guestOrder.address.city}, {guestOrder.address.pincode}
                </p>
              </div>
            </div>

            <div className="border-t border-white/5 pt-3">
              <span className="text-xs font-semibold text-[#D8C3AD] block mb-2">
                Items ({guestOrder.items.length}):
              </span>
              <div className="space-y-1">
                {guestOrder.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between text-xs text-[#C9C4D8]">
                    <span>{it.productName} × {it.quantity}</span>
                    <span className="font-semibold text-[#FBBF24]">₹{it.total}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Authenticated Customer Orders List */}
      {currentUser && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-[#FFFDF7] flex items-center gap-2">
            <Package className="w-5 h-5 text-[#F59E0B]" />
            <span>Orders Linked to Your Account</span>
          </h2>

          {loading ? (
            <div className="text-center py-10 text-xs text-[#D8C3AD]">
              Loading your previous orders...
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-[#13111C] border border-white/10 rounded-2xl p-8 text-center space-y-3">
              <p className="text-xs text-[#D8C3AD]">
                You haven't placed any cracker orders with this account yet.
              </p>
              <button
                onClick={() => onNavigate('shop')}
                className="py-2.5 px-6 rounded-xl bg-[#F59E0B] text-black font-bold text-xs"
              >
                Browse Diwali Shop
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const isExpanded = expandedOrderId === order.id;

                return (
                  <div
                    key={order.id}
                    className="bg-[#13111C] border border-[#F59E0B]/20 rounded-2xl overflow-hidden transition-all shadow-md"
                  >
                    {/* Header Bar */}
                    <div
                      onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                      className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 cursor-pointer hover:bg-[#1C1829]/60 transition-colors"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-extrabold text-[#FBBF24]">
                            {order.orderNumber}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${getStatusBadge(
                              order.orderStatus
                            )}`}
                          >
                            ● {order.orderStatus}
                          </span>
                        </div>
                        <p className="text-xs text-[#857F9B] flex items-center gap-1.5">
                          <Calendar className="w-3 h-3 text-[#F59E0B]" />
                          <span>
                            {new Date(order.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                          <span>•</span>
                          <span>{order.items.length} cracker types</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                        <div className="text-right">
                          <span className="text-xs text-[#857F9B] block">Total Amount</span>
                          <span className="text-base font-extrabold text-[#FBBF24]">
                            ₹{order.total}
                          </span>
                        </div>
                        <div className="p-1 rounded-lg bg-[#1C1829] text-[#D8C3AD]">
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </div>
                      </div>
                    </div>

                    {/* Expanded Details Panel */}
                    {isExpanded && (
                      <div className="p-5 border-t border-white/10 bg-[#0F0D18]/80 space-y-4 text-xs">
                        {/* Status tracker visual */}
                        <div className="bg-[#14121D] p-3.5 rounded-xl border border-white/5 flex items-center gap-3">
                          <Truck className="w-4 h-4 text-[#F59E0B] shrink-0" />
                          <div className="flex-1">
                            <span className="font-bold text-white">Current Tracking Status:</span>
                            <span className="text-[#FBBF24] font-bold ml-1.5">{order.orderStatus}</span>
                            {order.statusNotes && (
                              <p className="text-[#857F9B] text-[11px] mt-0.5">{order.statusNotes}</p>
                            )}
                          </div>
                        </div>

                        {/* Items list */}
                        <div>
                          <span className="font-bold text-[#FFFDF7] block mb-2">Crackers:</span>
                          <div className="divide-y divide-white/5 space-y-1.5">
                            {order.items.map((item, idx) => (
                              <div key={idx} className="pt-1.5 flex justify-between text-[#D8C3AD]">
                                <div>
                                  <span className="text-white font-medium">{item.productName}</span>
                                  <span className="text-[#857F9B] ml-2">
                                    ₹{item.price}/{item.unit} × {item.quantity}
                                  </span>
                                </div>
                                <span className="font-bold text-[#FBBF24]">₹{item.total}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Address */}
                        <div className="pt-2 border-t border-white/5">
                          <span className="font-bold text-[#FFFDF7] block mb-1">
                            Destination Delivery Address:
                          </span>
                          <p className="text-[#C9C4D8]">
                            {order.address.houseNumber}, {order.address.street}, {order.address.city}, {order.address.state} — {order.address.pincode}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
