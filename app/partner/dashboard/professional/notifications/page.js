'use client';

import { useCallback, useEffect, useState } from 'react';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import { useProviderAuth } from '@/context/ProviderAuthContext';
import { PRO_API_BASE, proFetchJson } from '@/lib/proApiBase';

const API_BASE = PRO_API_BASE;

export default function PartnerNotificationsPage() {
  const { token } = useProviderAuth();
  const [tasks, setTasks] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const getToken = () =>
    (typeof window !== 'undefined' ? sessionStorage.getItem('pro_scoped_token') : '') || token;

  const loadAll = useCallback(async () => {
    const t = getToken();
    if (!t) return;
    const headers = { Authorization: `Bearer ${t}` };
    const [tasksRes, notifRes] = await Promise.all([
      proFetchJson('/professional-notifications/tasks/today', { headers }).catch(() => null),
      proFetchJson('/professional-notifications?tab=all&limit=30', { headers }).catch(() => null),
    ]);
    setTasks(tasksRes?.json?.data?.tasks || []);
    setNotifications(notifRes?.json?.data?.items || []);
    setUnreadCount(notifRes?.json?.data?.unreadCount || 0);
  }, [token]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const markRead = async (id) => {
    const t = getToken();
    if (!t || !id) return;
    await fetch(`${API_BASE}/professional-notifications/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` },
      body: JSON.stringify({ action: 'read' }),
    }).catch(() => {});
    loadAll();
  };

  const markAllRead = async () => {
    const t = getToken();
    if (!t) return;
    await fetch(`${API_BASE}/professional-notifications/mark-all-read`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` },
      body: JSON.stringify({}),
    }).catch(() => {});
    loadAll();
  };

  return (
    <ProfessionalPortalShell title="Notifications & Renewal Reminders" subtitle="Authoritative business notifications, follow-ups & operational tasks">
      <div className="space-y-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Notifications ({unreadCount} unread)</h2>
              <p className="text-xs text-slate-500">Customer requests, acceptances, invoices & alerts</p>
            </div>
            {unreadCount > 0 && (
              <button onClick={markAllRead} className="px-3 py-1.5 rounded-lg bg-[#037166] text-white text-xs font-semibold">
                Mark All Read
              </button>
            )}
          </div>
          {notifications.length === 0 ? (
            <p className="text-xs text-slate-500">No notifications yet.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {notifications.map((n, i) => (
                <li key={n._id || i} className={`p-3 border rounded-xl flex items-start justify-between gap-3 ${n.isRead ? 'bg-white border-slate-200' : 'bg-emerald-50/40 border-emerald-200'}`}>
                  <div>
                    <div className="font-bold text-slate-900">{n.title || 'Update'}</div>
                    <div className="text-slate-600 mt-0.5">{n.body || n.message}</div>
                    <div className="text-[11px] text-slate-400 mt-1">
                      {n.category || 'General'}{n.referenceNumber ? ` • ${n.referenceNumber}` : ''}
                    </div>
                  </div>
                  {!n.isRead && (
                    <button onClick={() => markRead(n._id)} className="shrink-0 px-2.5 py-1 rounded-md border border-[#037166] text-[#037166] font-semibold">
                      Mark Read
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <h2 className="text-sm font-bold text-slate-900 mb-3">Today&apos;s Operational Tasks</h2>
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
      </div>
    </ProfessionalPortalShell>
  );
}
