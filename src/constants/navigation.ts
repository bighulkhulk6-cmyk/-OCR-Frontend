// ===========================================
// Navigation Constants
// ===========================================

import { UserRole } from '@/types/auth';
import { ROUTES } from './routes';

export interface NavItem {
    id: string;
    label: string;
    href: string;
    icon: string;
    badge?: string;
    children?: NavItem[];
}

export const SUPER_ADMIN_NAV: NavItem[] = [
    {
        id: 'sa-dashboard',
        label: 'Dashboard',
        href: ROUTES.SUPER_ADMIN.DASHBOARD,
        icon: 'LayoutDashboard',
    },
    {
        id: 'sa-analytics',
        label: 'Analytics',
        href: ROUTES.SUPER_ADMIN.ANALYTICS,
        icon: 'BarChart3',
    },
    {
        id: 'sa-vendors',
        label: 'Vendors & Pharmacies',
        href: ROUTES.SUPER_ADMIN.VENDORS,
        icon: 'Building2',
        children: [
            {
                id: 'sa-vendors-list',
                label: 'Vendors',
                href: ROUTES.SUPER_ADMIN.VENDORS,
                icon: 'Store',
            },
            {
                id: 'sa-pharmacies-list',
                label: 'Pharmacies',
                href: ROUTES.SUPER_ADMIN.PHARMACIES,
                icon: 'Pill',
            },
        ],
    },
    {
        id: 'sa-reconciliation',
        label: 'Reconciliation',
        href: ROUTES.SUPER_ADMIN.RECONCILIATION,
        icon: 'ArrowLeftRight',
    },
    {
        id: 'sa-system',
        label: 'System Modules',
        href: ROUTES.SUPER_ADMIN.SYSTEM,
        icon: 'Settings2',
    },
    {
        id: 'sa-users',
        label: 'User Management',
        href: ROUTES.SUPER_ADMIN.USERS,
        icon: 'Users',
    },
    {
        id: 'sa-settings',
        label: 'Settings',
        href: ROUTES.SUPER_ADMIN.SETTINGS,
        icon: 'Settings',
    },
];

export const ADMIN_NAV: NavItem[] = [
    {
        id: 'admin-dashboard',
        label: 'Dashboard',
        href: ROUTES.ADMIN.DASHBOARD,
        icon: 'LayoutDashboard',
    },
    {
        id: 'admin-analytics',
        label: 'Analytics',
        href: ROUTES.ADMIN.ANALYTICS,
        icon: 'BarChart3',
    },
    {
        id: 'admin-vendors',
        label: 'Vendors & Pharmacies',
        href: ROUTES.ADMIN.VENDORS,
        icon: 'Building2',
        children: [
            {
                id: 'admin-vendors-list',
                label: 'Vendors',
                href: ROUTES.ADMIN.VENDORS,
                icon: 'Store',
            },
            {
                id: 'admin-pharmacies-list',
                label: 'Pharmacies',
                href: ROUTES.ADMIN.PHARMACIES,
                icon: 'Pill',
            },
        ],
    },
    {
        id: 'admin-reconciliation',
        label: 'Reconciliation',
        href: ROUTES.ADMIN.RECONCILIATION,
        icon: 'ArrowLeftRight',
    },
    {
        id: 'admin-financials',
        label: 'Financial Documents',
        href: ROUTES.ADMIN.FINANCIALS,
        icon: 'FileText',
    },
    {
        id: 'admin-settings',
        label: 'Settings',
        href: ROUTES.ADMIN.SETTINGS,
        icon: 'Settings',
    },
];

export const USER_NAV: NavItem[] = [
    {
        id: 'user-dashboard',
        label: 'Dashboard',
        href: ROUTES.USER.DASHBOARD,
        icon: 'LayoutDashboard',
    },
    {
        id: 'user-analytics',
        label: 'Analytics',
        href: ROUTES.USER.ANALYTICS,
        icon: 'BarChart3',
    },
    {
        id: 'user-reconciliation',
        label: 'Reconciliation',
        href: ROUTES.USER.RECONCILIATION,
        icon: 'ArrowLeftRight',
    },
    {
        id: 'user-settings',
        label: 'Settings',
        href: ROUTES.USER.SETTINGS,
        icon: 'Settings',
    },
];

export const ROLE_NAV_MAP: Record<UserRole, NavItem[]> = {
    [UserRole.SUPER_ADMIN]: SUPER_ADMIN_NAV,
    [UserRole.ADMIN]: ADMIN_NAV,
    [UserRole.USER]: USER_NAV,
};
