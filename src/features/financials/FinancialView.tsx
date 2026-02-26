'use client';

import { useState } from 'react';
import { DollarSign, TrendingUp, AlertTriangle, X, Plus } from 'lucide-react';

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

const ALL_TRANSACTIONS: Transaction[] = [
    { id: '1', title: 'Medical Supplies Q4', date: 'Nov 12, 2023', amount: '$4,200', status: 'Approved', category: 'Supplies', submitter: 'John Doe' },
    { id: '2', title: 'Pharmacy Partner Invoice', date: 'Nov 10, 2023', amount: '$8,750', status: 'Pending Review', category: 'Pharmacy', submitter: 'Jane Smith' },
    { id: '3', title: 'Equipment Maintenance', date: 'Nov 08, 2023', amount: '$2,300', status: 'Rejected', category: 'Equipment', submitter: 'Mike D.' },
    { id: '4', title: 'IT Infrastructure', date: 'Nov 06, 2023', amount: '$5,400', status: 'Approved', category: 'Services', submitter: 'Aisha R.' },
    { id: '5', title: 'Utility Bills Oct', date: 'Nov 04, 2023', amount: '$1,100', status: 'Approved', category: 'Utilities', submitter: 'Tom K.' },
    { id: '6', title: 'Vaccine Procurement', date: 'Nov 02, 2023', amount: '$3,600', status: 'Pending Review', category: 'Pharmacy', submitter: 'Dr. Chen' },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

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
            display: 'inline-block',
            padding: '3px 12px',
            borderRadius: '20px',
            fontSize: '12px',
            fontWeight: 500,
            color,
            border: `1px solid ${color}30`,
            backgroundColor: `${color}10`,
            whiteSpace: 'nowrap',
        }}>
            {category}
        </span>
    );
}

// ─── Log Expense Modal ────────────────────────────────────────────────────────

function LogExpenseModal({ onClose }: { onClose: () => void }) {
    const [form, setForm] = useState({
        title: '',
        amount: '',
        date: '',
        category: '',
        notes: '',
    });

    const update = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
        setForm((f) => ({ ...f, [k]: e.target.value }));

    return (
        <div
            onClick={(e) => e.target === e.currentTarget && onClose()}
            style={{
                position: 'fixed', inset: 0, zIndex: 100,
                backgroundColor: 'rgba(0,0,0,0.50)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                padding: '16px',
            }}
        >
            <div style={{
                width: '100%', maxWidth: '480px',
                backgroundColor: '#fff', borderRadius: '16px',
                padding: '28px', boxSizing: 'border-box',
                boxShadow: '0 24px 64px rgba(0,0,0,0.18)',
                animation: 'fadeInUp 0.2s ease',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                    <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#111827', margin: 0 }}>
                        Log New Expense
                    </h2>
                    <button onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#9ca3af', display: 'flex' }}>
                        <X size={18} />
                    </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {[
                        { label: 'Title', key: 'title', placeholder: 'e.g. Medical Supplies Q4' },
                        { label: 'Amount', key: 'amount', placeholder: 'e.g. $4,200' },
                        { label: 'Date', key: 'date', placeholder: 'yyyy-mm-dd', type: 'date' },
                    ].map(({ label, key, placeholder, type }) => (
                        <div key={key}>
                            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 500, color: '#374151', marginBottom: '6px' }}>
                                {label}
                            </label>
                            <input
                                type={type ?? 'text'}
                                value={form[key as keyof typeof form]}
                                onChange={update(key as keyof typeof form)}
                                placeholder={placeholder}
                                style={{
                                    width: '100%', boxSizing: 'border-box',
                                    padding: '10px 14px', borderRadius: '8px',
                                    border: '1px solid #e5e7eb', fontSize: '13.5px',
                                    color: '#374151', outline: 'none',
                                }}
                                onFocus={(e) => (e.currentTarget.style.borderColor = '#4db6b6')}
                                onBlur={(e) => (e.currentTarget.style.borderColor = '#e5e7eb')}
                            />
                        </div>
                    ))}

                    <div>
                        <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 500, color: '#374151', marginBottom: '6px' }}>Category</label>
                        <select
                            value={form.category}
                            onChange={update('category')}
                            style={{
                                width: '100%', boxSizing: 'border-box',
                                padding: '10px 14px', borderRadius: '8px',
                                border: '1px solid #e5e7eb', fontSize: '13.5px',
                                color: '#374151', outline: 'none', backgroundColor: '#fff',
                            }}
                        >
                            <option value="">Select a category</option>
                            {(['Supplies', 'Pharmacy', 'Equipment', 'Services', 'Utilities'] as TransactionCategory[]).map((c) => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 500, color: '#374151', marginBottom: '6px' }}>Notes (optional)</label>
                        <textarea
                            value={form.notes}
                            onChange={update('notes')}
                            placeholder="Additional context..."
                            rows={3}
                            style={{
                                width: '100%', boxSizing: 'border-box',
                                padding: '10px 14px', borderRadius: '8px',
                                border: '1px solid #e5e7eb', fontSize: '13.5px',
                                color: '#374151', outline: 'none', resize: 'vertical', fontFamily: 'inherit',
                            }}
                            onFocus={(e) => (e.currentTarget.style.borderColor = '#4db6b6')}
                            onBlur={(e) => (e.currentTarget.style.borderColor = '#e5e7eb')}
                        />
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '24px' }}>
                    <button onClick={onClose} style={{
                        padding: '10px 22px', borderRadius: '8px',
                        border: '1px solid #e5e7eb', backgroundColor: '#fff',
                        fontSize: '14px', fontWeight: 500, color: '#374151', cursor: 'pointer',
                    }}>
                        Cancel
                    </button>
                    <button style={{
                        padding: '10px 22px', borderRadius: '8px',
                        border: 'none', backgroundColor: '#4db6b6',
                        fontSize: '14px', fontWeight: 600, color: '#fff', cursor: 'pointer',
                        transition: 'background-color 0.15s',
                    }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#3da5a5')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#4db6b6')}
                        onClick={onClose}
                    >
                        Submit Expense
                    </button>
                </div>
            </div>
            <style>{`
                @keyframes fadeInUp {
                    from { opacity: 0; transform: translateY(12px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
}

// ─── Main exported view ───────────────────────────────────────────────────────

interface FinancialViewProps {
    role: FinancialRole;
}

export default function FinancialView({ role: _role }: FinancialViewProps) {
    const [showModal, setShowModal] = useState(false);

    const transactions = ALL_TRANSACTIONS;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

            {showModal && <LogExpenseModal onClose={() => setShowModal(false)} />}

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
                    <Plus size={15} />
                    Log Expense
                </button>
            </div>

            {/* ── KPI Cards ── */}
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                {/* Monthly Expenses */}
                <div style={{
                    flex: '1 1 200px',
                    backgroundColor: '#fff', border: '1px solid #e5e7eb',
                    borderRadius: '12px', padding: '20px 22px',
                    display: 'flex', flexDirection: 'column', gap: '10px',
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '13px', color: '#6b7280' }}>Monthly Expenses</span>
                        <div style={{
                            width: '36px', height: '36px', borderRadius: '8px',
                            backgroundColor: '#e6f7f7',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                            <DollarSign size={17} color="#4db6b6" strokeWidth={1.8} />
                        </div>
                    </div>
                    <div style={{ fontSize: '26px', fontWeight: 700, color: '#111827' }}>$24,650</div>
                    <div style={{ fontSize: '12.5px', color: '#9ca3af' }}>
                        <span style={{ color: '#22c55e', fontWeight: 600 }}>↑ 12.5%</span> vs last month
                    </div>
                </div>

                {/* Pending Approvals */}
                <div style={{
                    flex: '1 1 200px',
                    backgroundColor: '#fff', border: '1px solid #e5e7eb',
                    borderRadius: '12px', padding: '20px 22px',
                    display: 'flex', flexDirection: 'column', gap: '10px',
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '13px', color: '#6b7280' }}>Pending Approvals</span>
                        <div style={{
                            width: '36px', height: '36px', borderRadius: '8px',
                            backgroundColor: '#fef9ec',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                            <TrendingUp size={17} color="#d4920a" strokeWidth={1.8} />
                        </div>
                    </div>
                    <div style={{ fontSize: '26px', fontWeight: 700, color: '#111827' }}>8</div>
                    <div style={{ fontSize: '12.5px', color: '#9ca3af' }}>
                        <span style={{ color: '#d4920a', fontWeight: 600 }}>2 urgent</span> need review
                    </div>
                </div>

                {/* Flagged Items */}
                <div style={{
                    flex: '1 1 200px',
                    backgroundColor: '#fff', border: '1px solid #e5e7eb',
                    borderRadius: '12px', padding: '20px 22px',
                    display: 'flex', flexDirection: 'column', gap: '10px',
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '13px', color: '#6b7280' }}>Flagged Items</span>
                        <div style={{
                            width: '36px', height: '36px', borderRadius: '8px',
                            backgroundColor: '#fdecea',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                            <AlertTriangle size={17} color="#e04545" strokeWidth={1.8} />
                        </div>
                    </div>
                    <div style={{ fontSize: '26px', fontWeight: 700, color: '#111827' }}>3</div>
                    <div style={{ fontSize: '12.5px', color: '#9ca3af' }}>
                        <span style={{ color: '#e04545', fontWeight: 600 }}>&uarr; 1</span> new this week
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
                                <tr key={tx.id} style={{
                                    borderBottom: idx < transactions.length - 1 ? '1px solid #f3f4f6' : 'none',
                                    transition: 'background-color 0.12s',
                                }}
                                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f9fafb')}
                                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                                >
                                    <td style={{ padding: '18px 20px', fontSize: '13.5px', fontWeight: 500, color: '#111827' }}>{tx.title}</td>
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
