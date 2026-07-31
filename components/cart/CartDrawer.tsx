'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiTrash2, FiShoppingBag, FiChevronRight } from 'react-icons/fi';
import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';

export default function CartDrawer() {
  const { items, isOpen, closeCart, updateQuantity, removeItem, total, itemCount } = useCart();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 bg-primary/40 backdrop-blur-[4px] z-50 transition-opacity"
          />

          {/* Drawer Container */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full sm:w-[450px] bg-white shadow-2xl z-50 flex flex-col h-full border-l border-gray-100"
          >
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FiShoppingBag className="text-accent" size={20} />
                <h2 className="font-serif text-lg font-bold text-primary">Your Cart</h2>
                <span className="bg-accent/10 text-accent text-xs font-semibold px-2 py-0.5 rounded-full">
                  {itemCount} {itemCount === 1 ? 'item' : 'items'}
                </span>
              </div>
              <button
                onClick={closeCart}
                className="p-2 text-gray-400 hover:text-primary hover:bg-secondary rounded-full transition-all"
                aria-label="Close cart"
              >
                <FiX size={20} />
              </button>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center text-accent/60 text-2xl">
                    🎨
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-primary">Your cart is empty</h3>
                  <p className="text-sm text-gray-500 max-w-[280px]">
                    Explore our gallery collection to find the perfect painting for your space.
                  </p>
                  <button
                    onClick={closeCart}
                    className="bg-accent hover:bg-primary text-white text-sm font-semibold px-6 py-2.5 rounded-full shadow-sm hover:shadow transition-all"
                  >
                    Browse Originals
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.id} className="flex gap-4 pb-6 border-b border-gray-100 last:border-0 last:pb-0">
                    {/* Item Image */}
                    <div className="relative w-20 h-20 bg-secondary rounded-lg overflow-hidden flex-shrink-0 border border-gray-100">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          className="object-cover"
                          sizes="80px"
                          unoptimized
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-lg">🎨</div>
                      )}
                    </div>

                    {/* Item Details */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <h4 className="font-serif text-sm font-bold text-primary truncate hover:text-accent transition-colors">
                          {item.title}
                        </h4>
                        {item.medium && (
                          <p className="text-xs text-gray-500 mt-0.5">{item.medium}</p>
                        )}
                        {item.size && (
                          <p className="text-xs text-gray-500">{item.size}</p>
                        )}
                      </div>

                      {/* Quantity & Price Controls */}
                      <div className="flex items-center justify-between mt-2">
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

                        <div className="flex items-center gap-3">
                          <span className="text-sm font-semibold text-accent">
                            ₹{(item.price * item.quantity).toLocaleString()}
                          </span>
                          <button
                            onClick={() => removeItem(item.id)}
                            className="text-gray-400 hover:text-red-500 p-1"
                            title="Remove item"
                          >
                            <FiTrash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Summary */}
            {items.length > 0 && (
              <div className="p-6 border-t border-gray-100 bg-secondary/30 space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Subtotal</span>
                    <span className="font-semibold text-primary">₹{total.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Shipping</span>
                    <span className="text-emerald-600 font-medium">Free</span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-primary pt-2 border-t border-gray-100">
                    <span>Total</span>
                    <span className="text-accent">₹{total.toLocaleString()}</span>
                  </div>
                </div>

                <div className="pt-2 flex flex-col gap-2">
                  <Link
                    href="/checkout"
                    onClick={closeCart}
                    className="w-full bg-accent hover:bg-primary text-white font-bold py-3.5 rounded-full transition-all shadow-md flex items-center justify-center gap-2 hover:shadow"
                  >
                    <span>Checkout Now</span>
                    <FiChevronRight />
                  </Link>
                  <button
                    onClick={closeCart}
                    className="w-full text-center text-xs font-semibold text-gray-500 hover:text-primary transition-colors py-2"
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
