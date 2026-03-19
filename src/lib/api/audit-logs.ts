import { APP_CONFIG } from '@/constants/config';
import { inferActivityCategory, presentActivityText, type ActivityCategory } from '@/lib/activity/presenter';
import { store } from '@/store/redux-store';
import { API_ENDPOINTS } from './endpoints';
import { buildApiHeaders } from './headers';

interface ApiEnvelope<T> {
    success: boolean;
    message?: string;
    data?: T;
}

interface BackendAuditLog {
    _id?: string;
    category?: string;
    action?: string;
    title?: string;
    description?: string;
    actorName?: string;
    actorRole?: string;
    createdAt?: string;
}

interface BackendAuditLogList {
    items?: BackendAuditLog[];
    pagination?: {
        page?: number;
        limit?: number;
        total?: number;
        totalPages?: number;
    };
}

export interface AuditLogItem {
    id: string;
    category: ActivityCategory;
    title: string;
    description: string;
    timestamp: string;
    performedBy: string;
}

export interface AuditLogListResponse {
    items: AuditLogItem[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

function getAuthHeaders(includeJson = true): HeadersInit {
    const token = store.getState().auth.token;
    return buildApiHeaders(includeJson, token);
}

async function readJson<T>(response: Response): Promise<ApiEnvelope<T>> {
    return (await response.json()) as ApiEnvelope<T>;
}

function formatTimestamp(value?: string) {
    if (!value) return '--';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '--';
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    });
}

function normalizeAuditItem(item: BackendAuditLog): AuditLogItem {
    const presentation = presentActivityText({
        title: item.title,
        description: item.description,
        actorName: item.actorName,
    });
    const category = inferActivityCategory({
        category: item.category,
        title: item.title,
        description: item.description,
    });

    return {
        id: item._id || '',
        category,
        title: presentation.title,
        description: presentation.description,
        timestamp: formatTimestamp(item.createdAt),
        performedBy: item.actorName || item.actorRole || '--',
    };
}

export async function getAuditLogs(params?: { page?: number; limit?: number; search?: string; category?: string }) {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.search) query.set('search', params.search);
    if (params?.category && params.category !== 'All') query.set('category', params.category);

    const response = await fetch(
        `${APP_CONFIG.api.baseUrl}${API_ENDPOINTS.auditLogs.list}${query.toString() ? `?${query.toString()}` : ''}`,
        {
            method: 'GET',
            credentials: 'include',
            cache: 'no-store',
            headers: getAuthHeaders(false),
        }
    );
    const result = await readJson<BackendAuditLogList>(response);

    if (!response.ok || !result.data) {
        throw new Error(result.message || 'Failed to load audit logs');
    }

    return {
        items: Array.isArray(result.data.items) ? result.data.items.map(normalizeAuditItem) : [],
        pagination: {
            page: result.data.pagination?.page || 1,
            limit: result.data.pagination?.limit || 10,
            total: result.data.pagination?.total || 0,
            totalPages: result.data.pagination?.totalPages || 1,
        },
    } satisfies AuditLogListResponse;
}
