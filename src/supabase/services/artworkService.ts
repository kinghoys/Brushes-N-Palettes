import { createClient } from '@/utils/supabase/client';

export interface Artwork {
  id: string;
  title: string;
  description: string;
  price: number;
  medium: string;
  dimensions: {
    width: number;
    height: number;
    unit: 'in' | 'cm';
  };
  category: string[];
  image_urls: string[];
  status: 'available' | 'sold' | 'reserved';
  created_at: string;
  type: 'original' | 'print';
  print_options?: {
    sizes: Array<{
      dimensions: {
        width: number;
        height: number;
        unit: 'in' | 'cm';
      };
      price: number;
    }>;
    available: boolean;
  };
}

const ARTWORKS_PER_PAGE = 12;

export const artworkService = {
  // Get a paginated list of artworks
  async getArtworks(
    page: number = 0,
    filters?: {
      category?: string;
      type?: 'original' | 'print';
      status?: 'available' | 'sold' | 'reserved';
      minPrice?: number;
      maxPrice?: number;
    },
    sortBy: 'created_at' | 'price' = 'created_at',
    sortOrder: 'asc' | 'desc' = 'desc'
  ) {
    try {
      const supabase = createClient();
      let query = supabase
        .from('artworks')
        .select('*', { count: 'exact' });

      // Apply filters
      if (filters) {
        if (filters.category) {
          query = query.contains('category', [filters.category]);
        }
        if (filters.type) {
          query = query.eq('type', filters.type);
        }
        if (filters.status) {
          query = query.eq('status', filters.status);
        }
        if (filters.minPrice) {
          query = query.gte('price', filters.minPrice);
        }
        if (filters.maxPrice) {
          query = query.lte('price', filters.maxPrice);
        }
      }

      // Apply sorting
      query = query.order(sortBy, { ascending: sortOrder === 'asc' });

      // Apply pagination
      const from = page * ARTWORKS_PER_PAGE;
      const to = from + ARTWORKS_PER_PAGE - 1;
      query = query.range(from, to);

      const { data, error, count } = await query;
      if (error) throw error;

      return {
        artworks: (data || []) as Artwork[],
        totalCount: count || 0,
        hasMore: (data || []).length === ARTWORKS_PER_PAGE
      };
    } catch (error) {
      console.error('Error fetching artworks:', error);
      throw error;
    }
  },

  // Get a single artwork by ID
  async getArtwork(id: string) {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('artworks')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data as Artwork;
    } catch (error) {
      console.error('Error fetching artwork:', error);
      throw error;
    }
  },

  // Create a new artwork
  async createArtwork(artwork: Omit<Artwork, 'id' | 'created_at'>, images: File[]) {
    try {
      const supabase = createClient();

      // Upload images first
      const image_urls = await Promise.all(
        images.map(async (image) => {
          const filePath = `${Date.now()}_${image.name}`;
          const { error: uploadError } = await supabase.storage
            .from('artworks')
            .upload(filePath, image);

          if (uploadError) throw uploadError;

          const { data: { publicUrl } } = supabase.storage
            .from('artworks')
            .getPublicUrl(filePath);

          return publicUrl;
        })
      );

      // Create artwork record in database
      const { data, error } = await supabase
        .from('artworks')
        .insert({
          ...artwork,
          image_urls
        })
        .select()
        .single();

      if (error) throw error;
      return data as Artwork;
    } catch (error) {
      console.error('Error creating artwork:', error);
      throw error;
    }
  },

  // Update an artwork
  async updateArtwork(id: string, updates: Partial<Artwork>, newImages?: File[]) {
    try {
      const supabase = createClient();

      // Upload new images if provided
      let image_urls = updates.image_urls || [];
      if (newImages && newImages.length > 0) {
        const newImageUrls = await Promise.all(
          newImages.map(async (image) => {
            const filePath = `${Date.now()}_${image.name}`;
            const { error: uploadError } = await supabase.storage
              .from('artworks')
              .upload(filePath, image);

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage
              .from('artworks')
              .getPublicUrl(filePath);

            return publicUrl;
          })
        );
        image_urls = [...image_urls, ...newImageUrls];
      }

      const { data, error } = await supabase
        .from('artworks')
        .update({
          ...updates,
          image_urls
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data as Artwork;
    } catch (error) {
      console.error('Error updating artwork:', error);
      throw error;
    }
  },

  // Delete an artwork
  async deleteArtwork(id: string) {
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('artworks')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting artwork:', error);
      throw error;
    }
  }
};
