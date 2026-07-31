import { createClient } from '@/utils/supabase/client';

export interface Catalog {
  id: string;
  name: string;
  slug: string;
  description: string;
  cover_image?: string;
  emoji?: string;
  created_at: string;
}

export interface Product {
  id: string;
  catalog_id: string;
  title: string;
  description: string;
  price: number;
  images: string[];
  customizable: boolean;
  stock: number;
  artist_name: string;
  created_at: string;
  catalogs?: Catalog; // Joined category details
}

export const productService = {
  // Get all catalogs (categories/collections)
  async getCatalogs() {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('catalogs')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      return data as Catalog[];
    } catch (error) {
      console.error('Error fetching catalogs:', error);
      throw error;
    }
  },

  // Get products with optional catalog and price filters
  async getProducts(filters?: {
    catalogId?: string;
    catalogSlug?: string;
    minPrice?: number;
    maxPrice?: number;
    availability?: 'all' | 'available' | 'sold';
  }) {
    try {
      const supabase = createClient();
      let query = supabase
        .from('products')
        .select('*, catalogs!inner(*)'); // Inner join on catalogs relation

      if (filters) {
        if (filters.catalogId) {
          query = query.eq('catalog_id', filters.catalogId);
        }
        if (filters.catalogSlug) {
          query = query.eq('catalogs.slug', filters.catalogSlug);
        }
        if (filters.minPrice) {
          query = query.gte('price', filters.minPrice);
        }
        if (filters.maxPrice) {
          query = query.lte('price', filters.maxPrice);
        }
        if (filters.availability === 'available') {
          query = query.gt('stock', 0);
        } else if (filters.availability === 'sold') {
          query = query.eq('stock', 0);
        }
      }

      const { data, error } = await query.order('created_at', { ascending: false });
      if (error) throw error;

      return data as Product[];
    } catch (error) {
      console.error('Error fetching products:', error);
      throw error;
    }
  },

  // Get a single product by ID
  async getProduct(id: string) {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('products')
        .select('*, catalogs(*)')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data as Product;
    } catch (error) {
      console.error('Error fetching product:', error);
      throw error;
    }
  },

  // Submit a customer lead/inquiry (contact form)
  async submitLead(name: string, email: string, phone: string, message: string) {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('leads')
        .insert({ name, email, phone, message })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error submitting lead:', error);
      throw error;
    }
  }
};
