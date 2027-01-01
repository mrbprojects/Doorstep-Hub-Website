'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { Calendar, ChevronRight, Headphones, Loader2, Plus, RefreshCw, Ticket } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { fetchSupportTickets } from '@/lib/accountApi';

function isTicketOpen(status) {
    const s = String(status || '').toLowerCase();
    return !['closed', 'solved', 'resolved'].includes(s);
}

export default function SupportTicketsPage() {
    const { token } = useAuth();
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        if (!token) return;
        setLoading(true);
        try {
            const res = await fetchSupportTickets(token);
            setTickets(res?.userRequest || []);
        } catch (e) {
            console.error('Failed to load support tickets:', e);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        if (!token) return;
        let active = true;
        fetchSupportTickets(token)
            .then((res) => {
                if (active) setTickets(res?.userRequest || []);
            })
            .catch((e) => console.error('Failed to load support tickets:', e))
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [token]);

    return (
        <div className="space-y-3.5">
            <div className="bg-white border border-[#C6D8DA] border-t-[3px] border-t-[#064846] rounded-[7px] px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-xs">
                <div>
                    <h1 className="text-lg font-extrabold text-[#0F172A]">Support Tickets</h1>
                    <p className="text-xs text-[#475569] mt-0.5">Raise and track order-related support requests</p>
                </div>
                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={load}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[5px] border border-[#C6D8DA] bg-white text-xs font-bold text-[#064846] hover:bg-[#EAF6F4]"
                    >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Refresh
                    </button>
                    <Link
                        href="/account/support/new"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[5px] bg-[#064846] text-white text-xs font-bold hover:bg-[#00796B] transition-all"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        New Ticket
                    </Link>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-[#00796B]" />
                </div>
            ) : tickets.length === 0 ? (
                <div className="bg-white border border-[#C6D8DA] rounded-[7px] p-10 text-center">
                    <Ticket className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                    <h3 className="font-bold text-[#0F172A] mb-1">No support tickets yet</h3>
                    <p className="text-xs text-[#475569] mb-5">Create a ticket for booking, payment, or service issues.</p>
                    <Link
                        href="/account/support/new"
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#064846] text-white text-xs font-bold rounded-[5px] hover:bg-[#00796B] transition-all"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        Create Ticket
                    </Link>
                </div>
            ) : (
                <div className="space-y-2.5">
                    {tickets.map((ticket, idx) => {
                        const open = isTicketOpen(ticket.status);
                        return (
                            <motion.div
                                key={ticket._id}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.03 }}
                            >
                                <Link
                                    href={`/account/support/${ticket._id}`}
                                    className="block bg-white border border-[#C6D8DA] rounded-[7px] p-3.5 hover:border-[#00796B] hover:shadow-sm transition-all group"
                                >
                                    <div className="flex items-start justify-between gap-3 mb-2">
                                        <div className="flex items-center gap-1.5">
                                            <Headphones className="w-4 h-4 text-[#00796B]" />
                                            <span className="text-xs font-bold font-mono text-[#064846]">{ticket.ticketId}</span>
                                        </div>
                                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-[4px] ${
                                            open ? 'bg-amber-100 text-amber-800' : 'bg-[#EAF6F4] text-[#064846] border border-[#BFD5D7]'
                                        }`}>
                                            {ticket.status}
                                        </span>
                                    </div>
                                    <h3 className="font-bold text-sm text-[#0F172A] mb-1.5 group-hover:text-[#064846] transition-colors">
                                        {ticket.title}
                                    </h3>
                                    <div className="flex items-center justify-between">
                                        <span className="inline-flex items-center gap-1 text-xs text-[#475569]">
                                            <Calendar className="w-3.5 h-3.5 text-[#00796B]" />
                                            {ticket.date} {ticket.time ? `• ${ticket.time}` : ''}
                                        </span>
                                        <ChevronRight className="w-4 h-4 text-[#00796B]" />
                                    </div>
                                </Link>
                            </motion.div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
