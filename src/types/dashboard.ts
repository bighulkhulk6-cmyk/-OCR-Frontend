// ===========================================
// Dashboard Types
// ===========================================

export interface KPIData {
    id: string;
    title: string;
    value: string | number;
    change: number;
    changeType: 'increase' | 'decrease' | 'neutral';
    icon: string;
    period: string;
}

export interface ChartDataPoint {
    name: string;
    value: number;
    [key: string]: string | number;
}

export interface TimeSeriesData {
    date: string;
    [key: string]: string | number;
}

export interface TableColumn<T = Record<string, unknown>> {
    key: keyof T | string;
    label: string;
    sortable?: boolean;
    width?: string;
    render?: (value: unknown, row: T) => React.ReactNode;
}

export interface PaginationMeta {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
}

export interface TableData<T = Record<string, unknown>> {
    rows: T[];
    columns: TableColumn<T>[];
    pagination: PaginationMeta;
}

export interface FilterOption {
    label: string;
    value: string;
}

export interface DateRange {
    from: Date;
    to: Date;
}

export interface Vendor {
    id: string;
    name: string;
    email: string;
    phone: string;
    status: 'active' | 'inactive' | 'pending';
    totalOrders: number;
    revenue: number;
    joinedDate: string;
}

export interface Pharmacy {
    id: string;
    name: string;
    location: string;
    license: string;
    status: 'active' | 'inactive' | 'suspended';
    totalTransactions: number;
    rating: number;
}

export interface ReconciliationRecord {
    id: string;
    transactionId: string;
    vendor: string;
    pharmacy: string;
    amount: number;
    status: 'matched' | 'unmatched' | 'pending' | 'disputed';
    date: string;
    details: string;
}

export interface FinancialDocument {
    id: string;
    title: string;
    type: 'invoice' | 'receipt' | 'report' | 'statement';
    amount: number;
    status: 'draft' | 'pending' | 'approved' | 'rejected';
    createdAt: string;
    updatedAt: string;
}

export interface NotificationItem {
    id: string;
    title: string;
    message: string;
    type: 'info' | 'warning' | 'error' | 'success';
    read: boolean;
    timestamp: string;
}

export type DashboardModule =
    | 'analytics'
    | 'vendors'
    | 'pharmacies'
    | 'reconciliation'
    | 'financials'
    | 'system'
    | 'users';
