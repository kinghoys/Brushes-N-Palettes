import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import ProductsClient from './ProductsClient';

export const dynamic = 'force-dynamic';

export default async function AdminProductsPage() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  // Fetch products
  const { data: dbProducts } = await supabase
    .from('products')
    .select('*, catalogs(id, name)')
    .order('created_at', { ascending: false });

  // Fetch catalogs for selections
  const { data: dbCatalogs } = await supabase
    .from('catalogs')
    .select('id, name')
    .order('name', { ascending: true });

  const products = dbProducts || [];
  const categories = dbCatalogs || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-serif font-bold text-primary">Manage Products</h1>
        <p className="text-sm text-gray-500">List, edit, or adjust inventory for your original paintings</p>
      </div>

      <ProductsClient initialProducts={products} categories={categories} />
    </div>
  );
}
