'use client';

import { useCallback, useEffect, useState } from 'react';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import { useProviderAuth } from '@/context/ProviderAuthContext';

const API_BASE = 'https://api.doorstephub.com/v1/dhubApi/service-provider/unified';
const CATEGORIES = ['Rent', 'Electricity', 'Salaries', 'Maintenance', 'Consumables', 'Food', 'Transportation', 'Marketing', 'Equipment', 'Other'];

export default function PartnerExpensesPage() {
  const { token } = useProviderAuth();
  const [expenses, setExpenses] = useState([]);
  const [total, setTotal] = useState(0);
  const [category, setCategory] = useState('Rent');
  const [title, setTitle] = useState('');
  const [amountInr, setAmountInr] = useState('');

  const getTok = () => (typeof window !== 'undefined' ? sessionStorage.getItem('pro_scoped_token') : '') || token;

  const load = useCallback(async () => {
    const t = getTok();
    if (!t) return;
    const res = await fetch(`${API_BASE}/finance/expenses`, { headers: { Authorization: `Bearer ${t}` } })
      .then((r) => r.json())
      .catch(() => null);
    setExpenses(res?.data?.expenses || []);
    setTotal(res?.data?.totalExpensesInr || 0);
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const handleAdd = async (e) => {
    e.preventDefault();
    const t = getTok();
    if (!t) return;
    await fetch(`${API_BASE}/finance/expenses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` },
      body: JSON.stringify({ category, title, amountInr: Number(amountInr) }),
    });
    setTitle(''); setAmountInr('');
    load();
  };

  return (
    <ProfessionalPortalShell title="Business Expense Management" subtitle={`Operational estimates only • Total Recorded Expenses: ₹${Number(total).toLocaleString('en-IN')}`}>
      <form onSubmit={handleAdd} className="bg-white border border-slate-200 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="border rounded-xl px-3 py-2 text-xs bg-white">
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Description *" className="border rounded-xl px-3 py-2 text-xs" />
        <input required type="number" value={amountInr} onChange={(e) => setAmountInr(e.target.value)} placeholder="Amount ₹ *" className="border rounded-xl px-3 py-2 text-xs" />
        <button type="submit" className="bg-[#037166] text-white font-semibold rounded-xl py-2 text-xs">+ Record Expense</button>
      </form>

      <div className="bg-white border border-slate-200 rounded-2xl p-5 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 text-slate-600">
            <tr><th className="p-2.5">Date</th><th className="p-2.5">Category</th><th className="p-2.5">Description</th><th className="p-2.5">Amount</th></tr>
          </thead>
          <tbody>
            {expenses.length === 0 ? (
              <tr><td colSpan={4} className="p-4 text-center text-slate-500">No expenses recorded yet.</td></tr>
            ) : expenses.map((ex) => (
              <tr key={ex._id} className="border-t">
                <td className="p-2.5">{ex.expenseDate}</td>
                <td className="p-2.5 font-semibold">{ex.category}</td>
                <td className="p-2.5">{ex.title}</td>
                <td className="p-2.5 font-bold text-rose-600">₹{Number(ex.amountInr || 0).toLocaleString('en-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ProfessionalPortalShell>
  );
}
