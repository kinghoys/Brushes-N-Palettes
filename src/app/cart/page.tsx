'use client';

import { useCart } from '@/context/CartContext';
import Link from 'next/link';
import Image from 'next/image';
import { FiTrash2, FiShoppingCart, FiChevronRight } from 'react-icons/fi';

export default function CartPage() {
  const { items, total, removeItem, updateQuantity } = useCart();

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 pt-28 bg-secondary">
        <div className="text-gray-400 mb-4 animate-bounce">
          <FiShoppingCart size={64} className="mx-auto text-accent/60" />
        </div>
        <h1 className="text-3xl font-serif font-bold mb-4 text-primary">Your Cart is Empty</h1>
        <p className="text-gray-500 mb-6 text-sm max-w-xs text-center">
          Add original paintings from our gallery collection to fill your cart.
        </p>
        <Link href="/gallery" className="bg-accent hover:bg-primary text-white font-semibold px-8 py-3 rounded-full transition-all shadow-md">
          Browse Gallery
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary py-28 px-4 md:px-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-serif font-bold mb-8 text-primary border-b pb-4">Shopping Cart</h1>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left: Cart Items list (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => (
              <div key={item.id} className="flex bg-white rounded-2xl border border-gray-100 p-4 md:p-6 shadow-sm gap-4 items-center">
                <div className="relative w-20 h-20 bg-secondary rounded-xl overflow-hidden border border-gray-150 flex-shrink-0">
                  {item.image ? (
                    <Image src={item.image} alt={item.title} fill className="object-cover" sizes="80px" unoptimized />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-lg">🎨</div>
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="font-serif font-bold text-base text-primary truncate">{item.title}</h3>
                  {item.medium && <p className="text-xs text-gray-500 mt-0.5">{item.medium}</p>}
                  {item.size && <p className="text-xs text-gray-500">{item.size}</p>}
                </div>

                <div className="flex flex-col items-end justify-between h-20">
                  <span className="font-bold text-accent">₹{(item.price * item.quantity).toLocaleString()}</span>
                  
                  <div className="flex items-center gap-3">
                    <div className="flex items-center border border-gray-200 rounded-full bg-secondary">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="px-2.5 py-1 text-gray-500 hover:text-primary font-bold text-xs"
                      >
                        -
                      </button>
                      <span className="text-xs font-semibold text-primary px-1 min-w-[20px] text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="px-2.5 py-1 text-gray-500 hover:text-primary font-bold text-xs"
                      >
                        +
                      </button>
                    </div>

                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-gray-400 hover:text-red-500 p-1"
                      title="Remove item"
                    >
                      <FiTrash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Right: Summary Panel (4 cols) */}
          <div className="lg:col-span-4 bg-white border border-gray-100 p-6 rounded-2xl shadow-sm lg:sticky lg:top-28">
            <h2 className="text-xl font-serif font-bold text-primary mb-6">Order Summary</h2>
            
            <div className="space-y-4 mb-6 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-primary">₹{total.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="text-emerald-700 font-medium">Free</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-primary pt-3 border-t border-gray-100">
                <span>Total</span>
                <span className="text-accent">₹{total.toLocaleString()}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              className="w-full bg-accent hover:bg-primary text-white font-bold py-4 rounded-full transition-all shadow-md flex items-center justify-center gap-2 text-sm hover:shadow"
            >
              <span>Proceed to Checkout</span>
              <FiChevronRight />
            </Link>
            
            <div className="mt-4 text-center">
              <Link href="/gallery" className="text-xs text-gray-500 hover:underline">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
