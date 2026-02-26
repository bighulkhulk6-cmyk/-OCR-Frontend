// ===========================================
// useTheme Hook
// ===========================================

'use client';

import { useThemeStore } from '@/store/theme-store';
import type { Theme } from '@/store/theme-store';

export function useTheme() {
    const { theme, resolvedTheme, setTheme, toggleTheme } = useThemeStore();

    return {
        theme,
        resolvedTheme,
        setTheme,
        toggleTheme,
        isDark: resolvedTheme === 'dark',
        isLight: resolvedTheme === 'light',
        isSystem: theme === 'system',
    } as const;
}

export type { Theme };
