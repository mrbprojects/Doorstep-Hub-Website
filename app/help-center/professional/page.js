'use client';

import { useEffect, useMemo, useState } from 'react';
import { PRO_API_BASE } from '@/lib/proApiBase';

export default function ProfessionalHelpCenterPage() {
  const [audience, setAudience] = useState('customer');
  const [vertical, setVertical] = useState('all');
  const [search, setSearch] = useState('');
  const [faqs, setFaqs] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch(`${PRO_API_BASE}/public/cms/faqs?audience=${audience}&platform=web`).then((r) => r.json()).catch(() => null),
      fetch(`${PRO_API_BASE}/public/cms/policies?audience=${audience}&platform=web`).then((r) => r.json()).catch(() => null),
    ])
      .then(([fJson, pJson]) => {
        setFaqs(fJson?.data?.items || []);
        setPolicies(pJson?.data?.items || []);
      })
      .finally(() => setLoading(false));
  }, [audience]);

  const filtered = useMemo(() => {
    return faqs.filter((f) => {
      if (vertical !== 'all' && f.verticalKey !== vertical) return false;
      if (search.trim()) {
        const s = search.toLowerCase();
        return String(f.question || '').toLowerCase().includes(s) || String(f.answer || '').toLowerCase().includes(s);
      }
      return true;
    });
  }, [faqs, vertical, search]);

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold text-slate-900">Doorstep Hub Professional Services — Help Centre &amp; Policies</h1>
        <p className="text-sm text-slate-600 mt-1">Searchable FAQs and legal policies across all five professional verticals</p>

        <div className="mt-6 flex flex-wrap gap-3 items-center">
          <button onClick={() => setAudience('customer')} className={`px-4 py-2 rounded-lg text-sm font-semibold ${audience === 'customer' ? 'bg-[#037166] text-white' : 'bg-white border border-slate-300 text-slate-700'}`}>
            Customer FAQs
          </button>
          <button onClick={() => setAudience('partner')} className={`px-4 py-2 rounded-lg text-sm font-semibold ${audience === 'partner' ? 'bg-[#037166] text-white' : 'bg-white border border-slate-300 text-slate-700'}`}>
            Service Partner FAQs
          </button>
          <select value={vertical} onChange={(e) => setVertical(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm">
            <option value="all">All Verticals</option>
            <option value="general">General</option>
            <option value="elder_care">Old Age Homes &amp; Elder Care</option>
            <option value="pg_hostels">PG &amp; Hostels</option>
            <option value="unisex_salons">Unisex Salons</option>
            <option value="pet_care">Pet Care &amp; Salons</option>
            <option value="religious_services">Religious Services</option>
            <option value="platform_billing">Billing &amp; Subscriptions</option>
          </select>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search questions..."
            className="flex-1 min-w-[220px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
          />
        </div>

        <div className="mt-6 space-y-3">
          {loading ? (
            <div className="text-sm text-slate-500">Loading knowledge base...</div>
          ) : (
            filtered.map((f) => (
              <div key={f._id} className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="text-[11px] font-bold uppercase text-[#037166]">{f.verticalKey} • {f.category}</div>
                <div className="text-sm font-bold text-slate-900 mt-1">{f.question}</div>
                <div className="text-sm text-slate-600 mt-1">{f.answer}</div>
              </div>
            ))
          )}
        </div>

        <div className="mt-10">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Legal &amp; Policy Documents</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {policies.map((p) => (
              <div key={p._id} className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="text-[11px] font-bold uppercase text-[#037166]">{p.docKey} • v{p.version}</div>
                <h3 className="text-base font-bold text-slate-900 mt-1">{p.title}</h3>
                <p className="text-xs text-slate-600 mt-1">{p.summary}</p>
                <div className="mt-3 space-y-2">
                  {(p.sections || []).map((s, i) => (
                    <div key={i} className="text-xs text-slate-700">
                      <span className="font-semibold">{s.heading}: </span>
                      <span>{s.body}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
