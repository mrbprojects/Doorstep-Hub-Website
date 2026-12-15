'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import {
  HeartHandshake,
  Calendar,
  FileCheck2,
  Bookmark,
  MessageSquare,
  ExternalLink,
  X,
  Loader2,
} from 'lucide-react';

const API_MY_DATA = 'https://api.doorstephub.com/v1/dhubApi/service-provider/unified/public/elder-care/my-data';
const API_BASE = 'https://api.doorstephub.com/v1/dhubApi/service-provider/unified/public/elder-care';

export default function MyElderCarePage() {
  const { token, isAuthenticated } = useAuth() || {};
  const [tab, setTab] = useState('overview'); // overview | enquiries | visits | admissions | saved
  const [visitFilter, setVisitFilter] = useState('upcoming'); // upcoming | pending | completed | cancelled
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  // Reschedule / Cancel modal state
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('10:00 AM');
  const [rescheduleReason, setRescheduleReason] = useState('');
  const [actionBusy, setActionBusy] = useState(false);
  const [actionMsg, setActionMsg] = useState('');

  const loadData = async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch(API_MY_DATA, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || 'Unable to load My Elder Care data.');
      } else {
        setData(json.data);
      }
    } catch {
      setError('Network error while loading My Elder Care.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [token]);

  const handleReschedule = async (e) => {
    e.preventDefault();
    if (!rescheduleTarget || !token) return;
    setActionBusy(true);
    setActionMsg('');
    try {
      const res = await fetch(`${API_BASE}/visits/${rescheduleTarget._id}/reschedule`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ visitDate: newDate, visitTime: newTime, reason: rescheduleReason }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setActionMsg(json.message || 'Unable to reschedule visit.');
      } else {
        setRescheduleTarget(null);
        await loadData();
      }
    } catch {
      setActionMsg('Network error while rescheduling.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleCancelVisit = async (visitId) => {
    if (!token) return;
    setActionBusy(true);
    try {
      await fetch(`${API_BASE}/visits/${visitId}/cancel`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ reason: 'Cancelled by customer from My Elder Care' }),
      });
      await loadData();
    } finally {
      setActionBusy(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center space-y-3">
        <HeartHandshake className="w-10 h-10 text-[#00695C] mx-auto" />
        <h1 className="text-xl font-bold text-gray-900">Sign in to view My Elder Care</h1>
        <p className="text-sm text-gray-600">Track your facility enquiries, scheduled visits, admission requests and saved homes.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl p-10 flex items-center justify-center gap-2 text-sm text-gray-600">
        <Loader2 className="w-5 h-5 animate-spin text-[#00695C]" /> Loading your Elder Care activity...
      </div>
    );
  }

  const overview = data?.overview || { activeEnquiries: 0, upcomingVisits: 0, pendingAdmissions: 0, savedFacilities: 0 };
  const enquiries = data?.enquiries || [];
  const visits = data?.visits || [];
  const admissions = data?.admissions || [];
  const savedSlugs = data?.savedSlugs || [];

  const filteredVisits = visits.filter((v) => {
    if (visitFilter === 'upcoming') return v.status === 'confirmed';
    if (visitFilter === 'pending') return v.status === 'requested';
    if (visitFilter === 'completed') return v.status === 'completed';
    return v.status === 'cancelled' || v.status === 'rejected';
  });

  return (
    <div className="space-y-5">
      <div className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">My Elder Care</h1>
          <p className="text-xs sm:text-sm text-gray-600">Track your enquiries, facility visits, admission requests &amp; shortlisted homes.</p>
        </div>
        <Link href="/old-age-homes-elder-care" className="px-4 py-2 rounded-xl bg-[#00695C] text-white text-xs font-bold">
          Explore Facilities
        </Link>
      </div>

      {/* Sub-navigation tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'overview', label: 'Overview' },
          { key: 'enquiries', label: `My Enquiries (${enquiries.length})` },
          { key: 'visits', label: `My Facility Visits (${visits.length})` },
          { key: 'admissions', label: `Admission Requests (${admissions.length})` },
          { key: 'saved', label: `Saved Facilities (${savedSlugs.length})` },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
              tab === t.key ? 'bg-[#00695C] text-white border-[#00695C]' : 'bg-white text-gray-700 border-gray-200 hover:border-[#00695C]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs font-semibold">{error}</div>}

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white border border-gray-200 rounded-2xl p-4">
            <div className="text-xs text-gray-500">Active Enquiries</div>
            <div className="text-2xl font-extrabold text-[#00695C] mt-1">{overview.activeEnquiries}</div>
          </div>
          <div className="bg-white border border-gray-200 rounded-2xl p-4">
            <div className="text-xs text-gray-500">Upcoming / Pending Visits</div>
            <div className="text-2xl font-extrabold text-[#00695C] mt-1">{overview.upcomingVisits}</div>
          </div>
          <div className="bg-white border border-gray-200 rounded-2xl p-4">
            <div className="text-xs text-gray-500">Admission Requests</div>
            <div className="text-2xl font-extrabold text-[#00695C] mt-1">{overview.pendingAdmissions}</div>
          </div>
          <div className="bg-white border border-gray-200 rounded-2xl p-4">
            <div className="text-xs text-gray-500">Saved Facilities</div>
            <div className="text-2xl font-extrabold text-[#00695C] mt-1">{overview.savedFacilities}</div>
          </div>
        </div>
      )}

      {/* MY ENQUIRIES */}
      {(tab === 'enquiries' || tab === 'overview') && (
        <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-3">
          <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-[#00695C]" /> My Enquiries
          </h2>
          {enquiries.length === 0 ? (
            <p className="text-xs text-gray-500">No enquiries submitted yet.</p>
          ) : (
            <div className="space-y-2.5">
              {enquiries.map((e) => (
                <div key={e._id} className="p-3.5 rounded-xl border border-gray-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <div className="font-bold text-gray-900">{e.facilityName} <span className="text-gray-400">• {e.enquiryNumber}</span></div>
                    <div className="text-gray-600">{e.careRequirement}{e.selectedRoom ? ` • Room: ${e.selectedRoom}` : ''}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-[#E9F7F3] text-[#00695C] font-bold capitalize">{e.status}</span>
                    {e.publicSlug && (
                      <Link href={`/b/${e.publicSlug}`} className="text-[#00695C] font-bold inline-flex items-center gap-1">
                        View <ExternalLink className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MY FACILITY VISITS */}
      {(tab === 'visits' || tab === 'overview') && (
        <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#00695C]" /> My Facility Visits
            </h2>
            <div className="flex gap-1.5 text-[11px] font-bold">
              {['upcoming', 'pending', 'completed', 'cancelled'].map((vf) => (
                <button
                  key={vf}
                  type="button"
                  onClick={() => setVisitFilter(vf)}
                  className={`px-2.5 py-1 rounded-lg capitalize ${visitFilter === vf ? 'bg-[#00695C] text-white' : 'bg-gray-100 text-gray-600'}`}
                >
                  {vf}
                </button>
              ))}
            </div>
          </div>
          {filteredVisits.length === 0 ? (
            <p className="text-xs text-gray-500">No {visitFilter} visits.</p>
          ) : (
            <div className="space-y-2.5">
              {filteredVisits.map((v) => (
                <div key={v._id} className="p-3.5 rounded-xl border border-gray-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <div className="font-bold text-gray-900">{v.facilityName} <span className="text-gray-400">• {v.visitNumber}</span></div>
                    <div className="text-gray-600">{v.visitDate} at {v.visitTime} • {v.numberOfVisitors} Visitor(s)</div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-[#E9F7F3] text-[#00695C] font-bold capitalize">{v.status}</span>
                    {['requested', 'confirmed'].includes(v.status) && (
                      <>
                        <button
                          type="button"
                          onClick={() => { setRescheduleTarget(v); setNewDate(v.visitDate); setNewTime(v.visitTime); }}
                          className="px-2.5 py-1 rounded-lg border border-gray-200 font-semibold hover:border-[#00695C]"
                        >
                          Reschedule
                        </button>
                        <button
                          type="button"
                          disabled={actionBusy}
                          onClick={() => handleCancelVisit(v._id)}
                          className="px-2.5 py-1 rounded-lg border border-red-200 text-red-700 font-semibold"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MY ADMISSION REQUESTS */}
      {(tab === 'admissions' || tab === 'overview') && (
        <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-3">
          <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-[#00695C]" /> My Admission Requests
          </h2>
          {admissions.length === 0 ? (
            <p className="text-xs text-gray-500">No admission requests submitted yet.</p>
          ) : (
            <div className="space-y-2.5">
              {admissions.map((a) => (
                <div key={a._id} className="p-3.5 rounded-xl border border-gray-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <div className="font-bold text-gray-900">{a.facilityName} <span className="text-gray-400">• {a.requestNumber}</span></div>
                    <div className="text-gray-600">Room: {a.preferredRoom} • Expected: {a.expectedAdmissionDate}</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#E9F7F3] text-[#00695C] font-bold">{a.statusLabel}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SAVED FACILITIES */}
      {tab === 'saved' && (
        <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-3">
          <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-[#00695C]" /> Saved Facilities
          </h2>
          {savedSlugs.length === 0 ? (
            <p className="text-xs text-gray-500">You have not saved any facilities yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {savedSlugs.map((s) => (
                <Link key={s} href={`/b/${s}`} className="px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-bold text-[#00695C] hover:border-[#00695C]">
                  {s}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Reschedule Visit ({rescheduleTarget.visitNumber})</h3>
              <button type="button" onClick={() => setRescheduleTarget(null)}><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleReschedule} className="space-y-3">
              <input type="date" required value={newDate} onChange={(e) => setNewDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-200" />
              <select value={newTime} onChange={(e) => setNewTime(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-200">
                {['10:00 AM', '10:30 AM', '11:00 AM', '12:00 PM', '04:00 PM', '04:30 PM', '05:00 PM'].map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <input type="text" placeholder="Reason for rescheduling" value={rescheduleReason} onChange={(e) => setRescheduleReason(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-200" />
              {actionMsg && <div className="text-red-700 font-semibold">{actionMsg}</div>}
              <button type="submit" disabled={actionBusy} className="w-full py-2.5 rounded-xl bg-[#00695C] text-white font-bold">
                {actionBusy ? 'Updating...' : 'Confirm Reschedule'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
