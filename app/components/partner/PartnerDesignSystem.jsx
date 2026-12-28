'use client';

import Link from 'next/link';
import {
  AlertCircle,
  Download,
  Inbox,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';

export function StatusBadge({ status, label }) {
  const s = String(status || '').toLowerCase();
  let cls = 'bg-slate-100 text-slate-700 border-slate-200';
  if (['active', 'approved', 'confirmed', 'completed', 'paid', 'published', 'free_trial', 'available', 'checked_in', 'resolved'].includes(s)) {
    cls = 'bg-emerald-50 text-[#15803D] border-emerald-200';
  } else if (['pending', 'applied', 'submitted', 'in_progress', 'upcoming', 'reserved', 'expiring_soon', 'partial', 'open', 'notice'].includes(s)) {
    cls = 'bg-amber-50 text-[#B45309] border-amber-200';
  } else if (['rejected', 'cancelled', 'failed', 'expired', 'suspended', 'overdue', 'occupied', 'closed', 'no_show'].includes(s)) {
    cls = 'bg-red-50 text-[#DC2626] border-red-200';
  } else if (['info', 'scheduled', 'assigned', 'draft', 'maintenance'].includes(s)) {
    cls = 'bg-blue-50 text-[#2563EB] border-blue-200';
  }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-[6px] border text-[11px] font-semibold capitalize whitespace-nowrap ${cls}`}>
      {label || String(status || 'unknown').replace(/_/g, ' ')}
    </span>
  );
}

export function KPIStatCard({ label, value, subtext, href, onClick, icon: Icon, accent = '#037166' }) {
  const inner = (
    <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-4 shadow-[0_1px_2px_rgba(16,46,44,0.04)] hover:border-[#037166]/50 transition h-full flex flex-col justify-between">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-semibold text-[#64748B] leading-snug">{label}</span>
        {Icon && (
          <span
            className="w-8 h-8 rounded-[8px] flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${accent}14`, color: accent }}
          >
            <Icon className="w-4 h-4" />
          </span>
        )}
      </div>
      <div className="mt-2.5 text-[28px] leading-tight font-bold text-[#172B3A] tracking-tight">
        {value ?? '—'}
      </div>
      {subtext && <div className="mt-1 text-[11px] text-[#64748B] truncate">{subtext}</div>}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block focus:outline-none focus:ring-2 focus:ring-[#037166] rounded-[10px]">
        {inner}
      </Link>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className="w-full text-left focus:outline-none focus:ring-2 focus:ring-[#037166] rounded-[10px]">
        {inner}
      </button>
    );
  }
  return inner;
}

export function SectionCard({ title, subtitle, action, children, className = '' }) {
  return (
    <section className={`min-w-0 max-w-full bg-white border border-[#E2E8F0] rounded-[10px] shadow-[0_1px_2px_rgba(16,46,44,0.04)] ${className}`}>
      {(title || action) && (
        <div className="px-4 py-3 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="min-w-0">
            {title && <h2 className="text-[16px] font-bold text-[#172B3A] truncate">{title}</h2>}
            {subtitle && <p className="text-xs text-[#64748B] truncate">{subtitle}</p>}
          </div>
          {action && <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">{action}</div>}
        </div>
      )}
      <div className="p-4 min-w-0 max-w-full">{children}</div>
    </section>
  );
}

export function SearchInput({ value, onChange, placeholder = 'Search...', className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-8 pr-3 py-1.5 bg-white border border-[#E2E8F0] rounded-[6px] text-xs text-[#172B3A] placeholder:text-[#64748B] focus:outline-none focus:border-[#037166]"
      />
    </div>
  );
}

export function EmptyState({ title = 'No records yet', description = 'Records will appear here once created.', action }) {
  return (
    <div className="py-10 px-4 text-center flex flex-col items-center justify-center">
      <div className="w-10 h-10 rounded-[10px] bg-slate-100 text-[#64748B] flex items-center justify-center mb-3">
        <Inbox className="w-5 h-5" />
      </div>
      <div className="text-sm font-bold text-[#172B3A]">{title}</div>
      <p className="text-xs text-[#64748B] mt-1 max-w-sm">{description}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function LoadingSkeleton({ rows = 4 }) {
  return (
    <div className="space-y-2.5 animate-pulse">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-10 bg-slate-100 rounded-[8px]" />
      ))}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="bg-red-50 border border-red-200 rounded-[10px] p-4 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 text-xs text-[#DC2626] font-medium">
        <AlertCircle className="w-4 h-4 shrink-0" />
        <span>{message || 'Unable to load records from backend.'}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-white border border-red-200 text-xs font-semibold text-[#DC2626] hover:bg-red-100 shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Retry
        </button>
      )}
    </div>
  );
}

export function MiniBarChart({ items = [], emptyLabel = 'No analytics data recorded yet.' }) {
  if (!items.length) {
    return <div className="text-xs text-[#64748B] py-6 text-center">{emptyLabel}</div>;
  }
  const maxVal = Math.max(1, ...items.map((x) => Number(x.value || 0)));
  return (
    <div className="space-y-2.5">
      {items.map((item) => {
        const val = Number(item.value || 0);
        const pct = Math.round((val / maxVal) * 100);
        return (
          <div key={item.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#172B3A] truncate">{item.label}</span>
              <span className="font-bold text-[#172B3A] shrink-0">{item.display ?? val}</span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-[4px] overflow-hidden">
              <div
                className="h-full rounded-[4px] transition-all"
                style={{ width: `${pct}%`, backgroundColor: item.color || '#037166' }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function DetailDrawer({ open, title, subtitle, onClose, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-[#102E2C]/40" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg bg-white h-full shadow-2xl border-l border-[#E2E8F0] flex flex-col">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base font-bold text-[#172B3A] truncate">{title}</h3>
            {subtitle && <p className="text-xs text-[#64748B] truncate">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-[6px] text-[#64748B] hover:bg-slate-100"
            aria-label="Close drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

export function exportRowsToCsv(filename, headers, rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function ExportControl({ filename, headers, rows, label = 'Export CSV' }) {
  return (
    <button
      type="button"
      onClick={() => exportRowsToCsv(filename, headers, rows)}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[#E2E8F0] bg-white text-xs font-semibold text-[#172B3A] hover:bg-slate-50"
    >
      <Download className="w-3.5 h-3.5 text-[#037166]" />
      {label}
    </button>
  );
}

export function formatInr(amount) {
  const n = Number(amount || 0);
  return `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}
