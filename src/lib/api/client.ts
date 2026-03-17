// ===========================================
// API Client
// ===========================================

import { APP_CONFIG } from '@/constants/config';
import { normalizeUser } from '@/lib/auth/session';
import { clearAuthState, setSession } from '@/store/auth-slice';
import { store } from '@/store/redux-store';
import type { ApiResponse } from '@/types/api';

class ApiClient {
    private baseUrl: string;
    private timeout: number;

    constructor() {
        this.baseUrl = APP_CONFIG.api.baseUrl;
        this.timeout = APP_CONFIG.api.timeout;
    }

    private async getHeaders(): Promise<HeadersInit> {
        const headers: HeadersInit = {
            'Content-Type': 'application/json',
        };

        const token = store.getState().auth.token;
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        return headers;
    }

    private async request<T>(
        endpoint: string,
        options: RequestInit = {},
        hasRetried = false
    ): Promise<ApiResponse<T>> {
        const url = `${this.baseUrl}${endpoint}`;
        const headers = await this.getHeaders();

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);

        try {
            const response = await fetch(url, {
                ...options,
                credentials: 'include',
                headers: {
                    ...headers,
                    ...options.headers,
                },
                signal: controller.signal,
            });

            clearTimeout(timeoutId);

            const data = await response.json();

            if (!response.ok) {
                if (response.status === 401 && !hasRetried) {
                    const refreshed = await this.refreshSession();
                    if (refreshed) {
                        return this.request<T>(endpoint, options, true);
                    }
                }

                throw {
                    status: response.status,
                    message: data.message || 'An error occurred',
                    errors: data.errors,
                };
            }

            return data as ApiResponse<T>;
        } catch (error) {
            clearTimeout(timeoutId);

            if (error instanceof DOMException && error.name === 'AbortError') {
                throw {
                    status: 408,
                    message: 'Request timed out',
                };
            }

            throw error;
        }
    }

    private async refreshSession(): Promise<boolean> {
        try {
            const response = await fetch(`${this.baseUrl}/auth/refresh-token`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            const payload = await response.json();

            if (!response.ok || !payload?.data?.user || !payload?.data?.accessToken) {
                store.dispatch(clearAuthState());
                return false;
            }

            store.dispatch(
                setSession({
                    user: normalizeUser(payload.data.user),
                    token: payload.data.accessToken,
                    firebaseToken: null,
                })
            );

            return true;
        } catch {
            store.dispatch(clearAuthState());
            return false;
        }
    }

    async get<T>(endpoint: string, params?: Record<string, string>): Promise<ApiResponse<T>> {
        const queryString = params
            ? '?' + new URLSearchParams(params).toString()
            : '';
        return this.request<T>(`${endpoint}${queryString}`, {
            method: 'GET',
        });
    }

    async post<T>(endpoint: string, body?: unknown): Promise<ApiResponse<T>> {
        return this.request<T>(endpoint, {
            method: 'POST',
            body: body ? JSON.stringify(body) : undefined,
        });
    }

    async put<T>(endpoint: string, body?: unknown): Promise<ApiResponse<T>> {
        return this.request<T>(endpoint, {
            method: 'PUT',
            body: body ? JSON.stringify(body) : undefined,
        });
    }

    async patch<T>(endpoint: string, body?: unknown): Promise<ApiResponse<T>> {
        return this.request<T>(endpoint, {
            method: 'PATCH',
            body: body ? JSON.stringify(body) : undefined,
        });
    }

    async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
        return this.request<T>(endpoint, {
            method: 'DELETE',
        });
    }
}

// Singleton instance
export const apiClient = new ApiClient();
