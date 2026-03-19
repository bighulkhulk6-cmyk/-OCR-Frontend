'use client';

import { useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2, ArrowLeft, Crown, Building2, Shield } from 'lucide-react';
import Link from 'next/link';
import { ROLE_ROUTE_MAP } from '@/constants/routes';
import { useToast } from '@/providers/ToastProvider';
import { useAuthStore } from '@/store/auth-store';
import { UserRole } from '@/types/auth';

const ROLE_META: Record<
    string,
    {
        label: string;
        icon: React.ElementType;
        iconColor: string;
        iconBg: string;
        accentColor: string;
        accentHover: string;
        accentRing: string;
        dashboardHref: string;
        userRole: UserRole;
    }
> = {
    'super-admin': {
        label: 'Super Admin',
        icon: Crown,
        iconColor: '#7C3AED',
        iconBg: '#F5F3FF',
        accentColor: '#7C3AED',
        accentHover: '#6D28D9',
        accentRing: 'rgba(124,58,237,0.12)',
        dashboardHref: '/super-admin',
        userRole: UserRole.SUPER_ADMIN,
    },
    admin: {
        label: 'Admin',
        icon: Building2,
        iconColor: '#2563EB',
        iconBg: '#EFF6FF',
        accentColor: '#2563EB',
        accentHover: '#1D4ED8',
        accentRing: 'rgba(37,99,235,0.12)',
        dashboardHref: '/admin',
        userRole: UserRole.ADMIN,
    },
    user: {
        label: 'User',
        icon: Shield,
        iconColor: '#EA580C',
        iconBg: '#FFF7ED',
        accentColor: '#EA580C',
        accentHover: '#C2410C',
        accentRing: 'rgba(234,88,12,0.12)',
        dashboardHref: '/user',
        userRole: UserRole.USER,
    },
};

export default function RoleLoginPage({ params }: { params: Promise<{ role: string }> }) {
    const { role } = use(params);
    const router = useRouter();
    const { showToast } = useToast();
    const { login } = useAuthStore();

    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({ email: '', password: '' });

    const meta = ROLE_META[role];

    if (!meta) {
        if (typeof window !== 'undefined') router.replace('/select-role?mode=login');
        return null;
    }

    const Icon = meta.icon;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
        if (error) setError('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.email.trim()) return setError('Email address is required.');
        if (!formData.password) return setError('Password is required.');

        setIsLoading(true);
        setError('');

        try {
            const result = await login({ email: formData.email, password: formData.password });
            showToast(`Signed in as ${result.user.name}`, 'success');
            router.push(ROLE_ROUTE_MAP[result.user.role]);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Invalid email or password. Please try again.';
            setError(message);
            showToast(message, 'error');
            setIsLoading(false);
        }
    };

    const inputBase: React.CSSProperties = {
        display: 'block',
        width: '100%',
        boxSizing: 'border-box',
        borderRadius: '8px',
        border: '1px solid #D1D5DB',
        backgroundColor: '#fff',
        padding: '10px 14px',
        fontSize: '14.5px',
        color: '#111827',
        boxShadow: '0 1px 2px rgba(16,24,40,0.05)',
        outline: 'none',
        transition: 'border-color 0.15s, box-shadow 0.15s',
    };

    const focusStyle = {
        borderColor: meta.accentColor,
        boxShadow: `0 0 0 4px ${meta.accentRing}, 0 1px 2px rgba(16,24,40,0.05)`,
    };

    const blurStyle = {
        borderColor: '#D1D5DB',
        boxShadow: '0 1px 2px rgba(16,24,40,0.05)',
    };

    return (
        <div className="w-full" style={{ maxWidth: '380px' }}>
            <div style={{ marginBottom: '28px' }}>
                <button
                    onClick={() => router.push('/select-role?mode=login')}
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '13px',
                        color: '#6B7280',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 0,
                        marginBottom: '20px',
                        fontWeight: 500,
                        transition: 'color 0.15s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = '#111827')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = '#6B7280')}
                >
                    <ArrowLeft size={14} />
                    Change role
                </button>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                    <div
                        style={{
                            width: '38px',
                            height: '38px',
                            borderRadius: '10px',
                            backgroundColor: meta.iconBg,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                        }}
                    >
                        <Icon size={18} color={meta.iconColor} strokeWidth={1.8} />
                    </div>
                    <div>
                        <div
                            style={{
                                fontSize: '11px',
                                fontWeight: 600,
                                color: '#9CA3AF',
                                letterSpacing: '0.08em',
                                textTransform: 'uppercase',
                            }}
                        >
                            Signing in as
                        </div>
                        <div style={{ fontSize: '16px', fontWeight: 700, color: '#111827' }}>{meta.label}</div>
                    </div>
                </div>

                <h1
                    style={{
                        fontSize: '28px',
                        fontWeight: 700,
                        letterSpacing: '-0.3px',
                        color: '#101828',
                        margin: '0 0 8px 0',
                        lineHeight: '1.2',
                    }}
                >
                    Welcome back
                </h1>
                <p style={{ fontSize: '14px', color: '#667085', margin: 0, lineHeight: '1.5' }}>
                    Sign in to your {meta.label} account.
                </p>
            </div>

            <form onSubmit={handleSubmit} noValidate>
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
                            fontSize: '13.5px',
                            color: '#dc2626',
                        }}
                    >
                        <span style={{ marginTop: '1px', flexShrink: 0 }}>!</span>
                        <span>{error}</span>
                    </div>
                )}

                <div style={{ marginBottom: '16px' }}>
                    <label
                        htmlFor="login-email"
                        style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#344054', marginBottom: '6px' }}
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
                        style={inputBase}
                        onFocus={(e) => Object.assign(e.currentTarget.style, focusStyle)}
                        onBlur={(e) => Object.assign(e.currentTarget.style, blurStyle)}
                    />
                </div>

                <div style={{ marginBottom: '16px' }}>
                    <label
                        htmlFor="login-password"
                        style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#344054', marginBottom: '6px' }}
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
                            placeholder="........"
                            style={{ ...inputBase, paddingRight: '44px' }}
                            onFocus={(e) => Object.assign(e.currentTarget.style, { ...focusStyle, paddingRight: '44px' })}
                            onBlur={(e) => Object.assign(e.currentTarget.style, { ...blurStyle, paddingRight: '44px' })}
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
                            }}
                        >
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                    </div>
                </div>

                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '24px',
                    }}
                >
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', userSelect: 'none' }}>
                        <input
                            id="remember-me"
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: meta.accentColor, margin: 0 }}
                        />
                        <span style={{ fontSize: '13.5px', fontWeight: 500, color: '#344054' }}>Remember me</span>
                    </label>

                    <Link
                        href="/forgot-password"
                        style={{ fontSize: '13.5px', fontWeight: 600, color: meta.accentColor, textDecoration: 'none', whiteSpace: 'nowrap' }}
                    >
                        Forgot password?
                    </Link>
                </div>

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
                        backgroundColor: meta.accentColor,
                        border: `1px solid ${meta.accentColor}`,
                        padding: '11px 18px',
                        fontSize: '15px',
                        fontWeight: 600,
                        color: '#fff',
                        cursor: isLoading ? 'not-allowed' : 'pointer',
                        opacity: isLoading ? 0.7 : 1,
                        boxShadow: '0 1px 2px rgba(16,24,40,0.05)',
                        transition: 'background-color 0.15s',
                        outline: 'none',
                    }}
                    onMouseEnter={(e) => {
                        if (!isLoading) e.currentTarget.style.backgroundColor = meta.accentHover;
                    }}
                    onMouseLeave={(e) => {
                        if (!isLoading) e.currentTarget.style.backgroundColor = meta.accentColor;
                    }}
                >
                    {isLoading ? (
                        <>
                            <Loader2 style={{ width: '18px', height: '18px', animation: 'spin 1s linear infinite' }} />
                            Signing in...
                        </>
                    ) : (
                        `Sign in as ${meta.label}`
                    )}
                </button>
            </form>

            <div style={{ marginTop: '24px', textAlign: 'center' }}>
                <p style={{ fontSize: '14px', color: '#667085', margin: 0 }}>
                    Don&apos;t have an account?{' '}
                    <Link
                        href={`/signup/${role}`}
                        style={{ fontWeight: 600, color: meta.accentColor, textDecoration: 'none' }}
                    >
                        Sign up
                    </Link>
                </p>
            </div>
        </div>
    );
}
