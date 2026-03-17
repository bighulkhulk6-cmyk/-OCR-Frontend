import { APP_CONFIG } from '@/constants/config';
import { store } from '@/store/redux-store';
import { API_ENDPOINTS } from './endpoints';

const AVATAR_COLORS = ['#c084fc', '#f9a8d4', '#86efac', '#93c5fd', '#fca5a5', '#d8b4fe', '#fda4af', '#4db6b6'];

type VendorStatus = 'Active' | 'Pending' | 'Flagged' | 'Inactive';
type VendorType = 'Pharmacy' | 'Supplier' | 'Distributor' | 'Manufacturer' | 'Service';
type ComplianceStatus =
    | 'Fully Compliant with Clinical Standards'
    | 'Partially Compliant'
    | 'Non-Compliant'
    | 'Under Review';

export interface VendorProductApiModel {
    id: string;
    name: string;
    unitPrice: number;
    supplyCost: number;
    shipping: number;
    contractTerms: string;
    complianceStatus: ComplianceStatus;
    lastAudited: string;
    sku: string;
}

export interface VendorApiModel {
    id: string;
    name: string;
    vendorCode: string;
    type: VendorType;
    contact: string;
    phone: string;
    location: string;
    status: VendorStatus;
    contractEnd: string;
    lastInvoice: string;
    priceVariance: string;
    confidence: number;
    initials: string;
    avatarColor: string;
    activeContracts: number;
    paymentTerms: string;
    ocrEnabled: boolean;
    products: VendorProductApiModel[];
    contractDocuments: string[];
}

interface ApiEnvelope<T> {
    success: boolean;
    message?: string;
    data?: T;
}

interface BackendVendorProduct {
    _id?: string;
    id?: string;
    productName?: string;
    unitPrice?: number | string;
    supplyCost?: number | string;
    shippingFee?: number | string;
    contractTerms?: string;
    complianceStatus?: ComplianceStatus;
    lastAudited?: string;
    sku?: string;
}

interface BackendVendor {
    _id?: string;
    vendorName?: string;
    contactEmail?: string;
    phoneNumber?: string;
    location?: string | null;
    vendorType?: string;
    contractEnd?: string;
    lastInvoice?: string;
    priceVariance?: string;
    confidence?: number | string;
    contractDocuments?: string[];
    keyContractualItems?: string[];
    products?: BackendVendorProduct[];
    status?: string;
}

interface VendorDocumentsResponse {
    vendorId: string;
    vendorName: string;
    vendorContractDocuments: string[];
    totalVendorContractDocuments: number;
}

export interface CreateOrUpdateVendorInput {
    vendorName?: string;
    vendorType?: string;
    contractDocuments?: File[];
    net30PaymentTerms?: boolean;
    automatedOCR?: boolean;
}

export interface VendorProductInput {
    name?: string;
    unitPrice?: string;
    supplyCost?: string;
    shipping?: string;
    contractTerms?: string;
    complianceStatus?: ComplianceStatus;
    lastAudited?: string;
    sku?: string;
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

function getVendorId(vendor: BackendVendor, index: number) {
    return vendor._id || `vendor-${index + 1}`;
}

function makeVendorCode(vendorId: string, index: number) {
    const compact = vendorId.replace(/[^a-zA-Z0-9]/g, '').slice(-4).toUpperCase();
    return compact ? `V-${compact}` : `V-${String(index + 1).padStart(3, '0')}`;
}

function toNumber(value: unknown) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
}

function normalizeStatus(status?: string): VendorStatus {
    switch ((status || '').toLowerCase()) {
        case 'pending':
            return 'Pending';
        case 'flagged':
            return 'Flagged';
        case 'inactive':
            return 'Inactive';
        case 'active':
        default:
            return 'Active';
    }
}

function normalizeVendorType(type?: string): VendorType {
    const allowed: VendorType[] = ['Pharmacy', 'Supplier', 'Distributor', 'Manufacturer', 'Service'];
    return allowed.includes(type as VendorType) ? (type as VendorType) : 'Supplier';
}

function makeInitials(name?: string) {
    if (!name) return '--';
    const words = name.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return '--';
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return `${words[0][0] || ''}${words[1][0] || ''}`.toUpperCase();
}

function normalizeProduct(product: BackendVendorProduct, index: number): VendorProductApiModel {
    return {
        id: product._id || product.id || `product-${index + 1}`,
        name: product.productName || '',
        unitPrice: toNumber(product.unitPrice),
        supplyCost: toNumber(product.supplyCost),
        shipping: toNumber(product.shippingFee),
        contractTerms: product.contractTerms || '',
        complianceStatus: product.complianceStatus || 'Under Review',
        lastAudited: product.lastAudited || '',
        sku: product.sku || `P${index + 1}`,
    };
}

export function normalizeVendor(vendor: BackendVendor, index = 0): VendorApiModel {
    const vendorId = getVendorId(vendor, index);
    const contractualItems = Array.isArray(vendor.keyContractualItems) ? vendor.keyContractualItems : [];
    const products = Array.isArray(vendor.products) ? vendor.products.map(normalizeProduct) : [];

    return {
        id: vendorId,
        name: vendor.vendorName || '',
        vendorCode: makeVendorCode(vendorId, index),
        type: normalizeVendorType(vendor.vendorType),
        contact: vendor.contactEmail || '',
        phone: vendor.phoneNumber || '',
        location: vendor.location || '',
        status: normalizeStatus(vendor.status),
        contractEnd: vendor.contractEnd || '',
        lastInvoice: vendor.lastInvoice || '',
        priceVariance: vendor.priceVariance || '',
        confidence: toNumber(vendor.confidence),
        initials: makeInitials(vendor.vendorName),
        avatarColor: AVATAR_COLORS[index % AVATAR_COLORS.length],
        activeContracts: products.length,
        paymentTerms: contractualItems.includes('Net 30 Payment Terms') ? 'Net 30' : '',
        ocrEnabled: contractualItems.includes('Automated OCR Invoice Processing'),
        products,
        contractDocuments: Array.isArray(vendor.contractDocuments) ? vendor.contractDocuments : [],
    };
}

export async function getVendors() {
    const response = await fetch(`${APP_CONFIG.api.baseUrl}${API_ENDPOINTS.vendors.list}`, {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
        headers: getAuthHeaders(false),
    });
    const result = await readJson<BackendVendor[]>(response);

    if (!response.ok || !Array.isArray(result.data)) {
        throw new Error(result.message || 'Failed to load vendors');
    }

    return result.data.map((vendor, index) => normalizeVendor(vendor, index));
}

export async function getVendorById(vendorId: string) {
    const response = await fetch(`${APP_CONFIG.api.baseUrl}${API_ENDPOINTS.vendors.detail(vendorId)}`, {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
        headers: getAuthHeaders(false),
    });
    const result = await readJson<BackendVendor>(response);

    if (!response.ok || !result.data) {
        throw new Error(result.message || 'Failed to load vendor');
    }

    return normalizeVendor(result.data);
}

function buildVendorFormData(payload: CreateOrUpdateVendorInput) {
    const formData = new FormData();

    if (payload.vendorName !== undefined) formData.append('vendorName', payload.vendorName);
    if (payload.vendorType !== undefined) formData.append('vendorType', payload.vendorType);
    if (payload.net30PaymentTerms !== undefined) formData.append('net30PaymentTerms', String(payload.net30PaymentTerms));
    if (payload.automatedOCR !== undefined) formData.append('automatedOCRInvoiceProcessing', String(payload.automatedOCR));

    for (const file of payload.contractDocuments || []) {
        formData.append('contractDocuments', file);
    }

    return formData;
}

export async function createVendor(payload: CreateOrUpdateVendorInput) {
    const response = await fetch(`${APP_CONFIG.api.baseUrl}${API_ENDPOINTS.vendors.create}`, {
        method: 'POST',
        credentials: 'include',
        headers: getAuthHeaders(false),
        body: buildVendorFormData(payload),
    });
    const result = await readJson<BackendVendor>(response);

    if (!response.ok || !result.data) {
        throw new Error(result.message || 'Failed to create vendor');
    }

    return normalizeVendor(result.data);
}

export async function updateVendor(vendorId: string, payload: CreateOrUpdateVendorInput) {
    const response = await fetch(`${APP_CONFIG.api.baseUrl}${API_ENDPOINTS.vendors.update(vendorId)}`, {
        method: 'PUT',
        credentials: 'include',
        headers: getAuthHeaders(false),
        body: buildVendorFormData(payload),
    });
    const result = await readJson<BackendVendor>(response);

    if (!response.ok || !result.data) {
        throw new Error(result.message || 'Failed to update vendor');
    }

    return normalizeVendor(result.data);
}

export async function deleteVendor(vendorId: string) {
    const response = await fetch(`${APP_CONFIG.api.baseUrl}${API_ENDPOINTS.vendors.delete(vendorId)}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: getAuthHeaders(false),
    });
    const result = await readJson<Record<string, never>>(response);

    if (!response.ok) {
        throw new Error(result.message || 'Failed to delete vendor');
    }
}

function buildProductPayload(payload: VendorProductInput) {
    return {
        ...(payload.name !== undefined ? { productName: payload.name } : {}),
        ...(payload.unitPrice !== undefined ? { unitPrice: payload.unitPrice } : {}),
        ...(payload.supplyCost !== undefined ? { supplyCost: payload.supplyCost } : {}),
        ...(payload.shipping !== undefined ? { shippingFee: payload.shipping } : {}),
        ...(payload.contractTerms !== undefined ? { contractTerms: payload.contractTerms } : {}),
        ...(payload.complianceStatus !== undefined ? { complianceStatus: payload.complianceStatus } : {}),
        ...(payload.lastAudited !== undefined ? { lastAudited: payload.lastAudited } : {}),
        ...(payload.sku !== undefined ? { sku: payload.sku } : {}),
    };
}

export async function createVendorProduct(vendorId: string, payload: VendorProductInput) {
    const response = await fetch(`${APP_CONFIG.api.baseUrl}${API_ENDPOINTS.vendors.products(vendorId)}`, {
        method: 'POST',
        credentials: 'include',
        headers: getAuthHeaders(),
        body: JSON.stringify(buildProductPayload(payload)),
    });
    const result = await readJson<BackendVendorProduct>(response);

    if (!response.ok || !result.data) {
        throw new Error(result.message || 'Failed to create product');
    }

    return normalizeProduct(result.data, 0);
}

export async function getVendorProducts(vendorId: string) {
    const response = await fetch(`${APP_CONFIG.api.baseUrl}${API_ENDPOINTS.vendors.products(vendorId)}`, {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
        headers: getAuthHeaders(false),
    });
    const result = await readJson<{ products: BackendVendorProduct[] }>(response);

    if (!response.ok || !result.data) {
        throw new Error(result.message || 'Failed to load vendor products');
    }

    return Array.isArray(result.data.products) ? result.data.products.map(normalizeProduct) : [];
}

export async function updateVendorProduct(vendorId: string, productId: string, payload: VendorProductInput) {
    const response = await fetch(`${APP_CONFIG.api.baseUrl}${API_ENDPOINTS.vendors.productDetail(vendorId, productId)}`, {
        method: 'PUT',
        credentials: 'include',
        headers: getAuthHeaders(),
        body: JSON.stringify(buildProductPayload(payload)),
    });
    const result = await readJson<BackendVendorProduct>(response);

    if (!response.ok || !result.data) {
        throw new Error(result.message || 'Failed to update product');
    }

    return normalizeProduct(result.data, 0);
}

export async function deleteVendorProduct(vendorId: string, productId: string) {
    const response = await fetch(`${APP_CONFIG.api.baseUrl}${API_ENDPOINTS.vendors.productDetail(vendorId, productId)}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: getAuthHeaders(false),
    });
    const result = await readJson<Record<string, never>>(response);

    if (!response.ok) {
        throw new Error(result.message || 'Failed to delete product');
    }
}

export async function getVendorDocuments(vendorId: string) {
    const response = await fetch(`${APP_CONFIG.api.baseUrl}${API_ENDPOINTS.vendors.documents(vendorId)}`, {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
        headers: getAuthHeaders(false),
    });
    const result = await readJson<VendorDocumentsResponse>(response);

    if (!response.ok || !result.data) {
        throw new Error(result.message || 'Failed to load vendor documents');
    }

    return Array.isArray(result.data.vendorContractDocuments) ? result.data.vendorContractDocuments : [];
}
