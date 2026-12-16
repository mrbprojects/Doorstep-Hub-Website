'use client';

import React from 'react';
import { Bell, CheckCircle2 } from 'lucide-react';

export default function CustomerNotificationsPage() {
  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-gray-200 p-5">
        <h1 className="text-xl font-extrabold text-gray-900">Notifications</h1>
        <p className="text-xs text-gray-500 mt-0.5">Booking confirmations, visit reminders, quotations &amp; partner invoices.</p>
      </div>
      <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-3">
        <div className="flex items-start gap-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-emerald-950">Partner-Branded Invoices Ready</p>
            <p className="text-xs text-emerald-800">Download official partner-issued PDF invoices anytime from My Invoices &amp; Receipts.</p>
          </div>
        </div>
        <div className="flex items-start gap-3 p-3 rounded-xl bg-gray-50 border border-gray-200">
          <Bell className="w-5 h-5 text-[#037166] shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-gray-900">0% Platform Fee Guarantee</p>
            <p className="text-xs text-gray-600">All professional service bookings are coordinated directly with verified partners.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
