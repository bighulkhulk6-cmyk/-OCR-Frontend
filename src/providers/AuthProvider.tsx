// ===========================================
// Auth Provider
// ===========================================

'use client';

import { useEffect } from 'react';
import { bootstrapAuth } from '@/store/auth-slice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const dispatch = useAppDispatch();
    const { isInitialized } = useAppSelector((state) => state.auth);

    useEffect(() => {
        void dispatch(bootstrapAuth());
    }, [dispatch]);

    if (!isInitialized) {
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
