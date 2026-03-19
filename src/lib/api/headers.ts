import { APP_CONFIG } from '@/constants/config';

export function buildApiHeaders(includeJson = true, token?: string | null): HeadersInit {
    const bypassHeader =
        APP_CONFIG.api.proxyBypassHeaderName && APP_CONFIG.api.proxyBypassHeaderValue
            ? { [APP_CONFIG.api.proxyBypassHeaderName]: APP_CONFIG.api.proxyBypassHeaderValue }
            : {};

    return {
        Accept: 'application/json',
        ...bypassHeader,
        ...(includeJson ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
}
