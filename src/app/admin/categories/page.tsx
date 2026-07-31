import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import CategoryClient from './CategoryClient';

export const dynamic = 'force-dynamic';

export default async function AdminCategoriesPage() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  // Fetch all catalogs/categories
  const { data: catalogs } = await supabase
    .from('catalogs')
    .select('*, products:products(count)')
    .order('name', { ascending: true });

  const categories = catalogs?.map(c => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description || '',
    emoji: c.emoji || '',
    cover_image: c.cover_image || '',
    product_count: c.products?.[0]?.count || 0
  })) || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-serif font-bold text-primary">Manage Categories</h1>
        <p className="text-sm text-gray-500">Create, update or remove painting collections</p>
      </div>

      <CategoryClient initialCategories={categories} />
    </div>
  );
}
