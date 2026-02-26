'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * /signup now redirects to /select-role?mode=signup
 * The role-specific signup forms live at /signup/[role]
 */
export default function SignupRedirectPage() {
    const router = useRouter();

    useEffect(() => {
        router.replace('/select-role?mode=signup');
    }, [router]);

    return (
        <div
            style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#9CA3AF',
                fontSize: '14px',
            }}
        >
            Redirecting…
        </div>
    );
}