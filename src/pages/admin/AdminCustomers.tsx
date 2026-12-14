import React, { useMemo, useState } from 'react';
import { Order } from '../../types';
import { Users, Search, Phone, Mail, Calendar, ShoppingBag, ArrowUpRight } from 'lucide-react';

interface AdminCustomersProps {
  orders: Order[];
}

interface CustomerSummary {
  id: string;
  name: string;
  phone: string;
  email?: string;
  orderCount: number;
  totalSpent: number;
  lastOrderDate: string;
}

export const AdminCustomers: React.FC<AdminCustomersProps> = ({ orders }) => {
  const [searchQuery, setSearchQuery] = useState('');

  // Aggregate customer metrics from orders
  const customers = useMemo(() => {
    const map = new Map<string, CustomerSummary>();

    for (const ord of orders) {
      // Group by phone or customerId
      const key = ord.phone || ord.customerId || ord.customerName;
      if (!map.has(key)) {
        map.set(key, {
          id: key,
          name: ord.customerName,
          phone: ord.phone,
          email: ord.email,
          orderCount: 1,
          totalSpent: ord.total,
          lastOrderDate: ord.createdAt,
        });
      } else {
        const existing = map.get(key)!;
        existing.orderCount += 1;
        existing.totalSpent += ord.total;
        if (new Date(ord.createdAt) > new Date(existing.lastOrderDate)) {
          existing.lastOrderDate = ord.createdAt;
          existing.name = ord.customerName; // most recent name
          if (ord.email) existing.email = ord.email;
        }
      }
    }

    return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [orders]);

  const filteredCustomers = customers.filter((c) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.phone.includes(q) ||
      (c.email && c.email.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="flex items-center justify-between bg-[#14121D] p-4 rounded-2xl border border-white/10">
        <div className="relative w-full sm:w-72">
          <input
            type="text"
            placeholder="Search by name, phone or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#1C1829] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 pl-9 focus:border-[#F59E0B] focus:outline-hidden"
          />
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
        </div>

        <span className="text-xs text-[#857F9B]">
          Total Customer Accounts: <strong className="text-white">{customers.length}</strong>
        </span>
      </div>

      {/* Customers Table */}
      <div className="bg-[#14121D] border border-white/10 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0F0D18] text-[#857F9B] border-b border-white/10">
              <tr>
                <th className="py-3 px-4">Customer Name</th>
                <th className="py-3 px-4">Phone</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Orders Placed</th>
                <th className="py-3 px-4">Total Amount Spent</th>
                <th className="py-3 px-4">Last Order Date</th>
                <th className="py-3 px-4 text-right">Connect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-gray-500">
                    No customers found matching search.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((cust) => (
                  <tr key={cust.id} className="hover:bg-[#1C1829]/50">
                    <td className="py-3 px-4 font-bold text-white">
                      {cust.name}
                    </td>
                    <td className="py-3 px-4 text-[#D8C3AD]">
                      +91 {cust.phone}
                    </td>
                    <td className="py-3 px-4 text-[#857F9B]">
                      {cust.email || '—'}
                    </td>
                    <td className="py-3 px-4 font-semibold text-white">
                      {cust.orderCount}
                    </td>
                    <td className="py-3 px-4 font-extrabold text-[#FBBF24]">
                      ₹{cust.totalSpent.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-[#857F9B]">
                      {new Date(cust.lastOrderDate).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <a
                        href={`https://wa.me/91${cust.phone.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-emerald-400 hover:underline font-bold text-[11px]"
                      >
                        <span>WhatsApp</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
