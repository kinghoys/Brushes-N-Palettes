import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import LeadsClient from './LeadsClient';

export const dynamic = 'force-dynamic';

export default async function AdminLeadsPage() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  // Fetch all leads
  const { data: dbLeads } = await supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false });

  const leads = dbLeads || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-serif font-bold text-primary">Inquiries inbox</h1>
        <p className="text-sm text-gray-500">Review customer messages and website leads</p>
      </div>

      <LeadsClient initialLeads={leads} />
    </div>
  );
}
