'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  Bell,
  Boxes,
  Building2,
  Calendar,
  CreditCard,
  FileSpreadsheet,
  FileText,
  GitBranch,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Receipt,
  Search,
  Settings,
  ShieldCheck,
  Star,
  Users,
  WalletCards,
  X,
} from 'lucide-react';
import { useProviderAuth } from '@/context/ProviderAuthContext';
import { PRO_API_BASE } from '@/lib/proApiBase';

const NAV_LINKS = [
  { href: '/partner/dashboard/professional', label: 'Dashboard & Ops', icon: LayoutDashboard },
  { href: '/partner/dashboard/professional/businesses', label: 'My Businesses', icon: Building2 },
  { href: '/partner/dashboard/professional/customers', label: 'Customers & CRM', icon: Users },
  { href: '/partner/dashboard/professional/enquiries', label: 'Enquiries & Leads', icon: Users },
  { href: '/partner/dashboard/professional/calendar', label: 'Calendar & Bookings', icon: Calendar },
  { href: '/partner/dashboard/professional/services', label: 'Services & Pricing', icon: WalletCards },
  { href: '/partner/dashboard/professional/inventory', label: 'Inventory & Resources', icon: Boxes },
  { href: '/partner/dashboard/professional/quotations', label: 'Quotations', icon: FileSpreadsheet },
  { href: '/partner/dashboard/professional/invoices', label: 'Invoices & Finance', icon: Receipt },
  { href: '/partner/dashboard/professional/expenses', label: 'Expenses', icon: Receipt },
  { href: '/partner/dashboard/professional/documents', label: 'Document Centre', icon: FileText },
  { href: '/partner/dashboard/professional/staff', label: 'Staff & Attendance', icon: ShieldCheck },
  { href: '/partner/dashboard/professional/branches', label: 'Branches', icon: GitBranch },
  { href: '/partner/dashboard/professional/reviews', label: 'Reviews', icon: Star },
  { href: '/partner/dashboard/professional/growth', label: 'Grow My Business', icon: BarChart3 },
  { href: '/partner/dashboard/professional/subscription', label: 'Subscription & Plans', icon: CreditCard },
  { href: '/partner/dashboard/professional/reports', label: 'Reports & Export', icon: BarChart3 },
  { href: '/partner/dashboard/professional/notifications', label: 'Notifications', icon: Bell },
  { href: '/partner/dashboard/professional/billing-settings', label: 'Billing & Invoice Settings', icon: Settings },
  { href: '/partner/dashboard/professional/profile', label: 'Profile & KYC', icon: ShieldCheck },
  { href: '/partner/dashboard/professional/support', label: 'Support & Tickets', icon: ShieldCheck },
];

export function ProfessionalPortalShell({ title, subtitle, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { token, logout } = useProviderAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [businesses, setBusinesses] = useState([]);
  const [activeToken, setActiveToken] = useState('');
  const [activeBizId, setActiveBizId] = useState('');
  const [globalSearch, setGlobalSearch] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('Main Branch');
  const [branches, setBranches] = useState([]);
  const [activeBranchId, setActiveBranchId] = useState('');

  const effectiveToken =
    activeToken ||
    (typeof window !== 'undefined' ? sessionStorage.getItem('pro_scoped_token') : '') ||
    token;

  const loadBusinesses = useCallback(async () => {
    if (!effectiveToken) return;
    try {
      const [res, brRes] = await Promise.all([
        fetch(`${PRO_API_BASE}/my-businesses`, {
          headers: { Authorization: `Bearer ${effectiveToken}` },
        }),
        fetch(`${PRO_API_BASE}/my-businesses/branches`, {
          headers: { Authorization: `Bearer ${effectiveToken}` },
        }).catch(() => null),
      ]);
      const json = await res.json().catch(() => null);
      const list = json?.data?.businesses || [];
      setBusinesses(list);
      if (list.length && !activeBizId) {
        setActiveBizId(sessionStorage.getItem('pro_active_biz_id') || list[0].providerId);
      }
      if (brRes) {
        const bj = await brRes.json().catch(() => null);
        const brList = bj?.data?.branches || [];
        setBranches(brList);
        if (brList.length) {
          const savedBr = sessionStorage.getItem('pro_active_branch_id') || brList[0].branchId;
          setActiveBranchId(savedBr);
          const found = brList.find((x) => x.branchId === savedBr) || brList[0];
          setSelectedBranch(found.branchName || 'Main Branch');
        }
      }
    } catch {}
  }, [effectiveToken, activeBizId]);

  useEffect(() => {
    loadBusinesses();
  }, [loadBusinesses]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const origFetch = window.fetch.bind(window);
    window.fetch = (input, init = {}) => {
      try {
        const urlStr = typeof input === 'string' ? input : input?.url || '';
        const brId = sessionStorage.getItem('pro_active_branch_id');
        if (brId && urlStr.startsWith(PRO_API_BASE)) {
          const headers = new Headers(init?.headers || (typeof input !== 'string' ? input?.headers : undefined) || {});
          if (!headers.has('x-branch-id')) {
            headers.set('x-branch-id', brId);
          }
          return origFetch(input, { ...init, headers });
        }
      } catch {}
      return origFetch(input, init);
    };
    return () => {
      window.fetch = origFetch;
    };
  }, []);

  const handleSwitchBranch = async (branchId) => {
    if (!effectiveToken || !branchId) return;
    const res = await fetch(`${PRO_API_BASE}/my-businesses/switch-branch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${effectiveToken}` },
      body: JSON.stringify({ branchId }),
    })
      .then((r) => r.json())
      .catch(() => null);
    if (res?.success) {
      sessionStorage.setItem('pro_active_branch_id', branchId);
      setActiveBranchId(branchId);
      const found = branches.find((b) => b.branchId === branchId);
      if (found) setSelectedBranch(found.branchName || 'Main Branch');
      window.location.reload();
    }
  };

  const activeBiz = businesses.find((b) => b.providerId === activeBizId) || businesses[0] || null;

  const handleSwitch = async (providerId) => {
    if (!effectiveToken || !providerId) return;
    const res = await fetch(`${PRO_API_BASE}/my-businesses/switch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${effectiveToken}` },
      body: JSON.stringify({ providerId }),
    })
      .then((r) => r.json())
      .catch(() => null);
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

        <nav className="space-y-1 max-h-[65vh] overflow-y-auto pr-1">
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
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
            sessionStorage.removeItem('pro_active_branch_id');
            logout?.();
          }}
          className="mt-4 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100"
        >
          <LogOut className="w-4 h-4" />
          {!collapsed && <span>Logout</span>}
        </button>
      </aside>

      <div className="flex-1 min-w-0 space-y-5">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#037166] text-white font-bold flex items-center justify-center text-sm shrink-0">
              {(activeBiz?.businessName || 'DH').slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-[#037166] uppercase tracking-wide truncate">
                {activeBiz?.businessName || 'Professional Partner'} • {activeBiz?.verticalLabel || 'SaaS Workspace'}
              </div>
              <h1 className="text-lg font-bold text-slate-900 truncate">{title}</h1>
              {subtitle && <p className="text-xs text-slate-500 truncate">{subtitle}</p>}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && globalSearch.trim()) {
                    router.push(`/partner/dashboard/professional/customers?q=${encodeURIComponent(globalSearch.trim())}`);
                  }
                }}
                placeholder="Search customers, invoices..."
                className="pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-slate-50 w-44"
              />
            </div>
            <select
              value={activeBranchId || selectedBranch}
              onChange={(e) => {
                if (branches.length > 0) handleSwitchBranch(e.target.value);
                else setSelectedBranch(e.target.value);
              }}
              aria-label="Active Branch"
              className="border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-50 max-w-[210px]"
            >
              {branches.length > 0 ? (
                branches.map((b) => (
                  <option key={b.branchId} value={b.branchId}>
                    {b.branchName} ({b.branchCode})
                  </option>
                ))
              ) : (
                <option value="Main Branch">Main Branch</option>
              )}
            </select>
            <Link
              href="/partner/dashboard/professional/invoices"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#037166] text-white"
            >
              <Plus className="w-3.5 h-3.5" /> Quick Invoice
            </Link>
            <Link
              href="/partner/dashboard/professional/notifications"
              className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
            </Link>
            <Link
              href="/partner/dashboard/professional/subscription"
              className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200"
            >
              {activeBiz?.subscriptionStatus || 'Trial Eligible'}
            </Link>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
