'use client';

import { useState } from 'react';
import { DollarSign, TrendingUp, AlertTriangle, X, Check, Info } from 'lucide-react';
import { useDashboard, ExpenseEntry, ExpenseCategory } from '@/Context/dashboard-context';

// ─── Role type ────────────────────────────────────────────────────────────────

export type FinancialRole = 'super_admin' | 'admin' | 'user';

// ─── Types ────────────────────────────────────────────────────────────────────

type TransactionStatus = 'Approved' | 'Rejected' | 'Pending Review';
type TransactionCategory = 'Supplies' | 'Pharmacy' | 'Equipment' | 'Services' | 'Utilities';

interface Transaction {
    id: string;
    title: string;
    date: string;
    amount: string;
    status: TransactionStatus;
    category: TransactionCategory;
    submitter: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const STATIC_TRANSACTIONS: Transaction[] = [
    { id: '1', title: 'Medical Supplies Q4', date: 'Nov 12, 2023', amount: '$4,200', status: 'Approved', category: 'Supplies', submitter: 'John Doe' },
    { id: '2', title: 'Pharmacy Partner Invoice', date: 'Nov 10, 2023', amount: '$8,750', status: 'Pending Review', category: 'Pharmacy', submitter: 'Jane Smith' },
    { id: '3', title: 'Equipment Maintenance', date: 'Nov 08, 2023', amount: '$2,300', status: 'Rejected', category: 'Equipment', submitter: 'Mike D.' },
    { id: '4', title: 'IT Infrastructure', date: 'Nov 06, 2023', amount: '$5,400', status: 'Approved', category: 'Services', submitter: 'Aisha R.' },
    { id: '5', title: 'Utility Bills Oct', date: 'Nov 04, 2023', amount: '$1,100', status: 'Approved', category: 'Utilities', submitter: 'Tom K.' },
    { id: '6', title: 'Vaccine Procurement', date: 'Nov 02, 2023', amount: '$3,600', status: 'Pending Review', category: 'Pharmacy', submitter: 'Dr. Chen' },
];

// ─── Helpers: map from context expense → Transaction row ─────────────────────

function expenseToTransaction(e: ExpenseEntry): Transaction {
    return {
        id: e.id,
        title: e.title,
        date: e.date,
        amount: e.amount,
        status: e.status as TransactionStatus,
        category: e.category as TransactionCategory,
        submitter: e.submitter,
    };
}

// ─── Status Badge ─────────────────────────────────────────────────────────────

const statusStyles: Record<TransactionStatus, { bg: string; color: string; border: string }> = {
    'Approved': { bg: '#e6f7f2', color: '#0d9e6e', border: '#b3ead8' },
    'Rejected': { bg: '#fdecea', color: '#e04545', border: '#f5b8b8' },
    'Pending Review': { bg: '#fef9ec', color: '#d4920a', border: '#f5dfaa' },
};

function StatusBadge({ status }: { status: TransactionStatus }) {
    const s = statusStyles[status];
    return (
        <span style={{
            display: 'inline-block', padding: '4px 12px', borderRadius: '20px',
            fontSize: '12.5px', fontWeight: 500,
            backgroundColor: s.bg, color: s.color, border: `1px solid ${s.border}`,
            whiteSpace: 'nowrap',
        }}>
            {status}
        </span>
    );
}

// ─── Category Pill ────────────────────────────────────────────────────────────

const categoryColors: Record<TransactionCategory, string> = {
    Supplies: '#4db6b6',
    Pharmacy: '#7c6ef5',
    Equipment: '#f59e0b',
    Services: '#3b82f6',
    Utilities: '#6b7280',
};

function CategoryPill({ category }: { category: TransactionCategory }) {
    const color = categoryColors[category];
    return (
        <span style={{
            display: 'inline-block', padding: '3px 12px', borderRadius: '20px',
            fontSize: '12px', fontWeight: 500,
            color, border: `1px solid ${color}30`, backgroundColor: `${color}10`,
            whiteSpace: 'nowrap',
        }}>
            {category}
        </span>
    );
}

// ─── Log New Expense Modal ────────────────────────────────────────────────────

interface LogExpenseModalProps {
    onClose: () => void;
    onSubmit: (data: {
        transactionDate: string;
        vendorName: string;
        amount: string;
        category: string;
        location: string;
    }) => void;
}

function LogExpenseModal({ onClose, onSubmit }: LogExpenseModalProps) {
    const [form, setForm] = useState({
        transactionDate: '',
        vendorName: '',
        amount: '0.00',
        category: 'Supplies',
        location: '',
    });

    const set = (key: keyof typeof form) =>
        (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
            setForm((f) => ({ ...f, [key]: e.target.value }));

    const handleSubmit = () => {
        if (!form.vendorName.trim() || !form.transactionDate || form.amount === '0.00' || !form.amount) return;
        onSubmit(form);
        onClose();
    };

    // Shared input style matching the design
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
        <>
            {/* ── Backdrop ── */}
            <div
                onClick={(e) => e.target === e.currentTarget && onClose()}
                style={{
                    position: 'fixed', inset: 0, zIndex: 100,
                    backgroundColor: 'rgba(0,0,0,0.45)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    padding: '16px',
                }}
            >
                {/* ── Modal card ── */}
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
                    {/* Header */}
                    <div style={{
                        display: 'flex', alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '24px',
                    }}>
                        <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#111827', margin: 0 }}>
                            Log New Business Expense
                        </h2>
                        <button
                            onClick={onClose}
                            style={{
                                border: 'none', background: 'none',
                                cursor: 'pointer', color: '#9ca3af',
                                display: 'flex', padding: '2px',
                            }}
                        >
                            <X size={18} />
                        </button>
                    </div>

                    {/* Row 1: Transaction Date + Vendor Name */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '14px',
                        marginBottom: '16px',
                    }}>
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

                    {/* Row 2: Amount + Category */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '14px',
                        marginBottom: '16px',
                    }}>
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
                                    if (form.amount === '0.00') setForm((f) => ({ ...f, amount: '' }));
                                }}
                                onBlur={(e) => {
                                    focusOut(e);
                                    if (!form.amount) setForm((f) => ({ ...f, amount: '0.00' }));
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

                    {/* Row 3: Location (full width) */}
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

                    {/* Info banner */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '10px',
                        padding: '12px 14px',
                        borderRadius: '8px',
                        backgroundColor: '#f0fbfb',
                        border: '1px solid #b3e8e8',
                        marginBottom: '24px',
                    }}>
                        <Info
                            size={15}
                            color="#4db6b6"
                            style={{ flexShrink: 0, marginTop: '1px' }}
                        />
                        <p style={{
                            fontSize: '13px',
                            color: '#4b7b7b',
                            margin: 0,
                            lineHeight: 1.5,
                        }}>
                            New expenses are marked as{' '}
                            <strong style={{ color: '#111827' }}>PENDING</strong>{' '}
                            and require sign-off by an administrator before reflecting
                            in monthly revenue targets.
                        </p>
                    </div>

                    {/* Footer buttons */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        gap: '12px',
                    }}>
                        <button
                            onClick={onClose}
                            style={{
                                padding: '10px 24px',
                                borderRadius: '8px',
                                border: 'none',
                                backgroundColor: 'transparent',
                                fontSize: '14px',
                                fontWeight: 500,
                                color: '#374151',
                                cursor: 'pointer',
                            }}
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSubmit}
                            style={{
                                padding: '10px 24px',
                                borderRadius: '8px',
                                border: 'none',
                                backgroundColor: '#4db6b6',
                                fontSize: '14px',
                                fontWeight: 600,
                                color: '#fff',
                                cursor: 'pointer',
                                transition: 'background-color 0.15s',
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#3da5a5')}
                            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#4db6b6')}
                        >
                            Submit for Review
                        </button>
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes fadeInUp {
                    from { opacity: 0; transform: translateY(12px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                @media (max-width: 520px) {
                    .expense-modal-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>
        </>
    );
}

// ─── Submission success toast ─────────────────────────────────────────────────

function SuccessToast({ onDone }: { onDone: () => void }) {
    useState(() => { setTimeout(onDone, 3000); });
    return (
        <div style={{
            position: 'fixed', bottom: '28px', right: '28px', zIndex: 200,
            display: 'flex', alignItems: 'center', gap: '10px',
            padding: '12px 18px', borderRadius: '10px',
            backgroundColor: '#e6f7f2', border: '1px solid #b3ead8',
            boxShadow: '0 8px 24px rgba(0,0,0,0.10)',
            fontSize: '13.5px', fontWeight: 500, color: '#0d9e6e',
            animation: 'slideInRight 0.25s ease',
        }}>
            <Check size={16} color="#0d9e6e" />
            Expense submitted — pending approval
            <style>{`
                @keyframes slideInRight {
                    from { opacity: 0; transform: translateX(20px); }
                    to   { opacity: 1; transform: translateX(0); }
                }
            `}</style>
        </div>
    );
}

// ─── Utility: format a date string into "MMM DD, YYYY" ───────────────────────

function formatDate(iso: string): string {
    if (!iso) return '';
    const d = new Date(iso + 'T00:00:00');
    return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
}

function formatAmount(raw: string): string {
    const num = parseFloat(raw);
    if (isNaN(num)) return '$0.00';
    return '$' + num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// ─── Main exported view ───────────────────────────────────────────────────────

interface FinancialViewProps {
    role: FinancialRole;
}

export default function FinancialView({ role }: FinancialViewProps) {
    // Derive a human-readable actor label from the role prop
    const actorLabel = role === 'super_admin' ? 'Super Admin' : role === 'admin' ? 'Admin' : 'User';
    const [showModal, setShowModal] = useState(false);
    const [showToast, setShowToast] = useState(false);
    const { expenses, addExpense, pushApproval } = useDashboard();

    // Merge live context expenses (newest first) with static mock data
    const contextRows = expenses.map(expenseToTransaction);
    const transactions: Transaction[] = [...contextRows, ...STATIC_TRANSACTIONS];

    const handleSubmit = (data: {
        transactionDate: string;
        vendorName: string;
        amount: string;
        category: string;
        location: string;
    }) => {
        const id = `exp-${Date.now()}`;
        const displayDate = formatDate(data.transactionDate);
        const displayAmount = formatAmount(data.amount);
        const category = data.category as ExpenseCategory;

        // 1️⃣  Add to shared expense state (updates the transaction table)
        const entry: ExpenseEntry = {
            id,
            title: data.vendorName,
            date: displayDate,
            amount: displayAmount,
            category,
            location: data.location,
            submitter: actorLabel,
            status: 'Pending Review',
        };
        addExpense(entry);   // also pushes an audit event internally

        // 2️⃣  Push to Approvals queue
        pushApproval({
            title: `Expense: ${data.vendorName}`,
            requester: actorLabel,
            date: data.transactionDate,
            description: `"Expense of ${displayAmount} for ${category} at ${data.location || 'N/A'}."`,
            amount: displayAmount,
            vendor: data.vendorName,
            invoiceRef: id,
            documentDate: data.transactionDate,
            totalAmount: `USD${displayAmount.replace('$', '')}`,
            clinicLocation: data.location || 'N/A',
        });

        setShowToast(true);
    };

    // KPI counts from live data
    const pendingCount = transactions.filter(t => t.status === 'Pending Review').length;
    const approvedCount = transactions.filter(t => t.status === 'Approved').length;
    const rejectedCount = transactions.filter(t => t.status === 'Rejected').length;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

            {showModal && (
                <LogExpenseModal
                    onClose={() => setShowModal(false)}
                    onSubmit={handleSubmit}
                />
            )}
            {showToast && <SuccessToast onDone={() => setShowToast(false)} />}

            {/* ── Page Header ── */}
            <div style={{
                display: 'flex', alignItems: 'flex-start',
                justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px',
            }}>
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
                        display: 'flex', alignItems: 'center', gap: '6px',
                        padding: '10px 18px', borderRadius: '8px',
                        border: 'none', backgroundColor: '#4db6b6',
                        fontSize: '13.5px', fontWeight: 600, color: '#fff',
                        cursor: 'pointer', whiteSpace: 'nowrap',
                        transition: 'background-color 0.15s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#3da5a5')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#4db6b6')}
                >
                    Log New Expense
                </button>
            </div>

            {/* ── KPI Cards ── */}
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>

                {/* Monthly Expenses */}
                <div style={{
                    flex: '1 1 200px', backgroundColor: '#fff',
                    border: '1px solid #e5e7eb', borderRadius: '12px',
                    padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '10px',
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '13px', color: '#6b7280' }}>Monthly Expenses</span>
                        <div style={{ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: '#e6f7f7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <DollarSign size={17} color="#4db6b6" strokeWidth={1.8} />
                        </div>
                    </div>
                    <div style={{ fontSize: '26px', fontWeight: 700, color: '#111827' }}>{transactions.length} Total</div>
                    <div style={{ fontSize: '12.5px', color: '#9ca3af' }}>
                        <span style={{ color: '#4db6b6', fontWeight: 600 }}>↑ {contextRows.length}</span> new this session
                    </div>
                </div>

                {/* Pending Approvals */}
                <div style={{
                    flex: '1 1 200px', backgroundColor: '#fff',
                    border: '1px solid #e5e7eb', borderRadius: '12px',
                    padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '10px',
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '13px', color: '#6b7280' }}>Pending Approvals</span>
                        <div style={{ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: '#fef9ec', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <TrendingUp size={17} color="#d4920a" strokeWidth={1.8} />
                        </div>
                    </div>
                    <div style={{ fontSize: '26px', fontWeight: 700, color: '#111827' }}>{pendingCount}</div>
                    <div style={{ fontSize: '12.5px', color: '#9ca3af' }}>
                        <span style={{ color: '#d4920a', fontWeight: 600 }}>{contextRows.filter(r => r.status === 'Pending Review').length} new</span> need review
                    </div>
                </div>

                {/* Approved Items */}
                <div style={{
                    flex: '1 1 200px', backgroundColor: '#fff',
                    border: '1px solid #e5e7eb', borderRadius: '12px',
                    padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '10px',
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '13px', color: '#6b7280' }}>Approved Items</span>
                        <div style={{ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: '#e6f7f7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Check size={17} color="#4db6b6" strokeWidth={1.8} />
                        </div>
                    </div>
                    <div style={{ fontSize: '26px', fontWeight: 700, color: '#111827' }}>{approvedCount}</div>
                    <div style={{ fontSize: '12.5px', color: '#9ca3af' }}>
                        <span style={{ color: '#4db6b6', fontWeight: 600 }}>↑ {contextRows.filter(r => r.status === 'Approved').length}</span> new this week
                    </div>
                </div>

                {/* Requests */}
                <div style={{
                    flex: '1 1 200px', backgroundColor: '#fff',
                    border: '1px solid #e5e7eb', borderRadius: '12px',
                    padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '10px',
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '13px', color: '#6b7280' }}>Rejected</span>
                        <div style={{ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: '#fdecea', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <AlertTriangle size={17} color="#e04545" strokeWidth={1.8} />
                        </div>
                    </div>
                    <div style={{ fontSize: '26px', fontWeight: 700, color: '#111827' }}>{rejectedCount} Total</div>
                    <div style={{ fontSize: '12.5px', color: '#9ca3af' }}>
                        <span style={{ color: '#e04545', fontWeight: 600 }}>↑ {contextRows.filter(r => r.status === 'Rejected').length}</span> new this week
                    </div>
                </div>
            </div>

            {/* ── Transactions Table ── */}
            <div style={{
                backgroundColor: '#fff', border: '1px solid #e5e7eb',
                borderRadius: '12px', overflow: 'hidden',
            }}>
                <div style={{ padding: '20px 24px 0' }}>
                    <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#111827', margin: 0 }}>
                        Expense Transaction History
                    </h2>
                </div>

                <div style={{ overflowX: 'auto', marginTop: '16px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid #f3f4f6' }}>
                                {['Title', 'Date', 'Amount', 'Status', 'Category', 'Submitted By'].map((col, i) => (
                                    <th key={i} style={{
                                        padding: '12px 20px', textAlign: 'left',
                                        fontSize: '13px', fontWeight: 500, color: '#6b7280',
                                        whiteSpace: 'nowrap', backgroundColor: '#fff',
                                    }}>
                                        {col}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.map((tx, idx) => (
                                <tr
                                    key={tx.id}
                                    style={{
                                        borderBottom: idx < transactions.length - 1 ? '1px solid #f3f4f6' : 'none',
                                        transition: 'background-color 0.12s',
                                        // Highlight newly-added context rows
                                        backgroundColor: contextRows.some(r => r.id === tx.id) ? '#fafffe' : 'transparent',
                                    }}
                                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f9fafb')}
                                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor =
                                        contextRows.some(r => r.id === tx.id) ? '#fafffe' : 'transparent')}
                                >
                                    <td style={{ padding: '18px 20px', fontSize: '13.5px', fontWeight: 500, color: '#111827' }}>
                                        {tx.title}
                                        {contextRows.some(r => r.id === tx.id) && (
                                            <span style={{
                                                marginLeft: '8px', fontSize: '10px', fontWeight: 600,
                                                color: '#4db6b6', backgroundColor: '#e6f7f7',
                                                border: '1px solid #b3e8e8', borderRadius: '10px',
                                                padding: '2px 7px',
                                            }}>NEW</span>
                                        )}
                                    </td>
                                    <td style={{ padding: '18px 20px', fontSize: '13.5px', color: '#6b7280', whiteSpace: 'nowrap' }}>{tx.date}</td>
                                    <td style={{ padding: '18px 20px', fontSize: '13.5px', fontWeight: 600, color: '#111827' }}>{tx.amount}</td>
                                    <td style={{ padding: '18px 20px' }}><StatusBadge status={tx.status} /></td>
                                    <td style={{ padding: '18px 20px' }}><CategoryPill category={tx.category} /></td>
                                    <td style={{ padding: '18px 20px', fontSize: '13.5px', color: '#6b7280' }}>{tx.submitter}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
