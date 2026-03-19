import { APP_CONFIG } from '@/constants/config';
import { store } from '@/store/redux-store';
import { API_ENDPOINTS } from './endpoints';
import { buildApiHeaders } from './headers';

type BackendStatus = 'pending' | 'matched' | 'discrepancy' | 'Pending' | 'Matched' | 'Discrepancy';
type BackendSourceType = 'petty_cash' | 'invoice' | 'ehr' | 'Petty Cash' | 'Invoice' | 'EHR';

interface ApiEnvelope<T> {
    success: boolean;
    message?: string;
    data?: T;
}

interface BackendReconciliationVendor {
    _id?: string;
    id?: string;
    vendorName?: string;
    name?: string;
}

interface BackendReconciliationLog {
    _id?: string;
    id?: string;
    status?: BackendStatus;
    sourceType?: BackendSourceType;
    documentType?: string;
    recordDate?: string;
    reportedAmount?: number | string;
    ocrExtracted?: number | string;
    ocrExtractedAmount?: number | string;
    confidence?: number | string;
    certainty?: number | string;
    clinic?: string;
    clinicName?: string;
    vendorId?: string;
    vendor?: BackendReconciliationVendor | string;
    vendorName?: string;
    resolutionNotes?: string;
    createdAt?: string;
    updatedAt?: string;
    location?: string;
    extractedFields?: BackendExtractedField[];
    ocrFields?: BackendExtractedField[];
    extractedLineItems?: BackendLineItem[];
    lineItems?: BackendLineItem[];
    discrepancies?: BackendDiscrepancy[];
    discrepancyItems?: BackendDiscrepancy[];
    comparisonSummary?: BackendComparisonSummary;
    totals?: BackendComparisonSummary;
}

interface BackendExtractedField {
    label?: string;
    fieldName?: string;
    name?: string;
    value?: string | number | null;
    extractedValue?: string | number | null;
    confidence?: number | string;
}

interface BackendLineItem {
    medicationName?: string;
    productName?: string;
    serviceName?: string;
    itemName?: string;
    quantity?: number | string;
    billedUnitPrice?: number | string;
    unitPrice?: number | string;
    contractedUnitPrice?: number | string;
    contractPrice?: number | string;
    variance?: number | string;
    overchargeAmount?: number | string;
    status?: string;
}

interface BackendDiscrepancy {
    type?: string;
    reason?: string;
    message?: string;
    severity?: string;
}

interface BackendComparisonSummary {
    ocrCashTotal?: number | string;
    ehrCashTotal?: number | string;
    ocrCardTotal?: number | string;
    ehrCardTotal?: number | string;
    varianceTotal?: number | string;
    overchargeTotal?: number | string;
}

interface BackendReconciliationListData {
    items?: BackendReconciliationLog[];
    pagination?: {
        page?: number;
        limit?: number;
        total?: number;
        totalPages?: number;
    };
    stats?: BackendReconciliationStats;
}

interface BackendReconciliationStats {
    total?: number;
    matched?: number;
    discrepancy?: number;
    pending?: number;
}

export type ReconciliationStatus = 'Matched' | 'Discrepancy' | 'Pending';
export type ReconciliationSourceType = 'Petty Cash' | 'Invoice' | 'EHR';

export interface ReconciliationLogApiModel {
    id: string;
    status: ReconciliationStatus;
    sourceType: ReconciliationSourceType;
    recordDate: string;
    reportedAmount: string;
    ocrExtracted: string;
    confidence: number;
    clinic: string;
    certainty: number;
    vendorId?: string;
    vendorName?: string;
    resolutionNotes?: string;
    documentType: 'invoice' | 'petty_cash' | 'ehr';
    location: string;
    extractedFields: Array<{
        label: string;
        value: string;
        confidence: number;
    }>;
    lineItems: Array<{
        name: string;
        quantity: string;
        billedUnitPrice: string;
        contractedUnitPrice: string;
        variance: string;
        status: string;
    }>;
    discrepancies: Array<{
        type: string;
        message: string;
        severity: string;
    }>;
    comparisonSummary: {
        ocrCashTotal: string;
        ehrCashTotal: string;
        ocrCardTotal: string;
        ehrCardTotal: string;
        varianceTotal: string;
        overchargeTotal: string;
    };
}

export interface ReconciliationStatsApiModel {
    total: number;
    matched: number;
    discrepancy: number;
    pending: number;
}

export interface ReconciliationListResponse {
    items: ReconciliationLogApiModel[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
    stats: ReconciliationStatsApiModel;
}

export interface ProcessReconciliationInput {
    vendorId: string;
    documentType: 'invoice' | 'petty_cash';
    recordDate?: string;
    clinic?: string;
    file?: File | null;
}

function getAuthHeaders(includeJson = true) {
    const token = store.getState().auth.token;
    return buildApiHeaders(includeJson, token);
}

async function readJson<T>(response: Response) {
    return (await response.json()) as ApiEnvelope<T>;
}

function toNumber(value: unknown) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
}

function formatAmount(value: unknown) {
    const numeric = toNumber(value);
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(numeric);
}

function formatDate(value?: string) {
    if (!value) return '--';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
    });
}

function normalizeStatus(status?: BackendStatus): ReconciliationStatus {
    switch ((status || '').toLowerCase()) {
        case 'matched':
            return 'Matched';
        case 'discrepancy':
            return 'Discrepancy';
        case 'pending':
        default:
            return 'Pending';
    }
}

function normalizeSourceType(sourceType?: BackendSourceType, documentType?: string): ReconciliationSourceType {
    const raw = (sourceType || documentType || '').toLowerCase();
    if (raw === 'petty_cash' || raw === 'petty cash') return 'Petty Cash';
    if (raw === 'ehr') return 'EHR';
    return 'Invoice';
}

function normalizeDocumentType(sourceType?: BackendSourceType, documentType?: string): 'invoice' | 'petty_cash' | 'ehr' {
    const raw = (documentType || sourceType || '').toLowerCase();
    if (raw === 'petty_cash' || raw === 'petty cash') return 'petty_cash';
    if (raw === 'ehr') return 'ehr';
    return 'invoice';
}

function normalizeVendorName(vendor?: BackendReconciliationVendor | string, vendorName?: string) {
    if (typeof vendorName === 'string' && vendorName.trim()) return vendorName.trim();
    if (typeof vendor === 'string' && vendor.trim()) return vendor.trim();
    if (vendor && typeof vendor === 'object') {
        return vendor.vendorName || vendor.name || '';
    }
    return '';
}

function normalizeVendorId(vendor?: BackendReconciliationVendor | string, vendorId?: string) {
    if (vendorId) return vendorId;
    if (vendor && typeof vendor === 'object') return vendor._id || vendor.id || '';
    return '';
}

function normalizeFieldValue(value: string | number | null | undefined) {
    if (value === null || value === undefined || value === '') return '--';
    return String(value);
}

function normalizeExtractedFields(log: BackendReconciliationLog) {
    const fields = Array.isArray(log.extractedFields) ? log.extractedFields : Array.isArray(log.ocrFields) ? log.ocrFields : [];
    return fields.map((field, index) => ({
        label: field.label || field.fieldName || field.name || `Field ${index + 1}`,
        value: normalizeFieldValue(field.extractedValue ?? field.value),
        confidence: toNumber(field.confidence ?? log.confidence),
    }));
}

function normalizeLineItems(log: BackendReconciliationLog) {
    const items = Array.isArray(log.extractedLineItems) ? log.extractedLineItems : Array.isArray(log.lineItems) ? log.lineItems : [];
    return items.map((item, index) => ({
        name: item.medicationName || item.productName || item.serviceName || item.itemName || `Item ${index + 1}`,
        quantity: normalizeFieldValue(item.quantity),
        billedUnitPrice: formatAmount(item.billedUnitPrice ?? item.unitPrice),
        contractedUnitPrice: formatAmount(item.contractedUnitPrice ?? item.contractPrice),
        variance: formatAmount(item.variance ?? item.overchargeAmount),
        status: item.status || '--',
    }));
}

function normalizeDiscrepancies(log: BackendReconciliationLog) {
    const items = Array.isArray(log.discrepancies) ? log.discrepancies : Array.isArray(log.discrepancyItems) ? log.discrepancyItems : [];
    return items.map((item) => ({
        type: item.type || 'Discrepancy',
        message: item.message || item.reason || '--',
        severity: item.severity || 'medium',
    }));
}

function normalizeComparisonSummary(log: BackendReconciliationLog) {
    const summary = log.comparisonSummary || log.totals || {};
    return {
        ocrCashTotal: formatAmount(summary.ocrCashTotal),
        ehrCashTotal: formatAmount(summary.ehrCashTotal),
        ocrCardTotal: formatAmount(summary.ocrCardTotal),
        ehrCardTotal: formatAmount(summary.ehrCardTotal),
        varianceTotal: formatAmount(summary.varianceTotal),
        overchargeTotal: formatAmount(summary.overchargeTotal),
    };
}

export function normalizeReconciliationLog(log: BackendReconciliationLog): ReconciliationLogApiModel {
    return {
        id: log._id || log.id || '',
        status: normalizeStatus(log.status),
        sourceType: normalizeSourceType(log.sourceType, log.documentType),
        recordDate: formatDate(log.recordDate || log.createdAt),
        reportedAmount: formatAmount(log.reportedAmount),
        ocrExtracted: formatAmount(log.ocrExtractedAmount ?? log.ocrExtracted ?? log.reportedAmount),
        confidence: toNumber(log.confidence),
        clinic: log.clinic || log.clinicName || '--',
        certainty: toNumber(log.certainty || log.confidence),
        vendorId: normalizeVendorId(log.vendor, log.vendorId) || undefined,
        vendorName: normalizeVendorName(log.vendor, log.vendorName) || '--',
        resolutionNotes: log.resolutionNotes || '',
        documentType: normalizeDocumentType(log.sourceType, log.documentType),
        location: log.location || log.clinic || log.clinicName || '--',
        extractedFields: normalizeExtractedFields(log),
        lineItems: normalizeLineItems(log),
        discrepancies: normalizeDiscrepancies(log),
        comparisonSummary: normalizeComparisonSummary(log),
    };
}

function normalizeStats(stats?: BackendReconciliationStats): ReconciliationStatsApiModel {
    return {
        total: toNumber(stats?.total),
        matched: toNumber(stats?.matched),
        discrepancy: toNumber(stats?.discrepancy),
        pending: toNumber(stats?.pending),
    };
}

export async function getReconciliationLogs(params?: {
    page?: number;
    limit?: number;
    status?: 'pending' | 'matched' | 'discrepancy' | '';
    sourceType?: 'petty_cash' | 'invoice' | 'ehr' | '';
}) {
    const searchParams = new URLSearchParams();

    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.status) searchParams.set('status', params.status);
    if (params?.sourceType) searchParams.set('sourceType', params.sourceType);

    const query = searchParams.toString();
    const response = await fetch(
        `${APP_CONFIG.api.baseUrl}${API_ENDPOINTS.reconciliation.list}${query ? `?${query}` : ''}`,
        {
            method: 'GET',
            credentials: 'include',
            cache: 'no-store',
            headers: getAuthHeaders(false),
        },
    );
    const result = await readJson<BackendReconciliationListData | BackendReconciliationLog[]>(response);

    if (!response.ok) {
        throw new Error(result.message || 'Failed to load reconciliation logs');
    }

    const listData = Array.isArray(result.data)
        ? {
            items: result.data,
            pagination: {
                page: params?.page || 1,
                limit: params?.limit || result.data.length || 1,
                total: result.data.length,
                totalPages: 1,
            },
            stats: undefined,
        }
        : result.data;

    const items = Array.isArray(listData?.items) ? listData.items.map(normalizeReconciliationLog) : [];

    return {
        items,
        pagination: {
            page: toNumber(listData?.pagination?.page) || params?.page || 1,
            limit: toNumber(listData?.pagination?.limit) || params?.limit || items.length || 1,
            total: toNumber(listData?.pagination?.total) || items.length,
            totalPages: toNumber(listData?.pagination?.totalPages) || 1,
        },
        stats: normalizeStats(listData?.stats),
    } satisfies ReconciliationListResponse;
}

export async function getReconciliationLogById(logId: string) {
    const response = await fetch(`${APP_CONFIG.api.baseUrl}${API_ENDPOINTS.reconciliation.detail(logId)}`, {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
        headers: getAuthHeaders(false),
    });
    const result = await readJson<BackendReconciliationLog>(response);

    if (!response.ok || !result.data) {
        throw new Error(result.message || 'Failed to load reconciliation record');
    }

    return normalizeReconciliationLog(result.data);
}

export async function processReconciliationDocument(payload: ProcessReconciliationInput) {
    const formData = new FormData();
    formData.append('vendorId', payload.vendorId);
    formData.append('documentType', payload.documentType);
    if (payload.recordDate) formData.append('recordDate', payload.recordDate);
    if (payload.clinic) formData.append('clinic', payload.clinic);
    if (payload.file) formData.append('file', payload.file);

    const response = await fetch(`${APP_CONFIG.api.baseUrl}${API_ENDPOINTS.reconciliation.process}`, {
        method: 'POST',
        credentials: 'include',
        headers: getAuthHeaders(false),
        body: formData,
    });
    const result = await readJson<BackendReconciliationLog>(response);

    if (!response.ok || !result.data) {
        throw new Error(result.message || 'Failed to process reconciliation document');
    }

    return normalizeReconciliationLog(result.data);
}

async function submitResolution(path: string, resolutionNotes: string) {
    const response = await fetch(`${APP_CONFIG.api.baseUrl}${path}`, {
        method: 'POST',
        credentials: 'include',
        headers: getAuthHeaders(),
        body: JSON.stringify({ resolutionNotes }),
    });
    const result = await readJson<BackendReconciliationLog>(response);

    if (!response.ok || !result.data) {
        throw new Error(result.message || 'Failed to update reconciliation record');
    }

    return normalizeReconciliationLog(result.data);
}

export function confirmReconciliationMatch(logId: string, resolutionNotes: string) {
    return submitResolution(API_ENDPOINTS.reconciliation.confirmMatch(logId), resolutionNotes);
}

export function flagReconciliationDiscrepancy(logId: string, resolutionNotes: string) {
    return submitResolution(API_ENDPOINTS.reconciliation.flagDiscrepancy(logId), resolutionNotes);
}

export async function exportReconciliationLogs(params?: {
    status?: 'pending' | 'matched' | 'discrepancy' | '';
    vendorId?: string;
    dateFrom?: string;
    dateTo?: string;
}) {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.set('status', params.status);
    if (params?.vendorId) searchParams.set('vendorId', params.vendorId);
    if (params?.dateFrom) searchParams.set('dateFrom', params.dateFrom);
    if (params?.dateTo) searchParams.set('dateTo', params.dateTo);

    const query = searchParams.toString();
    const response = await fetch(
        `${APP_CONFIG.api.baseUrl}${API_ENDPOINTS.reconciliation.export}${query ? `?${query}` : ''}`,
        {
            method: 'GET',
            credentials: 'include',
            headers: getAuthHeaders(false),
        },
    );
    const result = await readJson<BackendReconciliationLog[]>(response);

    if (!response.ok || !Array.isArray(result.data)) {
        throw new Error(result.message || 'Failed to export reconciliation records');
    }

    return result.data.map(normalizeReconciliationLog);
}

export async function getReconciliationStats() {
    const response = await fetch(`${APP_CONFIG.api.baseUrl}${API_ENDPOINTS.reconciliation.stats}`, {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
        headers: getAuthHeaders(false),
    });
    const result = await readJson<BackendReconciliationStats>(response);

    if (!response.ok) {
        throw new Error(result.message || 'Failed to load reconciliation stats');
    }

    return normalizeStats(result.data);
}
