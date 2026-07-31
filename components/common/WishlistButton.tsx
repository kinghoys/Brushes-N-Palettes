'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';

interface WishlistButtonProps {
  productId: string;
  className?: string;
  variant?: 'icon' | 'button';
}

export default function WishlistButton({ productId, className, variant = 'icon' }: WishlistButtonProps) {
  const [wishlisted, setWishlisted] = useState(false);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();
  const router = useRouter();

  // Check initial state
  useEffect(() => {
    async function checkWishlist() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }
      const { data } = await supabase
        .from('wishlists')
        .select('id')
        .eq('user_id', user.id)
        .eq('product_id', productId)
        .maybeSingle();
      
      if (data) setWishlisted(true);
      setLoading(false);
    }
    checkWishlist();
  }, [productId, supabase]);

  const toggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      router.push('/auth');
      return;
    }

    if (loading) return;

    const previousState = wishlisted;
    setWishlisted(!wishlisted); // Optimistic update

    if (previousState) {
      // Remove from wishlist
      const { error } = await supabase
        .from('wishlists')
        .delete()
        .eq('user_id', user.id)
        .eq('product_id', productId);
      
      if (error) {
        setWishlisted(true);
      } else {
        router.refresh();
      }
    } else {
      // Add to wishlist
      const { error } = await supabase
        .from('wishlists')
        .insert({ user_id: user.id, product_id: productId });
      
      if (error) {
        setWishlisted(false);
      } else {
        router.refresh();
      }
    }
  };

  if (variant === 'button') {
    return (
      <button
        onClick={toggleWishlist}
        disabled={loading}
        className={className || `w-full py-3 px-6 rounded-full border border-gray-200 font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-sm ${
          wishlisted
            ? 'bg-rose-50 text-rose-600 border-rose-200 hover:bg-rose-100'
            : 'bg-white text-primary hover:bg-secondary'
        }`}
        title={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
      >
        <span className="text-base">{wishlisted ? '❤️' : '♡'}</span>
        <span>{wishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}</span>
      </button>
    );
  }

  return (
    <button
      onClick={toggleWishlist}
      disabled={loading}
      className={className || `absolute top-3 right-3 w-9 h-9 flex items-center justify-center rounded-full bg-white/90 backdrop-blur-sm border border-gray-200 shadow-md transition-all z-10 hover:scale-105 active:scale-95 ${
        wishlisted ? 'hover:bg-rose-50' : 'hover:bg-white'
      }`}
      aria-label="Toggle wishlist"
      title={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
    >
      <span className={`text-base transition-all ${wishlisted ? 'text-rose-500 scale-110' : 'text-gray-500'}`}>
        {wishlisted ? '❤️' : '♡'}
      </span>
    </button>
  );
}
