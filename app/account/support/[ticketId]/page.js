'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { motion } from 'motion/react';
import {
    ArrowLeft,
    Calendar,
    Loader2,
    MessageSquare,
    Send,
    XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import {
    closeSupportTicket,
    fetchSupportTicketById,
    replySupportTicket,
    resolveMediaUrl,
} from '@/lib/accountApi';

function isTicketClosed(ticket) {
    const s = String(ticket?.status || '').toLowerCase();
    return ['closed', 'solved', 'resolved'].includes(s);
}

export default function SupportTicketDetailPage() {
    const { ticketId } = useParams();
    const { token } = useAuth();
    const [ticket, setTicket] = useState(null);
    const [loading, setLoading] = useState(true);
    const [reply, setReply] = useState('');
    const [replying, setReplying] = useState(false);
    const [closing, setClosing] = useState(false);

    const load = useCallback(async () => {
        if (!token || !ticketId) return;
        setLoading(true);
        try {
            const res = await fetchSupportTicketById(token, ticketId);
            if (res?.success) {
                setTicket(res.supportTicket || res.data);
            }
        } catch (e) {
            console.error('Failed to load ticket:', e);
        } finally {
            setLoading(false);
        }
    }, [token, ticketId]);

    useEffect(() => {
        if (!token || !ticketId) return;
        let active = true;
        fetchSupportTicketById(token, ticketId)
            .then((res) => {
                if (active && res?.success) {
                    setTicket(res.supportTicket || res.data);
                }
            })
            .catch((e) => console.error('Failed to load ticket:', e))
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [token, ticketId]);

    const handleReply = async (e) => {
        e.preventDefault();
        if (!reply.trim() || !token) return;

        setReplying(true);
        try {
            const res = await replySupportTicket(token, ticketId, reply.trim());
            if (res?.success) {
                toast.success('Reply sent');
                setReply('');
                await load();
            } else {
                toast.error(res?.message || 'Failed to send reply');
            }
        } catch {
            toast.error('Failed to send reply');
        } finally {
            setReplying(false);
        }
    };

    const handleClose = async () => {
        if (!window.confirm('Are you satisfied with the support? This will close the ticket.')) return;

        setClosing(true);
        try {
            const res = await closeSupportTicket(token, ticketId);
            if (res?.success) {
                toast.success('Ticket closed');
                setTicket(res.supportTicket || res.data || ticket);
                await load();
            } else {
                toast.error(res?.message || 'Failed to close ticket');
            }
        } catch {
            toast.error('Failed to close ticket');
        } finally {
            setClosing(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-[#037166]" />
            </div>
        );
    }

    if (!ticket) {
        return (
            <div className="text-center py-20">
                <p className="text-gray-500 mb-4">Ticket not found</p>
                <Link href="/account/support" className="text-[#037166] font-semibold hover:underline">
                    Back to tickets
                </Link>
            </div>
        );
    }

    const closed = isTicketClosed(ticket);
    const replies = ticket.replies || ticket.messages || [];

    return (
        <div className="space-y-3.5">
            <Link
                href="/account/support"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#064846] hover:underline"
            >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Tickets
            </Link>

            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-[#C6D8DA] border-t-[3px] border-t-[#064846] rounded-[7px] p-4 shadow-xs"
            >
                <div className="flex flex-wrap items-start justify-between gap-3 mb-2.5">
                    <div>
                        <p className="text-xs font-bold font-mono text-[#00796B] mb-0.5">{ticket.ticketId}</p>
                        <h1 className="text-lg font-extrabold text-[#0F172A]">{ticket.title}</h1>
                    </div>
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-[4px] ${closed ? 'bg-[#EAF6F4] text-[#064846] border border-[#BFD5D7]' : 'bg-amber-100 text-amber-800'
                        }`}>
                        {ticket.status}
                    </span>
                </div>

                <div className="flex flex-wrap gap-3 text-xs text-[#475569] mb-2.5">
                    <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#00796B]" />
                        {ticket.date} {ticket.time ? `• ${ticket.time}` : ''}
                    </span>
                    {ticket.department && <span>Dept: <span className="font-semibold text-[#0F172A]">{ticket.department}</span></span>}
                </div>

                <p className="text-[#0F172A] text-sm leading-relaxed whitespace-pre-wrap">{ticket.description}</p>

                {ticket.attachment && (
                    <a
                        href={resolveMediaUrl(ticket.attachment)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block mt-3 text-xs font-bold text-[#064846] hover:underline"
                    >
                        View Attachment
                    </a>
                )}

                {!closed && (
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={closing}
                        className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[5px] border border-red-300 text-red-600 text-xs font-bold hover:bg-red-50 disabled:opacity-60"
                    >
                        {closing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <XCircle className="w-3.5 h-3.5" />}
                        Close Ticket
                    </button>
                )}
            </motion.div>

            {replies.length > 0 && (
                <div className="bg-white border border-[#C6D8DA] rounded-[7px] shadow-xs overflow-hidden">
                    <div className="px-4 py-2.5 bg-[#EAF6F4] border-b border-[#C6D8DA] flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-[#00796B]" />
                        <h2 className="font-bold text-sm text-[#064846]">Conversation</h2>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {replies.map((msg, idx) => (
                            <div key={msg._id || idx} className="px-4 py-3">
                                <div className="flex items-center justify-between gap-2 mb-1">
                                    <span className="text-xs font-bold text-[#064846]">
                                        {msg.senderRole === 'admin' || msg.isAdmin ? 'Support Team' : 'You'}
                                    </span>
                                    <span className="text-[11px] text-[#64748B]">{msg.date || msg.createdAt || ''}</span>
                                </div>
                                <p className="text-sm text-[#0F172A] whitespace-pre-wrap">{msg.message || msg.reply}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {!closed && (
                <form onSubmit={handleReply} className="bg-white border border-[#C6D8DA] rounded-[7px] p-4 shadow-xs space-y-3">
                    <label className="block text-[11px] font-bold text-[#334155] uppercase tracking-wide">Add Reply</label>
                    <textarea
                        rows={3}
                        className="w-full px-3.5 py-2.5 rounded-[5px] bg-[#F8FAFB] border border-[#C6D8DA] text-sm focus:outline-none focus:ring-2 focus:ring-[#00796B]/30 focus:border-[#064846] resize-none"
                        placeholder="Type your message..."
                        value={reply}
                        onChange={(e) => setReply(e.target.value)}
                    />
                    <button
                        type="submit"
                        disabled={replying || !reply.trim()}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#064846] text-white text-xs font-bold rounded-[5px] hover:bg-[#00796B] disabled:opacity-60"
                    >
                        {replying ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                        Send Reply
                    </button>
                </form>
            )}
        </div>
    );
}
