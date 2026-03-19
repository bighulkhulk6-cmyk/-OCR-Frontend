// ===========================================
// Root Providers — Composes All Providers
// ===========================================

'use client';

import { ThemeProvider } from './ThemeProvider';
import { AuthProvider } from './AuthProvider';
import { QueryProvider } from './QueryProvider';
import { ReduxProvider } from './ReduxProvider';
import { ToastProvider } from './ToastProvider';
import { NotificationProvider } from './NotificationProvider';

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <ReduxProvider>
            <QueryProvider>
                <ToastProvider>
                    <AuthProvider>
                        <NotificationProvider>
                            <ThemeProvider>
                                {children}
                            </ThemeProvider>
                        </NotificationProvider>
                    </AuthProvider>
                </ToastProvider>
            </QueryProvider>
        </ReduxProvider>
    );
}
