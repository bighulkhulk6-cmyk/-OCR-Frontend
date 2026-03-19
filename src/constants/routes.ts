// ===========================================
// Route Constants
// ===========================================

export const ROUTES = {
    // Public
    HOME: '/',

    // Auth
    LOGIN: '/login',
    SIGNUP: '/signup',
    FORGOT_PASSWORD: '/forgot-password',
    SELECT_ROLE: '/select-role',
    // Role-specific auth (append ?mode=login or ?mode=signup to SELECT_ROLE)
    LOGIN_ROLE: (role: string) => `/login/${role}` as const,
    SIGNUP_ROLE: (role: string) => `/signup/${role}` as const,

    // Super Admin
    SUPER_ADMIN: {
        DASHBOARD: '/super-admin',
        ANALYTICS: '/super-admin/analytics',
        VENDORS: '/super-admin/vendors',
        RECONCILIATION: '/super-admin/reconciliation',
        SYSTEM: '/super-admin/system',
        USERS: '/super-admin/users',
        SETTINGS: '/super-admin/settings',
        PHARMACIES: '#',
    },

    // Admin
    ADMIN: {
        DASHBOARD: '/admin',
        ANALYTICS: '/admin/analytics',
        VENDORS: '/admin/vendors',
        RECONCILIATION: '/admin/reconciliation',
        FINANCIALS: '/admin/financials',
        SETTINGS: '/admin/settings',
        PHARMACIES: '#',
    },

    // User
    USER: {
        DASHBOARD: '/user',
        ANALYTICS: '/user/analytics',
        RECONCILIATION: '/user/reconciliation',
        SETTINGS: '/user/settings',
    },
} as const;

// Route to role mapping for middleware
export const ROLE_ROUTE_MAP = {
    super_admin: '/super-admin/analytics',
    admin: '/admin',
    user: '/user',
} as const;

// Public routes that don't require authentication
export const PUBLIC_ROUTES = [
    ROUTES.HOME,
    ROUTES.LOGIN,
    ROUTES.SIGNUP,
    ROUTES.FORGOT_PASSWORD,
    ROUTES.SELECT_ROLE,
    '/login/',      // covers /login/[role]
    '/signup/',     // covers /signup/[role]
] as const;

// Auth routes (redirect to dashboard if already logged in)
export const AUTH_ROUTES = [
    ROUTES.LOGIN,
    ROUTES.SIGNUP,
    ROUTES.FORGOT_PASSWORD,
    ROUTES.SELECT_ROLE,
] as const;
