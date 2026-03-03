'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { ROLE_ROUTE_MAP } from '@/constants/routes';
import Link from 'next/link';
import { motion } from 'framer-motion';

// ─── Feature cards ────────────────────────────────────────────────────────────

const features = [
    {
        icon: (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4db6b6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
        ),
        label: 'Role-Based Access',
        desc: 'Super Admin, Admin, and User tiers with scoped permissions.',
    },
    {
        icon: (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4db6b6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" />
            </svg>
        ),
        label: 'Advanced Analytics',
        desc: 'Real-time financial health and operational efficiency tracking.',
    },
    {
        icon: (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4db6b6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
        ),
        label: 'OCR Intelligence',
        desc: 'Automated document extraction with configurable confidence thresholds.',
    },
    {
        icon: (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4db6b6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
            </svg>
        ),
        label: 'Financial Docs',
        desc: 'Manage invoices, petty cash, and vendor contracts in one place.',
    },
    {
        icon: (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4db6b6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14" />
                <polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 0 1-4 4H3" />
            </svg>
        ),
        label: 'Reconciliation',
        desc: 'Cross-reference EHR records with external invoices automatically.',
    },
    {
        icon: (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4db6b6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
            </svg>
        ),
        label: 'Audit Trail',
        desc: 'Full event history with timestamped logs across all modules.',
    },
];

const stats = [
    { value: '$1.2M+', label: 'Gross Collections' },
    { value: '94.2%', label: 'Operational Efficiency' },
    { value: '2,846', label: 'Vendor Records' },
    { value: '98%',   label: 'OCR Accuracy' },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function HomePage() {
    const router = useRouter();
    const { isAuthenticated, user } = useAuthStore();

    useEffect(() => {
        if (isAuthenticated && user) {
            router.push(ROLE_ROUTE_MAP[user.role]);
        }
    }, [isAuthenticated, user, router]);

    return (
        <div style={{
            minHeight: '100vh',
            backgroundColor: '#f9fafb',
            display: 'flex',
            flexDirection: 'column',
            overflowX: 'hidden',
        }}>

            {/* ── Navbar ── */}
            <header style={{
                position: 'sticky', top: 0, zIndex: 50,
                backgroundColor: 'rgba(255,255,255,0.92)',
                backdropFilter: 'blur(10px)',
                borderBottom: '1px solid #e5e7eb',
            }}>
                <div style={{
                    maxWidth: '1200px', margin: '0 auto',
                    padding: '0 16px', height: '64px',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    gap: '12px',
                    minWidth: 0,
                }}>
                    {/* Logo */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flexShrink: 1 }}>
                        <div style={{
                            width: '34px', height: '34px', borderRadius: '8px',
                            background: 'linear-gradient(135deg, #4db6b6 0%, #3a9fa0 100%)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                        }}>
                            <svg width="16" height="16" viewBox="0 0 14 14" fill="none">
                                <rect x="1" y="1" width="5" height="5" rx="1" fill="white" />
                                <rect x="8" y="1" width="5" height="5" rx="1" fill="white" />
                                <rect x="1" y="8" width="5" height="5" rx="1" fill="white" />
                                <rect x="8" y="8" width="5" height="5" rx="1" fill="white" />
                            </svg>
                        </div>
                        <span className="logo-full" style={{
                            fontSize: '14px', fontWeight: 700, color: '#111827', letterSpacing: '0.01em',
                            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                        }}>
                            ORION Health &amp; Wellness
                        </span>
                        {/* Short name — shown only below lg */}
                        <span className="logo-short" style={{
                            fontSize: '14px', fontWeight: 700, color: '#111827', letterSpacing: '0.01em',
                            whiteSpace: 'nowrap',
                        }}>
                            ORION
                        </span>
                    </div>

                    {/* Nav links */}
                    <div className="nav-actions">
                        <Link href="/login" className="nav-btn-secondary">
                            Sign In
                        </Link>
                        <Link href="/signup" className="nav-btn-primary">
                            Get Started
                        </Link>
                    </div>
                </div>
            </header>

            {/* ── Hero ── */}
            <section style={{
                position: 'relative',
                padding: '80px 24px 72px',
                textAlign: 'center',
                overflow: 'hidden',
            }}>
                {/* Background blobs */}
                <div style={{
                    position: 'absolute', top: '-80px', right: '-80px',
                    width: '400px', height: '400px', borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(77,182,182,0.12) 0%, transparent 70%)',
                    pointerEvents: 'none',
                }} />
                <div style={{
                    position: 'absolute', bottom: '-60px', left: '-60px',
                    width: '360px', height: '360px', borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(34,197,94,0.08) 0%, transparent 70%)',
                    pointerEvents: 'none',
                }} />

                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, ease: 'easeOut' }}
                    style={{ position: 'relative', zIndex: 1, maxWidth: '720px', margin: '0 auto' }}
                >
                    {/* Badge */}
                    <div style={{
                        display: 'inline-flex', alignItems: 'center', gap: '6px',
                        padding: '5px 14px', borderRadius: '20px',
                        backgroundColor: '#e6f7f7', border: '1px solid #b3e8e8',
                        fontSize: '12.5px', fontWeight: 600, color: '#4db6b6',
                        marginBottom: '24px',
                    }}>
                        <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: '#22c55e', display: 'inline-block' }} />
                        Enterprise Clinical Intelligence Platform
                    </div>

                    {/* Heading */}
                    <h1 style={{
                        fontSize: 'clamp(36px, 5vw, 58px)',
                        fontWeight: 800,
                        color: '#111827',
                        lineHeight: 1.12,
                        letterSpacing: '-0.03em',
                        margin: '0 0 10px 0',
                    }}>
                        ORION{' '}
                        <span style={{
                            background: 'linear-gradient(135deg, #4db6b6 0%, #22c55e 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            backgroundClip: 'text',
                        }}>
                            HEALTH
                        </span>
                    </h1>
                    <h1 style={{
                        fontSize: 'clamp(36px, 5vw, 58px)',
                        fontWeight: 800,
                        color: '#111827',
                        lineHeight: 1.12,
                        letterSpacing: '-0.03em',
                        margin: '0 0 24px 0',
                    }}>
                        &amp; WELLNESS
                    </h1>

                    <p style={{
                        fontSize: '17px', color: '#6b7280',
                        lineHeight: 1.65, marginBottom: '36px', maxWidth: '560px',
                        marginLeft: 'auto', marginRight: 'auto',
                    }}>
                        A powerful role-based governance platform with OCR intelligence,
                        vendor management, financial reconciliation, and real-time analytics.
                    </p>

                    {/* CTA buttons */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
                        <Link href="/login" style={{
                            display: 'inline-flex', alignItems: 'center', gap: '8px',
                            padding: '12px 28px', borderRadius: '10px',
                            backgroundColor: '#4db6b6', border: 'none',
                            fontSize: '15px', fontWeight: 600, color: '#fff',
                            textDecoration: 'none',
                            boxShadow: '0 4px 14px rgba(77,182,182,0.35)',
                            transition: 'all 0.15s',
                        }}>
                            Sign In to Dashboard
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M5 12h14M12 5l7 7-7 7" />
                            </svg>
                        </Link>
                        <Link href="/signup" style={{
                            display: 'inline-flex', alignItems: 'center',
                            padding: '12px 28px', borderRadius: '10px',
                            border: '1px solid #e5e7eb', backgroundColor: '#fff',
                            fontSize: '15px', fontWeight: 500, color: '#374151',
                            textDecoration: 'none', transition: 'all 0.15s',
                        }}>
                            Create Account
                        </Link>
                    </div>
                </motion.div>
            </section>

            {/* ── Stats strip ── */}
            <motion.section
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                style={{ padding: '0 24px 56px' }}
            >
                <div style={{
                    maxWidth: '900px', margin: '0 auto',
                    display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px',
                }}>
                    {stats.map((s) => (
                        <div key={s.label} style={{
                            backgroundColor: '#fff',
                            border: '1px solid #e5e7eb',
                            borderRadius: '12px',
                            padding: '20px 24px',
                            textAlign: 'center',
                        }}>
                            <p style={{ fontSize: '26px', fontWeight: 700, color: '#111827', margin: '0 0 4px 0' }}>{s.value}</p>
                            <p style={{ fontSize: '12.5px', color: '#9ca3af', margin: 0, fontWeight: 500 }}>{s.label}</p>
                        </div>
                    ))}
                </div>
            </motion.section>

            {/* ── Features grid ── */}
            <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                style={{ padding: '0 24px 80px' }}
            >
                <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
                    {/* Section heading */}
                    <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                        <h2 style={{ fontSize: '28px', fontWeight: 700, color: '#111827', margin: '0 0 8px 0' }}>
                            Everything you need, in one platform
                        </h2>
                        <p style={{ fontSize: '14.5px', color: '#6b7280', margin: 0 }}>
                            Built for clinical operations teams managing multi-site financial governance.
                        </p>
                    </div>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                        gap: '16px',
                    }}>
                        {features.map((f, i) => (
                            <motion.div
                                key={f.label}
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.4, delay: 0.1 * i }}
                                style={{
                                    backgroundColor: '#fff',
                                    border: '1px solid #e5e7eb',
                                    borderRadius: '12px',
                                    padding: '22px 24px',
                                    transition: 'box-shadow 0.15s, border-color 0.15s',
                                    cursor: 'default',
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.boxShadow = '0 4px 16px rgba(77,182,182,0.12)';
                                    e.currentTarget.style.borderColor = '#b3e8e8';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.boxShadow = 'none';
                                    e.currentTarget.style.borderColor = '#e5e7eb';
                                }}
                            >
                                <div style={{
                                    width: '40px', height: '40px', borderRadius: '10px',
                                    backgroundColor: '#e6f7f7',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    marginBottom: '14px',
                                }}>
                                    {f.icon}
                                </div>
                                <p style={{ fontSize: '14.5px', fontWeight: 600, color: '#111827', margin: '0 0 6px 0' }}>
                                    {f.label}
                                </p>
                                <p style={{ fontSize: '13px', color: '#6b7280', margin: 0, lineHeight: 1.55 }}>
                                    {f.desc}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </motion.section>

            {/* ── CTA Banner ── */}
            <motion.section
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                style={{ padding: '0 24px 80px' }}
            >
                <div style={{
                    maxWidth: '900px', margin: '0 auto',
                    background: 'linear-gradient(135deg, #4db6b6 0%, #3a9fa0 100%)',
                    borderRadius: '16px',
                    padding: '48px 40px',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    flexWrap: 'wrap', gap: '24px',
                    boxShadow: '0 8px 32px rgba(77,182,182,0.28)',
                }}>
                    <div>
                        <h2 style={{ fontSize: '22px', fontWeight: 700, color: '#fff', margin: '0 0 6px 0' }}>
                            Ready to take control of your clinical finances?
                        </h2>
                        <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.80)', margin: 0 }}>
                            Select your role and access your personalised dashboard instantly.
                        </p>
                    </div>
                    <Link href="/login" style={{
                        display: 'inline-flex', alignItems: 'center', gap: '8px',
                        padding: '12px 28px', borderRadius: '10px',
                        backgroundColor: '#fff', border: 'none',
                        fontSize: '14.5px', fontWeight: 700, color: '#4db6b6',
                        textDecoration: 'none', whiteSpace: 'nowrap',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                        transition: 'transform 0.15s',
                    }}>
                        Access Dashboard
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M5 12h14M12 5l7 7-7 7" />
                        </svg>
                    </Link>
                </div>
            </motion.section>

            {/* ── Footer ── */}
            <footer style={{
                marginTop: 'auto',
                borderTop: '1px solid #e5e7eb',
                backgroundColor: '#fff',
                padding: '20px 24px',
                textAlign: 'center',
            }}>
                <p style={{ fontSize: '13px', color: '#9ca3af', margin: 0 }}>
                    © {new Date().getFullYear()} Orion Health &amp; Wellness. All rights reserved.
                </p>
            </footer>
            {/* Add this anywhere near the bottom, before the final closing div */}
            <style>{`
                .nav-actions { flex-shrink: 0; display: flex; align-items: center; gap: 8px; }
                .nav-btn-secondary {
                    padding: 7px 12px; border-radius: 8px;
                    border: 1px solid #e5e7eb; background-color: #fff;
                    font-size: 13px; font-weight: 500; color: #374151;
                    text-decoration: none; white-space: nowrap;
                }
                .nav-btn-primary {
                    padding: 7px 12px; border-radius: 8px;
                    border: none; background-color: #4db6b6;
                    font-size: 13px; font-weight: 600; color: #fff;
                    text-decoration: none; white-space: nowrap;
                }
                @media (min-width: 480px) {
                    .nav-btn-secondary, .nav-btn-primary { padding: 8px 18px; font-size: 13.5px; }
                }
                .logo-short { display: none; }
                .logo-full  { display: inline; }

                @media (max-width: 600px) {
                    .logo-full  { display: none; }
                    .logo-short { display: inline; }
                }
            `}</style>
        </div>
    );
}