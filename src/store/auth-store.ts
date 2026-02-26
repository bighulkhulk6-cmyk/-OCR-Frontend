// ===========================================
// Auth Store (Zustand)
// ===========================================

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import Cookies from 'js-cookie';
import type { AuthStore } from '@/types/auth';
import { UserRole } from '@/types/auth';
import { APP_CONFIG } from '@/constants/config';

// Mock user database for development
const MOCK_USERS = [
    {
        id: '1',
        email: 'superadmin@enterprise.com',
        password: 'Admin@123',
        name: 'Sarah Johnson',
        role: UserRole.SUPER_ADMIN,
        avatar: undefined,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
    },
    {
        id: '2',
        email: 'admin@enterprise.com',
        password: 'Admin@123',
        name: 'Michael Chen',
        role: UserRole.ADMIN,
        avatar: undefined,
        createdAt: '2024-01-15T00:00:00Z',
        updatedAt: '2024-01-15T00:00:00Z',
    },
    {
        id: '3',
        email: 'user@enterprise.com',
        password: 'Admin@123',
        name: 'Emily Davis',
        role: UserRole.USER,
        avatar: undefined,
        createdAt: '2024-02-01T00:00:00Z',
        updatedAt: '2024-02-01T00:00:00Z',
    },
];

export const useAuthStore = create<AuthStore>()(
    persist(
        (set) => ({
            // State
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,

            // Actions
            login: async (credentials) => {
                set({ isLoading: true, error: null });

                try {
                    // Simulate API delay
                    await new Promise((resolve) => setTimeout(resolve, 1000));

                    // Mock authentication
                    const foundUser = MOCK_USERS.find(
                        (u) => u.email === credentials.email && u.password === credentials.password
                    );

                    if (!foundUser) {
                        throw new Error('Invalid email or password');
                    }

                    const { password: _, ...user } = foundUser;
                    const token = `mock_token_${user.id}_${Date.now()}`;

                    set({
                        user,
                        token,
                        isAuthenticated: true,
                        isLoading: false,
                        error: null,
                    });

                    // Store token and role in cookies for middleware
                    Cookies.set('auth-token', token, { expires: 7 });
                    Cookies.set('user-role', user.role, { expires: 7 });
                    Cookies.set('is-authenticated', 'true', { expires: 7 });

                    // Store token in localStorage (legacy support if needed)
                    if (typeof window !== 'undefined') {
                        localStorage.setItem(APP_CONFIG.auth.tokenKey, token);
                    }
                } catch (error) {
                    set({
                        isLoading: false,
                        error: error instanceof Error ? error.message : 'Login failed',
                    });
                    throw error;
                }
            },

            signup: async (credentials) => {
                set({ isLoading: true, error: null });

                try {
                    // Simulate API delay
                    await new Promise((resolve) => setTimeout(resolve, 1500));

                    // Check if email exists
                    const existingUser = MOCK_USERS.find((u) => u.email === credentials.email);
                    if (existingUser) {
                        throw new Error('Email already registered');
                    }

                    // Create mock user
                    const newUser = {
                        id: String(MOCK_USERS.length + 1),
                        email: credentials.email,
                        name: credentials.name,
                        role: credentials.role,
                        avatar: undefined,
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                    };

                    const token = `mock_token_${newUser.id}_${Date.now()}`;

                    set({
                        user: newUser,
                        token,
                        isAuthenticated: true,
                        isLoading: false,
                        error: null,
                    });

                    // Store token and role in cookies for middleware
                    Cookies.set('auth-token', token, { expires: 7 });
                    Cookies.set('user-role', newUser.role, { expires: 7 });
                    Cookies.set('is-authenticated', 'true', { expires: 7 });

                    if (typeof window !== 'undefined') {
                        localStorage.setItem(APP_CONFIG.auth.tokenKey, token);
                    }
                } catch (error) {
                    set({
                        isLoading: false,
                        error: error instanceof Error ? error.message : 'Signup failed',
                    });
                    throw error;
                }
            },

            logout: () => {
                // Clear cookies
                Cookies.remove('auth-token');
                Cookies.remove('user-role');
                Cookies.remove('is-authenticated');

                if (typeof window !== 'undefined') {
                    localStorage.removeItem(APP_CONFIG.auth.tokenKey);
                }
                set({
                    user: null,
                    token: null,
                    isAuthenticated: false,
                    isLoading: false,
                    error: null,
                });
            },

            setUser: (user) => {
                if (user) {
                    Cookies.set('user-role', user.role, { expires: 7 });
                } else {
                    Cookies.remove('user-role');
                }
                set({ user });
            },
            setLoading: (isLoading) => set({ isLoading }),
            setError: (error) => set({ error }),
            clearError: () => set({ error: null }),
        }),
        {
            name: APP_CONFIG.auth.sessionKey,
            partialize: (state) => ({
                user: state.user,
                token: state.token,
                isAuthenticated: state.isAuthenticated,
            }),
        }
    )
);
