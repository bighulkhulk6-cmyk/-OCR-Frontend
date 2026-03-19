'use client';

import { useEffect, useMemo, useState, type ComponentProps } from 'react';
import {
    AreaChart, Area, XAxis, YAxis, Tooltip,
    ResponsiveContainer,
} from 'recharts';
import { DollarSign, Triangle, Activity, TrendingUp, ChevronDown } from 'lucide-react';
import { useToast } from '@/providers/ToastProvider';
import {
    exportAnalyticsReport,
    getAnalyticsCharts,
    getAnalyticsKpis,
    type AnalyticsCharts,
    type AnalyticsKpis,
    type AnalyticsPeriodCode,
} from '@/lib/api/analytics';

export type AnalyticsRole = 'super_admin' | 'admin' | 'user';

const KPI_CARD_META = [
    {
        key: 'grossCollections',
        label: 'Gross Collections',
        icon: DollarSign,
        iconColor: '#4db6b6',
        iconBg: '#59B6B51A',
    },
    {
        key: 'leakageIdentified',
        label: 'Leakage Identified',
        icon: Triangle,
        iconColor: '#4db6b6',
        iconBg: '#59B6B51A',
    },
    {
        key: 'operationalEfficiency',
        label: 'Operational Efficiency',
        icon: Activity,
        iconColor: '#4db6b6',
        iconBg: '#59B6B51A',
    },
    {
        key: 'reconciliationAccuracy',
        label: 'Reconciliation Accuracy',
        icon: TrendingUp,
        iconColor: '#4db6b6',
        iconBg: '#59B6B51A',
    },
];

const EMPTY_KPIS: AnalyticsKpis = {
    grossCollections: { value: 0, formatted: '$0', trendPct: 0, trendDirection: 'up', trendLabel: 'vs previous period' },
    leakageIdentified: { value: 0, formatted: '$0', trendPct: 0, trendDirection: 'up', trendLabel: 'vs previous period' },
    operationalEfficiency: { value: 0, formatted: '0%', trendPct: 0, trendDirection: 'up', trendLabel: 'vs previous period' },
    reconciliationAccuracy: { value: 0, formatted: '0%', trendPct: 0, trendDirection: 'up', trendLabel: 'vs previous period' },
};

const EMPTY_CHARTS: AnalyticsCharts = {
    trend: [],
    leakageByPractice: [],
    summary: {
        trendingUpPct: 0,
        periodLabel: '--',
    },
};

function KpiCard({
    card,
}: {
    card: typeof KPI_CARD_META[number] & {
        value: string;
        trendPct: number;
        trendLabel: string;
        trendDirection: 'up' | 'down';
    };
}) {
    const Icon = card.icon;
    const trendColor = card.trendDirection === 'down' ? '#ef4444' : '#59B6B5';
    const trendArrow = card.trendDirection === 'down' ? '↓' : '↑';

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

            <div style={{ fontSize: '26px', fontWeight: 700, color: '#111827', lineHeight: 1.1 }}>
                {card.value}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12.5px' }}>
                <span style={{ color: trendColor, fontWeight: 600 }}>
                    {trendArrow} {card.trendPct}%
                </span>
                <span style={{ color: '#9ca3af' }}>{card.trendLabel}</span>
            </div>
        </div>
    );
}

function PracticeBar({ name, value, max }: { name: string; value: number; max: number }) {
    const pct = max > 0 ? (value / max) * 100 : 0;
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ flex: 1, position: 'relative', height: '36px' }}>
                <div
                    style={{
                        position: 'absolute',
                        inset: 0,
                        backgroundColor: '#f3f4f6',
                        borderRadius: '6px',
                    }}
                />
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

interface AnalyticsViewProps {
    role: AnalyticsRole;
}

const tooltipFormatter: NonNullable<ComponentProps<typeof Tooltip>['formatter']> = (value, name) => {
    const normalizedValue = typeof value === 'number' ? value : Number(value || 0);
    return [
        `$${normalizedValue.toLocaleString()}`,
        name === 'revenue' ? 'Revenue' : 'Leakage',
    ];
};

export default function AnalyticsView(props: AnalyticsViewProps) {
    void props.role;
    const { showToast } = useToast();
    const [period, setPeriod] = useState('Last 30 Days');
    const [isPeriodOpen, setIsPeriodOpen] = useState(false);
    const [kpis, setKpis] = useState<AnalyticsKpis>(EMPTY_KPIS);
    const [charts, setCharts] = useState<AnalyticsCharts>(EMPTY_CHARTS);
    const [isLoading, setIsLoading] = useState(true);
    const periods = ['Last 7 Days', 'Last 30 Days', 'Last 3 Months', 'Last 6 Months', 'Last Year'];

    const periodCode = useMemo<AnalyticsPeriodCode>(() => {
        switch (period) {
            case 'Last 7 Days':
                return '7d';
            case 'Last 3 Months':
                return '3m';
            case 'Last 6 Months':
                return '6m';
            case 'Last Year':
                return '1y';
            case 'Last 30 Days':
            default:
                return '30d';
        }
    }, [period]);

    useEffect(() => {
        let isMounted = true;

        const loadAnalytics = async () => {
            setIsLoading(true);
            try {
                const [nextKpis, nextCharts] = await Promise.all([
                    getAnalyticsKpis(periodCode),
                    getAnalyticsCharts(periodCode),
                ]);

                if (!isMounted) return;
                setKpis(nextKpis);
                setCharts(nextCharts);
            } catch (error) {
                if (!isMounted) return;
                setKpis(EMPTY_KPIS);
                setCharts(EMPTY_CHARTS);
                showToast(error instanceof Error ? error.message : 'Failed to load analytics data', 'error');
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };

        void loadAnalytics();

        return () => {
            isMounted = false;
        };
    }, [periodCode, showToast]);

    const handleExport = async () => {
        try {
            const csvContent = await exportAnalyticsReport(periodCode);
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', `analytics_report_${period.replace(/ /g, '_').toLowerCase()}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            showToast(error instanceof Error ? error.message : 'Failed to export analytics report', 'error');
        }
    };

    const allKpiCards = [
        { ...KPI_CARD_META[0], value: kpis.grossCollections.formatted, trendPct: kpis.grossCollections.trendPct, trendLabel: kpis.grossCollections.trendLabel, trendDirection: kpis.grossCollections.trendDirection },
        { ...KPI_CARD_META[1], value: kpis.leakageIdentified.formatted, trendPct: kpis.leakageIdentified.trendPct, trendLabel: kpis.leakageIdentified.trendLabel, trendDirection: kpis.leakageIdentified.trendDirection },
        { ...KPI_CARD_META[2], value: kpis.operationalEfficiency.formatted, trendPct: kpis.operationalEfficiency.trendPct, trendLabel: kpis.operationalEfficiency.trendLabel, trendDirection: kpis.operationalEfficiency.trendDirection },
        { ...KPI_CARD_META[3], value: kpis.reconciliationAccuracy.formatted, trendPct: kpis.reconciliationAccuracy.trendPct, trendLabel: kpis.reconciliationAccuracy.trendLabel, trendDirection: kpis.reconciliationAccuracy.trendDirection },
    ];

    const chartData = charts.trend.length > 0 ? charts.trend : [{ period: '--', revenue: 0, leakage: 0 }];
    const practiceData = charts.leakageByPractice.length > 0 ? charts.leakageByPractice : [{ name: '--', value: 0, max: 1 }];
    const chartSummaryPct = charts.summary.trendingUpPct;
    const chartSummaryDirection = chartSummaryPct < 0 ? 'down' : 'up';
    const chartSummaryColor = chartSummaryDirection === 'down' ? '#ef4444' : '#59B6B5';
    const chartSummaryArrow = chartSummaryDirection === 'down' ? '↘' : '↗';

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                    <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#111827', margin: 0 }}>
                        Clinical Governance Overview
                    </h1>
                    <p style={{ fontSize: '13.5px', color: '#6b7280', marginTop: '4px', marginBottom: 0 }}>
                        {isLoading ? 'Loading analytics...' : 'Real-time financial health and operational efficiency tracking.'}
                    </p>
                    {/* <p style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px', marginBottom: 0 }}>
                        Role scope: {role.replace('_', ' ')}
                    </p> */}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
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
                                color={isPeriodOpen ? '#4db6b6' : '#6b7280'}
                                style={{ transform: isPeriodOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }}
                            />
                        </button>

                        {isPeriodOpen && (
                            <>
                                <div style={{ position: 'fixed', inset: 0, zIndex: 40 }} onClick={() => setIsPeriodOpen(false)} />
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
                                    {periods.map((item) => (
                                        <button
                                            key={item}
                                            onClick={() => {
                                                setPeriod(item);
                                                setIsPeriodOpen(false);
                                            }}
                                            style={{
                                                display: 'block',
                                                width: '100%',
                                                textAlign: 'left',
                                                padding: '8px 12px',
                                                border: 'none',
                                                backgroundColor: item === period ? '#e6f7f7' : 'transparent',
                                                color: item === period ? '#4db6b6' : '#374151',
                                                borderRadius: '6px',
                                                fontSize: '13.5px',
                                                fontWeight: item === period ? 600 : 400,
                                                cursor: 'pointer',
                                                whiteSpace: 'nowrap',
                                            }}
                                        >
                                            {item}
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

                    <button
                        onClick={() => void handleExport()}
                        disabled={isLoading}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '9px 18px',
                            borderRadius: '8px',
                            border: 'none',
                            backgroundColor: isLoading ? '#9fd5d5' : '#59B6B5',
                            fontSize: '13.5px',
                            color: '#fff',
                            fontWeight: 600,
                            cursor: isLoading ? 'not-allowed' : 'pointer',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        Export Report
                    </button>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                {allKpiCards.map((card) => (
                    <KpiCard key={card.label} card={card} />
                ))}
            </div>

            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'stretch' }}>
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
                            {period}
                        </p>
                    </div>

                    <div style={{ flex: 1, minHeight: '260px', marginTop: '8px' }}>
                        <ResponsiveContainer width="100%" height={260}>
                            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#4db6b6" stopOpacity={0.35} />
                                        <stop offset="95%" stopColor="#4db6b6" stopOpacity={0.02} />
                                    </linearGradient>
                                    <linearGradient id="leakGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#a7e0e0" stopOpacity={0.5} />
                                        <stop offset="95%" stopColor="#a7e0e0" stopOpacity={0.02} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="period" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}k`} />
                                <Tooltip
                                    formatter={tooltipFormatter}
                                    contentStyle={{
                                        fontSize: '12px',
                                        borderRadius: '8px',
                                        border: '1px solid #e5e7eb',
                                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                                    }}
                                />
                                <Area type="monotone" dataKey="revenue" stroke="#4db6b6" strokeWidth={2.5} fill="url(#revGrad)" dot={false} />
                                <Area type="monotone" dataKey="leakage" stroke="#a7e0e0" strokeWidth={2} fill="url(#leakGrad)" dot={false} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>

                    <div style={{ marginTop: '16px', borderTop: '1px solid #f3f4f6', paddingTop: '14px' }}>
                        <p style={{ fontSize: '13px', color: '#374151', margin: 0, fontWeight: 500 }}>
                            {chartSummaryDirection === 'down' ? 'Trending down by' : 'Trending up by'}{' '}
                            <span style={{ color: chartSummaryColor, fontWeight: 600 }}>{Math.abs(chartSummaryPct)}%</span>
                            {' '}this period{' '}
                            <span style={{ fontSize: '14px', color: chartSummaryColor }}>{chartSummaryArrow}</span>
                        </p>
                        <p style={{ fontSize: '12px', color: '#9ca3af', margin: '3px 0 0 0' }}>
                            {charts.summary.periodLabel || '--'}
                        </p>
                    </div>
                </div>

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
                    }}
                >
                    <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#111827', margin: '0 0 24px 0' }}>
                        Leakage by Practice
                    </h2>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', flex: 1 }}>
                        {practiceData.map((item) => (
                            <PracticeBar key={`${item.name}-${item.value}`} {...item} />
                        ))}
                    </div>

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
                        }}
                    >
                        View Details
                    </button>
                </div>
            </div>
        </div>
    );
}
