import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth');
  }

  const adminEmail = process.env.ADMIN_EMAIL || 'sillyfan88@gmail.com';
  if (user.email !== adminEmail) {
    redirect('/profile');
  }

  // Ensure their profile is_admin flag is in sync
  await supabase
    .from('profiles')
    .update({ is_admin: true })
    .eq('id', user.id);

  return (
    <div className="min-h-screen bg-secondary flex flex-col md:flex-row pt-20">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-white border-r border-gray-150 p-6 space-y-8 flex-shrink-0">
        <div>
          <h2 className="font-serif text-lg font-bold text-primary">Gallery Studio</h2>
          <p className="text-xs text-gray-500">Brushes and Palettes Admin</p>
        </div>

        <nav className="flex flex-col gap-2">
          <Link
            href="/admin"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-700 hover:bg-secondary hover:text-accent transition-all"
          >
            📊 Dashboard
          </Link>
          <Link
            href="/admin/products"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-700 hover:bg-secondary hover:text-accent transition-all"
          >
            🎨 Products
          </Link>
          <Link
            href="/admin/categories"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-700 hover:bg-secondary hover:text-accent transition-all"
          >
            🗂️ Categories
          </Link>
          <Link
            href="/admin/orders"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-700 hover:bg-secondary hover:text-accent transition-all"
          >
            🛍️ Orders
          </Link>
          <Link
            href="/admin/leads"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-700 hover:bg-secondary hover:text-accent transition-all"
          >
            📬 Inquiries / Leads
          </Link>
          <div className="pt-6 border-t border-gray-100 mt-6">
            <Link
              href="/profile"
              className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-gray-500 hover:bg-gray-100 transition-all"
            >
              ← Back to My Account
            </Link>
          </div>
        </nav>
      </aside>

      {/* Admin Content Area */}
      <main className="flex-1 p-6 md:p-10 overflow-x-hidden">
        <div className="max-w-6xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
