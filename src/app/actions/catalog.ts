'use server';

import { createServerClient } from '@supabase/ssr';
import { revalidatePath } from 'next/cache';

const getAdminClient = () => {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      cookies: {
        getAll() { return []; },
        setAll() {}
      }
    }
  );
};

export async function createProduct(product: {
  title: string;
  description: string;
  price: number;
  stock: number;
  catalog_id: string;
  artist_name?: string;
  customizable?: boolean;
  images?: string[];
}) {
  try {
    const supabase = getAdminClient();
    const { data, error } = await supabase
      .from('products')
      .insert({
        title: product.title,
        description: product.description,
        price: product.price,
        stock: product.stock,
        catalog_id: product.catalog_id || null,
        artist_name: product.artist_name || 'Brushes and Palettes',
        customizable: product.customizable ?? false,
        images: product.images ?? [],
      })
      .select()
      .single();

    if (error) throw error;
    revalidatePath('/gallery');
    revalidatePath('/admin/products');
    return { success: true, data };
  } catch (error: any) {
    console.error('Error creating product:', error);
    return { success: false, error: error.message };
  }
}

export async function updateProduct(id: string, product: {
  title: string;
  description: string;
  price: number;
  stock: number;
  catalog_id: string;
  artist_name?: string;
  customizable?: boolean;
  images?: string[];
}) {
  try {
    const supabase = getAdminClient();
    const { data, error } = await supabase
      .from('products')
      .update({
        title: product.title,
        description: product.description,
        price: product.price,
        stock: product.stock,
        catalog_id: product.catalog_id || null,
        artist_name: product.artist_name || 'Brushes and Palettes',
        customizable: product.customizable ?? false,
        images: product.images ?? [],
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    revalidatePath('/gallery');
    revalidatePath(`/gallery/${id}`);
    revalidatePath('/admin/products');
    return { success: true, data };
  } catch (error: any) {
    console.error('Error updating product:', error);
    return { success: false, error: error.message };
  }
}

export async function deleteProduct(id: string) {
  try {
    const supabase = getAdminClient();
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);

    if (error) throw error;
    revalidatePath('/gallery');
    revalidatePath('/admin/products');
    return { success: true };
  } catch (error: any) {
    console.error('Error deleting product:', error);
    return { success: false, error: error.message };
  }
}

export async function createCategory(category: {
  name: string;
  slug: string;
  description?: string;
  emoji?: string;
  cover_image?: string;
}) {
  try {
    const supabase = getAdminClient();
    const { data, error } = await supabase
      .from('catalogs')
      .insert({
        name: category.name,
        slug: category.slug,
        description: category.description,
        emoji: category.emoji,
        cover_image: category.cover_image,
      })
      .select()
      .single();

    if (error) throw error;
    revalidatePath('/gallery');
    revalidatePath('/admin/categories');
    return { success: true, data };
  } catch (error: any) {
    console.error('Error creating category:', error);
    return { success: false, error: error.message };
  }
}

export async function updateCategory(id: string, category: {
  name: string;
  slug: string;
  description?: string;
  emoji?: string;
  cover_image?: string;
}) {
  try {
    const supabase = getAdminClient();
    const { data, error } = await supabase
      .from('catalogs')
      .update({
        name: category.name,
        slug: category.slug,
        description: category.description,
        emoji: category.emoji,
        cover_image: category.cover_image,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    revalidatePath('/gallery');
    revalidatePath('/admin/categories');
    return { success: true, data };
  } catch (error: any) {
    console.error('Error updating category:', error);
    return { success: false, error: error.message };
  }
}

export async function deleteCategory(id: string) {
  try {
    const supabase = getAdminClient();
    const { error } = await supabase
      .from('catalogs')
      .delete()
      .eq('id', id);

    if (error) throw error;
    revalidatePath('/gallery');
    revalidatePath('/admin/categories');
    return { success: true };
  } catch (error: any) {
    console.error('Error deleting category:', error);
    return { success: false, error: error.message };
  }
}

export async function updateOrderStatus(orderId: string, status: string) {
  try {
    const supabase = getAdminClient();
    const { data, error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId)
      .select()
      .single();

    if (error) throw error;
    revalidatePath('/profile');
    revalidatePath('/admin/orders');
    return { success: true, data };
  } catch (error: any) {
    console.error('Error updating order status:', error);
    return { success: false, error: error.message };
  }
}
