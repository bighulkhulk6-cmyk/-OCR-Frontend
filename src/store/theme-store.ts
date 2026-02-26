// ===========================================
// Theme Store (Zustand)
// ===========================================

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { APP_CONFIG } from '@/constants/config';

export type Theme = 'light' | 'dark' | 'system';

interface ThemeState {
    theme: Theme;
    resolvedTheme: 'light' | 'dark';
}

interface ThemeActions {
    setTheme: (theme: Theme) => void;
    toggleTheme: () => void;
}

type ThemeStore = ThemeState & ThemeActions;

function getSystemTheme(): 'light' | 'dark' {
    if (typeof window === 'undefined') return 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function resolveTheme(theme: Theme): 'light' | 'dark' {
    if (theme === 'system') return getSystemTheme();
    return theme;
}

export const useThemeStore = create<ThemeStore>()(
    persist(
        (set, get) => ({
            theme: 'dark',
            resolvedTheme: 'dark',

            setTheme: (theme) => {
                const resolvedTheme = resolveTheme(theme);
                set({ theme, resolvedTheme });

                // Apply to DOM
                if (typeof document !== 'undefined') {
                    document.documentElement.classList.remove('light', 'dark');
                    document.documentElement.classList.add(resolvedTheme);
                }
            },

            toggleTheme: () => {
                const current = get().resolvedTheme;
                const newTheme = current === 'dark' ? 'light' : 'dark';
                get().setTheme(newTheme);
            },
        }),
        {
            name: APP_CONFIG.theme.storageKey,
            partialize: (state) => ({ theme: state.theme }),
            onRehydrateStorage: () => (state) => {
                if (state) {
                    const resolvedTheme = resolveTheme(state.theme);
                    state.resolvedTheme = resolvedTheme;

                    if (typeof document !== 'undefined') {
                        document.documentElement.classList.remove('light', 'dark');
                        document.documentElement.classList.add(resolvedTheme);
                    }
                }
            },
        }
    )
);
