import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import LogoutButton from '@/components/layout/LogoutButton';
import WishlistButton from '@/components/common/WishlistButton';

export default async function ProfilePage() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth');
  }

  // Fetch profile details
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  // Fetch user orders
  const { data: orders } = await supabase
    .from('orders')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  // Fetch user wishlist
  const { data: wishlists } = await supabase
    .from('wishlists')
    .select('*, product:products(*)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  // Format user display name
  const emailName = user.email ? user.email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : 'Valued Collector';
  const displayName = profile?.name || user.user_metadata?.full_name || emailName;

  const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL || 'sillyfan88@gmail.com';
  const isAdmin = profile?.is_admin || user.email === adminEmail;

  return (
    <div className="min-h-screen bg-secondary py-28 px-4 md:px-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-serif font-bold mb-8 text-primary border-b pb-4">My Account</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Sidebar: Profile Details */}
          <div className="space-y-6">
            <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
              <div className="w-16 h-16 bg-accent/10 text-accent rounded-full flex items-center justify-center text-3xl mb-4 font-bold">
                🎨
              </div>
              <h2 className="text-xl font-serif font-bold text-primary mb-1">{displayName}</h2>
              <p className="text-xs text-gray-500 mb-3">{user.email}</p>
              {profile?.phone && <p className="text-xs text-gray-500 mb-4">📞 {profile.phone}</p>}
              
              <div className="pt-4 border-t border-gray-100">
                <LogoutButton />
              </div>
            </div>

            {isAdmin && (
              <div className="bg-accent/5 border border-accent/10 rounded-2xl p-6 text-center">
                <p className="text-accent font-semibold text-sm mb-3">Administrator Mode Active</p>
                <Link href="/admin" className="inline-block bg-accent hover:bg-primary text-white px-5 py-2.5 rounded-full text-xs font-bold shadow-md transition-all">
                  Go to Admin Panel →
                </Link>
              </div>
            )}
          </div>

          {/* Main Area: Orders & Wishlist */}
          <div className="md:col-span-2 space-y-8">
            {/* Order History */}
            <div className="bg-white border border-gray-100 rounded-2xl p-6 md:p-8 shadow-sm">
              <h3 className="text-xl font-serif font-bold mb-6 text-primary">Order History</h3>
              
              {!orders || orders.length === 0 ? (
                <div className="text-center py-10 bg-secondary/50 rounded-2xl border border-gray-100">
                  <div className="text-4xl mb-3">🛍️</div>
                  <p className="text-gray-500 text-sm mb-4">You haven't placed any orders yet.</p>
                  <Link href="/gallery" className="text-accent hover:underline text-xs font-bold">
                    Start browsing paintings →
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order: any) => (
                    <div key={order.id} className="bg-secondary/40 rounded-xl border border-gray-150 p-4 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <p className="text-xs text-gray-400 font-mono mb-1">
                          Order #{order.id.split('-')[0].toUpperCase()}
                        </p>
                        <p className="font-semibold text-sm text-primary mb-1">
                          {new Date(order.created_at).toLocaleDateString('en-IN', {
                            year: 'numeric', month: 'long', day: 'numeric'
                          })}
                        </p>
                        <span className="inline-block px-2.5 py-0.5 bg-emerald-50 text-emerald-800 rounded-full text-xs font-semibold">
                          {order.status}
                        </span>
                      </div>
                      <div className="text-left md:text-right">
                        <p className="text-xs text-gray-400 mb-0.5">Total Paid</p>
                        <p className="font-bold text-accent text-lg">₹{Number(order.total).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Wishlist Grid */}
            <div className="bg-white border border-gray-100 rounded-2xl p-6 md:p-8 shadow-sm">
              <h3 className="text-xl font-serif font-bold mb-6 text-primary">My Wishlist</h3>
              
              {!wishlists || wishlists.length === 0 ? (
                <div className="text-center py-10 bg-secondary/50 rounded-2xl border border-gray-100">
                  <div className="text-4xl mb-3">❤️</div>
                  <p className="text-gray-500 text-sm">Your wishlist is empty.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {wishlists.map((item: any) => {
                    const product = item.product;
                    if (!product) return null;
                    return (
                      <div key={item.id} className="group relative rounded-xl overflow-hidden bg-secondary border border-gray-150 hover:border-accent transition-colors shadow-sm">
                        <WishlistButton productId={product.id} className="absolute top-2 right-2 z-10 w-7 h-7 bg-white/90 rounded-full flex items-center justify-center text-xs shadow-md border border-gray-150" />
                        <Link href={`/gallery/${product.id}`} className="block">
                          <div className="aspect-[4/3] relative bg-gray-200">
                            {product.images && product.images[0] ? (
                              <Image src={product.images[0]} alt={product.title} fill className="object-cover" sizes="(max-width: 640px) 50vw, 33vw" unoptimized />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-xl">🎨</div>
                            )}
                          </div>
                          <div className="p-3">
                            <p className="text-xs font-semibold text-primary line-clamp-1 group-hover:text-accent transition-colors">{product.title}</p>
                            <p className="text-sm font-bold text-accent mt-1">₹{Number(product.price).toLocaleString()}</p>
                          </div>
                        </Link>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
