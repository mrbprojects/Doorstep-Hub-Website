'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    CalendarCheck,
    User,
    Headphones,
    Trash2,
    Gift,
    Wallet,
    Shield,
    FileText,
    Bookmark,
    Bell,
    ChevronRight,
    LogOut,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { fetchSupportTickets } from '@/lib/accountApi';

const NAV_ITEMS = [
    { href: '/account', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    { href: '/account/elder-care', label: 'My Elder Care', icon: Shield },
    { href: '/account/pg-hostels', label: 'My PG & Hostel', icon: Shield },
    { href: '/account/salons', label: 'My Salon Appointments', icon: CalendarCheck },
    { href: '/account/pet-care', label: 'My Pet Care', icon: Shield },
    { href: '/account/religious-services', label: 'My Religious Services', icon: Shield },
    { href: '/account/invoices', label: 'My Invoices & Receipts', icon: FileText },
    { href: '/account/saved', label: 'Saved Businesses', icon: Bookmark },
    { href: '/account/notifications', label: 'Notifications', icon: Bell },
    { href: '/account/bookings', label: 'My Bookings', icon: CalendarCheck },
    { href: '/account/amc', label: 'Book AMC Services', icon: Shield },
    { href: '/account/profile', label: 'Profile', icon: User },
    { href: '/account/wallet', label: 'Wallet', icon: Wallet },
    { href: '/account/refer-earn', label: 'Refer & Earn', icon: Gift },
    { href: '/account/support', label: 'Support Tickets', icon: Headphones },
    { href: '/account/deletion', label: 'Delete Account', icon: Trash2 },
];

export function AccountSidebar({ onNavigate }) {
    const pathname = usePathname();
    const { user, logout, token } = useAuth();
    const [pendingTicketsCount, setPendingTicketsCount] = useState(0);

    useEffect(() => {
        if (!token) return;
        fetchSupportTickets(token)
            .then((res) => {
                const tickets = res?.userRequest || [];
                const count = tickets.filter((t) => {
                    const s = String(t.status || '').toLowerCase();
                    return !['closed', 'solved', 'resolved'].includes(s);
                }).length;
                setPendingTicketsCount(count);
            })
            .catch(() => setPendingTicketsCount(0));
    }, [token]);

    const isActive = (item) => {
        if (item.exact) return pathname === item.href;
        return pathname === item.href || pathname.startsWith(`${item.href}/`);
    };

    return (
        <aside className="w-full lg:w-64 shrink-0">
            <div className="bg-white border border-[#C6D8DA] rounded-[7px] shadow-xs overflow-hidden sticky top-28">
                <div className="p-3.5 border-b border-[#C6D8DA] bg-[#EAF6F4]">
                    <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-[6px] bg-gradient-to-br from-[#064846] to-[#00796B] flex items-center justify-center overflow-hidden shrink-0">
                            {user?.image ? (
                                <Image
                                    src={user.image.startsWith('http') ? user.image : `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}/${user.image}`}
                                    alt={user.name || 'User'}
                                    className="w-full h-full object-cover"
                                 width={500} height={300} />
                            ) : (
                                <User className="w-4.5 h-4.5 text-white" />
                            )}
                        </div>
                        <div className="min-w-0">
                            <p className="font-bold text-sm text-[#0F172A] truncate">{user?.name || 'Customer'}</p>
                            <p className="text-[11px] font-medium text-[#475569] truncate">{user?.phone || user?.mobile || user?.email}</p>
                        </div>
                    </div>
                </div>

                <nav className="p-2 space-y-0.5">
                    {NAV_ITEMS.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={onNavigate}
                                className={`flex items-center gap-2.5 px-3 py-2 rounded-[5px] text-[13px] transition-all ${active
                                        ? 'bg-[#064846] text-white font-bold border-l-4 border-[#14B8A6] pl-2.5 shadow-xs'
                                        : 'text-[#334155] font-medium hover:bg-[#EAF6F4] hover:text-[#064846]'
                                    }`}
                            >
                                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#5EEAD4]' : 'text-[#64748B]'}`} />
                                <span className="flex-1 truncate">{item.label}</span>
                                {item.href === '/account/support' && pendingTicketsCount > 0 && (
                                    <span
                                        className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-[4px] ${
                                            active
                                                ? 'bg-white text-[#064846]'
                                                : 'bg-amber-100 text-amber-800 border border-amber-200'
                                        }`}
                                    >
                                        {pendingTicketsCount}
                                    </span>
                                )}
                                {active && <ChevronRight className="w-3.5 h-3.5 text-[#5EEAD4]" />}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-2 border-t border-[#E2E8F0]">
                    <button
                        type="button"
                        onClick={() => {
                            logout();
                            onNavigate?.();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[5px] text-[13px] font-semibold text-red-600 hover:bg-red-50 transition-all"
                    >
                        <LogOut className="w-4 h-4" />
                        Logout
                    </button>
                </div>
            </div>
        </aside>
    );
}
