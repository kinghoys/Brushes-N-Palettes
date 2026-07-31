'use client';

import { useState, useTransition } from 'react';
import { updateOrderStatus } from '@/src/app/actions/catalog';
import { FiEye, FiX } from 'react-icons/fi';

interface Order {
  id: string;
  user_id: string | null;
  items: any[];
  total: number;
  status: string;
  shipping_address: {
    name: string;
    phone: string;
    addressLine1: string;
    city: string;
    state: string;
    pincode: string;
  };
  payment_id: string;
  razorpay_order_id: string;
  created_at: string;
}

export default function OrdersClient({ initialOrders }: { initialOrders: Order[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [statusFilter, setStatusFilter] = useState('all');
  const [isPending, startTransition] = useTransition();

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    startTransition(async () => {
      const res = await updateOrderStatus(orderId, newStatus);
      if (res.success) {
        setOrders(prev =>
          prev.map(o => (o.id === orderId ? { ...o, status: newStatus } : o))
        );
        if (selectedOrder?.id === orderId) {
          setSelectedOrder(prev => (prev ? { ...prev, status: newStatus } : null));
        }
      } else {
        alert('Failed to update status: ' + res.error);
      }
    });
  };

  const filteredOrders = orders.filter(o => {
    if (statusFilter === 'all') return true;
    return o.status.toLowerCase() === statusFilter.toLowerCase();
  });

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex gap-2 bg-white p-4 rounded-xl border border-gray-100 shadow-sm w-fit">
        {['all', 'processing', 'shipped', 'delivered', 'pending', 'failed'].map(status => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
              statusFilter === status
                ? 'bg-accent text-white shadow-sm'
                : 'bg-secondary/40 text-gray-500 hover:bg-secondary'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400 font-semibold bg-secondary/20">
                <th className="p-4 pl-6">Order ID</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Total</th>
                <th className="p-4">Status</th>
                <th className="p-4">Placed On</th>
                <th className="p-4 text-right pr-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-400">
                    No orders found in this category.
                  </td>
                </tr>
              ) : (
                filteredOrders.map(o => (
                  <tr key={o.id} className="text-primary hover:bg-secondary/10 transition-colors">
                    <td className="p-4 pl-6 font-mono text-xs">#{o.id.split('-')[0].toUpperCase()}</td>
                    <td className="p-4 font-semibold">{o.shipping_address?.name || 'Guest'}</td>
                    <td className="p-4 font-bold text-accent">₹{Number(o.total || 0).toLocaleString()}</td>
                    <td className="p-4">
                      <select
                        value={o.status}
                        disabled={isPending}
                        onChange={e => handleStatusChange(o.id, e.target.value)}
                        className={`text-xs font-bold uppercase px-2.5 py-1 rounded-full border-0 focus:ring-2 focus:ring-accent cursor-pointer ${
                          o.status === 'delivered'
                            ? 'bg-emerald-50 text-emerald-800'
                            : o.status === 'shipped'
                            ? 'bg-blue-50 text-blue-800'
                            : o.status === 'processing'
                            ? 'bg-amber-50 text-amber-800'
                            : 'bg-red-50 text-red-800'
                        }`}
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="failed">Failed</option>
                      </select>
                    </td>
                    <td className="p-4 text-gray-500 text-xs">
                      {new Date(o.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="p-4 text-right pr-6">
                      <button
                        onClick={() => setSelectedOrder(o)}
                        className="p-2 bg-secondary text-primary hover:text-accent hover:bg-accent/15 rounded-lg transition-all"
                        title="View Details"
                      >
                        <FiEye size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-primary/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 md:p-8 shadow-2xl relative border border-gray-100 max-h-[85vh] overflow-y-auto">
            <button
              onClick={() => setSelectedOrder(null)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-primary rounded-full hover:bg-secondary transition-all"
            >
              <FiX size={18} />
            </button>

            <h2 className="font-serif text-xl font-bold text-primary mb-6">
              Order Details
            </h2>

            <div className="space-y-6 text-sm">
              <div className="flex justify-between border-b pb-3">
                <span className="text-gray-400">Order ID:</span>
                <span className="font-mono font-bold text-primary">#{selectedOrder.id}</span>
              </div>

              {/* Items List */}
              <div>
                <h4 className="font-serif font-bold text-primary mb-3">Items Purchased</h4>
                <div className="space-y-3">
                  {selectedOrder.items?.map((item: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center bg-secondary/40 border border-gray-150 p-3.5 rounded-xl">
                      <div>
                        <p className="font-semibold text-primary">{item.title}</p>
                        <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                      </div>
                      <span className="font-bold text-accent">₹{(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Shipping Address */}
              <div>
                <h4 className="font-serif font-bold text-primary mb-2">Shipping Address</h4>
                <div className="bg-secondary/40 border border-gray-150 p-4 rounded-xl space-y-1">
                  <p className="font-bold text-primary">{selectedOrder.shipping_address?.name}</p>
                  <p className="text-gray-600">{selectedOrder.shipping_address?.addressLine1}</p>
                  <p className="text-gray-600">
                    {selectedOrder.shipping_address?.city}, {selectedOrder.shipping_address?.state} - {selectedOrder.shipping_address?.pincode}
                  </p>
                  <p className="text-gray-600 pt-1">📞 {selectedOrder.shipping_address?.phone}</p>
                </div>
              </div>

              {/* Payment Details */}
              <div className="grid grid-cols-2 gap-4 border-t pt-4 text-xs text-gray-500">
                <div>
                  <p className="font-semibold">Razorpay Order ID:</p>
                  <p className="font-mono mt-0.5">{selectedOrder.razorpay_order_id}</p>
                </div>
                <div>
                  <p className="font-semibold">Payment ID:</p>
                  <p className="font-mono mt-0.5">{selectedOrder.payment_id}</p>
                </div>
              </div>

              <div className="flex justify-between items-center border-t pt-4">
                <span className="text-gray-400">Total Price:</span>
                <span className="text-xl font-bold text-accent">₹{Number(selectedOrder.total).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
