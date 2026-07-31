'use client';

import { useState } from 'react';
import { FiMail, FiPhone, FiMessageSquare, FiX } from 'react-icons/fi';

interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  created_at: string;
}

export default function LeadsClient({ initialLeads }: { initialLeads: Lead[] }) {
  const [leads] = useState(initialLeads);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  return (
    <div className="space-y-6">
      {/* Leads Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400 font-semibold bg-secondary/20">
                <th className="p-4 pl-6">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Phone</th>
                <th className="p-4">Message</th>
                <th className="p-4">Received On</th>
                <th className="p-4 text-right pr-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {leads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-400">
                    No inquiries received yet.
                  </td>
                </tr>
              ) : (
                leads.map(l => (
                  <tr key={l.id} className="text-primary hover:bg-secondary/10 transition-colors">
                    <td className="p-4 pl-6 font-bold">{l.name}</td>
                    <td className="p-4 text-gray-500 font-medium">{l.email}</td>
                    <td className="p-4 text-gray-500 text-xs font-semibold">{l.phone || '—'}</td>
                    <td className="p-4 text-gray-500 truncate max-w-[200px]">{l.message}</td>
                    <td className="p-4 text-gray-500 text-xs">
                      {new Date(l.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="p-4 text-right pr-6">
                      <button
                        onClick={() => setSelectedLead(l)}
                        className="p-2 bg-secondary text-primary hover:text-accent hover:bg-accent/15 rounded-lg transition-all"
                        title="View Full Inquiry"
                      >
                        <FiMessageSquare size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details Modal */}
      {selectedLead && (
        <div className="fixed inset-0 bg-primary/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 md:p-8 shadow-2xl relative border border-gray-100 max-h-[85vh] overflow-y-auto">
            <button
              onClick={() => setSelectedLead(null)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-primary rounded-full hover:bg-secondary transition-all"
            >
              <FiX size={18} />
            </button>

            <h2 className="font-serif text-xl font-bold text-primary mb-6">
              Customer Inquiry
            </h2>

            <div className="space-y-6 text-sm">
              <div className="flex justify-between border-b pb-3">
                <span className="text-gray-400">Received On:</span>
                <span className="font-semibold text-primary">
                  {new Date(selectedLead.created_at).toLocaleString('en-IN', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: 'numeric',
                    minute: 'numeric',
                  })}
                </span>
              </div>

              {/* Customer Contact Details */}
              <div className="bg-secondary/40 border border-gray-150 p-4 rounded-xl space-y-2">
                <p className="font-bold text-primary text-base">{selectedLead.name}</p>
                <div className="flex items-center gap-2 text-gray-600 text-xs">
                  <FiMail className="text-accent" />
                  <a href={`mailto:${selectedLead.email}`} className="hover:underline hover:text-accent">
                    {selectedLead.email}
                  </a>
                </div>
                {selectedLead.phone && (
                  <div className="flex items-center gap-2 text-gray-600 text-xs">
                    <FiPhone className="text-accent" />
                    <a href={`tel:${selectedLead.phone}`} className="hover:underline hover:text-accent">
                      {selectedLead.phone}
                    </a>
                  </div>
                )}
              </div>

              {/* Message */}
              <div>
                <h4 className="font-serif font-bold text-primary mb-2">Message Content</h4>
                <div className="bg-secondary/40 border border-gray-150 p-4 rounded-xl">
                  <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                    {selectedLead.message}
                  </p>
                </div>
              </div>

              {/* Reply Actions */}
              <div className="pt-4 flex gap-3 border-t">
                <a
                  href={`mailto:${selectedLead.email}?subject=Regarding your Brushes and Palettes Inquiry`}
                  className="flex-1 bg-accent hover:bg-primary text-white font-bold py-3 rounded-full text-center transition-all shadow flex items-center justify-center gap-2"
                >
                  <FiMail />
                  Reply via Email
                </a>
                {selectedLead.phone && (
                  <a
                    href={`https://wa.me/${selectedLead.phone.startsWith('+') ? selectedLead.phone : '+91' + selectedLead.phone}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-full text-center transition-all shadow flex items-center justify-center gap-2"
                  >
                    💬
                    Reply via WhatsApp
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
