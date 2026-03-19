'use client';

import { useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2, ArrowLeft, Crown, Building2, Shield, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { ROLE_ROUTE_MAP } from '@/constants/routes';
import { useToast } from '@/providers/ToastProvider';
import { useAuthStore } from '@/store/auth-store';
import { UserRole } from '@/types/auth';

// ── Role metadata ──────────────────────────────────────────────────────────────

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
        dashboardHref: string;    // real Next.js URL (route groups are ignored in URL)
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
        dashboardHref: '/super-admin',   // ← (dashboard) group is invisible in URL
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

// ── Helpers ────────────────────────────────────────────────────────────────────

function getPasswordStrength(pw: string): { score: number; label: string; color: string } {
    if (!pw) return { score: 0, label: '', color: '#E5E7EB' };
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    const map: Record<number, { label: string; color: string }> = {
        1: { label: 'Weak', color: '#EF4444' },
        2: { label: 'Fair', color: '#F59E0B' },
        3: { label: 'Good', color: '#3B82F6' },
        4: { label: 'Strong', color: '#10B981' },
    };
    return { score, ...(map[score] ?? { label: 'Weak', color: '#EF4444' }) };
}

// ── Component ──────────────────────────────────────────────────────────────────

export default function RoleSignupPage({ params }: { params: Promise<{ role: string }> }) {
    const { role } = use(params);
    const router = useRouter();
    const { showToast } = useToast();
    const { signup } = useAuthStore();

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        agreeTerms: false,
    });

    const meta = ROLE_META[role];

    if (!meta) {
        if (typeof window !== 'undefined') router.replace('/select-role?mode=signup');
        return null;
    }

    const Icon = meta.icon;
    const strength = getPasswordStrength(formData.password);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
        if (error) setError('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.name.trim()) return setError('Full name is required.');
        if (!formData.email.trim()) return setError('Email address is required.');
        if (formData.password.length < 8) return setError('Password must be at least 8 characters.');
        if (formData.password !== formData.confirmPassword) return setError('Passwords do not match.');
        if (!formData.agreeTerms) return setError('You must agree to the Terms & Privacy Policy.');

        setIsLoading(true);
        setError('');

        try {
            const result = await signup({
                name: formData.name,
                email: formData.email,
                password: formData.password,
                confirmPassword: formData.confirmPassword,
                role: meta.userRole,
            });

            showToast('Account created successfully', 'success');
            router.push(ROLE_ROUTE_MAP[result.user.role]);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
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
        <div className="w-full" style={{ maxWidth: '400px' }}>

            {/* ── Role badge ── */}
            <div style={{ marginBottom: '24px' }}>
                <button
                    onClick={() => router.push('/select-role?mode=signup')}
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

                {/* Role pill */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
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
                        <div style={{ fontSize: '11px', fontWeight: 600, color: '#9CA3AF', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                            Signing up as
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
                        margin: '0 0 6px 0',
                        lineHeight: '1.2',
                    }}
                >
                    Create your account
                </h1>
                <p style={{ fontSize: '14px', color: '#667085', margin: 0, lineHeight: '1.5' }}>
                    Fill in your details to get started.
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
                            fontSize: '13.5px',
                            color: '#dc2626',
                        }}
                    >
                        <span style={{ marginTop: '1px', flexShrink: 0 }}>⚠</span>
                        <span>{error}</span>
                    </div>
                )}

                {/* ── Full name ── */}
                <div style={{ marginBottom: '16px' }}>
                    <label htmlFor="signup-name" style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#344054', marginBottom: '6px' }}>
                        Full name
                    </label>
                    <input
                        id="signup-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="John Smith"
                        style={inputBase}
                        onFocus={(e) => Object.assign(e.currentTarget.style, focusStyle)}
                        onBlur={(e) => Object.assign(e.currentTarget.style, blurStyle)}
                    />
                </div>

                {/* ── Email ── */}
                <div style={{ marginBottom: '16px' }}>
                    <label htmlFor="signup-email" style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#344054', marginBottom: '6px' }}>
                        Email address
                    </label>
                    <input
                        id="signup-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="john@company.com"
                        style={inputBase}
                        onFocus={(e) => Object.assign(e.currentTarget.style, focusStyle)}
                        onBlur={(e) => Object.assign(e.currentTarget.style, blurStyle)}
                    />
                </div>

                {/* ── Password ── */}
                <div style={{ marginBottom: '8px' }}>
                    <label htmlFor="signup-password" style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#344054', marginBottom: '6px' }}>
                        Password
                    </label>
                    <div style={{ position: 'relative' }}>
                        <input
                            id="signup-password"
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            required
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Min. 8 characters"
                            style={{ ...inputBase, paddingRight: '44px' }}
                            onFocus={(e) => Object.assign(e.currentTarget.style, { ...focusStyle, paddingRight: '44px' })}
                            onBlur={(e) => Object.assign(e.currentTarget.style, { ...blurStyle, paddingRight: '44px' })}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#98a2b3', background: 'none', border: 'none', cursor: 'pointer' }}
                        >
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                    </div>

                    {/* Strength bar */}
                    {formData.password && (
                        <div style={{ marginTop: '8px' }}>
                            <div style={{ display: 'flex', gap: '4px', marginBottom: '4px' }}>
                                {[1, 2, 3, 4].map((i) => (
                                    <div
                                        key={i}
                                        style={{
                                            flex: 1,
                                            height: '3px',
                                            borderRadius: '2px',
                                            backgroundColor: i <= strength.score ? strength.color : '#E5E7EB',
                                            transition: 'background-color 0.2s',
                                        }}
                                    />
                                ))}
                            </div>
                            <div style={{ fontSize: '12px', color: strength.color, fontWeight: 500 }}>
                                {strength.label} password
                            </div>
                        </div>
                    )}
                </div>

                {/* ── Confirm password ── */}
                <div style={{ marginBottom: '20px', marginTop: formData.password ? '0' : '8px' }}>
                    <label htmlFor="signup-confirm" style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#344054', marginBottom: '6px', marginTop: '8px' }}>
                        Confirm password
                    </label>
                    <div style={{ position: 'relative' }}>
                        <input
                            id="signup-confirm"
                            name="confirmPassword"
                            type={showConfirm ? 'text' : 'password'}
                            autoComplete="new-password"
                            required
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            placeholder="Re-enter your password"
                            style={{
                                ...inputBase,
                                paddingRight: '44px',
                                borderColor: formData.confirmPassword && formData.confirmPassword !== formData.password
                                    ? '#FCA5A5'
                                    : formData.confirmPassword && formData.confirmPassword === formData.password
                                        ? '#6EE7B7'
                                        : '#D1D5DB',
                            }}
                            onFocus={(e) => Object.assign(e.currentTarget.style, { ...focusStyle, paddingRight: '44px' })}
                            onBlur={(e) => Object.assign(e.currentTarget.style, {
                                borderColor: formData.confirmPassword && formData.confirmPassword !== formData.password
                                    ? '#FCA5A5'
                                    : formData.confirmPassword && formData.confirmPassword === formData.password
                                        ? '#6EE7B7' : '#D1D5DB',
                                boxShadow: '0 1px 2px rgba(16,24,40,0.05)',
                                paddingRight: '44px',
                            })}
                        />
                        <button
                            type="button"
                            onClick={() => setShowConfirm(!showConfirm)}
                            style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#98a2b3', background: 'none', border: 'none', cursor: 'pointer' }}
                        >
                            {formData.confirmPassword && formData.confirmPassword === formData.password
                                ? <CheckCircle2 size={16} color="#10B981" />
                                : showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                    </div>
                </div>

                {/* ── Terms checkbox ── */}
                <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer', userSelect: 'none' }}>
                        <input
                            id="signup-terms"
                            name="agreeTerms"
                            type="checkbox"
                            checked={formData.agreeTerms}
                            onChange={handleChange}
                            style={{ width: '16px', height: '16px', borderRadius: '4px', cursor: 'pointer', accentColor: meta.accentColor, flexShrink: 0, marginTop: '2px' }}
                        />
                        <span style={{ fontSize: '13.5px', color: '#6B7280', lineHeight: '1.5' }}>
                            I agree to the{' '}
                            <Link href="#" style={{ color: meta.accentColor, fontWeight: 500, textDecoration: 'none' }}>Terms of Service</Link>{' '}
                            and{' '}
                            <Link href="#" style={{ color: meta.accentColor, fontWeight: 500, textDecoration: 'none' }}>Privacy Policy</Link>
                        </span>
                    </label>
                </div>

                {/* ── Submit ── */}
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
                    onMouseEnter={(e) => { if (!isLoading) e.currentTarget.style.backgroundColor = meta.accentHover; }}
                    onMouseLeave={(e) => { if (!isLoading) e.currentTarget.style.backgroundColor = meta.accentColor; }}
                >
                    {isLoading ? (
                        <>
                            <Loader2 style={{ width: '18px', height: '18px', animation: 'spin 1s linear infinite' }} />
                            Creating account…
                        </>
                    ) : (
                        `Create ${meta.label} account`
                    )}
                </button>
            </form>

            {/* ── Footer ── */}
            <div style={{ marginTop: '24px', textAlign: 'center' }}>
                <p style={{ fontSize: '14px', color: '#667085', margin: 0 }}>
                    Already have an account?{' '}
                    <Link
                        href={`/login/${role}`}
                        style={{ fontWeight: 600, color: meta.accentColor, textDecoration: 'none' }}
                    >
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
}
