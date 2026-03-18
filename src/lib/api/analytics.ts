import { APP_CONFIG } from '@/constants/config';
import { store } from '@/store/redux-store';
import { buildApiHeaders } from './headers';

interface ApiEnvelope<T> {
    success: boolean;
    message?: string;
    data?: T;
}

interface BackendKpiMetric {
    value?: number;
    formatted?: string;
    trendPct?: number;
    trendDirection?: 'up' | 'down';
    trendLabel?: string;
}

interface BackendKpisResponse {
    grossCollections?: BackendKpiMetric;
    leakageIdentified?: BackendKpiMetric;
    operationalEfficiency?: BackendKpiMetric;
    reconciliationAccuracy?: BackendKpiMetric;
}

interface BackendTrendPoint {
    period?: string;
    month?: string;
    revenue?: number;
    leakage?: number;
}

interface BackendPracticePoint {
    name?: string;
    value?: number;
    max?: number;
}

interface BackendChartsResponse {
    trend?: BackendTrendPoint[];
    leakageByPractice?: BackendPracticePoint[];
    summary?: {
        trendingUpPct?: number;
        periodLabel?: string;
    };
}

export interface AnalyticsKpiMetric {
    value: number;
    formatted: string;
    trendPct: number;
    trendDirection: 'up' | 'down';
    trendLabel: string;
}

export interface AnalyticsKpis {
    grossCollections: AnalyticsKpiMetric;
    leakageIdentified: AnalyticsKpiMetric;
    operationalEfficiency: AnalyticsKpiMetric;
    reconciliationAccuracy: AnalyticsKpiMetric;
}

export interface AnalyticsTrendPoint {
    period: string;
    revenue: number;
    leakage: number;
}

export interface AnalyticsPracticePoint {
    name: string;
    value: number;
    max: number;
}

export interface AnalyticsCharts {
    trend: AnalyticsTrendPoint[];
    leakageByPractice: AnalyticsPracticePoint[];
    summary: {
        trendingUpPct: number;
        periodLabel: string;
    };
}

export type AnalyticsPeriodCode = '7d' | '30d' | '3m' | '6m' | '1y';

function getToken() {
    return store.getState().auth.token;
}

async function readJson<T>(response: Response): Promise<ApiEnvelope<T>> {
    return (await response.json()) as ApiEnvelope<T>;
}

function normalizeMetric(metric?: BackendKpiMetric, formatterFallback = '--'): AnalyticsKpiMetric {
    return {
        value: Number(metric?.value || 0),
        formatted: metric?.formatted || formatterFallback,
        trendPct: Number(metric?.trendPct || 0),
        trendDirection: metric?.trendDirection === 'down' ? 'down' : 'up',
        trendLabel: metric?.trendLabel || 'vs previous period',
    };
}

export async function getAnalyticsKpis(period: AnalyticsPeriodCode) {
    const response = await fetch(`${APP_CONFIG.api.baseUrl}/analytics/kpis?period=${period}`, {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
        headers: buildApiHeaders(false, getToken()),
    });
    const result = await readJson<BackendKpisResponse>(response);

    if (!response.ok || !result.data) {
        throw new Error(result.message || 'Failed to load analytics KPIs');
    }

    return {
        grossCollections: normalizeMetric(result.data.grossCollections, '$0'),
        leakageIdentified: normalizeMetric(result.data.leakageIdentified, '$0'),
        operationalEfficiency: normalizeMetric(result.data.operationalEfficiency, '0%'),
        reconciliationAccuracy: normalizeMetric(result.data.reconciliationAccuracy, '0%'),
    } satisfies AnalyticsKpis;
}

export async function getAnalyticsCharts(period: AnalyticsPeriodCode) {
    const response = await fetch(`${APP_CONFIG.api.baseUrl}/analytics/charts?period=${period}`, {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
        headers: buildApiHeaders(false, getToken()),
    });
    const result = await readJson<BackendChartsResponse>(response);

    if (!response.ok || !result.data) {
        throw new Error(result.message || 'Failed to load analytics charts');
    }

    const trend = Array.isArray(result.data.trend)
        ? result.data.trend.map((item) => ({
            period: item.period || item.month || '--',
            revenue: Number(item.revenue || 0),
            leakage: Number(item.leakage || 0),
        }))
        : [];

    const leakageByPractice = Array.isArray(result.data.leakageByPractice)
        ? result.data.leakageByPractice.map((item) => ({
            name: item.name || '--',
            value: Number(item.value || 0),
            max: Number(item.max || item.value || 0),
        }))
        : [];

    return {
        trend,
        leakageByPractice,
        summary: {
            trendingUpPct: Number(result.data.summary?.trendingUpPct || 0),
            periodLabel: result.data.summary?.periodLabel || '--',
        },
    } satisfies AnalyticsCharts;
}

export async function exportAnalyticsReport(period: AnalyticsPeriodCode) {
    const response = await fetch(`${APP_CONFIG.api.baseUrl}/analytics/export?period=${period}`, {
        method: 'GET',
        credentials: 'include',
        headers: buildApiHeaders(false, getToken()),
    });

    if (!response.ok) {
        const payload = await readJson<Record<string, never>>(response).catch(() => null);
        throw new Error(payload?.message || 'Failed to export analytics report');
    }

    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('text/csv')) {
        return await response.text();
    }

    const payload = await readJson<BackendChartsResponse | BackendTrendPoint[]>(response);
    const exportData = Array.isArray(payload.data)
        ? payload.data
        : Array.isArray((payload.data as BackendChartsResponse | undefined)?.trend)
            ? (payload.data as BackendChartsResponse).trend || []
            : [];

    return [
        'Period,Revenue,Leakage',
        ...exportData.map((row) => `${row.period || row.month || '--'},${Number(row.revenue || 0)},${Number(row.leakage || 0)}`),
    ].join('\n');
}
