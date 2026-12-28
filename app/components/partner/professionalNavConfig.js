import {
  BarChart3,
  Bell,
  Building2,
  Calendar,
  CreditCard,
  FileText,
  FolderKanban,
  GitBranch,
  HelpCircle,
  Home,
  LayoutDashboard,
  MessageSquare,
  Package,
  PawPrint,
  Receipt,
  Scissors,
  Settings,
  Sparkles,
  Star,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';

export const SUPPORTED_VERTICALS = {
  elder_care: {
    key: 'elder_care',
    label: 'Old Age Homes & Elder Care',
    shortLabel: 'Elder Care',
    dashboardEndpoint: '/elder-care/dashboard',
    icon: Home,
  },
  pg_hostels: {
    key: 'pg_hostels',
    label: 'PG, Hostels & Co-Living',
    shortLabel: 'PG & Hostels',
    dashboardEndpoint: '/pg-hostels/dashboard',
    icon: Building2,
  },
  unisex_salons: {
    key: 'unisex_salons',
    label: 'Unisex Salons & Spa',
    shortLabel: 'Unisex Salons',
    dashboardEndpoint: '/unisex-salons/dashboard',
    icon: Scissors,
  },
  pet_care: {
    key: 'pet_care',
    label: 'Pet Care & Salons',
    shortLabel: 'Pet Care',
    dashboardEndpoint: '/pet-care/dashboard',
    icon: PawPrint,
  },
  religious_services: {
    key: 'religious_services',
    label: 'Religious Services & Pooja',
    shortLabel: 'Religious Services',
    dashboardEndpoint: '/religious-services/dashboard',
    icon: Sparkles,
  },
};

export const BASE_NAV_LINKS = [
  { href: '/partner/dashboard/professional', label: 'Overview', icon: LayoutDashboard },
  { href: '/partner/dashboard/professional/onboarding', label: 'Onboarding Wizard', icon: Sparkles },
  { href: '/partner/dashboard/professional/businesses', label: 'My Businesses', icon: Building2 },
  { href: '/partner/dashboard/professional/branches', label: 'Branches', icon: GitBranch },
  { href: '/partner/dashboard/professional/customers', label: 'Customers & CRM', icon: Users },
  { href: '/partner/dashboard/professional/enquiries', label: 'Enquiries', icon: MessageSquare },
  { href: '/partner/dashboard/professional/calendar', label: 'Calendar & Bookings', icon: Calendar },
  { href: '/partner/dashboard/professional/services', label: 'Services & Pricing', icon: Package },
  { href: '/partner/dashboard/professional/inventory', label: 'Inventory & Rooms', icon: FolderKanban },
  { href: '/partner/dashboard/professional/staff', label: 'Staff & Attendance', icon: UserCheck },
  { href: '/partner/dashboard/professional/invoices', label: 'Invoices & Collections', icon: Receipt },
  { href: '/partner/dashboard/professional/quotations', label: 'Quotations', icon: FileText },
  { href: '/partner/dashboard/professional/expenses', label: 'Expenses', icon: CreditCard },
  { href: '/partner/dashboard/professional/documents', label: 'Document Centre', icon: FileText },
  { href: '/partner/dashboard/professional/billing-settings', label: 'Billing Settings', icon: Settings },
  { href: '/partner/dashboard/professional/subscription', label: 'Subscription', icon: CreditCard },
  { href: '/partner/dashboard/professional/growth', label: 'Grow My Business', icon: TrendingUp },
  { href: '/partner/dashboard/professional/reports', label: 'Reports', icon: BarChart3 },
  { href: '/partner/dashboard/professional/reviews', label: 'Reviews', icon: Star },
  { href: '/partner/dashboard/professional/notifications', label: 'Notifications', icon: Bell },
  { href: '/partner/dashboard/professional/profile', label: 'Business Profile', icon: Settings },
  { href: '/partner/dashboard/professional/kyc', label: 'KYC & Verification', icon: UserCheck },
  { href: '/partner/dashboard/professional/support', label: 'Support', icon: HelpCircle },
];

const VERTICAL_LABELS = {
  elder_care: {
    '/partner/dashboard/professional/inventory': 'Rooms & Beds',
    '/partner/dashboard/professional/calendar': 'Visits & Admissions',
    '/partner/dashboard/professional/customers': 'Residents & Families',
  },
  pg_hostels: {
    '/partner/dashboard/professional/inventory': 'Rooms & Beds',
    '/partner/dashboard/professional/calendar': 'Property Visits',
    '/partner/dashboard/professional/customers': 'Tenants & Leads',
  },
  unisex_salons: {
    '/partner/dashboard/professional/inventory': 'Chairs & Stock',
    '/partner/dashboard/professional/calendar': 'Appointments & Walk-In',
    '/partner/dashboard/professional/services': 'Services & Prices',
  },
  pet_care: {
    '/partner/dashboard/professional/inventory': 'Kennels & Boarding',
    '/partner/dashboard/professional/calendar': 'Grooming & Boarding',
    '/partner/dashboard/professional/customers': 'Pet Parents & Pets',
  },
  religious_services: {
    '/partner/dashboard/professional/inventory': 'Samagri & Kits',
    '/partner/dashboard/professional/calendar': 'Ceremonies & Dates',
    '/partner/dashboard/professional/services': 'Pooja Catalogue',
  },
};

export function getVerticalNavLinks(verticalKey) {
  const overrides = VERTICAL_LABELS[verticalKey] || {};
  return BASE_NAV_LINKS.map((item) => ({
    ...item,
    label: overrides[item.href] || item.label,
  }));
}
