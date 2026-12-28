'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Bell, CheckCircle2, QrCode, RefreshCw, ShieldCheck } from 'lucide-react';
import { useProviderAuth } from '@/context/ProviderAuthContext';
import { getProToken, proFetchJson } from '@/lib/proApiBase';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import { SUPPORTED_VERTICALS } from '@/components/partner/professionalNavConfig';
import {
  ErrorState,
  LoadingSkeleton,
  SectionCard,
  StatusBadge,
} from '@/components/partner/PartnerDesignSystem';
import { ElderCareDashboard } from '@/components/partner/dashboards/ElderCareDashboard';
import { PgHostelsDashboard } from '@/components/partner/dashboards/PgHostelsDashboard';
import { UnisexSalonsDashboard } from '@/components/partner/dashboards/UnisexSalonsDashboard';
import { PetCareDashboard } from '@/components/partner/dashboards/PetCareDashboard';
import { ReligiousServicesDashboard } from '@/components/partner/dashboards/ReligiousServicesDashboard';

export default function ProfessionalPartnerWebDashboard() {
  const { token } = useProviderAuth();
  const [businesses, setBusinesses] = useState([]);
  const [selectedProviderId, setSelectedProviderId] = useState('');
  const [loading, setLoading] = useState(false);
  const [bizLoading, setBizLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [dashboardData, setDashboardData] = useState(null);
  const [tasksData, setTasksData] = useState([]);
  const [subscriptionData, setSubscriptionData] = useState(null);
  const [readinessData, setReadinessData] = useState(null);
  const [actionMsg, setActionMsg] = useState('');

  const effectiveToken = getProToken(token);

  const fetchAuthorizedBusinesses = useCallback(async () => {
    if (!effectiveToken) return;
    setBizLoading(true);
    try {
      const res = await proFetchJson('/my-businesses', {
        headers: { Authorization: `Bearer ${effectiveToken}` },
      });
      const list = res?.json?.success && Array.isArray(res?.json?.data?.businesses)
        ? res.json.data.businesses
        : [];
      setBusinesses(list);
      const storedId = typeof window !== 'undefined' ? sessionStorage.getItem('pro_active_biz_id') : '';
      const chosen = list.find((b) => b.providerId === storedId) || list[0];
      if (chosen) setSelectedProviderId(chosen.providerId);
    } catch {
      setBusinesses([]);
    } finally {
      setBizLoading(false);
    }
  }, [effectiveToken]);

  useEffect(() => {
    fetchAuthorizedBusinesses();
  }, [fetchAuthorizedBusinesses]);

  const activeBusiness = useMemo(() => {
    if (!businesses.length) return null;
    return businesses.find((b) => b.providerId === selectedProviderId) || businesses[0];
  }, [businesses, selectedProviderId]);

  const verticalKey = activeBusiness?.verticalKey || '';
  const verticalMeta = SUPPORTED_VERTICALS[verticalKey] || null;

  const fetchVerticalData = useCallback(async () => {
    if (!effectiveToken || !activeBusiness || !verticalMeta) return;
    setLoading(true);
    setApiError('');
    try {
      const headers = { Authorization: `Bearer ${effectiveToken}` };
      const [dashRes, tasksRes, subRes, readinessRes] = await Promise.all([
        proFetchJson(verticalMeta.dashboardEndpoint, { headers }),
        proFetchJson('/professional-notifications/tasks/today', { headers }),
        proFetchJson('/professional-subscriptions/overview', { headers }),
        proFetchJson('/professional-growth/readiness', { headers }),
      ]);
      if (!dashRes?.ok) {
        setApiError(dashRes?.json?.message || 'Unable to load vertical workspace data.');
      } else {
        setDashboardData(dashRes?.json?.data || {});
      }
      setTasksData(Array.isArray(tasksRes?.json?.data?.tasks) ? tasksRes.json.data.tasks : []);
      setSubscriptionData(subRes?.json?.data || null);
      setReadinessData(readinessRes?.json?.data || null);
    } catch {
      setApiError('Network error while loading vertical workspace.');
    } finally {
      setLoading(false);
    }
  }, [effectiveToken, activeBusiness, verticalMeta]);

  useEffect(() => {
    fetchVerticalData();
  }, [fetchVerticalData]);

  const sub = subscriptionData?.subscription || null;
  const readinessScore = Number(readinessData?.score ?? readinessData?.readinessScore ?? 0);
  const publicSlug = readinessData?.publicSlug || activeBusiness?.publicSlug || '';

  return (
    <ProfessionalPortalShell
      title={verticalMeta ? `${verticalMeta.label} Dashboard` : 'Professional Partner Overview'}
      subtitle={activeBusiness ? `${activeBusiness.businessName} • 0% Booking Commission • Direct Partner Collections` : 'Sign in to access your authorised business workspace'}
    >
      {actionMsg && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-[8px] px-4 py-2.5 text-xs font-semibold text-[#15803D] flex items-center justify-between gap-2">
          <span>{actionMsg}</span>
          <button type="button" onClick={() => setActionMsg('')} className="underline text-[11px]">Dismiss</button>
        </div>
      )}

      {apiError && <ErrorState message={apiError} onRetry={fetchVerticalData} />}

      {/* Readiness & Subscription Strip */}
      {activeBusiness && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <SectionCard
            title="Profile & Publication Readiness"
            subtitle={readinessScore >= 80 ? 'Eligible for customer discovery' : 'Complete remaining setup steps'}
            action={
              <button
                type="button"
                onClick={fetchVerticalData}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-[#E2E8F0] text-xs font-semibold text-[#172B3A] hover:bg-slate-50"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#037166]" /> Refresh
              </button>
            }
            className="lg:col-span-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xl font-bold text-[#172B3A]">{readinessScore}/100</div>
                <div className="text-xs text-[#64748B] mt-0.5">
                  KYC: <StatusBadge status={activeBusiness.kycStatus || 'pending'} /> &nbsp; Status: <StatusBadge status={activeBusiness.status || 'active'} />
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href="/partner/dashboard/professional/profile" className="px-3 py-1.5 rounded-[6px] bg-[#037166] text-white text-xs font-semibold hover:bg-[#005A52]">
                  Edit Profile
                </Link>
                <Link href="/partner/dashboard/professional/kyc" className="px-3 py-1.5 rounded-[6px] border border-[#E2E8F0] text-xs font-semibold text-[#172B3A] hover:bg-slate-50">
                  KYC Docs
                </Link>
                <Link href="/partner/dashboard/professional/services" className="px-3 py-1.5 rounded-[6px] border border-[#E2E8F0] text-xs font-semibold text-[#172B3A] hover:bg-slate-50">
                  Services &amp; Rates
                </Link>
                {publicSlug && (
                  <Link href={`/b/${publicSlug}`} target="_blank" className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[6px] border border-[#E2E8F0] text-xs font-semibold text-[#037166] hover:bg-slate-50">
                    <QrCode className="w-3.5 h-3.5" /> Public Profile
                  </Link>
                )}
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Subscription & Plan" subtitle="0% commission SaaS workspace">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-sm font-bold text-[#172B3A] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#037166]" />
                  {sub?.planName || '90-Day Introductory Free Trial'}
                </div>
                <div className="text-xs text-[#64748B] mt-1">
                  {sub?.daysRemaining != null ? `${sub.daysRemaining} days remaining` : 'Trial eligible on activation'}
                </div>
              </div>
              <StatusBadge status={sub?.status || 'free_trial'} />
            </div>
            <div className="mt-3">
              <Link href="/partner/dashboard/professional/subscription" className="inline-flex items-center px-3 py-1.5 rounded-[6px] bg-[#102E2C] text-white text-xs font-semibold hover:bg-[#005A52]">
                Manage Subscription &amp; Branches
              </Link>
            </div>
          </SectionCard>
        </div>
      )}

      {/* Vertical-Specific Enterprise Dashboard */}
      {bizLoading || loading ? (
        <LoadingSkeleton rows={6} />
      ) : verticalKey === 'elder_care' ? (
        <ElderCareDashboard token={effectiveToken} dashboardData={dashboardData} onRefresh={fetchVerticalData} onNotify={setActionMsg} />
      ) : verticalKey === 'pg_hostels' ? (
        <PgHostelsDashboard token={effectiveToken} dashboardData={dashboardData} onRefresh={fetchVerticalData} onNotify={setActionMsg} />
      ) : verticalKey === 'unisex_salons' ? (
        <UnisexSalonsDashboard token={effectiveToken} dashboardData={dashboardData} onRefresh={fetchVerticalData} onNotify={setActionMsg} />
      ) : verticalKey === 'pet_care' ? (
        <PetCareDashboard token={effectiveToken} dashboardData={dashboardData} onRefresh={fetchVerticalData} onNotify={setActionMsg} />
      ) : verticalKey === 'religious_services' ? (
        <ReligiousServicesDashboard token={effectiveToken} dashboardData={dashboardData} onRefresh={fetchVerticalData} onNotify={setActionMsg} />
      ) : (
        <SectionCard title="No Professional Business Active" subtitle="Register or switch to an authorised professional business">
          <div className="flex flex-wrap gap-2">
            <Link href="/partner/dashboard/professional/onboarding" className="px-4 py-2 rounded-[6px] bg-[#037166] text-white text-xs font-semibold">
              Start Onboarding Wizard
            </Link>
            <Link href="/partner/dashboard/professional/businesses" className="px-4 py-2 rounded-[6px] border border-[#E2E8F0] text-xs font-semibold text-[#172B3A]">
              My Businesses
            </Link>
          </div>
        </SectionCard>
      )}

      {/* Today's Tasks & Alerts */}
      {tasksData.length > 0 && (
        <SectionCard title="Today's Tasks & Operational Alerts" action={<Bell className="w-4 h-4 text-[#037166]" />}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {tasksData.slice(0, 6).map((t, i) => (
              <div key={t._id || i} className="flex items-center justify-between gap-2 p-2.5 rounded-[8px] border border-[#E2E8F0] bg-white text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <CheckCircle2 className="w-4 h-4 text-[#037166] shrink-0" />
                  <span className="font-medium text-[#172B3A] truncate">{t.title || t.message}</span>
                </div>
                <StatusBadge status={t.priority || t.status || 'pending'} />
              </div>
            ))}
          </div>
        </SectionCard>
      )}
    </ProfessionalPortalShell>
  );
}
