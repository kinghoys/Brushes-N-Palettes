'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { FiCheckCircle, FiChevronRight, FiShoppingBag } from 'react-icons/fi';
import { createClient } from '@/utils/supabase/client';

export default function CheckoutSuccessPage() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchOrder() {
      if (!orderId) return;
      try {
        const { data, error } = await supabase
          .from('orders')
          .select('*')
          .eq('id', orderId)
          .single();

        if (data) setOrder(data);
      } catch (err) {
        console.error('Error fetching order:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchOrder();
  }, [orderId, supabase]);

  return (
    <div className="min-h-screen bg-secondary py-28 px-4 flex items-center justify-center">
      <div className="max-w-2xl w-full bg-white p-8 md:p-12 rounded-2xl shadow-xl border border-gray-100 text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-100 text-emerald-500 mb-6 animate-pulse">
          <FiCheckCircle size={40} />
        </div>
        
        <h1 className="text-3xl font-serif font-bold mb-4 text-primary">Order Placed Successfully!</h1>
        <p className="text-gray-500 mb-8 max-w-md mx-auto">
          Thank you for collecting with Brushes and Palettes. Your payment is complete, and we have received your order details.
        </p>

        {loading ? (
          <div className="py-4 text-sm text-gray-500">Loading order info...</div>
        ) : order ? (
          <div className="bg-secondary/40 p-6 rounded-2xl text-left border border-gray-150 mb-8 max-w-lg mx-auto">
            <h3 className="font-serif font-bold text-lg text-primary mb-4 border-b pb-2">Order Details</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Order ID:</span>
                <span className="font-mono font-bold text-primary truncate max-w-[200px]" title={order.id}>
                  #{order.id.split('-')[0].toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Total Paid:</span>
                <span className="font-bold text-accent">₹{Number(order.total).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Status:</span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 capitalize">
                  {order.status}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Recipient Name:</span>
                <span className="font-semibold text-primary">{order.shipping_address?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Phone:</span>
                <span className="font-semibold text-primary">{order.shipping_address?.phone}</span>
              </div>
            </div>
          </div>
        ) : null}

        <p className="text-sm text-gray-500 mb-8">
          A receipt and order details will be sent to your email. For inquiries, email us at{' '}
          <a href="mailto:support@brushesandpalettes.com" className="text-accent hover:underline">
            support@brushesandpalettes.com
          </a>
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link href="/" className="bg-primary hover:bg-accent text-white font-semibold py-3 px-6 rounded-full transition-all shadow flex items-center justify-center gap-2">
            <span>Return to Home</span>
          </Link>
          <Link href="/gallery" className="bg-white hover:bg-secondary text-primary font-semibold py-3 px-6 rounded-full border border-gray-200 transition-all flex items-center justify-center gap-2">
            <span>Continue Shopping</span>
            <FiChevronRight />
          </Link>
        </div>
      </div>
    </div>
  );
}
