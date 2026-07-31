import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import OrdersClient from './OrdersClient';

export const dynamic = 'force-dynamic';

export default async function AdminOrdersPage() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  // Fetch all orders
  const { data: dbOrders } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  const orders = dbOrders || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-serif font-bold text-primary">Manage Orders</h1>
        <p className="text-sm text-gray-500">Track shipments, verify payments, and update order statuses</p>
      </div>

      <OrdersClient initialOrders={orders} />
    </div>
  );
}
