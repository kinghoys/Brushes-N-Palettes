import { createClient } from '@/utils/supabase/client';

export interface CommissionRequest {
  id: string;
  client_id: string;
  client_name: string;
  client_email: string;
  type: string;
  size: string;
  budget: string;
  description: string;
  reference_images: string[];
  status: 'pending' | 'approved' | 'in-progress' | 'completed' | 'rejected';
  created_at: string;
  updated_at: string;
  admin_notes?: string;
  quote?: {
    amount: number;
    timeframe: string;
    details: string;
  };
}

export const commissionService = {
  // Submit a new commission request
  async submitRequest(
    request: Omit<CommissionRequest, 'id' | 'status' | 'created_at' | 'updated_at'>,
    referenceFiles?: File[]
  ) {
    try {
      const supabase = createClient();

      // Upload reference images if provided
      const reference_images = referenceFiles ? await Promise.all(
        referenceFiles.map(async (file) => {
          const filePath = `${Date.now()}_${file.name}`;
          const { error: uploadError } = await supabase.storage
            .from('commission-references')
            .upload(filePath, file);

          if (uploadError) throw uploadError;

          const { data: { publicUrl } } = supabase.storage
            .from('commission-references')
            .getPublicUrl(filePath);

          return publicUrl;
        })
      ) : [];

      // Create commission request record in database
      const { data, error } = await supabase
        .from('commissions')
        .insert({
          ...request,
          reference_images,
          status: 'pending'
        })
        .select()
        .single();

      if (error) throw error;
      return data as CommissionRequest;
    } catch (error) {
      console.error('Error submitting commission request:', error);
      throw error;
    }
  },

  // Get all commission requests for a client
  async getClientRequests(clientId: string) {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('commissions')
        .select('*')
        .eq('client_id', clientId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as CommissionRequest[];
    } catch (error) {
      console.error('Error fetching client commission requests:', error);
      throw error;
    }
  },

  // Get a single commission request
  async getRequest(id: string) {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('commissions')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data as CommissionRequest;
    } catch (error) {
      console.error('Error fetching commission request:', error);
      throw error;
    }
  },

  // Update a commission request status
  async updateRequestStatus(
    id: string,
    status: CommissionRequest['status'],
    adminNotes?: string,
    quote?: CommissionRequest['quote']
  ) {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('commissions')
        .update({
          status,
          ...(adminNotes && { admin_notes: adminNotes }),
          ...(quote && { quote }),
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data as CommissionRequest;
    } catch (error) {
      console.error('Error updating commission request:', error);
      throw error;
    }
  },

  // Get all commission requests (admin only)
  async getAllRequests(status?: CommissionRequest['status']) {
    try {
      const supabase = createClient();
      let query = supabase
        .from('commissions')
        .select('*');

      if (status) {
        query = query.eq('status', status);
      }

      query = query.order('created_at', { ascending: false });

      const { data, error } = await query;
      if (error) throw error;

      return data as CommissionRequest[];
    } catch (error) {
      console.error('Error fetching all commission requests:', error);
      throw error;
    }
  }
};
