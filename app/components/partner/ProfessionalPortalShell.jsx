'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  Building2,
  CreditCard,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Menu,
  Receipt,
  ShieldCheck,
  Users,
  WalletCards,
  X,
} from 'lucide-react';
import { useProviderAuth } from '@/context/ProviderAuthContext';

const API_BASE = 'https://api.doorstephub.com/v1/dhubApi/service-provider/unified';

const NAV_LINKS = [
  { href: '/partner/dashboard/professional', label: 'Overview & Ops', icon: LayoutDashboard },
  { href: '/partner/dashboard/professional/businesses', label: 'My Businesses', icon: Building2 },
  { href: '/partner/dashboard/professional/profile', label: 'Profile & KYC', icon: ShieldCheck },
  { href: '/partner/dashboard/professional/services', label: 'Services & Pricing', icon: WalletCards },
  { href: '/partner/dashboard/professional/customers', label: 'Customers & CRM', icon: Users },
  { href: '/partner/dashboard/professional/enquiries', label: 'Enquiries & Follow-ups', icon: Users },
  { href: '/partner/dashboard/professional/calendar', label: 'Calendar & Bookings', icon: LayoutDashboard },
  { href: '/partner/dashboard/professional/quotations', label: 'Quotations', icon: FileSpreadsheet },
  { href: '/partner/dashboard/professional/invoices', label: 'Invoices & Dues', icon: Receipt },
  { href: '/partner/dashboard/professional/expenses', label: 'Expenses', icon: Receipt },
  { href: '/partner/dashboard/professional/staff', label: 'Staff & Attendance', icon: ShieldCheck },
  { href: '/partner/dashboard/professional/growth', label: 'Grow My Business', icon: BarChart3 },
  { href: '/partner/dashboard/professional/notifications', label: 'Notifications', icon: CreditCard },
  { href: '/partner/dashboard/professional/subscription', label: 'Subscription & Plans', icon: CreditCard },
  { href: '/partner/dashboard/professional/reports', label: 'Reports & Export', icon: BarChart3 },
  { href: '/partner/dashboard/professional/support', label: 'Support & Settings', icon: ShieldCheck },
];

export function ProfessionalPortalShell({ title, subtitle, children }) {
  const pathname = usePathname();
  const { token, logout } = useProviderAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [businesses, setBusinesses] = useState([]);
  const [activeToken, setActiveToken] = useState('');
  const [activeBizId, setActiveBizId] = useState('');

  const effectiveToken = activeToken || (typeof window !== 'undefined' ? sessionStorage.getItem('pro_scoped_token') : '') || token;

  const loadBusinesses = useCallback(async () => {
    if (!effectiveToken) return;
    try {
      const res = await fetch(`${API_BASE}/my-businesses`, { headers: { Authorization: `Bearer ${effectiveToken}` } });
      const json = await res.json().catch(() => null);
      const list = json?.data?.businesses || [];
      setBusinesses(list);
      if (list.length && !activeBizId) {
        setActiveBizId(sessionStorage.getItem('pro_active_biz_id') || list[0].providerId);
      }
    } catch {}
  }, [effectiveToken, activeBizId]);

  useEffect(() => {
    loadBusinesses();
  }, [loadBusinesses]);

  const handleSwitch = async (providerId) => {
    if (!effectiveToken || !providerId) return;
    const res = await fetch(`${API_BASE}/my-businesses/switch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${effectiveToken}` },
      body: JSON.stringify({ providerId }),
    }).then((r) => r.json()).catch(() => null);
    if (res?.success && res?.data?.token) {
      sessionStorage.setItem('pro_scoped_token', res.data.token);
      sessionStorage.setItem('pro_active_biz_id', providerId);
      setActiveToken(res.data.token);
      setActiveBizId(providerId);
      window.location.reload();
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      <aside className={`${collapsed ? 'lg:w-20' : 'lg:w-64'} shrink-0 bg-white border border-slate-200 rounded-2xl p-4 h-fit transition-all`}>
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
          {!collapsed && (
            <div>
              <div className="text-sm font-bold text-[#037166]">Professional SaaS</div>
              <div className="text-[11px] text-slate-500">0% Commission • Direct Pay</div>
            </div>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200"
            aria-label="Toggle sidebar"
          >
            {collapsed ? <Menu className="w-4 h-4" /> : <X className="w-4 h-4" />}
          </button>
        </div>

        {!collapsed && businesses.length > 0 && (
          <div className="mb-4">
            <label className="text-[10px] font-bold uppercase text-slate-400">Active Business</label>
            <select
              value={activeBizId}
              onChange={(e) => handleSwitch(e.target.value)}
              className="mt-1 w-full border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-800 bg-slate-50"
            >
              {businesses.map((b) => (
                <option key={b.providerId} value={b.providerId}>
                  {b.businessName} ({b.verticalLabel})
                </option>
              ))}
            </select>
          </div>
        )}

        <nav className="space-y-1">
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
                  active ? 'bg-[#037166] text-white' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => {
            sessionStorage.removeItem('pro_scoped_token');
            sessionStorage.removeItem('pro_active_biz_id');
            logout?.();
          }}
          className="mt-4 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100"
        >
          <LogOut className="w-4 h-4" />
          {!collapsed && <span>Logout</span>}
        </button>
      </aside>

      <div className="flex-1 min-w-0 space-y-5">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-semibold text-[#037166] uppercase tracking-wide">
              Partner Portal / {title}
            </div>
            <h1 className="text-xl font-extrabold text-slate-900 mt-0.5">{title}</h1>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full text-xs font-semibold text-[#037166]">
            <WalletCards className="w-4 h-4" /> 90-Day Free Trial • ₹0 Platform Fee
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
