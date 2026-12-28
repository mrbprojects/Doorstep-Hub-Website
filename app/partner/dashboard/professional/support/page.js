'use client';

import { useCallback, useEffect, useState } from 'react';
import { HelpCircle, MessageSquare, Phone, Plus, RefreshCw, Send } from 'lucide-react';
import { useProviderAuth } from '@/context/ProviderAuthContext';
import { getProToken, PRO_API_BASE } from '@/lib/proApiBase';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import {
  DetailDrawer,
  EmptyState,
  LoadingSkeleton,
  SectionCard,
  StatusBadge,
} from '@/components/partner/PartnerDesignSystem';

export default function PartnerSupportSettingsPage() {
  const { token } = useProviderAuth();
  const effectiveToken = getProToken(token);
  const supportBase = PRO_API_BASE.replace('/unified', '/support-ticket');

  const [tickets, setTickets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subject, setSubject] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replyText, setReplyText] = useState('');

  const load = useCallback(async () => {
    if (!effectiveToken) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${effectiveToken}` };
      const [tRes, cRes] = await Promise.all([
        fetch(`${supportBase}/all-tickets`, { headers }).then((r) => r.json()).catch(() => null),
        fetch(`${supportBase}/case-categories`, { headers }).then((r) => r.json()).catch(() => null),
      ]);
      const tList = tRes?.data || tRes?.tickets || [];
      setTickets(Array.isArray(tList) ? tList : []);
      const cList = cRes?.data || cRes?.categories || [];
      setCategories(Array.isArray(cList) ? cList : []);
      if (Array.isArray(cList) && cList[0]?._id && !categoryId) setCategoryId(cList[0]._id);
    } finally {
      setLoading(false);
    }
  }, [effectiveToken, supportBase, categoryId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleRaiseTicket = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim() || !effectiveToken) return;
    setSubmitting(true);
    setMsg('');
    try {
      const fd = new FormData();
      fd.append('title', subject.trim());
      fd.append('subject', subject.trim());
      fd.append('description', description.trim());
      if (categoryId) fd.append('caseCategoryId', categoryId);

      const res = await fetch(`${supportBase}/raiseTicket`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${effectiveToken}` },
        body: fd,
      }).then((r) => r.json()).catch(() => null);
      setMsg(res?.message || (res?.success ? 'Support ticket submitted.' : 'Unable to submit ticket.'));
      if (res?.success) {
        setSubject('');
        setDescription('');
        load();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedTicket?._id) return;
    const res = await fetch(`${supportBase}/ticket/${selectedTicket._id}/reply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${effectiveToken}` },
      body: JSON.stringify({ message: replyText.trim() }),
    }).then((r) => r.json()).catch(() => null);
    setMsg(res?.message || 'Reply sent.');
    setReplyText('');
    setSelectedTicket(null);
    load();
  };

  const handleCloseTicket = async (ticketId) => {
    const res = await fetch(`${supportBase}/ticket/${ticketId}/close`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${effectiveToken}` },
    }).then((r) => r.json()).catch(() => null);
    setMsg(res?.message || 'Ticket closed.');
    setSelectedTicket(null);
    load();
  };

  return (
    <ProfessionalPortalShell title="Help, Support & Account Settings" subtitle="Raise support tickets, track resolutions & review partner account settings">
      {msg && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-[8px] px-4 py-2.5 text-xs font-semibold text-[#15803D] flex items-center justify-between">
          <span>{msg}</span>
          <button type="button" onClick={() => setMsg('')} className="underline">Close</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <SectionCard title="Create Support Ticket" subtitle="Direct assistance for KYC, billing, or operations" className="lg:col-span-2">
          <form onSubmit={handleRaiseTicket} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#172B3A] mb-1">Category</label>
                <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs bg-white">
                  {categories.length > 0 ? categories.map((c) => (
                    <option key={c._id} value={c._id}>{c.name || c.title}</option>
                  )) : (
                    <option value="">General Support</option>
                  )}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#172B3A] mb-1">Subject *</label>
                <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Brief summary of your issue" required className="w-full border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#172B3A] mb-1">Description *</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="Describe the details, booking/invoice reference, or request..." required className="w-full border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
            </div>
            <button type="submit" disabled={submitting} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] bg-[#037166] text-white text-xs font-semibold hover:bg-[#005A52] disabled:opacity-50">
              <Plus className="w-3.5 h-3.5" /> {submitting ? 'Submitting...' : 'Submit Support Ticket'}
            </button>
          </form>
        </SectionCard>

        <SectionCard title="Partner Helpline & Account" subtitle="0% Commission • Direct Collections">
          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-[8px] bg-[#F5F7FA] border border-[#E2E8F0] flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#037166] shrink-0" />
              <div>
                <div className="font-bold text-[#172B3A]">Doorstep Hub Helpline</div>
                <div className="text-[#037166] font-semibold">+91 88866 88666</div>
              </div>
            </div>
            <div className="p-3 rounded-[8px] bg-[#F5F7FA] border border-[#E2E8F0] space-y-1">
              <div className="font-bold text-[#172B3A] flex items-center gap-1.5"><HelpCircle className="w-4 h-4 text-[#037166]" /> Commercial Model</div>
              <div className="text-[#64748B]">Subscription-only partner software. Customers pay you directly with ₹0 Doorstep Hub booking commission.</div>
            </div>
          </div>
        </SectionCard>
      </div>

      <SectionCard
        title={`Support Tickets (${tickets.length})`}
        action={
          <button type="button" onClick={load} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-[#E2E8F0] text-xs font-semibold">
            <RefreshCw className="w-3.5 h-3.5 text-[#037166]" /> Refresh
          </button>
        }
      >
        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : tickets.length === 0 ? (
          <EmptyState title="No support tickets" description="Submitted partner support tickets will appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F5F7FA] text-[#64748B] border-b border-[#E2E8F0]">
                <tr>
                  <th className="p-2.5">Reference</th>
                  <th className="p-2.5">Subject</th>
                  <th className="p-2.5">Status</th>
                  <th className="p-2.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {tickets.map((t, i) => (
                  <tr key={t._id || i} className="hover:bg-slate-50">
                    <td className="p-2.5 font-mono text-[11px] text-[#64748B]">{t.ticketNumber || String(t._id || '').slice(-8)}</td>
                    <td className="p-2.5 font-semibold text-[#172B3A]">{t.title || t.subject || 'Support Ticket'}</td>
                    <td className="p-2.5"><StatusBadge status={t.status || 'open'} /></td>
                    <td className="p-2.5">
                      <button type="button" onClick={() => setSelectedTicket(t)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] border border-[#E2E8F0] text-xs font-semibold text-[#037166] hover:bg-slate-50">
                        <MessageSquare className="w-3 h-3" /> View / Reply
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      <DetailDrawer
        open={Boolean(selectedTicket)}
        title={selectedTicket?.title || selectedTicket?.subject || 'Ticket Details'}
        subtitle={`Status: ${selectedTicket?.status || 'open'}`}
        onClose={() => setSelectedTicket(null)}
      >
        {selectedTicket && (
          <div className="space-y-4 text-xs">
            <div className="p-3 rounded-[8px] bg-[#F5F7FA] border border-[#E2E8F0]">
              <div className="font-semibold text-[#172B3A] mb-1">Description</div>
              <p className="text-[#64748B]">{selectedTicket.description || '—'}</p>
            </div>
            <form onSubmit={handleReply} className="space-y-2">
              <label className="font-semibold text-[#172B3A] block">Add Reply</label>
              <textarea value={replyText} onChange={(e) => setReplyText(e.target.value)} rows={3} placeholder="Write a reply..." className="w-full border border-[#E2E8F0] rounded-[6px] p-2.5 text-xs" />
              <div className="flex gap-2">
                <button type="submit" className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[6px] bg-[#037166] text-white font-semibold">
                  <Send className="w-3.5 h-3.5" /> Send Reply
                </button>
                {selectedTicket.status !== 'closed' && (
                  <button type="button" onClick={() => handleCloseTicket(selectedTicket._id)} className="px-3 py-1.5 rounded-[6px] border border-red-200 text-[#DC2626] font-semibold">
                    Close Ticket
                  </button>
                )}
              </div>
            </form>
          </div>
        )}
      </DetailDrawer>
    </ProfessionalPortalShell>
  );
}
