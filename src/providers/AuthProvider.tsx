// ===========================================
// Auth Provider
// ===========================================

'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth-store';

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [isHydrated, setIsHydrated] = useState(false);

    useEffect(() => {
        // Wait for Zustand persist rehydration
        const unsubscribe = useAuthStore.persist.onFinishHydration(() => {
            setIsHydrated(true);
        });

        // If already hydrated
        if (useAuthStore.persist.hasHydrated()) {
            setIsHydrated(true);
        }

        return () => {
            unsubscribe();
        };
    }, []);

    if (!isHydrated) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-950">
                <div className="flex flex-col items-center gap-4">
                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-violet-500 border-t-transparent" />
                    <p className="text-sm text-gray-400 animate-pulse">Loading...</p>
                </div>
            </div>
        );
    }

    return <>{children}</>;
}
