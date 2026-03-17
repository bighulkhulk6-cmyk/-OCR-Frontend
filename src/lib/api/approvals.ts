import { APP_CONFIG } from '@/constants/config';
import { store } from '@/store/redux-store';
import { API_ENDPOINTS } from './endpoints';
import { getFinancialDocumentById, type FinancialDocumentApiModel } from './financial-documents';

type ApprovalStatus = 'pending' | 'approved' | 'rejected';
type ApprovalRequestType = 'financial_document_submission' | 'structural_change';

interface ApiEnvelope<T> {
    success: boolean;
    message?: string;
    data?: T;
}

interface BackendUserRef {
    _id?: string;
    fullName?: string;
    email?: string;
    role?: string;
}

interface BackendApprovalItem {
    _id?: string;
    title?: string;
    description?: string;
    status?: string;
    requestType?: string;
    targetId?: string;
    payload?: {
        documentId?: string;
        invoiceNumber?: string;
        vendorName?: string;
        amount?: number | string;
        category?: string;
        location?: string;
    };
    requestedBy?: BackendUserRef;
    requestedByRole?: string;
    reviewedBy?: BackendUserRef;
    reviewedAt?: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface ApprovalItemApiModel {
    id: string;
    title: string;
    description: string;
    status: ApprovalStatus;
    requestType: ApprovalRequestType;
    targetId: string;
    invoiceNumber: string;
    requester: string;
    requesterRole: string;
    createdAt: string;
    vendorName: string;
    amount: string;
    category: string;
    location: string;
}

export interface ApprovalDetailApiModel {
    approval: ApprovalItemApiModel;
    financialDocument: FinancialDocumentApiModel | null;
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

function formatDate(value?: string) {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return date.toISOString();
}

function formatAmount(value: unknown) {
    const amount = Number(value);
    if (!Number.isFinite(amount)) return '--';
    return amount.toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

function normalizeApprovalStatus(status?: string): ApprovalStatus {
    if (status === 'approved' || status === 'rejected') return status;
    return 'pending';
}

function normalizeRequestType(value?: string): ApprovalRequestType {
    return value === 'structural_change' ? 'structural_change' : 'financial_document_submission';
}

function normalizeApproval(item: BackendApprovalItem): ApprovalItemApiModel {
    return {
        id: item._id || '',
        title: item.title || '',
        description: item.description || '',
        status: normalizeApprovalStatus(item.status),
        requestType: normalizeRequestType(item.requestType),
        targetId: item.targetId || item.payload?.documentId || '',
        invoiceNumber: item.payload?.invoiceNumber || '',
        requester: item.requestedBy?.fullName || item.requestedBy?.email || '',
        requesterRole: item.requestedByRole || item.requestedBy?.role || '',
        createdAt: formatDate(item.createdAt),
        vendorName: item.payload?.vendorName || '',
        amount: formatAmount(item.payload?.amount),
        category: item.payload?.category || '',
        location: item.payload?.location || '',
    };
}

export async function getApprovalQueue(requestType?: ApprovalRequestType) {
    const query = new URLSearchParams();
    if (requestType) query.set('requestType', requestType);

    const response = await fetch(
        `${APP_CONFIG.api.baseUrl}${API_ENDPOINTS.approvals.queue}${query.toString() ? `?${query.toString()}` : ''}`,
        {
            method: 'GET',
            credentials: 'include',
            cache: 'no-store',
            headers: getAuthHeaders(false),
        }
    );
    const result = await readJson<BackendApprovalItem[]>(response);

    if (!response.ok || !Array.isArray(result.data)) {
        throw new Error(result.message || 'Failed to load approval queue');
    }

    return result.data.map(normalizeApproval);
}

async function updateApprovalDecision(endpoint: string, note = '') {
    const response = await fetch(`${APP_CONFIG.api.baseUrl}${endpoint}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: getAuthHeaders(),
        body: JSON.stringify(note ? { note } : {}),
    });
    const result = await readJson<Record<string, unknown>>(response);

    if (!response.ok) {
        throw new Error(result.message || 'Failed to update approval');
    }
}

export async function approveApprovalRequest(approvalId: string, note = '') {
    await updateApprovalDecision(API_ENDPOINTS.approvals.approve(approvalId), note);
}

export async function rejectApprovalRequest(approvalId: string, note = '') {
    await updateApprovalDecision(API_ENDPOINTS.approvals.reject(approvalId), note);
}

export async function getApprovalDetail(approval: ApprovalItemApiModel): Promise<ApprovalDetailApiModel> {
    if (approval.requestType !== 'financial_document_submission' || !approval.targetId) {
        return { approval, financialDocument: null };
    }

    try {
        const financialDocument = await getFinancialDocumentById(approval.targetId);
        return { approval, financialDocument };
    } catch {
        return { approval, financialDocument: null };
    }
}
