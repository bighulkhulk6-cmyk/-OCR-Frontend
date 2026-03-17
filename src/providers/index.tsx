// ===========================================
// Root Providers — Composes All Providers
// ===========================================

'use client';

import { ThemeProvider } from './ThemeProvider';
import { AuthProvider } from './AuthProvider';
import { QueryProvider } from './QueryProvider';
import { ReduxProvider } from './ReduxProvider';
import { ToastProvider } from './ToastProvider';

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <ReduxProvider>
            <QueryProvider>
                <ToastProvider>
                    <AuthProvider>
                        <ThemeProvider>
                            {children}
                        </ThemeProvider>
                    </AuthProvider>
                </ToastProvider>
            </QueryProvider>
        </ReduxProvider>
    );
}
