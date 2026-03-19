'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { ROLE_ROUTE_MAP } from '@/constants/routes';
import { useToast } from '@/providers/ToastProvider';
import { useAuthStore } from '@/store/auth-store';

export default function LoginPage() {
    const router = useRouter();
    const { showToast } = useToast();
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [formData, setFormData] = useState({ email: '', password: '' });

    const { login, isLoading, error, clearError } = useAuthStore();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        clearError();

        try {
            const result = await login({ email: formData.email, password: formData.password });
            showToast('Signed in successfully', 'success');
            router.push(ROLE_ROUTE_MAP[result.user.role]);
        } catch (error) {
            showToast(
                error instanceof Error ? error.message : 'Login failed. Please try again.',
                'error'
            );
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
        if (error) clearError();
    };

    return (
        <div className="w-full" style={{ maxWidth: '360px' }}>

            {/* ── Header ── */}
            <div style={{ marginBottom: '28px' }}>
                <h1
                    style={{
                        fontSize: '30px',
                        fontWeight: 700,
                        lineHeight: '1.2',
                        letterSpacing: '-0.3px',
                        color: '#101828',
                        margin: 0,
                    }}
                >
                    Log in
                </h1>
                <p
                    style={{
                        fontSize: '15px',
                        color: '#667085',
                        marginTop: '8px',
                        marginBottom: 0,
                        lineHeight: '1.5',
                    }}
                >
                    Welcome back! Please enter your details.
                </p>
            </div>

            {/* ── Form ── */}
            <form onSubmit={handleSubmit} noValidate>

                {/* Error banner */}
                {error && (
                    <div
                        style={{
                            marginBottom: '16px',
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '10px',
                            borderRadius: '8px',
                            border: '1px solid #fecaca',
                            backgroundColor: '#fef2f2',
                            padding: '12px 16px',
                            fontSize: '14px',
                            color: '#dc2626',
                        }}
                    >
                        <span style={{ marginTop: '1px', flexShrink: 0, color: '#f87171' }}>⚠</span>
                        <span>{error}</span>
                    </div>
                )}

                {/* ── Email ── */}
                <div style={{ marginBottom: '20px' }}>
                    <label
                        htmlFor="login-email"
                        style={{
                            display: 'block',
                            fontSize: '14px',
                            fontWeight: 500,
                            color: '#344054',
                            marginBottom: '6px',
                        }}
                    >
                        Email
                    </label>
                    <input
                        id="login-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Enter your email"
                        style={{
                            display: 'block',
                            width: '100%',
                            boxSizing: 'border-box',
                            borderRadius: '8px',
                            border: '1px solid #d0d5dd',
                            backgroundColor: '#fff',
                            padding: '10px 14px',
                            fontSize: '15px',
                            color: '#101828',
                            boxShadow: '0 1px 2px rgba(16,24,40,0.05)',
                            outline: 'none',
                            transition: 'border-color 0.15s, box-shadow 0.15s',
                        }}
                        onFocus={(e) => {
                            e.currentTarget.style.borderColor = '#4db6b6';
                            e.currentTarget.style.boxShadow = '0 0 0 4px rgba(77,182,182,0.12), 0 1px 2px rgba(16,24,40,0.05)';
                        }}
                        onBlur={(e) => {
                            e.currentTarget.style.borderColor = '#d0d5dd';
                            e.currentTarget.style.boxShadow = '0 1px 2px rgba(16,24,40,0.05)';
                        }}
                    />
                </div>

                {/* ── Password ── */}
                <div style={{ marginBottom: '16px' }}>
                    <label
                        htmlFor="login-password"
                        style={{
                            display: 'block',
                            fontSize: '14px',
                            fontWeight: 500,
                            color: '#344054',
                            marginBottom: '6px',
                        }}
                    >
                        Password
                    </label>
                    <div style={{ position: 'relative' }}>
                        <input
                            id="login-password"
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="current-password"
                            required
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="••••••••"
                            style={{
                                display: 'block',
                                width: '100%',
                                boxSizing: 'border-box',
                                borderRadius: '8px',
                                border: '1px solid #d0d5dd',
                                backgroundColor: '#fff',
                                padding: '10px 44px 10px 14px',
                                fontSize: '15px',
                                color: '#101828',
                                boxShadow: '0 1px 2px rgba(16,24,40,0.05)',
                                outline: 'none',
                                transition: 'border-color 0.15s, box-shadow 0.15s',
                            }}
                            onFocus={(e) => {
                                e.currentTarget.style.borderColor = '#4db6b6';
                                e.currentTarget.style.boxShadow = '0 0 0 4px rgba(77,182,182,0.12), 0 1px 2px rgba(16,24,40,0.05)';
                            }}
                            onBlur={(e) => {
                                e.currentTarget.style.borderColor = '#d0d5dd';
                                e.currentTarget.style.boxShadow = '0 1px 2px rgba(16,24,40,0.05)';
                            }}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            style={{
                                position: 'absolute',
                                top: 0,
                                right: 0,
                                bottom: 0,
                                width: '44px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#98a2b3',
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                padding: 0,
                            }}
                        >
                            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                        </button>
                    </div>
                </div>

                {/* ── Remember me + Forgot password ── */}
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '24px',
                    }}
                >
                    <label
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            cursor: 'pointer',
                            userSelect: 'none',
                        }}
                    >
                        <input
                            id="remember-me"
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            style={{
                                width: '16px',
                                height: '16px',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                accentColor: '#4db6b6',
                                flexShrink: 0,
                                margin: 0,
                            }}
                        />
                        <span style={{ fontSize: '14px', fontWeight: 500, color: '#344054' }}>
                            Remember for 30 days
                        </span>
                    </label>

                    <Link
                        href="/forgot-password"
                        style={{
                            fontSize: '14px',
                            fontWeight: 600,
                            color: '#4db6b6',
                            textDecoration: 'none',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        Forgot password
                    </Link>
                </div>

                {/* ── Sign in button ── */}
                <button
                    type="submit"
                    disabled={isLoading}
                    style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        borderRadius: '8px',
                        backgroundColor: '#4db6b6',
                        border: '1px solid #4db6b6',
                        padding: '11px 18px',
                        fontSize: '15px',
                        fontWeight: 600,
                        color: '#fff',
                        cursor: isLoading ? 'not-allowed' : 'pointer',
                        opacity: isLoading ? 0.65 : 1,
                        boxShadow: '0 1px 2px rgba(16,24,40,0.05)',
                        transition: 'background-color 0.15s',
                        outline: 'none',
                    }}
                    onMouseEnter={(e) => {
                        if (!isLoading) e.currentTarget.style.backgroundColor = '#3da5a5';
                    }}
                    onMouseLeave={(e) => {
                        if (!isLoading) e.currentTarget.style.backgroundColor = '#4db6b6';
                    }}
                >
                    {isLoading ? (
                        <>
                            <Loader2
                                style={{
                                    width: '18px',
                                    height: '18px',
                                    animation: 'spin 1s linear infinite',
                                }}
                            />
                            Signing in…
                        </>
                    ) : (
                        'Sign in'
                    )}
                </button>
            </form>

            {/* ── Divider ── */}
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    margin: '20px 0',
                }}
            >
                <div style={{ flex: 1, height: '1px', backgroundColor: '#E5E7EB' }} />
                <span style={{ fontSize: '13px', color: '#9CA3AF', whiteSpace: 'nowrap' }}>or</span>
                <div style={{ flex: 1, height: '1px', backgroundColor: '#E5E7EB' }} />
            </div>

            {/* ── Role-based login button ── */}
            <button
                type="button"
                onClick={() => router.push('/select-role?mode=login')}
                style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    borderRadius: '8px',
                    backgroundColor: '#fff',
                    border: '1.5px solid #E5E7EB',
                    padding: '10px 18px',
                    fontSize: '14.5px',
                    fontWeight: 600,
                    color: '#374151',
                    cursor: 'pointer',
                    transition: 'border-color 0.15s, background-color 0.15s',
                    outline: 'none',
                }}
                onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#D1D5DB';
                    e.currentTarget.style.backgroundColor = '#F9FAFB';
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#E5E7EB';
                    e.currentTarget.style.backgroundColor = '#fff';
                }}
            >
                Sign in with a specific role
                <ArrowRight size={15} />
            </button>

            {/* ── Footer ── */}
            <div style={{ marginTop: '24px', textAlign: 'center' }}>
                <p style={{ fontSize: '14px', color: '#667085', margin: 0 }}>
                    Don&apos;t have an account?{' '}
                    <Link
                        href="/select-role?mode=signup"
                        style={{
                            fontWeight: 600,
                            color: '#4db6b6',
                            textDecoration: 'none',
                        }}
                    >
                        Sign up
                    </Link>
                </p>
            </div>
        </div>
    );
}
