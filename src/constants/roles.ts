// ===========================================
// Role Constants & Permissions
// ===========================================

import { UserRole } from '@/types/auth';
import type { DashboardModule } from '@/types/dashboard';

export const ROLE_LABELS: Record<UserRole, string> = {
    [UserRole.SUPER_ADMIN]: 'Super Admin',
    [UserRole.ADMIN]: 'Admin',
    [UserRole.USER]: 'User',
};

export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
    [UserRole.SUPER_ADMIN]: 'Full system access with analytics, vendor management, reconciliation, and expandable system modules.',
    [UserRole.ADMIN]: 'Manage vendors, pharmacies, reconciliation, and financial documents.',
    [UserRole.USER]: 'View analytics and reconciliation data.',
};

export const ROLE_COLORS: Record<UserRole, { bg: string; text: string; border: string }> = {
    [UserRole.SUPER_ADMIN]: {
        bg: 'bg-violet-500/10',
        text: 'text-violet-400',
        border: 'border-violet-500/30',
    },
    [UserRole.ADMIN]: {
        bg: 'bg-blue-500/10',
        text: 'text-blue-400',
        border: 'border-blue-500/30',
    },
    [UserRole.USER]: {
        bg: 'bg-emerald-500/10',
        text: 'text-emerald-400',
        border: 'border-emerald-500/30',
    },
};

// What modules each role can access
export const ROLE_PERMISSIONS: Record<UserRole, DashboardModule[]> = {
    [UserRole.SUPER_ADMIN]: ['analytics', 'vendors', 'pharmacies', 'reconciliation', 'system', 'users'],
    [UserRole.ADMIN]: ['analytics', 'vendors', 'pharmacies', 'reconciliation', 'financials'],
    [UserRole.USER]: ['analytics', 'reconciliation'],
};

export const ALL_ROLES = Object.values(UserRole);
