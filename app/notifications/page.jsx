'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import {
    Bell,
    Calendar,
    Wallet,
    Tag,
    Info,
    CheckCheck,
    Search,
    ArrowLeft,
    ChevronLeft,
    ChevronRight,
    Loader2
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import {
    fetchNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead
} from '@/lib/notificationsApi';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

const CATEGORIES = [
    { key: 'all', label: 'All', icon: Bell },
    { key: 'bookings', label: 'Bookings', icon: Calendar },
    { key: 'wallet', label: 'Wallet', icon: Wallet },
    { key: 'offers', label: 'Offers', icon: Tag },
    { key: 'system', label: 'System', icon: Info },
];

function formatTimeAgo(isoString) {
    if (!isoString) return '';
    try {
        const diffMs = Date.now() - new Date(isoString).getTime();
        const mins = Math.floor(diffMs / 60000);
        if (mins < 1) return 'Just now';
        if (mins < 60) return `${mins}m ago`;
        const hours = Math.floor(mins / 60);
        if (hours < 24) return `${hours}h ago`;
        const days = Math.floor(hours / 24);
        if (days === 1) return 'Yesterday';
        if (days < 7) return `${days}d ago`;
        return new Date(isoString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch {
        return '';
    }
}

export default function NotificationsPage() {
    const router = useRouter();
    const { token } = useAuth();

    const [activeCategory, setActiveCategory] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState({
        notifications: [],
        total: 0,
        unreadCount: 0,
        totalPages: 1
    });

    const loadNotifications = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetchNotifications({
                token,
                category: activeCategory,
                page,
                limit: 10
            });
            setData(res);
        } catch (err) {
            console.error('Failed to load notifications:', err);
        } finally {
            setLoading(false);
        }
    }, [token, activeCategory, page]);

    useEffect(() => {
        let active = true;
        fetchNotifications({
            token,
            category: activeCategory,
            page,
            limit: 10
        })
            .then((res) => {
                if (active) {
                    setData(res);
                }
            })
            .catch((err) => {
                console.error('Failed to load notifications:', err);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [token, activeCategory, page]);

    const handleMarkAllRead = () => {
        const ids = data.notifications.map(n => n.id);
        markAllNotificationsAsRead(ids);
        loadNotifications();
    };

    const handleItemClick = (notification) => {
        markNotificationAsRead(notification.id);
        setData(prev => ({
            ...prev,
            notifications: prev.notifications.map(n =>
                n.id === notification.id ? { ...n, isRead: true } : n
            ),
            unreadCount: Math.max(0, prev.unreadCount - 1)
        }));

        if (notification.actionUrl) {
            router.push(notification.actionUrl);
        }
    };

    const filteredItems = useMemo(() => {
        if (!searchQuery.trim()) return data.notifications;
        const q = searchQuery.toLowerCase();
        return data.notifications.filter(n =>
            n.title?.toLowerCase().includes(q) ||
            n.message?.toLowerCase().includes(q)
        );
    }, [data.notifications, searchQuery]);

    const getCategoryIcon = (category) => {
        switch (category?.toLowerCase()) {
            case 'bookings':
                return { icon: Calendar, color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200' };
            case 'wallet':
                return { icon: Wallet, color: 'text-blue-600', bg: 'bg-blue-50 border-blue-200' };
            case 'offers':
                return { icon: Tag, color: 'text-amber-600', bg: 'bg-amber-50 border-amber-200' };
            default:
                return { icon: Info, color: 'text-[#037166]', bg: 'bg-teal-50 border-teal-200' };
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            <Header />
            <main className="flex-1 pt-20 sm:pt-24 pb-10">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Corporate Header Card */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-4 sm:p-5 mb-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                            <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                                <button
                                    type="button"
                                    onClick={() => router.back()}
                                    aria-label="Go back"
                                    className="p-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors shrink-0"
                                >
                                    <ArrowLeft className="w-4 h-4" />
                                </button>

                                <div className="w-10 h-10 rounded-xl bg-[#037166]/10 border border-[#037166]/20 text-[#037166] flex items-center justify-center shrink-0">
                                    <Bell className="w-5 h-5" />
                                </div>

                                <div className="min-w-0">
                                    <div className="flex items-center gap-2.5 flex-wrap">
                                        <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
                                            Notification Center
                                        </h1>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                                            data.unreadCount > 0
                                                ? 'bg-emerald-50 text-[#037166] border-[#037166]/20'
                                                : 'bg-slate-100 text-slate-600 border-slate-200'
                                        }`}>
                                            {data.unreadCount > 0 ? `${data.unreadCount} Unread` : 'All caught up'}
                                        </span>
                                    </div>
                                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                                        Booking alerts, wallet activity, and exclusive service updates
                                    </p>
                                </div>
                            </div>

                            {data.unreadCount > 0 && (
                                <button
                                    type="button"
                                    onClick={handleMarkAllRead}
                                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#037166] bg-emerald-50 hover:bg-emerald-100 border border-[#037166]/20 transition-all shrink-0 self-start sm:self-center"
                                >
                                    <CheckCheck className="w-4 h-4" />
                                    <span>Mark all as read</span>
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Unified Filter & Search Bar */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-3 sm:p-3.5 mb-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                        {/* Category Tabs */}
                        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 md:pb-0 scrollbar-none">
                            {CATEGORIES.map((cat) => {
                                const Icon = cat.icon;
                                const isActive = activeCategory === cat.key;
                                return (
                                    <button
                                        key={cat.key}
                                        type="button"
                                        onClick={() => {
                                            setActiveCategory(cat.key);
                                            setPage(1);
                                        }}
                                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border shrink-0 ${
                                            isActive
                                                ? 'bg-[#037166] text-white border-[#037166] shadow-2xs'
                                                : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200'
                                        }`}
                                    >
                                        <Icon className="w-3.5 h-3.5" />
                                        <span>{cat.label}</span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Search Input */}
                        <div className="relative w-full md:w-72 shrink-0">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search notifications..."
                                className="w-full pl-9 pr-3.5 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 bg-slate-50 rounded-xl border border-slate-200 focus:bg-white focus:border-[#037166] focus:ring-4 focus:ring-[#037166]/10 focus:outline-none transition-all"
                            />
                        </div>
                    </div>

                    {/* Notifications List */}
                    {loading ? (
                        <div className="bg-white rounded-2xl border border-slate-200 py-14 flex flex-col items-center justify-center text-slate-400 space-y-2.5">
                            <Loader2 className="w-7 h-7 animate-spin text-[#037166]" />
                            <p className="text-xs font-medium text-slate-500">Loading notifications...</p>
                        </div>
                    ) : filteredItems.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs py-10 px-6 text-center">
                            <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto mb-3 text-slate-400">
                                <Bell className="w-6 h-6" />
                            </div>
                            <h3 className="text-base font-bold text-slate-900">No notifications found</h3>
                            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
                                {searchQuery
                                    ? 'No notifications match your search query. Try clearing the search filter.'
                                    : 'You are all caught up! Updates regarding bookings, wallet, and offers will appear here.'}
                            </p>
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => setSearchQuery('')}
                                    className="mt-4 inline-flex items-center px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[#037166] bg-emerald-50 hover:bg-emerald-100 border border-[#037166]/20 transition-colors"
                                >
                                    Clear search
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs divide-y divide-slate-100 overflow-hidden">
                            {filteredItems.map((notification, idx) => {
                                const meta = getCategoryIcon(notification.category);
                                const Icon = meta.icon;
                                const itemKey = notification.id || notification._id || `notification-${idx}`;

                                return (
                                    <motion.div
                                        key={itemKey}
                                        layout
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        onClick={() => handleItemClick(notification)}
                                        className={`relative p-4 sm:px-5 sm:py-4 transition-colors cursor-pointer ${
                                            !notification.isRead
                                                ? 'bg-emerald-50/35 border-l-4 border-l-[#037166] hover:bg-emerald-50/60'
                                                : 'hover:bg-slate-50/80'
                                        }`}
                                    >
                                        <div className="flex items-start gap-3 sm:gap-4">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${meta.bg}`}>
                                                <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${meta.color}`} />
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-start sm:items-center justify-between gap-2 mb-1">
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        <h3 className={`text-sm font-bold truncate ${
                                                            !notification.isRead ? 'text-slate-900' : 'text-slate-700'
                                                        }`}>
                                                            {notification.title}
                                                        </h3>
                                                        {!notification.isRead && (
                                                            <span className="w-2 h-2 rounded-full bg-[#037166] shrink-0" />
                                                        )}
                                                        {notification.category && (
                                                            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200 shrink-0">
                                                                {notification.category}
                                                            </span>
                                                        )}
                                                    </div>
                                                    {notification.timestamp && (
                                                        <span className="text-[11px] font-medium text-slate-400 whitespace-nowrap shrink-0">
                                                            {formatTimeAgo(notification.timestamp)}
                                                        </span>
                                                    )}
                                                </div>

                                                {notification.message && (
                                                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                                                        {notification.message}
                                                    </p>
                                                )}

                                                {notification.actionText && (
                                                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#037166] hover:underline">
                                                        <span>{notification.actionText}</span>
                                                        <ChevronRight className="w-3.5 h-3.5" />
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}

                    {/* Pagination */}
                    {data.totalPages > 1 && (
                        <div className="mt-4 bg-white rounded-xl border border-slate-200 px-4 py-2.5 flex items-center justify-between gap-3">
                            <button
                                type="button"
                                disabled={page <= 1}
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 disabled:opacity-50 transition-all"
                            >
                                <ChevronLeft className="w-3.5 h-3.5" />
                                <span>Previous</span>
                            </button>
                            <span className="text-xs font-semibold text-slate-600">
                                Page {page} of {data.totalPages}
                            </span>
                            <button
                                type="button"
                                disabled={page >= data.totalPages}
                                onClick={() => setPage(p => Math.min(data.totalPages, p + 1))}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 disabled:opacity-50 transition-all"
                            >
                                <span>Next</span>
                                <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    )}
                </div>
            </main>
            <Footer />
        </div>
    );
}
