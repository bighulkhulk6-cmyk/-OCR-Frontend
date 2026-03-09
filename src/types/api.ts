// ===========================================
// API Types
// ===========================================

export interface ApiResponse<T = unknown> {
    success: boolean;
    data: T;
    message?: string;
    error?: string;
}

export interface ApiError {
    status: number;
    message: string;
    errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
    data: T[];
    meta: {
        page: number;
        pageSize: number;
        totalItems: number;
        totalPages: number;
    };
}

export interface QueryParams {
    page?: number;
    pageSize?: number;
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    filters?: Record<string, string | string[]>;
}

// ===========================================
// OCR & Pricing Data Types (For Backend API)
// ===========================================

export interface OcrInvoiceHeader {
    vendorName: string;
    invoiceNumber: string;
    date: string;
    totalAmount: number;
    location?: string;
    contactEmail?: string;
    phone?: string;
    contractEnd?: string;
}

export interface InvoiceLineItem {
    description: string;
    qty: number;
    unitPrice: number;
    totalPrice: number;
    sku?: string;
    ndc?: string;
}

export interface OcrResult {
    documentId: string;
    header: OcrInvoiceHeader;
    lineItems: InvoiceLineItem[];
    confidenceScore: number;
    flags: string[];
}

export interface PricingComparison {
    invoicePrice: number;
    contractPrice: number;
    variance: number;
    isDiscrepancy: boolean;
}

export interface PricingApi {
    compareInvoice: (ocrResult: OcrResult, vendorId: string) => Promise<ApiResponse<PricingComparison>>;
    updateContractedPrice: (vendorId: string, productId: string, newPrice: number) => Promise<ApiResponse<void>>;
}
