'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Crown, Building2, Shield, ChevronRight, ArrowLeft, LogIn, UserPlus } from 'lucide-react';
import { Suspense } from 'react';

const roles = [
    {
        id: 'super-admin',
        role: 'Super Admin',
        description: 'Full system access — analytics, vendors, reconciliation & system modules.',
        icon: Crown,
        iconColor: '#7C3AED',
        iconBg: '#F5F3FF',
        accentColor: '#7C3AED',
        accentLight: '#EDE9FE',
    },
    {
        id: 'admin',
        role: 'Admin',
        description: 'Manage vendors, pharmacies, reconciliation & financial documents.',
        icon: Building2,
        iconColor: '#2563EB',
        iconBg: '#EFF6FF',
        accentColor: '#2563EB',
        accentLight: '#DBEAFE',
    },
    {
        id: 'user',
        role: 'User',
        description: 'View analytics and reconciliation data with read access.',
        icon: Shield,
        iconColor: '#EA580C',
        iconBg: '#FFF7ED',
        accentColor: '#EA580C',
        accentLight: '#FFEDD5',
    },
];

function SelectRoleContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const mode = searchParams.get('mode') === 'login' ? 'login' : 'signup';
    const isLogin = mode === 'login';

    const handleRoleSelect = (roleId: string) => {
        if (isLogin) {
            router.push(`/login/${roleId}`);
        } else {
            router.push(`/signup/${roleId}`);
        }
    };

    return (
        <div
            style={{
                minHeight: '100vh',
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #f0f9ff 0%, #e8f5f5 50%, #f5f3ff 100%)',
                padding: '16px',
                boxSizing: 'border-box',
            }}
        >
            
            <div
                style={{
                    width: '100%',
                    maxWidth: '520px',
                    backgroundColor: '#ffffff',
                    borderRadius: '24px',
                    padding: 'clamp(20px, 5vw, 40px) clamp(16px, 5vw, 36px) clamp(20px, 4vw, 32px)',
                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.07), 0 20px 60px -10px rgba(0,0,0,0.12)',
                    boxSizing: 'border-box',
                }}
            >
                {/* Back button */}
                <button
                    onClick={() => router.push('/login')}
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '13px',
                        fontWeight: 500,
                        color: '#6B7280',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '0',
                        marginBottom: '24px',
                        transition: 'color 0.15s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = '#111827')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = '#6B7280')}
                >
                    <ArrowLeft size={15} />
                    Back to Login
                </button>

                {/* Header */}
                <div style={{ marginBottom: '24px' }}>
                    {/* Mode badge */}
                    <div
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            backgroundColor: isLogin ? '#EFF6FF' : '#F0FDF4',
                            color: isLogin ? '#2563EB' : '#16A34A',
                            borderRadius: '20px',
                            padding: '4px 12px',
                            fontSize: '12px',
                            fontWeight: 600,
                            letterSpacing: '0.04em',
                            textTransform: 'uppercase',
                            marginBottom: '14px',
                        }}
                    >
                        {isLogin ? <LogIn size={12} /> : <UserPlus size={12} />}
                        {isLogin ? 'Sign In' : 'Create Account'}
                    </div>

                    <h1
                        style={{
                            fontSize: 'clamp(20px, 5vw, 26px)',
                            fontWeight: 700,
                            color: '#111827',
                            margin: '0 0 8px 0',
                            letterSpacing: '-0.3px',
                            lineHeight: '1.2',
                        }}
                    >
                        {isLogin ? 'Who are you?' : 'Choose your role'}
                    </h1>
                    <p
                        style={{
                            fontSize: '14px',
                            color: '#6B7280',
                            margin: 0,
                            lineHeight: '1.5',
                        }}
                    >
                        {isLogin
                            ? 'Select your role to access your personalised dashboard.'
                            : "Select the role that best describes how you'll use the platform."}
                    </p>
                </div>

                {/* Role Cards */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {roles.map((item) => {
                        const Icon = item.icon;
                        return (
                            <button
                                key={item.id}
                                onClick={() => handleRoleSelect(item.id)}
                                style={{
                                    width: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    padding: 'clamp(12px, 3vw, 16px) clamp(12px, 4vw, 20px)',
                                    borderRadius: '14px',
                                    border: '1.5px solid #E5E7EB',
                                    backgroundColor: '#FAFAFA',
                                    cursor: 'pointer',
                                    textAlign: 'left',
                                    transition: 'all 0.18s ease',
                                    boxSizing: 'border-box',
                                    gap: '10px',
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.borderColor = item.accentColor;
                                    e.currentTarget.style.backgroundColor = item.accentLight;
                                    e.currentTarget.style.boxShadow = `0 4px 16px ${item.accentColor}22`;
                                    e.currentTarget.style.transform = 'translateY(-1px)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.borderColor = '#E5E7EB';
                                    e.currentTarget.style.backgroundColor = '#FAFAFA';
                                    e.currentTarget.style.boxShadow = 'none';
                                    e.currentTarget.style.transform = 'translateY(0)';
                                }}
                            >
                                {/* Left: Icon + Text */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: 0 }}>
                                    <div
                                        style={{
                                            width: '40px',
                                            height: '40px',
                                            borderRadius: '10px',
                                            backgroundColor: item.iconBg,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            flexShrink: 0,
                                        }}
                                    >
                                        <Icon size={18} color={item.iconColor} strokeWidth={1.75} />
                                    </div>

                                    
                                    <div style={{ minWidth: 0, flex: 1 }}>
                                        <div
                                            style={{
                                                fontSize: 'clamp(13px, 3vw, 15px)',
                                                fontWeight: 600,
                                                color: '#111827',
                                                lineHeight: '1.3',
                                                marginBottom: '3px',
                                            }}
                                        >
                                            {item.role}
                                        </div>
                                        <div
                                            style={{
                                                fontSize: 'clamp(11px, 2.5vw, 12.5px)',
                                                fontWeight: 400,
                                                color: '#9CA3AF',
                                                lineHeight: '1.45',
                                                /* FIX 6: allow wrapping, no truncation */
                                                whiteSpace: 'normal',
                                                wordBreak: 'break-word',
                                            }}
                                        >
                                            {item.description}
                                        </div>
                                    </div>
                                </div>

                                {/* Right: Chevron */}
                                <ChevronRight size={18} color="#D1D5DB" strokeWidth={2} style={{ flexShrink: 0 }} />
                            </button>
                        );
                    })}
                </div>

                {/* Footer */}
                <div style={{ marginTop: '24px', textAlign: 'center' }}>
                    <p style={{ fontSize: '13px', color: '#9CA3AF', margin: 0 }}>
                        {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
                        <button
                            onClick={() => router.push(isLogin ? '/select-role?mode=signup' : '/select-role?mode=login')}
                            style={{
                                color: '#4db6b6',
                                fontWeight: 600,
                                textDecoration: 'none',
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                fontSize: '13px',
                                padding: 0,
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.textDecoration = 'underline')}
                            onMouseLeave={(e) => (e.currentTarget.style.textDecoration = 'none')}
                        >
                            {isLogin ? 'Sign up instead' : 'Sign in instead'}
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function SelectRolePage() {
    return (
        <Suspense fallback={
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #f0f9ff 0%, #e8f5f5 50%, #f5f3ff 100%)',
            }}>
                <div style={{ color: '#6B7280', fontSize: '14px' }}>Loading…</div>
            </div>
        }>
            <SelectRoleContent />
        </Suspense>
    );
}