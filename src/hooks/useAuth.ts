// ===========================================
// useAuth Hook
// ===========================================

'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { ROLE_ROUTE_MAP } from '@/constants/routes';
import { store } from '@/store/redux-store';
import type { LoginCredentials, SignupCredentials } from '@/types/auth';

export function useAuth() {
    const router = useRouter();
    const {
        user,
        token,
        isAuthenticated,
        isLoading,
        error,
        login: storeLogin,
        signup: storeSignup,
        logout: storeLogout,
        clearError,
    } = useAuthStore();

    const login = useCallback(
        async (credentials: LoginCredentials) => {
            try {
                await storeLogin(credentials);
                const currentUser = store.getState().auth.user;
                if (currentUser) {
                    const redirectPath = ROLE_ROUTE_MAP[currentUser.role];
                    router.push(redirectPath);
                }
            } catch {
                // Error is already set in the store
            }
        },
        [storeLogin, router]
    );

    const signup = useCallback(
        async (credentials: SignupCredentials) => {
            try {
                await storeSignup(credentials);
                const currentUser = store.getState().auth.user;
                if (currentUser) {
                    const redirectPath = ROLE_ROUTE_MAP[currentUser.role];
                    router.push(redirectPath);
                }
            } catch {
                // Error is already set in the store
            }
        },
        [storeSignup, router]
    );

    const logout = useCallback(async () => {
        await storeLogout();
        if (typeof window !== 'undefined') {
            window.location.replace('/login');
            return;
        }
        router.replace('/login');
        router.refresh();
    }, [storeLogout, router]);

    return {
        user,
        token,
        isAuthenticated,
        isLoading,
        error,
        login,
        signup,
        logout,
        clearError,
    };
}
