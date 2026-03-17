// ===========================================
// API Endpoints
// ===========================================

export const API_ENDPOINTS = {
    auth: {
        login: '/auth/login',
        signup: '/auth/register',
        logout: '/auth/logout',
        session: '/auth/profile',
        refresh: '/auth/refresh-token',
        changePassword: '/auth/change-password',
    },
    accountConfig: {
        settings: '/account-config',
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
        contractSummary: (id: string) => `/vendors/${id}/contract-summary`,
        documents: (id: string) => `/vendors/${id}/financial-documents`,
        products: (id: string) => `/vendors/${id}/products`,
        productDetail: (vendorId: string, productId: string) => `/vendors/${vendorId}/products/${productId}`,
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
        documents: '/financial-documents',
        detail: (id: string) => `/financial-documents/${id}`,
        stats: '/financial-documents/stats',
        invoices: '/financials/invoices',
        reports: '/financials/reports',
    },
    approvals: {
        queue: '/approvals/queue',
        approve: (id: string) => `/approvals/${id}/approve`,
        reject: (id: string) => `/approvals/${id}/reject`,
        update: (id: string) => `/approvals/${id}`,
    },
    auditLogs: {
        list: '/audit-logs',
    },
    users: {
        list: '/users',
        detail: (id: string) => `/users/${id}`,
        create: '/users',
        update: (id: string) => `/users/${id}`,
    },
} as const;
