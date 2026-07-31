import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  // Fetch metrics
  const { count: productCount } = await supabase.from('products').select('*', { count: 'exact', head: true });
  const { count: categoryCount } = await supabase.from('catalogs').select('*', { count: 'exact', head: true });
  const { count: leadCount } = await supabase.from('leads').select('*', { count: 'exact', head: true });
  
  const { data: orders } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  const { data: lowStockProducts } = await supabase
    .from('products')
    .select('id, title, stock')
    .lte('stock', 3)
    .order('stock', { ascending: true })
    .limit(5);

  const totalOrders = orders?.length || 0;
  const totalRevenue = orders
    ?.filter(o => o.status !== 'failed')
    ?.reduce((sum, o) => sum + Number(o.total || 0), 0) || 0;

  const recentOrders = orders?.slice(0, 5) || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-serif font-bold text-primary">Overview Dashboard</h1>
        <p className="text-sm text-gray-500">Real-time store metrics and gallery stats</p>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Total Revenue</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-primary">₹{totalRevenue.toLocaleString()}</span>
            <span className="text-emerald-500 text-xs font-semibold">Live</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Total Orders</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-primary">{totalOrders}</span>
            <Link href="/admin/orders" className="text-accent hover:underline text-xs">View all</Link>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Products Listed</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-primary">{productCount || 0}</span>
            <Link href="/admin/products" className="text-accent hover:underline text-xs">Manage</Link>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Customer Inquiries</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-primary">{leadCount || 0}</span>
            <Link href="/admin/leads" className="text-accent hover:underline text-xs">Open inbox</Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Orders (8 cols) */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-serif font-bold text-lg text-primary">Recent Orders</h3>
            <Link href="/admin/orders" className="text-xs text-accent font-semibold hover:underline">
              View all orders
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="text-center py-10 text-gray-400 text-sm">No orders yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 font-semibold">
                    <th className="pb-3">Order</th>
                    <th className="pb-3">Customer</th>
                    <th className="pb-3">Amount</th>
                    <th className="pb-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {recentOrders.map((o) => (
                    <tr key={o.id} className="text-primary hover:bg-secondary/20 transition-colors">
                      <td className="py-4 font-mono text-xs">#{o.id.split('-')[0].toUpperCase()}</td>
                      <td className="py-4 font-medium">{o.shipping_address?.name || 'Guest User'}</td>
                      <td className="py-4 font-bold text-accent">₹{Number(o.total || 0).toLocaleString()}</td>
                      <td className="py-4">
                        <span className="inline-block px-2.5 py-0.5 bg-emerald-50 text-emerald-800 rounded-full text-xs font-semibold capitalize">
                          {o.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Low Stock Alerts (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-serif font-bold text-lg text-primary mb-6">Low Stock Warnings</h3>
            {(!lowStockProducts || lowStockProducts.length === 0) ? (
              <div className="text-center py-10 text-gray-400 text-sm">All products fully stocked.</div>
            ) : (
              <div className="space-y-4">
                {lowStockProducts.map((p) => (
                  <div key={p.id} className="flex justify-between items-center bg-secondary/40 border border-gray-150 p-3.5 rounded-xl text-sm">
                    <span className="font-semibold text-primary truncate max-w-[150px]" title={p.title}>
                      {p.title}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                      p.stock === 0
                        ? 'bg-red-155 text-red-700 bg-red-50'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {p.stock === 0 ? 'Out of stock' : `${p.stock} left`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <Link href="/admin/products" className="block text-center bg-primary hover:bg-accent text-white py-2.5 rounded-xl text-xs font-bold transition-all shadow mt-6">
            Restock Inventory
          </Link>
        </div>
      </div>
    </div>
  );
}
