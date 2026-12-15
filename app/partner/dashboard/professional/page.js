'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BedDouble,
  Bell,
  Building2,
  LogOut,
  PawPrint,
  Plus,
  QrCode,
  RefreshCw,
  Scissors,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useProviderAuth } from '@/context/ProviderAuthContext';

const API_BASE = 'https://api.doorstephub.com/v1/dhubApi/service-provider/unified';

const VERTICAL_META = {
  elder_care: {
    label: 'Old Age Homes & Elder Care',
    icon: ShieldCheck,
    nav: ['Overview', 'Rooms & Beds', 'Enquiries', 'Visits', 'Admissions', 'Residents', 'Billing & Receipts', 'Grow My Business', 'Subscription'],
  },
  pg_hostels: {
    label: 'PG & Hostels',
    icon: BedDouble,
    nav: ['Overview', 'Rooms & Beds', 'Tenants', 'Monthly Rent & Dues', 'Complaints & Notice', 'Grow My Business', 'Subscription'],
  },
  unisex_salons: {
    label: 'Unisex Salons',
    icon: Scissors,
    nav: ['Overview', 'Service Catalogue', 'Staff & Shifts', 'Appointments & Walk-ins', 'Billing & Packages', 'Grow My Business', 'Subscription'],
  },
  pet_care: {
    label: 'Pet Care & Salons',
    icon: PawPrint,
    nav: ['Overview', 'Grooming & Boarding', 'Pet Profiles', 'Appointments & Check-in', 'Billing & History', 'Grow My Business', 'Subscription'],
  },
  religious_services: {
    label: 'Religious Services',
    icon: Sparkles,
    nav: ['Overview', 'Pooja Packages', 'Availability & Travel', 'Ceremony Requests', 'Receipts & Reviews', 'Grow My Business', 'Subscription'],
  },
};

export default function ProfessionalPartnerWebDashboard() {
  const { provider, token, logout } = useProviderAuth();
  const [businesses, setBusinesses] = useState([]);
  const [selectedProviderId, setSelectedProviderId] = useState('');
  const [activeTab, setActiveTab] = useState('Overview');
  const [loading, setLoading] = useState(false);
  const [bizLoading, setBizLoading] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);
  const [tasksData, setTasksData] = useState([]);
  const [subscriptionData, setSubscriptionData] = useState(null);
  const [growthData, setGrowthData] = useState(null);
  const [actionMsg, setActionMsg] = useState('');

  // PG Interactive Form States
  const [pgRoomNo, setPgRoomNo] = useState('');
  const [pgBeds, setPgBeds] = useState('2');
  const [pgActualRent, setPgActualRent] = useState('10000');
  const [pgOfferRent, setPgOfferRent] = useState('8500');
  const [pgTenantName, setPgTenantName] = useState('');
  const [pgTenantPhone, setPgTenantPhone] = useState('');
  const [pgTenantRoomId, setPgTenantRoomId] = useState('');
  const [pgTenantDeposit, setPgTenantDeposit] = useState('15000');

  // Salon / Pet / Religious Form States
  const [itemTitle, setItemTitle] = useState('');
  const [itemPrice, setItemPrice] = useState('500');
  const [secondaryName, setSecondaryName] = useState('');

  const activeBusiness = useMemo(() => {
    if (!businesses.length) return null;
    return businesses.find((b) => b.providerId === selectedProviderId) || businesses[0];
  }, [businesses, selectedProviderId]);

  const verticalKey = activeBusiness?.verticalKey || 'elder_care';
  const meta = VERTICAL_META[verticalKey] || VERTICAL_META.elder_care;
  const VerticalIcon = meta.icon;

  const fetchAuthorizedBusinesses = useCallback(async () => {
    if (!token) {
      setBusinesses([]);
      return;
    }
    setBizLoading(true);
    try {
      const res = await fetch(`${API_BASE}/my-businesses`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json().catch(() => null);
      const list = json?.success && Array.isArray(json?.data?.businesses) ? json.data.businesses : [];
      setBusinesses(list);
      if (list.length && !list.some((b) => b.providerId === selectedProviderId)) {
        setSelectedProviderId(list[0].providerId);
      }
    } catch {
      setBusinesses([]);
    } finally {
      setBizLoading(false);
    }
  }, [token, selectedProviderId]);

  useEffect(() => {
    fetchAuthorizedBusinesses();
  }, [fetchAuthorizedBusinesses]);

  const fetchVerticalData = useCallback(async () => {
    if (!token || !activeBusiness) return;
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const dashEndpoint =
        verticalKey === 'pg_hostels'
          ? `${API_BASE}/pg-hostels/dashboard`
          : verticalKey === 'elder_care'
          ? `${API_BASE}/elder-care/dashboard`
          : verticalKey === 'unisex_salons'
          ? `${API_BASE}/unisex-salons/dashboard`
          : verticalKey === 'pet_care'
          ? `${API_BASE}/pet-care/dashboard`
          : `${API_BASE}/religious-services/dashboard`;

      const [dashRes, tasksRes, subRes, growthRes] = await Promise.all([
        fetch(dashEndpoint, { headers }).then((r) => r.json()).catch(() => null),
        fetch(`${API_BASE}/professional-notifications/tasks/today`, { headers }).then((r) => r.json()).catch(() => null),
        fetch(`${API_BASE}/professional-subscriptions/overview`, { headers }).then((r) => r.json()).catch(() => null),
        fetch(`${API_BASE}/professional-growth/dashboard`, { headers }).then((r) => r.json()).catch(() => null),
      ]);

      setDashboardData(dashRes?.success ? dashRes.data : null);
      setTasksData(tasksRes?.success && Array.isArray(tasksRes?.data?.tasks) ? tasksRes.data.tasks : []);
      setSubscriptionData(subRes?.success ? subRes.data : null);
      setGrowthData(growthRes?.success ? growthRes.data : null);
    } catch {
      setDashboardData(null);
    } finally {
      setLoading(false);
    }
  }, [token, activeBusiness, verticalKey]);

  useEffect(() => {
    fetchVerticalData();
  }, [fetchVerticalData]);

  const callAction = async (path, body, successLabel) => {
    if (!token) return;
    setActionMsg('');
    const res = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => null);
    if (json?.success) {
      setActionMsg(successLabel);
      await fetchVerticalData();
    } else {
      setActionMsg(json?.message || 'Action failed');
    }
    return json;
  };

  const rooms = dashboardData?.rooms || [];
  const tenants = dashboardData?.tenants || [];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Left Desktop Sidebar */}
      <aside className="w-full lg:w-64 lg:shrink-0 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-4 border-b border-slate-200">
          <div className="flex items-center gap-2 text-[#037166] font-bold text-lg">
            <VerticalIcon className="w-5 h-5" />
            <span>Doorstep Hub Partner</span>
          </div>
          <p className="text-xs text-slate-500 mt-1 truncate">
            {activeBusiness?.businessName || provider?.business_name || 'Professional Business Portal'}
          </p>

          <div className="mt-3">
            <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
              Authorised Business
            </label>
            {!token ? (
              <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-2">
                Sign in to access your authorised business workspace.
              </div>
            ) : bizLoading ? (
              <div className="text-xs text-slate-500 py-1.5">Loading authorised businesses…</div>
            ) : businesses.length <= 1 ? (
              <div className="border border-slate-200 rounded-lg px-2.5 py-2 bg-slate-50">
                <div className="text-sm font-semibold text-slate-800 truncate">
                  {activeBusiness?.businessName || 'No active business'}
                </div>
                <div className="text-[11px] text-[#037166] font-medium">
                  {activeBusiness ? `${activeBusiness.verticalLabel} • ${activeBusiness.accessRole}` : 'Account not linked'}
                </div>
              </div>
            ) : (
              <select
                value={activeBusiness?.providerId || ''}
                onChange={(e) => {
                  setSelectedProviderId(e.target.value);
                  setActiveTab('Overview');
                }}
                className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm bg-slate-50 text-slate-800"
              >
                {businesses.map((b) => (
                  <option key={b.providerId} value={b.providerId}>
                    {b.businessName} ({b.verticalLabel})
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {meta.nav.map((item) => (
            <button
              key={item}
              onClick={() => setActiveTab(item)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition ${
                activeTab === item ? 'bg-[#037166] text-white' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {item}
            </button>
          ))}
        </nav>

        <div className="p-3 border-t border-slate-200 space-y-2">
          <Link href="/partner/dashboard" className="block text-center text-xs font-semibold text-[#037166] hover:underline">
            ← Back to Partner Hub
          </Link>
          {logout && (
            <button
              onClick={logout}
              className="w-full flex items-center justify-center gap-2 text-xs font-semibold text-red-600 py-2 rounded-lg hover:bg-red-50"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          )}
        </div>
      </aside>

      {/* Main Desktop Content */}
      <main className="flex-1 min-w-0 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {meta.label} — {activeTab}
            </h1>
            <p className="text-sm text-slate-500">
              Subscription-only (0% commission • Direct partner payments • Synced with Partner Mobile App)
            </p>
          </div>
          <div className="flex items-center gap-2">
            {activeBusiness?.publicSlug && (
              <Link
                href={`/b/${activeBusiness.publicSlug}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50"
              >
                <QrCode className="w-4 h-4 text-[#037166]" />
                Public Profile
              </Link>
            )}
            <button
              onClick={fetchVerticalData}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#037166] text-white text-sm font-semibold hover:bg-[#025a51]"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh Data
            </button>
          </div>
        </div>

        {actionMsg && (
          <div className="mb-4 px-4 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm font-semibold text-[#037166]">
            {actionMsg}
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-xs font-semibold text-slate-500 uppercase">Business Model</div>
            <div className="text-xl font-bold text-[#037166] mt-1">0% Commission</div>
            <div className="text-xs text-slate-500 mt-1">Direct Customer Payments</div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-xs font-semibold text-slate-500 uppercase">Active Inventory</div>
            <div className="text-xl font-bold text-slate-900 mt-1">
              {dashboardData?.totalRooms ?? dashboardData?.totalServices ?? dashboardData?.totalPackages ?? 0} Units
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {dashboardData?.availableBeds ?? dashboardData?.totalBeds ?? 0} Available Capacity
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-xs font-semibold text-slate-500 uppercase">Active Customers / Tenants</div>
            <div className="text-xl font-bold text-slate-900 mt-1">
              {dashboardData?.activeTenants ?? dashboardData?.activeResidents ?? dashboardData?.todayAppointments ?? dashboardData?.registeredPets ?? dashboardData?.upcomingCeremonies ?? 0}
            </div>
            <div className="text-xs text-slate-500 mt-1">Live MongoDB Sync</div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-xs font-semibold text-slate-500 uppercase">QR & Growth Scans</div>
            <div className="text-xl font-bold text-slate-900 mt-1">
              {growthData?.metrics?.qrScans ?? 0}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Subscription: {subscriptionData?.currentPlan?.status || '90-Day Trial Ready'}
            </div>
          </div>
        </div>

        {/* Vertical-Specific Interactive Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#037166]" />
                {activeTab} Workspace
              </h2>
              <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-50 text-[#037166] font-semibold">
                {token ? 'Connected to Production' : 'Guest Preview'}
              </span>
            </div>

            {token && verticalKey === 'pg_hostels' && (
              <div className="space-y-6">
                {/* Add PG Room Form */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    <Plus className="w-4 h-4 text-[#037166]" /> Add PG Room &amp; Beds
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <input value={pgRoomNo} onChange={(e) => setPgRoomNo(e.target.value)} placeholder="Room No (e.g. 201)" className="border rounded-lg px-2.5 py-1.5 text-sm bg-white" />
                    <input value={pgBeds} onChange={(e) => setPgBeds(e.target.value)} placeholder="Beds" type="number" className="border rounded-lg px-2.5 py-1.5 text-sm bg-white" />
                    <input value={pgActualRent} onChange={(e) => setPgActualRent(e.target.value)} placeholder="Actual Rent ₹" type="number" className="border rounded-lg px-2.5 py-1.5 text-sm bg-white" />
                    <input value={pgOfferRent} onChange={(e) => setPgOfferRent(e.target.value)} placeholder="Offer Rent ₹" type="number" className="border rounded-lg px-2.5 py-1.5 text-sm bg-white" />
                  </div>
                  <button
                    onClick={() => callAction('/pg-hostels/rooms', { roomNumber: pgRoomNo || `PG-${Date.now().toString().slice(-3)}`, floor: '1', totalBeds: Number(pgBeds) || 2, ac: true, attachedBathroom: true, actualRent: Number(pgActualRent) || 10000, offerRent: Number(pgOfferRent) || 8500 }, 'PG Room created & synced').then((r) => { if (r?.data?._id) setPgTenantRoomId(r.data._id); })}
                    className="px-4 py-2 rounded-lg bg-[#037166] text-white text-xs font-semibold hover:bg-[#025a51]"
                  >
                    Save PG Room
                  </button>
                </div>

                {/* Rooms Inventory Table */}
                <div>
                  <h3 className="text-sm font-bold text-slate-800 mb-2">Configured PG Rooms ({rooms.length})</h3>
                  {rooms.length === 0 ? (
                    <p className="text-xs text-slate-500">No rooms configured yet. Add your first room above.</p>
                  ) : (
                    <div className="overflow-x-auto border rounded-lg">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-slate-50 text-slate-600">
                          <tr><th className="p-2">Room</th><th className="p-2">Beds</th><th className="p-2">Rent</th><th className="p-2">Discount</th></tr>
                        </thead>
                        <tbody>
                          {rooms.map((r, i) => (
                            <tr key={r._id || i} className="border-t">
                              <td className="p-2 font-semibold">{r.roomNumber}</td>
                              <td className="p-2">{r.beds?.length || r.totalBeds || 0}</td>
                              <td className="p-2">₹{r.offerRent || r.monthlyRent || 0}</td>
                              <td className="p-2 text-[#037166]">{r.discountPercent || 0}% OFF</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Onboard Tenant + Invoice + Move-Out */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="text-sm font-bold text-slate-800">Onboard PG Tenant &amp; Allocate Bed</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input value={pgTenantName} onChange={(e) => setPgTenantName(e.target.value)} placeholder="Tenant Full Name" className="border rounded-lg px-2.5 py-1.5 text-sm bg-white" />
                    <input value={pgTenantPhone} onChange={(e) => setPgTenantPhone(e.target.value)} placeholder="Mobile Number" className="border rounded-lg px-2.5 py-1.5 text-sm bg-white" />
                    <input value={pgTenantDeposit} onChange={(e) => setPgTenantDeposit(e.target.value)} placeholder="Deposit ₹" type="number" className="border rounded-lg px-2.5 py-1.5 text-sm bg-white" />
                  </div>
                  <button
                    onClick={() => {
                      const targetRoom = rooms.find((r) => r._id === pgTenantRoomId) || rooms[0];
                      const availBed = targetRoom?.beds?.find((b) => b.status === 'available') || targetRoom?.beds?.[0];
                      return callAction('/pg-hostels/tenants', {
                        tenantName: pgTenantName || 'Test PG Tenant',
                        phone: pgTenantPhone || '9888877771',
                        roomId: targetRoom?._id,
                        bedId: availBed?._id,
                        monthlyRent: targetRoom?.offerRent || 8500,
                        securityDepositHeld: Number(pgTenantDeposit) || 15000,
                      }, 'Tenant onboarded & bed allocated');
                    }}
                    className="px-4 py-2 rounded-lg bg-[#037166] text-white text-xs font-semibold hover:bg-[#025a51]"
                  >
                    Onboard Tenant
                  </button>
                </div>

                {/* Tenants List with Invoice & Move-Out Actions */}
                {tenants.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-slate-800">Tenants &amp; Rent Actions ({tenants.length})</h3>
                    {tenants.map((t) => (
                      <div key={t._id} className="p-3 border rounded-lg flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div>
                          <div className="font-bold text-slate-900">{t.tenantName} ({t.status})</div>
                          <div className="text-slate-500">Rent ₹{t.monthlyRent} • Deposit ₹{t.securityDepositHeld || 0}</div>
                        </div>
                        {t.status !== 'moved_out' && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => callAction(`/pg-hostels/tenants/${t._id}/invoices`, { billingMonth: '2026-12', electricityCharges: 800, foodCharges: 2500 }, 'Rent + Electricity invoice generated')}
                              className="px-3 py-1.5 rounded bg-emerald-50 text-[#037166] font-semibold border border-emerald-200"
                            >
                              Generate Invoice
                            </button>
                            <button
                              onClick={() => callAction(`/pg-hostels/tenants/${t._id}/move-out`, { deductions: 1500 }, 'Move-out & deposit settled')}
                              className="px-3 py-1.5 rounded bg-red-50 text-red-700 font-semibold border border-red-200"
                            >
                              Move-Out &amp; Settle
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {token && (verticalKey === 'unisex_salons' || verticalKey === 'pet_care' || verticalKey === 'religious_services') && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="text-sm font-bold text-slate-800">
                  {verticalKey === 'unisex_salons' && 'Quick Add Salon Service & Appointment'}
                  {verticalKey === 'pet_care' && 'Quick Register Pet Profile (Strictly Isolated)'}
                  {verticalKey === 'religious_services' && 'Quick Add Pooja Package'}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input value={itemTitle} onChange={(e) => setItemTitle(e.target.value)} placeholder={verticalKey === 'pet_care' ? 'Pet Name' : verticalKey === 'religious_services' ? 'Pooja Name' : 'Service Name'} className="border rounded-lg px-2.5 py-1.5 text-sm bg-white" />
                  <input value={secondaryName} onChange={(e) => setSecondaryName(e.target.value)} placeholder={verticalKey === 'pet_care' ? 'Owner Name' : 'Category / Price ₹'} className="border rounded-lg px-2.5 py-1.5 text-sm bg-white" />
                  <input value={itemPrice} onChange={(e) => setItemPrice(e.target.value)} placeholder="Amount ₹" type="number" className="border rounded-lg px-2.5 py-1.5 text-sm bg-white" />
                </div>
                <button
                  onClick={() => {
                    if (verticalKey === 'unisex_salons') return callAction('/unisex-salons/services', { name: itemTitle || 'Signature Haircut', actualPrice: Number(itemPrice) || 500, offerPrice: Number(itemPrice) || 500 }, 'Salon service added');
                    if (verticalKey === 'pet_care') return callAction('/pet-care/profiles', { petName: itemTitle || 'Bruno', ownerName: secondaryName || 'Pet Parent', vaccinated: true }, 'Pet profile created');
                    return callAction('/religious-services/packages', { poojaName: itemTitle || 'Griha Pravesh', dakshinaInr: Number(itemPrice) || 2100 }, 'Pooja package added');
                  }}
                  className="px-4 py-2 rounded-lg bg-[#037166] text-white text-xs font-semibold hover:bg-[#025a51]"
                >
                  Save Record
                </button>
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
              <Bell className="w-4 h-4 text-[#037166]" />
              Today&apos;s Tasks &amp; Alerts
            </h2>
            {tasksData.length === 0 ? (
              <p className="text-sm text-slate-500">No pending follow-ups or overdue alerts for today.</p>
            ) : (
              <ul className="space-y-2.5">
                {tasksData.slice(0, 5).map((t, i) => (
                  <li key={t._id || i} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                    <div className="font-semibold text-slate-800">{t.title || t.message}</div>
                    <div className="text-slate-500 mt-0.5">{t.category || 'Action Item'}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
