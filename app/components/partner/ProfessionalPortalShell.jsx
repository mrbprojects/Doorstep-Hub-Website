'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bell,
  ChevronRight,
  GitBranch,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useProviderAuth } from '@/context/ProviderAuthContext';
import { getProToken, PRO_API_BASE, proFetchJson } from '@/lib/proApiBase';
import { getVerticalNavLinks } from './professionalNavConfig';

export function ProfessionalPortalShell({ title, subtitle, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { token, logout } = useProviderAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [businesses, setBusinesses] = useState([]);
  const [branches, setBranches] = useState([]);
  const [activeBizId, setActiveBizId] = useState('');
  const [activeBranchId, setActiveBranchId] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const [subSummary, setSubSummary] = useState(null);
  const [globalSearch, setGlobalSearch] = useState('');
  const [loadError, setLoadError] = useState('');

  const effectiveToken = getProToken(token);

  const loadBusinesses = useCallback(async () => {
    if (!effectiveToken) return;
    setLoadError('');
    try {
      const headers = { Authorization: `Bearer ${effectiveToken}` };
      const [res, brRes, notifRes, subRes] = await Promise.all([
        proFetchJson('/my-businesses', { headers }),
        proFetchJson('/my-businesses/branches', { headers }),
        proFetchJson('/professional-notifications?tab=all&limit=1', { headers }).catch(() => null),
        proFetchJson('/professional-subscriptions/overview', { headers }).catch(() => null),
      ]);
      if (!res?.ok) {
        setLoadError(res?.json?.message || 'Unable to load authorised businesses.');
        return;
      }
      const list = Array.isArray(res?.json?.data?.businesses) ? res.json.data.businesses : [];
      setBusinesses(list);
      const storedId = typeof window !== 'undefined' ? sessionStorage.getItem('pro_active_biz_id') : '';
      const valid = list.find((b) => b.providerId === storedId) || list[0];
      if (valid) {
        setActiveBizId(valid.providerId);
        if (typeof window !== 'undefined') sessionStorage.setItem('pro_active_biz_id', valid.providerId);
      }
      const brList = Array.isArray(brRes?.json?.data?.branches) ? brRes.json.data.branches : [];
      setBranches(brList);
      const storedBranch = typeof window !== 'undefined' ? sessionStorage.getItem('pro_active_branch_id') : '';
      const validBr = brList.find((b) => b.branchId === storedBranch) || brList[0];
      if (validBr) {
        setActiveBranchId(validBr.branchId);
        if (typeof window !== 'undefined') sessionStorage.setItem('pro_active_branch_id', validBr.branchId);
      }
      setUnreadCount(Number(notifRes?.json?.data?.unreadCount || 0));
      setSubSummary(subRes?.json?.data?.subscription || null);
    } catch {
      setLoadError('Network error while loading business context.');
    }
  }, [effectiveToken]);

  useEffect(() => {
    loadBusinesses();
  }, [loadBusinesses]);

  const activeBiz = businesses.find((b) => b.providerId === activeBizId) || businesses[0] || null;
  const navLinks = getVerticalNavLinks(activeBiz?.verticalKey);

  const handleSwitchBusiness = async (providerId) => {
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
      sessionStorage.removeItem('pro_active_branch_id');
      setActiveBizId(providerId);
      window.location.reload();
    }
  };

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
      window.location.reload();
    }
  };

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('pro_scoped_token');
      sessionStorage.removeItem('pro_active_biz_id');
      sessionStorage.removeItem('pro_active_branch_id');
    }
    logout?.();
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = globalSearch.trim();
    if (!q) return;
    router.push(`/partner/dashboard/professional/customers?q=${encodeURIComponent(q)}`);
  };

  const sidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-[#102E2C] text-white">
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/10">
        {(!collapsed || isMobile) && (
          <div className="min-w-0">
            <div className="text-sm font-bold text-white truncate">Doorstep Hub Partner</div>
            <div className="text-[11px] text-emerald-200/80 truncate">
              {activeBiz?.verticalLabel || 'Professional Workspace'}
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={() => (isMobile ? setMobileOpen(false) : setCollapsed((v) => !v))}
          className="p-1.5 rounded-[6px] bg-white/10 text-white hover:bg-white/20"
          aria-label="Toggle sidebar"
        >
          {isMobile ? <X className="w-4 h-4" /> : collapsed ? <Menu className="w-4 h-4" /> : <X className="w-4 h-4" />}
        </button>
      </div>

      {(!collapsed || isMobile) && (
        <div className="px-3 py-3 border-b border-white/10">
          <label className="text-[10px] font-bold uppercase tracking-wider text-emerald-200/70">Authorised Business</label>
          {businesses.length > 1 ? (
            <select
              value={activeBizId}
              onChange={(e) => handleSwitchBusiness(e.target.value)}
              aria-label="Select business"
              className="mt-1 w-full border border-white/15 rounded-[6px] px-2.5 py-1.5 text-xs font-semibold text-white bg-[#005A52]"
            >
              {businesses.map((b) => (
                <option key={b.providerId} value={b.providerId}>
                  {b.businessName} ({b.verticalLabel})
                </option>
              ))}
            </select>
          ) : (
            <div className="mt-1 border border-white/15 rounded-[8px] px-2.5 py-2 bg-white/5">
              <div className="text-xs font-bold text-white truncate">{activeBiz?.businessName || 'No business linked'}</div>
              <div className="text-[11px] text-emerald-200 font-medium truncate">
                {activeBiz ? `${activeBiz.verticalLabel} • ${activeBiz.accessRole || 'Owner'}` : 'Sign in required'}
              </div>
            </div>
          )}
        </div>
      )}

      <nav className="flex-1 p-2.5 space-y-0.5 overflow-y-auto">
        {navLinks.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => isMobile && setMobileOpen(false)}
              title={item.label}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-xs font-semibold transition ${
                active
                  ? 'bg-[#037166] text-white shadow-sm'
                  : 'text-slate-200/90 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-1.5">
        <Link
          href="/partner/dashboard/professional/support"
          className="block text-center text-[11px] font-semibold text-emerald-200/80 hover:text-white py-1"
        >
          Settings &amp; Support
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-[6px] text-xs font-semibold text-red-100 bg-red-600/20 hover:bg-red-600/30 border border-red-400/20"
        >
          <LogOut className="w-3.5 h-3.5" />
          {(!collapsed || isMobile) && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F5F7FA] text-[#172B3A]">
      {/* Desktop Persistent Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-[#102E2C] sticky top-0 h-screen transition-all ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#102E2C]/60" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[#102E2C] h-full shadow-xl">
            {sidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Enterprise Topbar */}
        <header className="sticky top-0 z-30 bg-white border-b border-[#E2E8F0] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-[6px] border border-[#E2E8F0] text-[#172B3A] hover:bg-slate-50"
              aria-label="Open partner menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1 text-[11px] font-medium text-[#64748B] truncate">
                <Link href="/partner/dashboard/professional" className="text-[#037166] font-semibold hover:underline">
                  Partner Portal
                </Link>
                <ChevronRight className="w-3 h-3 shrink-0" />
                <span className="truncate">{activeBiz?.verticalLabel || 'Workspace'}</span>
                <ChevronRight className="w-3 h-3 shrink-0" />
                <span className="truncate text-[#172B3A] font-semibold">{title}</span>
              </div>
              <h1 className="text-[20px] sm:text-[24px] font-bold text-[#172B3A] leading-tight truncate">{title}</h1>
              {subtitle && <p className="text-xs text-[#64748B] truncate">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {branches.length > 0 && (
              <div className="inline-flex items-center gap-1.5 border border-[#E2E8F0] rounded-[6px] px-2 py-1 bg-[#F5F7FA]">
                <GitBranch className="w-3.5 h-3.5 text-[#037166]" />
                <select
                  value={activeBranchId}
                  onChange={(e) => handleSwitchBranch(e.target.value)}
                  aria-label="Select branch"
                  className="text-xs font-semibold text-[#172B3A] bg-transparent focus:outline-none"
                >
                  {branches.map((br) => (
                    <option key={br.branchId} value={br.branchId}>
                      {br.branchName} {br.isMain ? '(Main)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center relative">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search customers..."
                className="pl-8 pr-3 py-1.5 w-44 rounded-[6px] border border-[#E2E8F0] bg-[#F5F7FA] text-xs text-[#172B3A] focus:outline-none focus:border-[#037166]"
              />
            </form>

            {subSummary?.status && (
              <Link
                href="/partner/dashboard/professional/subscription"
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-emerald-200 bg-emerald-50 text-[11px] font-semibold text-[#15803D]"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                {subSummary.status === 'free_trial'
                  ? `Trial (${subSummary.daysRemaining ?? 90}d)`
                  : subSummary.planName || subSummary.status}
              </Link>
            )}

            <Link
              href="/partner/dashboard/professional/notifications"
              className="relative p-2 rounded-[6px] border border-[#E2E8F0] text-[#172B3A] hover:bg-slate-50"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 px-1.5 min-w-[16px] h-4 rounded-full bg-[#DC2626] text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </Link>

            <Link
              href="/partner/dashboard/professional/profile"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[6px] border border-[#E2E8F0] text-xs font-semibold text-[#172B3A] hover:bg-slate-50"
            >
              <User className="w-3.5 h-3.5 text-[#037166]" />
              <span className="hidden sm:inline truncate max-w-[120px]">{activeBiz?.businessName || 'Profile'}</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-red-200 text-xs font-semibold text-[#DC2626] hover:bg-red-50"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        {loadError && (
          <div className="mx-4 sm:mx-6 mt-4 rounded-[8px] border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-[#B45309] flex items-center justify-between gap-2">
            <span>{loadError}</span>
            <Link href="/partner" className="font-bold underline">Sign in</Link>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 space-y-5 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
