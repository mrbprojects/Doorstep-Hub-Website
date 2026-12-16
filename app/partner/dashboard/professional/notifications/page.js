'use client';

import { useEffect, useState } from 'react';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import { useProviderAuth } from '@/context/ProviderAuthContext';

const API_BASE = 'https://api.doorstephub.com/v1/dhubApi/service-provider/unified';

export default function PartnerNotificationsPage() {
  const { token } = useProviderAuth();
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    const t = (typeof window !== 'undefined' ? sessionStorage.getItem('pro_scoped_token') : '') || token;
    if (!t) return;
    fetch(`${API_BASE}/professional-notifications/tasks/today`, { headers: { Authorization: `Bearer ${t}` } })
      .then((r) => r.json())
      .then((j) => setTasks(j?.data?.tasks || []))
      .catch(() => {});
  }, [token]);

  return (
    <ProfessionalPortalShell title="Notifications & Renewal Reminders" subtitle="Today's operational tasks, follow-ups & subscription alerts">
      <div className="bg-white border border-slate-200 rounded-2xl p-5">
        {tasks.length === 0 ? (
          <p className="text-xs text-slate-500">No pending alerts or reminders today.</p>
        ) : (
          <ul className="space-y-2 text-xs">
            {tasks.map((t, i) => (
              <li key={t._id || i} className="p-3 border rounded-xl">
                <div className="font-bold text-slate-900">{t.title || t.message}</div>
                <div className="text-slate-500 mt-0.5">{t.category || 'Alert'}</div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </ProfessionalPortalShell>
  );
}
