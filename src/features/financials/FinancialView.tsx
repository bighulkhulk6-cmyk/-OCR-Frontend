'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Check, DollarSign, Info, TrendingUp, X } from 'lucide-react';
import { createFinancialDocument, getFinancialDocuments, type FinancialDocumentApiModel } from '@/lib/api/financial-documents';
import { useToast } from '@/providers/ToastProvider';
import { useAuthStore } from '@/store/auth-store';

export type FinancialRole = 'super_admin' | 'admin' | 'user';

type TransactionStatus = 'Approved' | 'Rejected' | 'Pending Review';

interface Transaction {
    id: string;
    title: string;
    date: string;
    amount: string;
    status: TransactionStatus;
    category: string;
    submitter: string;
}

interface LogExpenseModalProps {
    isSubmitting: boolean;
    onClose: () => void;
    onSubmit: (data: {
        transactionDate: string;
        vendorName: string;
        amount: string;
        category: string;
        location: string;
    }) => Promise<void>;
}

function formatDate(iso: string): string {
    if (!iso) return '';
    const value = new Date(iso);
    if (Number.isNaN(value.getTime())) return '';
    return value.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
}

function formatAmount(value: number): string {
    if (!Number.isFinite(value)) return '$0.00';
    return value.toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

function normalizeStatus(status: FinancialDocumentApiModel['status']): TransactionStatus {
    switch (status) {
        case 'approved':
            return 'Approved';
        case 'rejected':
            return 'Rejected';
        case 'pending_review':
        default:
            return 'Pending Review';
    }
}

function mapDocumentToTransaction(item: FinancialDocumentApiModel): Transaction {
    return {
        id: item.id,
        title: item.title || item.vendorName || '',
        date: formatDate(item.transactionDate),
        amount: formatAmount(item.amount),
        status: normalizeStatus(item.status),
        category: item.category || '',
        submitter: item.submittedBy || '',
    };
}

const statusStyles: Record<TransactionStatus, { bg: string; color: string; border: string }> = {
    Approved: { bg: '#e6f7f2', color: '#0d9e6e', border: '#b3ead8' },
    Rejected: { bg: '#fdecea', color: '#e04545', border: '#f5b8b8' },
    'Pending Review': { bg: '#fef9ec', color: '#d4920a', border: '#f5dfaa' },
};

function StatusBadge({ status }: { status: TransactionStatus }) {
    const s = statusStyles[status];
    return (
        <span
            style={{
                display: 'inline-block',
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '12.5px',
                fontWeight: 500,
                backgroundColor: s.bg,
                color: s.color,
                border: `1px solid ${s.border}`,
                whiteSpace: 'nowrap',
            }}
        >
            {status}
        </span>
    );
}

const categoryColors: Record<string, string> = {
    Supplies: '#4db6b6',
    Pharmacy: '#7c6ef5',
    Equipment: '#f59e0b',
    Services: '#3b82f6',
    Utilities: '#6b7280',
};

function CategoryPill({ category }: { category: string }) {
    const color = categoryColors[category] || '#6b7280';
    return (
        <span
            style={{
                display: 'inline-block',
                padding: '3px 12px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: 500,
                color,
                border: `1px solid ${color}30`,
                backgroundColor: `${color}10`,
                whiteSpace: 'nowrap',
            }}
        >
            {category || '--'}
        </span>
    );
}

function LogExpenseModal({ isSubmitting, onClose, onSubmit }: LogExpenseModalProps) {
    const [form, setForm] = useState({
        transactionDate: '',
        vendorName: '',
        amount: '0.00',
        category: 'Supplies',
        location: '',
    });

    const set = (key: keyof typeof form) =>
        (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
            setForm((current) => ({ ...current, [key]: e.target.value }));

    const handleSubmit = async () => {
        if (!form.vendorName.trim() || !form.transactionDate || !form.amount || Number(form.amount) <= 0) {
            return;
        }

        await onSubmit(form);
    };

    const fieldInput: React.CSSProperties = {
        width: '100%',
        boxSizing: 'border-box',
        padding: '10px 12px',
        borderRadius: '8px',
        border: '1px solid #e2e8f0',
        fontSize: '14px',
        color: '#374151',
        outline: 'none',
        fontFamily: 'inherit',
        backgroundColor: '#fff',
        transition: 'border-color 0.15s, box-shadow 0.15s',
    };

    const fieldLabel: React.CSSProperties = {
        display: 'block',
        fontSize: '11px',
        fontWeight: 700,
        color: '#6b7280',
        textTransform: 'uppercase',
        letterSpacing: '0.07em',
        marginBottom: '7px',
    };

    const focusIn = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
        e.currentTarget.style.borderColor = '#4db6b6';
        e.currentTarget.style.boxShadow = '0 0 0 3px rgba(77,182,182,0.12)';
    };

    const focusOut = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
        e.currentTarget.style.borderColor = '#e2e8f0';
        e.currentTarget.style.boxShadow = 'none';
    };

    return (
        <div
            onClick={(e) => e.target === e.currentTarget && !isSubmitting && onClose()}
            style={{
                position: 'fixed',
                inset: 0,
                zIndex: 100,
                backgroundColor: 'rgba(0,0,0,0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '16px',
            }}
        >
            <div
                style={{
                    width: '100%',
                    maxWidth: '480px',
                    backgroundColor: '#fff',
                    borderRadius: '16px',
                    padding: '28px 28px 24px',
                    boxSizing: 'border-box',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.18)',
                    animation: 'fadeInUp 0.2s ease',
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '24px',
                    }}
                >
                    <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#111827', margin: 0 }}>
                        Log New Business Expense
                    </h2>
                    <button
                        onClick={onClose}
                        disabled={isSubmitting}
                        style={{
                            border: 'none',
                            background: 'none',
                            cursor: isSubmitting ? 'not-allowed' : 'pointer',
                            color: '#9ca3af',
                            display: 'flex',
                            padding: '2px',
                        }}
                    >
                        <X size={18} />
                    </button>
                </div>

                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '14px',
                        marginBottom: '16px',
                    }}
                >
                    <div>
                        <label style={fieldLabel}>Transaction Date</label>
                        <input
                            type="date"
                            value={form.transactionDate}
                            onChange={set('transactionDate')}
                            style={fieldInput}
                            onFocus={focusIn}
                            onBlur={focusOut}
                        />
                    </div>
                    <div>
                        <label style={fieldLabel}>Vendor Name</label>
                        <input
                            type="text"
                            placeholder="e.g. McKesson"
                            value={form.vendorName}
                            onChange={set('vendorName')}
                            style={fieldInput}
                            onFocus={focusIn}
                            onBlur={focusOut}
                        />
                    </div>
                </div>

                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '14px',
                        marginBottom: '16px',
                    }}
                >
                    <div>
                        <label style={fieldLabel}>Amount ($)</label>
                        <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={form.amount}
                            onChange={set('amount')}
                            style={fieldInput}
                            onFocus={(e) => {
                                focusIn(e);
                                if (form.amount === '0.00') {
                                    setForm((current) => ({ ...current, amount: '' }));
                                }
                            }}
                            onBlur={(e) => {
                                focusOut(e);
                                if (!form.amount) {
                                    setForm((current) => ({ ...current, amount: '0.00' }));
                                }
                            }}
                        />
                    </div>
                    <div>
                        <label style={fieldLabel}>Category</label>
                        <select
                            value={form.category}
                            onChange={set('category')}
                            style={{ ...fieldInput, appearance: 'none' }}
                            onFocus={focusIn}
                            onBlur={focusOut}
                        >
                            <option value="Supplies">Supplies</option>
                            <option value="Pharmacy">Pharmacy</option>
                            <option value="Equipment">Equipment</option>
                            <option value="Services">Services</option>
                            <option value="Utilities">Utilities</option>
                        </select>
                    </div>
                </div>

                <div style={{ marginBottom: '16px' }}>
                    <label style={fieldLabel}>Location</label>
                    <input
                        type="text"
                        placeholder="e.g. Downtown Clinic"
                        value={form.location}
                        onChange={set('location')}
                        style={fieldInput}
                        onFocus={focusIn}
                        onBlur={focusOut}
                    />
                </div>

                <div
                    style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '10px',
                        padding: '12px 14px',
                        borderRadius: '8px',
                        backgroundColor: '#f0fbfb',
                        border: '1px solid #b3e8e8',
                        marginBottom: '24px',
                    }}
                >
                    <Info size={15} color="#4db6b6" style={{ flexShrink: 0, marginTop: '1px' }} />
                    <p style={{ fontSize: '13px', color: '#4b7b7b', margin: 0, lineHeight: 1.5 }}>
                        New expenses are marked as <strong style={{ color: '#111827' }}>PENDING</strong> and
                        require sign-off by an administrator before reflecting in monthly revenue targets.
                    </p>
                </div>

                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        gap: '12px',
                    }}
                >
                    <button
                        onClick={onClose}
                        disabled={isSubmitting}
                        style={{
                            padding: '10px 24px',
                            borderRadius: '8px',
                            border: 'none',
                            backgroundColor: 'transparent',
                            fontSize: '14px',
                            fontWeight: 500,
                            color: '#374151',
                            cursor: isSubmitting ? 'not-allowed' : 'pointer',
                        }}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        style={{
                            padding: '10px 24px',
                            borderRadius: '8px',
                            border: 'none',
                            backgroundColor: isSubmitting ? '#9ad4d4' : '#4db6b6',
                            fontSize: '14px',
                            fontWeight: 600,
                            color: '#fff',
                            cursor: isSubmitting ? 'not-allowed' : 'pointer',
                        }}
                    >
                        {isSubmitting ? 'Submitting...' : 'Submit for Review'}
                    </button>
                </div>
            </div>

            <style>{`
                @keyframes fadeInUp {
                    from { opacity: 0; transform: translateY(12px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
}

interface FinancialViewProps {
    role: FinancialRole;
}

export default function FinancialView({ role }: FinancialViewProps) {
    const PAGE_SIZE = 10;
    const { user } = useAuthStore();
    const { showToast } = useToast();
    const [showModal, setShowModal] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [summary, setSummary] = useState({
        monthlyExpenses: 0,
        pendingApprovals: 0,
        approvedItems: 0,
        rejectedItems: 0,
        newThisWeek: 0,
    });
    const [pagination, setPagination] = useState({
        page: 1,
        limit: PAGE_SIZE,
        total: 0,
        totalPages: 1,
    });

    const actorLabel = role === 'super_admin' ? 'Super Admin' : role === 'admin' ? 'Admin' : 'User';

    const loadFinancialDocuments = useCallback(async (page = 1) => {
        setIsLoading(true);

        try {
            const response = await getFinancialDocuments({ page, limit: PAGE_SIZE });
            const mappedTransactions = response.items.map(mapDocumentToTransaction);
            const rejectedCount = mappedTransactions.filter((item) => item.status === 'Rejected').length;

            setTransactions(mappedTransactions);
            setSummary({
                monthlyExpenses: response.stats.monthlyExpenses,
                pendingApprovals: response.stats.pendingApprovals,
                approvedItems: response.stats.approvedItems,
                rejectedItems: rejectedCount,
                newThisWeek: response.stats.newThisWeek,
            });
            setPagination(response.pagination);
        } catch (error) {
            setTransactions([]);
            showToast(error instanceof Error ? error.message : 'Failed to load financial documents', 'error');
        } finally {
            setIsLoading(false);
        }
    }, [PAGE_SIZE, showToast]);

    useEffect(() => {
        void loadFinancialDocuments(currentPage);
    }, [currentPage, loadFinancialDocuments]);

    const totalDocumentsLabel = useMemo(() => `${pagination.total} Total`, [pagination.total]);
    const pageStart = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
    const pageEnd = Math.min(pagination.page * pagination.limit, pagination.total);

    const handleSubmit = async (data: {
        transactionDate: string;
        vendorName: string;
        amount: string;
        category: string;
        location: string;
    }) => {
        setIsSubmitting(true);

        try {
            await createFinancialDocument({
                title: `${data.vendorName} Expense`,
                transactionDate: data.transactionDate,
                vendorName: data.vendorName,
                amount: data.amount,
                category: data.category,
                location: data.location,
            });

            setCurrentPage(1);
            await loadFinancialDocuments(1);
            setShowModal(false);
            showToast(
                user?.role === 'user'
                    ? 'Expense submitted and sent for approval.'
                    : `${actorLabel} expense created successfully.`,
                'success'
            );
        } catch (error) {
            showToast(error instanceof Error ? error.message : 'Failed to submit financial document', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {showModal && (
                <LogExpenseModal
                    isSubmitting={isSubmitting}
                    onClose={() => setShowModal(false)}
                    onSubmit={handleSubmit}
                />
            )}

            <div
                style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '12px',
                }}
            >
                <div>
                    <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#111827', margin: 0 }}>
                        Financial Documents
                    </h1>
                    <p style={{ fontSize: '13.5px', color: '#6b7280', marginTop: '4px', marginBottom: 0 }}>
                        Track and manage operational expense records.
                    </p>
                </div>

                <button
                    onClick={() => setShowModal(true)}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '10px 18px',
                        borderRadius: '8px',
                        border: 'none',
                        backgroundColor: '#4db6b6',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        color: '#fff',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                    }}
                >
                    Log New Expense
                </button>
            </div>

            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                <div
                    style={{
                        flex: '1 1 200px',
                        backgroundColor: '#fff',
                        border: '1px solid #e5e7eb',
                        borderRadius: '12px',
                        padding: '20px 22px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '13px', color: '#6b7280' }}>Monthly Expenses</span>
                        <div
                            style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '8px',
                                backgroundColor: '#e6f7f7',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <DollarSign size={17} color="#4db6b6" strokeWidth={1.8} />
                        </div>
                    </div>
                    <div style={{ fontSize: '26px', fontWeight: 700, color: '#111827' }}>
                        {formatAmount(summary.monthlyExpenses)}
                    </div>
                    <div style={{ fontSize: '12.5px', color: '#9ca3af' }}>{totalDocumentsLabel} documents</div>
                </div>

                <div
                    style={{
                        flex: '1 1 200px',
                        backgroundColor: '#fff',
                        border: '1px solid #e5e7eb',
                        borderRadius: '12px',
                        padding: '20px 22px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '13px', color: '#6b7280' }}>Pending Approvals</span>
                        <div
                            style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '8px',
                                backgroundColor: '#fef9ec',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <TrendingUp size={17} color="#d4920a" strokeWidth={1.8} />
                        </div>
                    </div>
                    <div style={{ fontSize: '26px', fontWeight: 700, color: '#111827' }}>{summary.pendingApprovals}</div>
                    <div style={{ fontSize: '12.5px', color: '#9ca3af' }}>
                        <span style={{ color: '#d4920a', fontWeight: 600 }}>{summary.newThisWeek} new</span> this week
                    </div>
                </div>

                <div
                    style={{
                        flex: '1 1 200px',
                        backgroundColor: '#fff',
                        border: '1px solid #e5e7eb',
                        borderRadius: '12px',
                        padding: '20px 22px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '13px', color: '#6b7280' }}>Approved Items</span>
                        <div
                            style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '8px',
                                backgroundColor: '#e6f7f7',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <Check size={17} color="#4db6b6" strokeWidth={1.8} />
                        </div>
                    </div>
                    <div style={{ fontSize: '26px', fontWeight: 700, color: '#111827' }}>{summary.approvedItems}</div>
                    <div style={{ fontSize: '12.5px', color: '#9ca3af' }}>Backend-approved financial records</div>
                </div>

                <div
                    style={{
                        flex: '1 1 200px',
                        backgroundColor: '#fff',
                        border: '1px solid #e5e7eb',
                        borderRadius: '12px',
                        padding: '20px 22px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '13px', color: '#6b7280' }}>Rejected</span>
                        <div
                            style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '8px',
                                backgroundColor: '#fdecea',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <AlertTriangle size={17} color="#e04545" strokeWidth={1.8} />
                        </div>
                    </div>
                    <div style={{ fontSize: '26px', fontWeight: 700, color: '#111827' }}>{summary.rejectedItems}</div>
                    <div style={{ fontSize: '12.5px', color: '#9ca3af' }}>Current rejected documents</div>
                </div>
            </div>

            <div
                style={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '12px',
                    overflow: 'hidden',
                }}
            >
                <div style={{ padding: '20px 24px 0' }}>
                    <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#111827', margin: 0 }}>
                        Expense Transaction History
                    </h2>
                </div>

                {isLoading ? (
                    <div style={{ padding: '32px 24px', fontSize: '14px', color: '#6b7280' }}>
                        Loading financial documents...
                    </div>
                ) : transactions.length === 0 ? (
                    <div style={{ padding: '32px 24px', fontSize: '14px', color: '#6b7280' }}>
                        No financial documents found.
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto', marginTop: '16px' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid #f3f4f6' }}>
                                    {['Title', 'Date', 'Amount', 'Status', 'Category', 'Submitted By'].map((column) => (
                                        <th
                                            key={column}
                                            style={{
                                                padding: '12px 20px',
                                                textAlign: 'left',
                                                fontSize: '13px',
                                                fontWeight: 500,
                                                color: '#6b7280',
                                                whiteSpace: 'nowrap',
                                                backgroundColor: '#fff',
                                            }}
                                        >
                                            {column}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {transactions.map((tx, index) => (
                                    <tr
                                        key={tx.id}
                                        style={{
                                            borderBottom: index < transactions.length - 1 ? '1px solid #f3f4f6' : 'none',
                                            transition: 'background-color 0.12s',
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.backgroundColor = '#f9fafb';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.backgroundColor = 'transparent';
                                        }}
                                    >
                                        <td style={{ padding: '18px 20px', fontSize: '13.5px', fontWeight: 500, color: '#111827' }}>
                                            {tx.title || '--'}
                                        </td>
                                        <td style={{ padding: '18px 20px', fontSize: '13.5px', color: '#6b7280', whiteSpace: 'nowrap' }}>
                                            {tx.date || '--'}
                                        </td>
                                        <td style={{ padding: '18px 20px', fontSize: '13.5px', fontWeight: 600, color: '#111827' }}>
                                            {tx.amount}
                                        </td>
                                        <td style={{ padding: '18px 20px' }}>
                                            <StatusBadge status={tx.status} />
                                        </td>
                                        <td style={{ padding: '18px 20px' }}>
                                            <CategoryPill category={tx.category} />
                                        </td>
                                        <td style={{ padding: '18px 20px', fontSize: '13.5px', color: '#6b7280' }}>
                                            {tx.submitter || '--'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '12px',
                                padding: '18px 20px 20px',
                                borderTop: '1px solid #f3f4f6',
                                flexWrap: 'wrap',
                            }}
                        >
                            <div style={{ fontSize: '13px', color: '#6b7280' }}>
                                Showing {pageStart} to {pageEnd} of {pagination.total} result
                                {pagination.total === 1 ? '' : 's'}
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <button
                                    onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                                    disabled={currentPage <= 1 || isLoading}
                                    style={{
                                        padding: '10px 14px',
                                        borderRadius: '10px',
                                        border: '1px solid #dbe4ea',
                                        backgroundColor: '#fff',
                                        color: currentPage <= 1 || isLoading ? '#c0c9d2' : '#6b7280',
                                        fontSize: '13.5px',
                                        cursor: currentPage <= 1 || isLoading ? 'not-allowed' : 'pointer',
                                    }}
                                >
                                    Previous
                                </button>
                                <div
                                    style={{
                                        minWidth: '42px',
                                        height: '42px',
                                        borderRadius: '10px',
                                        backgroundColor: '#4db6b6',
                                        color: '#fff',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '14px',
                                        fontWeight: 600,
                                    }}
                                >
                                    {pagination.page}
                                </div>
                                <button
                                    onClick={() => setCurrentPage((page) => Math.min(pagination.totalPages, page + 1))}
                                    disabled={currentPage >= pagination.totalPages || isLoading}
                                    style={{
                                        padding: '10px 14px',
                                        borderRadius: '10px',
                                        border: '1px solid #dbe4ea',
                                        backgroundColor: '#fff',
                                        color: currentPage >= pagination.totalPages || isLoading ? '#c0c9d2' : '#6b7280',
                                        fontSize: '13.5px',
                                        cursor: currentPage >= pagination.totalPages || isLoading ? 'not-allowed' : 'pointer',
                                    }}
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
