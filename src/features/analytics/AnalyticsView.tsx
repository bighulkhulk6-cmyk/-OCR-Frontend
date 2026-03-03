'use client';

import { useState } from 'react';
import {
    AreaChart, Area, XAxis, YAxis, Tooltip,
    ResponsiveContainer,
} from 'recharts';
import { DollarSign, Triangle, Activity, TrendingUp, ChevronDown } from 'lucide-react';

// ─── Role type ────────────────────────────────────────────────────────────────

export type AnalyticsRole = 'super_admin' | 'admin' | 'user';

// ─── Data ────────────────────────────────────────────────────────────────────

const trendData = [
    { month: 'Jan', revenue: 28000, leakage: 8000 },
    { month: 'Feb', revenue: 52000, leakage: 18000 },
    { month: 'Mar', revenue: 78000, leakage: 24000 },
    { month: 'Apr', revenue: 65000, leakage: 20000 },
    { month: 'May', revenue: 72000, leakage: 22000 },
    { month: 'Jun', revenue: 80000, leakage: 26000 },
];

const practiceData = [
    { name: 'Manhattan', value: 186, max: 305 },
    { name: 'Palo Alto', value: 305, max: 305 },
    { name: 'Austin', value: 237, max: 305 },
    { name: 'Chicago', value: 120, max: 305 },
];

// KPI cards — all shown to every role
const ALL_KPI_CARDS = [
    {
        label: 'Gross Collections',
        value: '$1,245,800',
        icon: DollarSign,
        iconColor: '#4db6b6',
        iconBg: '#59B6B51A',
        trend: '+',
        trendPct: '25%',
        trendColor: '#59B6B5',
        trendLabel: 'this month',
        trendArrow: '↑',


    },
    {
        label: 'Leakage Identified',
        value: '$12,400',
        icon: Triangle,
        iconColor: '#4db6b6',
        iconBg: '#59B6B51A',
        trend: '+',
        trendPct: '25%',
        trendColor: '#59B6B5',
        trendLabel: 'this month',
        trendArrow: '↑',
    },
    {
        label: 'Operational Efficiency',
        value: '94.2%',
        icon: Activity,
        iconColor: '#4db6b6',
        iconBg: '#59B6B51A',
        trend: '-',
        trendPct: '5%',
        trendColor: '#ef4444',
        trendLabel: 'ongoing now',
        trendArrow: '↓',
    },
    {
        label: 'Reconciliation Accuracy',
        value: '94.2%',
        icon: TrendingUp,
        iconColor: '#4db6b6',
        iconBg: '#59B6B51A',
        trend: '+',
        trendPct: '1.5%',
        trendColor: '#59B6B5',
        trendLabel: 'ongoing now',
        trendArrow: '↑',
    },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function KpiCard({ card }: { card: typeof ALL_KPI_CARDS[0] }) {
    const Icon = card.icon;
    return (
        <div
            style={{
                backgroundColor: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                padding: '20px 22px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                flex: '1 1 0',
                minWidth: '180px',
            }}
        >
            {/* Label row */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '13px', color: '#6b7280', fontWeight: 400 }}>
                    {card.label}
                </span>
                <div
                    style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '8px',
                        backgroundColor: card.iconBg,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                    }}
                >
                    <Icon size={17} color={card.iconColor} strokeWidth={1.8} />
                </div>
            </div>

            {/* Value */}
            <div style={{ fontSize: '26px', fontWeight: 700, color: '#111827', lineHeight: 1.1 }}>
                {card.value}
            </div>

            {/* Trend */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12.5px' }}>
                <span style={{ color: card.trendColor, fontWeight: 600 }}>
                    {card.trendArrow} {card.trendPct}
                </span>
                <span style={{ color: '#9ca3af' }}>{card.trendLabel}</span>
            </div>
        </div>
    );
}

function PracticeBar({ name, value, max }: { name: string; value: number; max: number }) {
    const pct = (value / max) * 100;
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ flex: 1, position: 'relative', height: '36px' }}>
                {/* Background track */}
                <div
                    style={{
                        position: 'absolute',
                        inset: 0,
                        backgroundColor: '#f3f4f6',
                        borderRadius: '6px',
                    }}
                />
                {/* Fill */}
                <div
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        height: '100%',
                        width: `${pct}%`,
                        backgroundColor: '#4db6b6',
                        borderRadius: '6px',
                        display: 'flex',
                        alignItems: 'center',
                        paddingLeft: '12px',
                    }}
                >
                    <span style={{ fontSize: '13px', fontWeight: 500, color: '#fff' }}>{name}</span>
                </div>
            </div>
            <span style={{ fontSize: '13px', color: '#374151', fontWeight: 500, minWidth: '28px', textAlign: 'right' }}>
                {value}
            </span>
        </div>
    );
}

// ─── Main exported view ───────────────────────────────────────────────────────

interface AnalyticsViewProps {
    role: AnalyticsRole;
}

export default function AnalyticsView({ role: _role }: AnalyticsViewProps) {
    const [period, setPeriod] = useState('Last 30 Days');
    const [isPeriodOpen, setIsPeriodOpen] = useState(false);
    const periods = ['Last 7 Days', 'Last 30 Days', 'Last 3 Months', 'Last 6 Months', 'Last Year'];

    const handleExport = () => {
        const headers = ['Month', 'Revenue', 'Leakage'];
        const csvContent = [
            headers.join(','),
            ...trendData.map(row => `${row.month},${row.revenue},${row.leakage}`)
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `analytics_report_${period.replace(/ /g, '_').toLowerCase()}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }; return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

            {/* ── Page Header ── */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                    <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#111827', margin: 0 }}>
                        Clinical Governance Overview
                    </h1>
                    <p style={{ fontSize: '13.5px', color: '#6b7280', marginTop: '4px', marginBottom: 0 }}>
                        Real-time financial health and operational efficiency tracking.
                    </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    {/* Period selector */}
                    <div style={{ position: 'relative' }}>
                        <button
                            onClick={() => setIsPeriodOpen(!isPeriodOpen)}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                padding: '9px 14px',
                                borderRadius: '8px',
                                border: isPeriodOpen ? '1px solid #4db6b6' : '1px solid #e5e7eb',
                                backgroundColor: '#fff',
                                fontSize: '13.5px',
                                color: '#374151',
                                fontWeight: 500,
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                                boxShadow: isPeriodOpen ? '0 0 0 3px rgba(77, 182, 182, 0.2)' : '0 1px 2px rgba(0,0,0,0.05)',
                                transition: 'all 0.2s ease',
                            }}
                        >
                            {period}
                            <ChevronDown
                                size={15}
                                color={isPeriodOpen ? "#4db6b6" : "#6b7280"}
                                style={{ transform: isPeriodOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }}
                            />
                        </button>

                        {isPeriodOpen && (
                            <>
                                <div
                                    style={{ position: 'fixed', inset: 0, zIndex: 40 }}
                                    onClick={() => setIsPeriodOpen(false)}
                                />
                                <div
                                    style={{
                                        position: 'absolute',
                                        top: 'calc(100% + 6px)',
                                        right: 0,
                                        backgroundColor: '#fff',
                                        border: '1px solid #e5e7eb',
                                        borderRadius: '10px',
                                        boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)',
                                        zIndex: 50,
                                        minWidth: '100%',
                                        padding: '6px',
                                        animation: 'fadeInUp 0.15s ease-out',
                                    }}
                                >
                                    {periods.map((p) => (
                                        <button
                                            key={p}
                                            onClick={() => {
                                                setPeriod(p);
                                                setIsPeriodOpen(false);
                                            }}
                                            style={{
                                                display: 'block',
                                                width: '100%',
                                                textAlign: 'left',
                                                padding: '8px 12px',
                                                border: 'none',
                                                backgroundColor: p === period ? '#e6f7f7' : 'transparent',
                                                color: p === period ? '#4db6b6' : '#374151',
                                                borderRadius: '6px',
                                                fontSize: '13.5px',
                                                fontWeight: p === period ? 600 : 400,
                                                cursor: 'pointer',
                                                whiteSpace: 'nowrap',
                                                transition: 'all 0.15s ease',
                                            }}
                                            onMouseEnter={(e) => {
                                                if (p !== period) e.currentTarget.style.backgroundColor = '#f9fafb';
                                            }}
                                            onMouseLeave={(e) => {
                                                if (p !== period) e.currentTarget.style.backgroundColor = 'transparent';
                                            }}
                                        >
                                            {p}
                                        </button>
                                    ))}
                                </div>
                                <style>{`
                                    @keyframes fadeInUp {
                                        from { opacity: 0; transform: translateY(-4px); }
                                        to   { opacity: 1; transform: translateY(0); }
                                    }
                                `}</style>
                            </>
                        )}
                    </div>

                    {/* Export — visible to all roles */}
                    <button
                        onClick={handleExport}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '9px 18px',
                            borderRadius: '8px',
                            border: 'none',
                            backgroundColor: '#59B6B5',
                            fontSize: '13.5px',
                            color: '#fff',
                            fontWeight: 600,
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                            transition: 'opacity 0.2s',
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.opacity = '0.9'}
                        onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
                    >
                        Export Report
                    </button>
                </div>
            </div>

            {/* ── KPI Cards ── */}
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                {ALL_KPI_CARDS.map((card) => (
                    <KpiCard key={card.label} card={card} />
                ))}
            </div>

            {/* ── Bottom Row: Chart + (optional) Leakage Panel ── */}
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'stretch' }}>

                {/* Revenue vs Leakage Trends */}
                <div
                    style={{
                        flex: '1 1 520px',
                        backgroundColor: '#fff',
                        border: '1px solid #e5e7eb',
                        borderRadius: '12px',
                        padding: '24px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px',
                    }}
                >
                    <div style={{ marginBottom: '4px' }}>
                        <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#111827', margin: 0 }}>
                            Revenue vs Leakage Trends
                        </h2>
                        <p style={{ fontSize: '12.5px', color: '#9ca3af', margin: '2px 0 0 0' }}>
                            Showing&nbsp; 6 months
                        </p>
                    </div>

                    {/* Area Chart */}
                    <div style={{ flex: 1, minHeight: '260px', marginTop: '8px' }}>
                        <ResponsiveContainer width="100%" height={260}>
                            <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#4db6b6" stopOpacity={0.35} />
                                        <stop offset="95%" stopColor="#4db6b6" stopOpacity={0.02} />
                                    </linearGradient>
                                    <linearGradient id="leakGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#a7e0e0" stopOpacity={0.50} />
                                        <stop offset="95%" stopColor="#a7e0e0" stopOpacity={0.02} />
                                    </linearGradient>
                                </defs>
                                <XAxis
                                    dataKey="month"
                                    tick={{ fontSize: 12, fill: '#9ca3af' }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis
                                    tick={{ fontSize: 12, fill: '#9ca3af' }}
                                    axisLine={false}
                                    tickLine={false}
                                    tickFormatter={(v) => `${v / 1000}k`}
                                    ticks={[0, 25000, 50000, 75000, 100000]}
                                />
                                <Tooltip
                                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                    formatter={((v: number | undefined, name: string) => [
                                        `$${(v ?? 0).toLocaleString()}`,
                                        name === 'revenue' ? 'Revenue' : 'Leakage',
                                    ]) as any}
                                    contentStyle={{
                                        fontSize: '12px',
                                        borderRadius: '8px',
                                        border: '1px solid #e5e7eb',
                                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                                    }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="revenue"
                                    stroke="#4db6b6"
                                    strokeWidth={2.5}
                                    fill="url(#revGrad)"
                                    dot={false}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="leakage"
                                    stroke="#a7e0e0"
                                    strokeWidth={2}
                                    fill="url(#leakGrad)"
                                    dot={false}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Footer */}
                    <div style={{ marginTop: '16px', borderTop: '1px solid #f3f4f6', paddingTop: '14px' }}>
                        <p style={{ fontSize: '13px', color: '#374151', margin: 0, fontWeight: 500 }}>
                            Trending up by{' '}
                            <span style={{ color: '#59B6B5', fontWeight: 600 }}>5.2%</span>
                            {' '}this month{' '}
                            <span style={{ fontSize: '14px' }}>↗</span>
                        </p>
                        <p style={{ fontSize: '12px', color: '#9ca3af', margin: '3px 0 0 0' }}>
                            January - June 2024
                        </p>
                    </div>
                </div>

                {/* Leakage by Practice — visible to all roles */}
                {(
                    <div
                        style={{
                            flex: '0 1 320px',
                            minWidth: '260px',
                            backgroundColor: '#fff',
                            border: '1px solid #e5e7eb',
                            borderRadius: '12px',
                            padding: '24px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0',
                        }}
                    >
                        <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#111827', margin: '0 0 24px 0' }}>
                            Leakage by Practice
                        </h2>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', flex: 1 }}>
                            {practiceData.map((item) => (
                                <PracticeBar key={item.name} {...item} />
                            ))}
                        </div>

                        {/* View Details button */}
                        <button
                            style={{
                                marginTop: '32px',
                                width: '100%',
                                padding: '10px',
                                borderRadius: '8px',
                                border: '1px solid #e5e7eb',
                                backgroundColor: '#fff',
                                fontSize: '13.5px',
                                fontWeight: 500,
                                color: '#6b7280',
                                cursor: 'pointer',
                                transition: 'border-color 0.15s, color 0.15s',
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.borderColor = '#4db6b6';
                                e.currentTarget.style.color = '#4db6b6';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.borderColor = '#e5e7eb';
                                e.currentTarget.style.color = '#6b7280';
                            }}
                        >
                            View Details
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
