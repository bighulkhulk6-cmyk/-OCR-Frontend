import { APP_CONFIG } from '@/constants/config';
import { presentActivityText } from '@/lib/activity/presenter';
import { store } from '@/store/redux-store';
import { API_ENDPOINTS } from './endpoints';
import { buildApiHeaders } from './headers';

interface ApiEnvelope<T> {
    success: boolean;
    message?: string;
    data?: T;
}

interface BackendNotification {
    _id?: string;
    category?: string;
    title?: string;
    description?: string;
    actorName?: string;
    actorRole?: string;
    isRead?: boolean;
    createdAt?: string;
}

interface BackendNotificationList {
    items?: BackendNotification[];
    unreadCount?: number;
    pagination?: {
        page?: number;
        limit?: number;
        total?: number;
        totalPages?: number;
    };
}

export interface NotificationItem {
    id: string;
    category: string;
    title: string;
    description: string;
    actorName: string;
    actorRole: string;
    isRead: boolean;
    createdAt: string;
    timestampLabel: string;
}

async function readJson<T>(response: Response): Promise<ApiEnvelope<T>> {
    return (await response.json()) as ApiEnvelope<T>;
}

function formatTimestamp(value?: string) {
    if (!value) return '--';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '--';
    return date.toLocaleString('en-US', {
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function normalizeNotification(item: BackendNotification): NotificationItem {
    const presentation = presentActivityText({
        title: item.title,
        description: item.description,
        actorName: item.actorName,
    });

    return {
        id: item._id || '',
        category: item.category || 'Settings',
        title: presentation.title,
        description: presentation.description,
        actorName: item.actorName || '',
        actorRole: item.actorRole || '',
        isRead: Boolean(item.isRead),
        createdAt: item.createdAt || '',
        timestampLabel: formatTimestamp(item.createdAt),
    };
}

export async function getNotifications(params?: { page?: number; limit?: number; status?: 'all' | 'read' | 'unread' }) {
    const token = store.getState().auth.token;
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.status && params.status !== 'all') query.set('status', params.status);

    const response = await fetch(
        `${APP_CONFIG.api.baseUrl}${API_ENDPOINTS.notifications.list}${query.toString() ? `?${query.toString()}` : ''}`,
        {
            method: 'GET',
            credentials: 'include',
            cache: 'no-store',
            headers: buildApiHeaders(false, token),
        }
    );
    const result = await readJson<BackendNotificationList>(response);

    if (!response.ok || !result.data) {
        throw new Error(result.message || 'Failed to load notifications');
    }

    return {
        items: Array.isArray(result.data.items) ? result.data.items.map(normalizeNotification) : [],
        unreadCount: result.data.unreadCount || 0,
        pagination: {
            page: result.data.pagination?.page || 1,
            limit: result.data.pagination?.limit || 20,
            total: result.data.pagination?.total || 0,
            totalPages: result.data.pagination?.totalPages || 1,
        },
    };
}

export async function markNotificationRead(notificationId: string) {
    const token = store.getState().auth.token;
    const response = await fetch(`${APP_CONFIG.api.baseUrl}${API_ENDPOINTS.notifications.read(notificationId)}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: buildApiHeaders(true, token),
    });
    const result = await readJson<BackendNotification>(response);

    if (!response.ok || !result.data) {
        throw new Error(result.message || 'Failed to update notification');
    }

    return normalizeNotification(result.data);
}

export async function markAllNotificationsRead() {
    const token = store.getState().auth.token;
    const response = await fetch(`${APP_CONFIG.api.baseUrl}${API_ENDPOINTS.notifications.readAll}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: buildApiHeaders(true, token),
    });
    const result = await readJson<Record<string, never>>(response);

    if (!response.ok) {
        throw new Error(result.message || 'Failed to update notifications');
    }
}
