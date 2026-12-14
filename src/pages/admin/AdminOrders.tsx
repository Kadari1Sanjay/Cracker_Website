import React, { useState, useEffect } from 'react';
import { Order, OrderStatus } from '../../types';
import { updateOrderStatus } from '../../services/storeService';
import {
  Search,
  Filter,
  Eye,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
  MessageCircle,
  Phone,
  MapPin,
  Calendar,
  X,
  CreditCard,
} from 'lucide-react';

interface AdminOrdersProps {
  orders: Order[];
  onRefreshOrders: () => void;
  initialOrderId?: string | null;
}

export const AdminOrders: React.FC<AdminOrdersProps> = ({
  orders,
  onRefreshOrders,
  initialOrderId,
}) => {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Directly open target order if referred by notification
  useEffect(() => {
    if (initialOrderId && orders.length > 0) {
      const target = orders.find(
        (o) => o.id === initialOrderId || o.orderNumber === initialOrderId
      );
      if (target) {
        setSelectedOrder(target);
      }
    }
  }, [initialOrderId, orders]);

  const statuses: OrderStatus[] = [
    'Pending',
    'Confirmed',
    'Processing',
    'Packed',
    'Shipped',
    'Out for Delivery',
    'Delivered',
    'Cancelled',
  ];

  const filteredOrders = orders.filter((o) => {
    if (filterStatus !== 'all' && o.orderStatus !== filterStatus) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchNum = o.orderNumber.toLowerCase().includes(q);
      const matchName = o.customerName.toLowerCase().includes(q);
      const matchPhone = o.phone.includes(q);
      if (!matchNum && !matchName && !matchPhone) return false;
    }
    return true;
  });

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    setUpdatingId(orderId);
    try {
      await updateOrderStatus(orderId, newStatus);
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder({ ...selectedOrder, orderStatus: newStatus });
      }
      onRefreshOrders();
    } catch (e) {
      console.error('Failed to update status:', e);
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadgeClass = (status: OrderStatus) => {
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
    <div className="space-y-6">
      {/* Search and Filters Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#14121D] p-4 rounded-2xl border border-white/10">
        <div className="relative w-full sm:w-72">
          <input
            type="text"
            placeholder="Search Order ID, Name, Phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#1C1829] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 pl-9 focus:border-[#F59E0B] focus:outline-hidden"
          />
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-[#F59E0B]" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-[#1C1829] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-[#F59E0B] focus:outline-hidden cursor-pointer"
          >
            <option value="all">All Order Statuses ({orders.length})</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s} ({orders.filter((o) => o.orderStatus === s).length})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-[#14121D] border border-white/10 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0F0D18] text-[#857F9B] border-b border-white/10">
              <tr>
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Customer Name</th>
                <th className="py-3 px-4">Phone</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Items</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-gray-500">
                    No orders match your search criteria.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((ord) => (
                  <tr
                    key={ord.id}
                    onClick={() => setSelectedOrder(ord)}
                    className="hover:bg-[#1C1829]/60 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 font-extrabold text-[#FBBF24]">
                      {ord.orderNumber}
                    </td>
                    <td className="py-3 px-4 font-semibold text-white">
                      {ord.customerName}
                    </td>
                    <td className="py-3 px-4 text-[#D8C3AD]">
                      +91 {ord.phone}
                    </td>
                    <td className="py-3 px-4 text-[#857F9B]">
                      {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </td>
                    <td className="py-3 px-4 text-[#D8C3AD]">
                      {ord.items.length} types ({ord.items.reduce((s, i) => s + i.quantity, 0)} pcs)
                    </td>
                    <td className="py-3 px-4 font-bold text-white">
                      ₹{ord.total}
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-[11px] font-bold text-amber-300">
                        {ord.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(
                          ord.orderStatus
                        )}`}
                      >
                        {ord.orderStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => setSelectedOrder(ord)}
                        className="py-1 px-2.5 rounded-lg bg-[#1C1829] hover:bg-[#27223B] border border-white/10 text-xs font-semibold text-[#FBBF24] flex items-center gap-1 ml-auto"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-2xl bg-[#14121D] border border-[#F59E0B]/30 rounded-3xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl">
            <button
              onClick={() => setSelectedOrder(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-[#1C1829] text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <span className="text-xs text-[#857F9B]">Booking ID:</span>
                <h3 className="text-xl font-extrabold text-[#FBBF24]">
                  {selectedOrder.orderNumber}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#857F9B]">Status:</span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadgeClass(
                    selectedOrder.orderStatus
                  )}`}
                >
                  {selectedOrder.orderStatus}
                </span>
              </div>
            </div>

            {/* Customer & Address Details Card */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-[#0F0D18] p-4 rounded-xl border border-white/5">
              <div className="space-y-1">
                <span className="text-[#857F9B] font-semibold">Customer Details:</span>
                <p className="text-base font-bold text-white">{selectedOrder.customerName}</p>
                <p className="text-[#D8C3AD] flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span>+91 {selectedOrder.phone}</span>
                </p>
                <p className="text-xs text-[#857F9B]">
                  Email: <span className="text-[#FFFDF7]">{selectedOrder.email ? selectedOrder.email : 'None (Guest checkout)'}</span>
                </p>
                <div className="pt-2">
                  <a
                    href={`https://wa.me/91${selectedOrder.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                      `Hello ${selectedOrder.customerName}, regarding your Diwali Cracker order ${selectedOrder.orderNumber} (Status: ${selectedOrder.orderStatus}).`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 py-1 px-2.5 rounded-lg bg-emerald-950 border border-emerald-500/50 text-emerald-300 font-bold text-[11px]"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                    <span>WhatsApp Customer</span>
                  </a>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[#857F9B] font-semibold flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span>Complete Delivery Address:</span>
                </span>
                <p className="text-white font-medium leading-relaxed">
                  {selectedOrder.address.houseNumber}, {selectedOrder.address.street},<br />
                  {selectedOrder.address.landmark ? `Near ${selectedOrder.address.landmark}, ` : ''}
                  {selectedOrder.address.city}, {selectedOrder.address.state} — <strong>{selectedOrder.address.pincode}</strong>
                </p>
              </div>
            </div>

            {/* Products Ordered */}
            <div className="space-y-2 text-xs">
              <h4 className="font-bold text-white border-b border-white/10 pb-2">
                Order Items ({selectedOrder.items.length})
              </h4>
              <div className="divide-y divide-white/5 max-h-48 overflow-y-auto">
                {selectedOrder.items.map((it, idx) => (
                  <div key={idx} className="py-2 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-white">{it.productName}</span>
                      <span className="text-[#857F9B] ml-2">
                        ₹{it.price}/{it.unit} × {it.quantity}
                      </span>
                    </div>
                    <span className="font-bold text-[#FBBF24]">₹{it.total}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-white/10 space-y-1 text-right">
                <div className="text-[#857F9B]">Subtotal: ₹{selectedOrder.subtotal}</div>
                <div className="text-[#857F9B]">
                  Delivery: <strong className="text-emerald-400 font-bold">FREE (₹0)</strong>
                </div>
                <div className="text-base font-extrabold text-[#FBBF24]">
                  Total: ₹{selectedOrder.total} ({selectedOrder.paymentMethod})
                </div>
              </div>
            </div>

            {/* Status Change Buttons */}
            <div className="pt-4 border-t border-white/10 space-y-2">
              <span className="text-xs font-bold text-[#D8C3AD] block">
                Update Order Status:
              </span>
              <div className="flex flex-wrap gap-2">
                {statuses.map((st) => (
                  <button
                    key={st}
                    disabled={updatingId === selectedOrder.id}
                    onClick={() => handleStatusChange(selectedOrder.id, st)}
                    className={`py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${
                      selectedOrder.orderStatus === st
                        ? 'bg-[#F59E0B] text-black shadow-md'
                        : 'bg-[#1C1829] hover:bg-[#27223B] border border-white/10 text-[#D8C3AD]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
