// ===========================================
// Application Configuration
// ===========================================

export const APP_CONFIG = {
    name: process.env.NEXT_PUBLIC_APP_NAME || 'Enterprise Dashboard',
    url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    version: process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0',
    api: {
        baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
        timeout: 30000,
        proxyBypassHeaderName: process.env.NEXT_PUBLIC_API_PROXY_BYPASS_HEADER_NAME || '',
        proxyBypassHeaderValue: process.env.NEXT_PUBLIC_API_PROXY_BYPASS_HEADER_VALUE || '',
    },
    websocket: {
        baseUrl: process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:5000',
    },
    auth: {
        tokenKey: 'auth_token',
        sessionKey: 'auth_session',
        cookieName: 'enterprise_session',
        tokenExpiry: 7,
    },
    pagination: {
        defaultPageSize: 10,
        pageSizeOptions: [10, 25, 50, 100],
    },
    theme: {
        defaultTheme: 'system' as const,
        storageKey: 'enterprise_theme',
    },
} as const;
