// ===========================================
// API Endpoints
// ===========================================

export const API_ENDPOINTS = {
    auth: {
        login: '/auth/login',
        signup: '/auth/signup',
        logout: '/auth/logout',
        session: '/auth/session',
        refresh: '/auth/refresh',
    },
    dashboard: {
        kpis: '/dashboard/kpis',
        analytics: '/dashboard/analytics',
        charts: '/dashboard/charts',
    },
    vendors: {
        list: '/vendors',
        detail: (id: string) => `/vendors/${id}`,
        create: '/vendors',
        update: (id: string) => `/vendors/${id}`,
        delete: (id: string) => `/vendors/${id}`,
    },
    pharmacies: {
        list: '/pharmacies',
        detail: (id: string) => `/pharmacies/${id}`,
        create: '/pharmacies',
        update: (id: string) => `/pharmacies/${id}`,
        delete: (id: string) => `/pharmacies/${id}`,
    },
    reconciliation: {
        list: '/reconciliation',
        detail: (id: string) => `/reconciliation/${id}`,
        process: '/reconciliation/process',
        export: '/reconciliation/export',
    },
    financials: {
        documents: '/financials/documents',
        invoices: '/financials/invoices',
        reports: '/financials/reports',
    },
    users: {
        list: '/users',
        detail: (id: string) => `/users/${id}`,
        create: '/users',
        update: (id: string) => `/users/${id}`,
    },
} as const;
