import { APP_CONFIG } from '@/constants/config';
import { store } from '@/store/redux-store';
import { API_ENDPOINTS } from './endpoints';

type FinancialDocumentStatus = 'pending_review' | 'approved' | 'rejected';

interface ApiEnvelope<T> {
    success: boolean;
    message?: string;
    data?: T;
}

interface BackendSubmittedBy {
    _id?: string;
    fullName?: string;
    email?: string;
    role?: string;
}

interface BackendFinancialDocument {
    _id?: string;
    invoiceNumber?: string;
    title?: string;
    transactionDate?: string;
    vendorName?: string;
    amount?: number | string;
    category?: string;
    location?: string;
    status?: string;
    submittedBy?: string | BackendSubmittedBy;
    submittedById?: string;
}

interface BackendFinancialStats {
    monthlyExpenses?: number;
    pendingApprovals?: number;
    approvedItems?: number;
    requestsTotal?: number;
    newThisWeek?: number;
}

interface BackendFinancialListResponse {
    items?: BackendFinancialDocument[];
    stats?: BackendFinancialStats;
    pagination?: {
        page?: number;
        limit?: number;
        total?: number;
        totalPages?: number;
    };
}

export interface FinancialDocumentApiModel {
    id: string;
    invoiceNumber: string;
    title: string;
    transactionDate: string;
    vendorName: string;
    amount: number;
    category: string;
    location: string;
    status: FinancialDocumentStatus;
    submittedBy: string;
    submittedById: string;
}

export interface FinancialDocumentStatsApiModel {
    monthlyExpenses: number;
    pendingApprovals: number;
    approvedItems: number;
    requestsTotal: number;
    newThisWeek: number;
}

export interface FinancialDocumentListApiModel {
    items: FinancialDocumentApiModel[];
    stats: FinancialDocumentStatsApiModel;
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

export interface CreateFinancialDocumentInput {
    title?: string;
    transactionDate: string;
    vendorName: string;
    amount: string;
    category: string;
    location?: string;
}

export interface UpdateFinancialDocumentInput {
    title?: string;
    transactionDate?: string;
    vendorName?: string;
    amount?: string;
    category?: string;
    location?: string;
    status?: FinancialDocumentStatus;
}

function getAuthHeaders(includeJson = true): HeadersInit {
    const token = store.getState().auth.token;
    return {
        ...(includeJson ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
}

async function readJson<T>(response: Response): Promise<ApiEnvelope<T>> {
    return (await response.json()) as ApiEnvelope<T>;
}

function toNumber(value: unknown) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
}

function normalizeStatus(status?: string): FinancialDocumentStatus {
    if (status === 'approved' || status === 'rejected') return status;
    return 'pending_review';
}

function normalizeFinancialDocument(item: BackendFinancialDocument, index = 0): FinancialDocumentApiModel {
    const submittedBy =
        typeof item.submittedBy === 'string'
            ? item.submittedBy
            : item.submittedBy?.fullName || item.submittedBy?.email || '';

    return {
        id: item._id || `financial-document-${index + 1}`,
        invoiceNumber: item.invoiceNumber || '',
        title: item.title || item.vendorName || '',
        transactionDate: item.transactionDate || '',
        vendorName: item.vendorName || '',
        amount: toNumber(item.amount),
        category: item.category || '',
        location: item.location || '',
        status: normalizeStatus(item.status),
        submittedBy,
        submittedById:
            item.submittedById ||
            (typeof item.submittedBy === 'object' ? item.submittedBy?._id || '' : ''),
    };
}

function normalizeFinancialStats(stats?: BackendFinancialStats): FinancialDocumentStatsApiModel {
    return {
        monthlyExpenses: toNumber(stats?.monthlyExpenses),
        pendingApprovals: toNumber(stats?.pendingApprovals),
        approvedItems: toNumber(stats?.approvedItems),
        requestsTotal: toNumber(stats?.requestsTotal),
        newThisWeek: toNumber(stats?.newThisWeek),
    };
}

export async function getFinancialDocuments(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: FinancialDocumentStatus;
}) {
    const query = new URLSearchParams();

    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.search) query.set('search', params.search);
    if (params?.status) query.set('status', params.status);

    const queryString = query.toString();
    const response = await fetch(
        `${APP_CONFIG.api.baseUrl}${API_ENDPOINTS.financials.documents}${queryString ? `?${queryString}` : ''}`,
        {
            method: 'GET',
            credentials: 'include',
            cache: 'no-store',
            headers: getAuthHeaders(false),
        }
    );
    const result = await readJson<BackendFinancialListResponse>(response);

    if (!response.ok || !result.data) {
        throw new Error(result.message || 'Failed to load financial documents');
    }

    return {
        items: Array.isArray(result.data.items)
            ? result.data.items.map((item, index) => normalizeFinancialDocument(item, index))
            : [],
        stats: normalizeFinancialStats(result.data.stats),
        pagination: {
            page: result.data.pagination?.page || 1,
            limit: result.data.pagination?.limit || 20,
            total: result.data.pagination?.total || 0,
            totalPages: result.data.pagination?.totalPages || 1,
        },
    } satisfies FinancialDocumentListApiModel;
}

export async function getFinancialDocumentById(documentId: string) {
    const response = await fetch(`${APP_CONFIG.api.baseUrl}${API_ENDPOINTS.financials.detail(documentId)}`, {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
        headers: getAuthHeaders(false),
    });
    const result = await readJson<BackendFinancialDocument>(response);

    if (!response.ok || !result.data) {
        throw new Error(result.message || 'Failed to load financial document');
    }

    return normalizeFinancialDocument(result.data);
}

export async function createFinancialDocument(payload: CreateFinancialDocumentInput) {
    const response = await fetch(`${APP_CONFIG.api.baseUrl}${API_ENDPOINTS.financials.documents}`, {
        method: 'POST',
        credentials: 'include',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
    });
    const result = await readJson<BackendFinancialDocument>(response);

    if (!response.ok || !result.data) {
        throw new Error(result.message || 'Failed to create financial document');
    }

    return normalizeFinancialDocument(result.data);
}

export async function updateFinancialDocument(documentId: string, payload: UpdateFinancialDocumentInput) {
    const response = await fetch(`${APP_CONFIG.api.baseUrl}${API_ENDPOINTS.financials.detail(documentId)}`, {
        method: 'PUT',
        credentials: 'include',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
    });
    const result = await readJson<BackendFinancialDocument>(response);

    if (!response.ok || !result.data) {
        throw new Error(result.message || 'Failed to update financial document');
    }

    return normalizeFinancialDocument(result.data);
}

export async function getFinancialDocumentStats() {
    const response = await fetch(`${APP_CONFIG.api.baseUrl}${API_ENDPOINTS.financials.stats}`, {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
        headers: getAuthHeaders(false),
    });
    const result = await readJson<BackendFinancialStats>(response);

    if (!response.ok || !result.data) {
        throw new Error(result.message || 'Failed to load financial document stats');
    }

    return normalizeFinancialStats(result.data);
}
