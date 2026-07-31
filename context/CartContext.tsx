'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { createClient } from '@/utils/supabase/client';

interface CartItem {
  id: string;
  title: string;
  price: number;
  quantity: number;
  image: string;
  type: 'original' | 'print' | 'merchandise';
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  total: number;
  itemCount: number;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const { user } = useAuth();
  const supabase = createClient();

  // Calculate total price
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  
  // Calculate total items
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  // Load cart when user logs in/out
  useEffect(() => {
    const loadCart = async () => {
      if (user) {
        try {
          const { data, error } = await supabase
            .from('carts')
            .select('items')
            .eq('user_id', user.id)
            .single();

          if (error) {
            // PGRST116 is postgrest error for no rows returned, which is fine initially
            if (error.code !== 'PGRST116') {
              console.error('Error loading cart:', error);
            }
          } else if (data && data.items) {
            setItems(data.items as CartItem[]);
          }
        } catch (err) {
          console.error('Error in loadCart:', err);
        }
      } else {
        // Load from localStorage when not logged in
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
          setItems(JSON.parse(savedCart));
        }
      }
    };

    loadCart();
  }, [user, supabase]);

  // Save cart when it changes
  useEffect(() => {
    const saveCart = async () => {
      if (user) {
        try {
          // Save/Upsert to Supabase carts table
          const { error } = await supabase
            .from('carts')
            .upsert({ user_id: user.id, items }, { onConflict: 'user_id' });

          if (error) {
            console.error('Error saving cart to database:', error);
          }
        } catch (err) {
          console.error('Error in saveCart:', err);
        }
      } else {
        // Save to localStorage for guests
        localStorage.setItem('cart', JSON.stringify(items));
      }
    };

    saveCart();
  }, [items, user, supabase]);

  const addItem = (newItem: CartItem) => {
    setItems(currentItems => {
      const existingItem = currentItems.find(item => item.id === newItem.id);
      
      if (existingItem) {
        return currentItems.map(item =>
          item.id === newItem.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      
      return [...currentItems, { ...newItem, quantity: 1 }];
    });
  };

  const removeItem = (itemId: string) => {
    setItems(currentItems => currentItems.filter(item => item.id !== itemId));
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity < 1) {
      removeItem(itemId);
      return;
    }

    setItems(currentItems =>
      currentItems.map(item =>
        item.id === itemId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  return (
    <CartContext.Provider value={{
      items,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      total,
      itemCount
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
