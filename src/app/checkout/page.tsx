'use client';

import { useState } from 'react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';

const loadRazorpayScript = () => {
  return new Promise<boolean>((resolve) => {
    if (typeof window !== 'undefined' && (window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const [address, setAddress] = useState({
    name: '',
    phone: '',
    addressLine1: '',
    city: '',
    state: '',
    pincode: '',
  });

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    setLoading(true);

    try {
      // 1. Ensure Razorpay SDK is loaded
      const isLoaded = await loadRazorpayScript();
      if (!isLoaded) {
        alert('Razorpay SDK failed to load. Please check your internet connection.');
        setLoading(false);
        return;
      }

      // 2. Create a Razorpay order via server API
      const orderRes = await fetch('/api/checkout/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: total }),
      });

      const orderData = await orderRes.json();
      if (!orderData.orderId) {
        throw new Error(orderData.error || 'Failed to initiate payment. Please try again.');
      }

      // 3. Open Razorpay Checkout Modal
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_TGnpKgv4ktyeaG',
        amount: Math.round(total * 100),
        currency: 'INR',
        name: 'Brushes and Palettes',
        description: `Order of ${items.length} item(s)`,
        order_id: orderData.orderId,
        handler: async function (response: any) {
          try {
            const verifyRes = await fetch('/api/checkout/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                items: items,
                total: total,
                shipping_address: address,
                user_id: user?.id || null,
              }),
            });

            const verifyData = await verifyRes.json();

            if (verifyRes.ok && verifyData.orderId) {
              clearCart();
              router.push(`/checkout/success?orderId=${verifyData.orderId}`);
            } else {
              alert('Payment received but order registration failed. Payment ID: ' + response.razorpay_payment_id);
            }
          } catch (err) {
            console.error('Error during verification request:', err);
            alert('Payment succeeded but our system encountered an error. Please contact support.');
          }
        },
        prefill: {
          name: address.name,
          contact: address.phone,
          email: user?.email || '',
        },
        theme: { color: '#B45309' }, // Warm amber/accent theme
        modal: {
          ondismiss: function () {
            setLoading(false);
          },
        },
      };

      const paymentObject = new (window as any).Razorpay(options);

      paymentObject.on('payment.failed', function (response: any) {
        alert(`Payment failed: ${response.error.description}. Please try a different payment method.`);
        setLoading(false);
      });

      paymentObject.open();

    } catch (error: any) {
      console.error(error);
      alert(error.message || 'Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 pt-28 bg-secondary">
        <div className="text-6xl mb-4">🛒</div>
        <h1 className="text-3xl font-serif font-bold mb-4 text-primary">Your cart is empty</h1>
        <Link href="/gallery" className="bg-accent hover:bg-primary text-white font-semibold px-6 py-2.5 rounded-full transition-all">
          Go back to gallery
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary py-28 px-4 md:px-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-serif font-bold mb-8 text-primary border-b pb-4">Secure Checkout</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Shipping Form (7 cols) */}
          <form id="checkout-form" onSubmit={handlePayment} className="lg:col-span-7 space-y-6 bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-xl font-serif font-bold text-primary flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-accent/10 text-accent flex items-center justify-center text-sm font-bold">1</span>
              Shipping Details
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500 block mb-1">Full Name *</label>
                <input required type="text" value={address.name} onChange={e => setAddress({...address, name: e.target.value})}
                  placeholder="Jane Doe"
                  className="w-full bg-secondary border border-gray-200 rounded-xl px-4 py-3 text-sm text-primary focus:border-accent focus:outline-none transition-colors" />
              </div>
              
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500 block mb-1">Phone Number (10 digit) *</label>
                <input required type="tel" pattern="[0-9]{10}" title="Enter a valid 10-digit phone number"
                  value={address.phone} onChange={e => setAddress({...address, phone: e.target.value})}
                  placeholder="9876543210"
                  className="w-full bg-secondary border border-gray-200 rounded-xl px-4 py-3 text-sm text-primary focus:border-accent focus:outline-none transition-colors" />
              </div>
              
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500 block mb-1">Address *</label>
                <input required type="text" value={address.addressLine1} onChange={e => setAddress({...address, addressLine1: e.target.value})}
                  placeholder="Street Address, Apartment, Suite"
                  className="w-full bg-secondary border border-gray-200 rounded-xl px-4 py-3 text-sm text-primary focus:border-accent focus:outline-none transition-colors" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-gray-500 block mb-1">City *</label>
                  <input required type="text" value={address.city} onChange={e => setAddress({...address, city: e.target.value})}
                    placeholder="City"
                    className="w-full bg-secondary border border-gray-200 rounded-xl px-4 py-3 text-sm text-primary focus:border-accent focus:outline-none transition-colors" />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-gray-500 block mb-1">State *</label>
                  <input required type="text" value={address.state} onChange={e => setAddress({...address, state: e.target.value})}
                    placeholder="State"
                    className="w-full bg-secondary border border-gray-200 rounded-xl px-4 py-3 text-sm text-primary focus:border-accent focus:outline-none transition-colors" />
                </div>
              </div>
              
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500 block mb-1">PIN Code (6 digit) *</label>
                <input required type="text" pattern="[0-9]{6}" title="Enter a valid 6-digit PIN code"
                  value={address.pincode} onChange={e => setAddress({...address, pincode: e.target.value})}
                  placeholder="560001"
                  className="w-full bg-secondary border border-gray-200 rounded-xl px-4 py-3 text-sm text-primary focus:border-accent focus:outline-none transition-colors" />
              </div>
            </div>
          </form>
          
          {/* Right: Order Summary (5 cols) */}
          <div className="lg:col-span-5 bg-white border border-gray-100 p-6 rounded-2xl shadow-sm lg:sticky lg:top-28">
            <h2 className="text-xl font-serif font-bold text-primary mb-6 flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-accent/10 text-accent flex items-center justify-center text-sm font-bold">2</span>
              Order Summary
            </h2>
            
            <div className="space-y-4 mb-6 max-h-[300px] overflow-y-auto pr-2">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4 items-center">
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-secondary border border-gray-100 flex-shrink-0">
                    {item.image ? (
                      <Image src={item.image} alt={item.title} fill className="object-cover" sizes="64px" unoptimized />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">🎨</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-primary truncate">{item.title}</p>
                    <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                    <p className="font-bold text-sm text-accent mt-0.5">₹{(item.price * item.quantity).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 mb-6 space-y-2 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{total.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="text-emerald-700 font-medium">Free</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-primary pt-3 border-t border-gray-100">
                <span>Total</span>
                <span>₹{total.toLocaleString()}</span>
              </div>
            </div>

            <button
              type="submit"
              form="checkout-form"
              disabled={loading}
              className="w-full bg-accent hover:bg-primary text-white font-bold py-4 rounded-full transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] flex items-center justify-center gap-2 text-sm"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Processing...
                </span>
              ) : (
                `Pay ₹${total.toLocaleString()} Securely`
              )}
            </button>
            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
              🔒 Secure 256-bit SSL checkout · Powered by Razorpay
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
