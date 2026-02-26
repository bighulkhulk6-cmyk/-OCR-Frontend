'use client';

import { useState } from 'react';
import { ClipboardList, CheckCircle, XCircle } from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

type ApprovalStatus = 'pending' | 'approved' | 'rejected';

interface ApprovalItem {
    id: string;
    title: string;
    requester: string;
    date: string;
    description: string;
    amount: string;
    status: ApprovalStatus;
}

// ─── Initial Data ─────────────────────────────────────────────────────────────

const INITIAL_ITEMS: ApprovalItem[] = [
    {
        id: '1',
        title: 'MedSupply Invoice #2034',
        requester: 'John Doe',
        date: '2024-03-20',
        description: '"Monthly replenish of generic sterile supplies."',
        amount: '$4,250',
        status: 'pending',
    },
    {
        id: '2',
        title: 'Petty Cash Voucher #PC-44',
        requester: 'Sarah Connor',
        date: '2024-03-19',
        description: '"Emergency sanitization fluid purchase."',
        amount: '$585',
        status: 'pending',
    },
    {
        id: '3',
        title: 'Contract Renewal: Precision Pharmacies',
        requester: 'Dr. Michael Chen',
        date: '2024-03-18',
        description: '"Annual service agreement for Downtown location."',
        amount: '$12,500',
        status: 'pending',
    },
];

// ─── Toast Notification ───────────────────────────────────────────────────────

function Toast({ message, type }: { message: string; type: 'approve' | 'reject' }) {
    return (
        <div style={{
            position: 'fixed',
            bottom: '28px',
            right: '28px',
            zIndex: 200,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 18px',
            borderRadius: '10px',
            backgroundColor: type === 'approve' ? '#e6f7f2' : '#fdecea',
            border: `1px solid ${type === 'approve' ? '#b3ead8' : '#f5b8b8'}`,
            boxShadow: '0 8px 24px rgba(0,0,0,0.10)',
            fontSize: '13.5px',
            fontWeight: 500,
            color: type === 'approve' ? '#0d9e6e' : '#e04545',
            animation: 'slideInRight 0.25s ease',
        }}>
            {type === 'approve'
                ? <CheckCircle size={16} color="#0d9e6e" />
                : <XCircle size={16} color="#e04545" />
            }
            {message}
        </div>
    );
}

// ─── Approval Card ────────────────────────────────────────────────────────────

function ApprovalCard({
    item,
    onApprove,
    onReject,
}: {
    item: ApprovalItem;
    onApprove: (id: string) => void;
    onReject: (id: string) => void;
}) {
    const isApproved = item.status === 'approved';
    const isRejected = item.status === 'rejected';
    const isResolved = isApproved || isRejected;

    return (
        <div style={{
            backgroundColor: '#fff',
            border: `1px solid ${isApproved ? '#b3ead8' : isRejected ? '#f5b8b8' : '#e5e7eb'}`,
            borderRadius: '12px',
            padding: '20px 24px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '16px',
            opacity: isResolved ? 0.72 : 1,
            transition: 'all 0.2s ease',
        }}>
            {/* Icon */}
            <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                backgroundColor: isApproved ? '#e6f7f2' : isRejected ? '#fdecea' : '#f3f4f6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
            }}>
                <ClipboardList
                    size={20}
                    color={isApproved ? '#0d9e6e' : isRejected ? '#e04545' : '#9ca3af'}
                    strokeWidth={1.75}
                />
            </div>

            {/* Body */}
            <div style={{ flex: 1, minWidth: 0 }}>
                {/* Top row: title + amount + buttons */}
                <div style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: '16px',
                    flexWrap: 'wrap',
                }}>
                    {/* Left: title + meta */}
                    <div>
                        <p style={{ fontSize: '15px', fontWeight: 600, color: '#111827', margin: 0 }}>
                            {item.title}
                        </p>
                        <p style={{ fontSize: '13px', color: '#9ca3af', margin: '3px 0 0 0' }}>
                            Requested by {item.requester} • {item.date}
                        </p>
                    </div>

                    {/* Right: amount + action buttons */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px', flexShrink: 0 }}>
                        <p style={{ fontSize: '20px', fontWeight: 700, color: '#111827', margin: 0 }}>
                            {item.amount}
                        </p>

                        {isResolved ? (
                            /* Resolved state badge */
                            <span style={{
                                display: 'inline-block',
                                padding: '5px 16px',
                                borderRadius: '20px',
                                fontSize: '12.5px',
                                fontWeight: 600,
                                backgroundColor: isApproved ? '#e6f7f2' : '#fdecea',
                                color: isApproved ? '#0d9e6e' : '#e04545',
                                border: `1px solid ${isApproved ? '#b3ead8' : '#f5b8b8'}`,
                            }}>
                                {isApproved ? '✓ Approved' : '✕ Rejected'}
                            </span>
                        ) : (
                            /* Action buttons */
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <button
                                    onClick={() => onReject(item.id)}
                                    style={{
                                        padding: '7px 20px',
                                        borderRadius: '8px',
                                        border: '1px solid #e5e7eb',
                                        backgroundColor: '#fff',
                                        fontSize: '13.5px',
                                        fontWeight: 500,
                                        color: '#374151',
                                        cursor: 'pointer',
                                        transition: 'all 0.15s',
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.borderColor = '#f5b8b8';
                                        e.currentTarget.style.color = '#e04545';
                                        e.currentTarget.style.backgroundColor = '#fdecea';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.borderColor = '#e5e7eb';
                                        e.currentTarget.style.color = '#374151';
                                        e.currentTarget.style.backgroundColor = '#fff';
                                    }}
                                >
                                    Reject
                                </button>
                                <button
                                    onClick={() => onApprove(item.id)}
                                    style={{
                                        padding: '7px 20px',
                                        borderRadius: '8px',
                                        border: 'none',
                                        backgroundColor: '#4db6b6',
                                        fontSize: '13.5px',
                                        fontWeight: 600,
                                        color: '#fff',
                                        cursor: 'pointer',
                                        transition: 'background-color 0.15s',
                                    }}
                                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#3da5a5')}
                                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#4db6b6')}
                                >
                                    Approve
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Description */}
                <p style={{
                    fontSize: '13px',
                    color: '#9ca3af',
                    margin: '12px 0 0 0',
                    fontStyle: 'italic',
                }}>
                    {item.description}
                </p>
            </div>
        </div>
    );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function SuperAdminApprovals() {
    const [items, setItems] = useState<ApprovalItem[]>(INITIAL_ITEMS);
    const [toast, setToast] = useState<{ message: string; type: 'approve' | 'reject' } | null>(null);

    const pendingCount = items.filter((i) => i.status === 'pending').length;

    const showToast = (message: string, type: 'approve' | 'reject') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const handleApprove = (id: string) => {
        setItems((prev) =>
            prev.map((item) => item.id === id ? { ...item, status: 'approved' } : item)
        );
        const item = items.find((i) => i.id === id);
        showToast(`Approved: ${item?.title}`, 'approve');
    };

    const handleReject = (id: string) => {
        setItems((prev) =>
            prev.map((item) => item.id === id ? { ...item, status: 'rejected' } : item)
        );
        const item = items.find((i) => i.id === id);
        showToast(`Rejected: ${item?.title}`, 'reject');
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            {/* Toast */}
            {toast && <Toast message={toast.message} type={toast.type} />}

            {/* ── Page Header ── */}
            <div style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
            }}>
                <div>
                    <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#111827', margin: 0 }}>
                        Governance &amp; Approval Queue
                    </h1>
                    <p style={{ fontSize: '13.5px', color: '#6b7280', marginTop: '4px', marginBottom: 0 }}>
                        Review pending financial requests, contract overrides, and audit-level changes.
                    </p>
                </div>

                {/* Pending Actions badge */}
                <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    padding: '7px 16px',
                    borderRadius: '20px',
                    backgroundColor: '#e6f7f7',
                    border: '1px solid #b3e8e8',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#4db6b6',
                    whiteSpace: 'nowrap',
                }}>
                    {pendingCount} Pending Action{pendingCount !== 1 ? 's' : ''}
                </div>
            </div>

            {/* ── Approval Cards ── */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {items.map((item) => (
                    <ApprovalCard
                        key={item.id}
                        item={item}
                        onApprove={handleApprove}
                        onReject={handleReject}
                    />
                ))}
            </div>

            {/* Empty state (if all resolved) */}
            {pendingCount === 0 && (
                <div style={{
                    textAlign: 'center',
                    padding: '48px 24px',
                    border: '1px dashed #e5e7eb',
                    borderRadius: '12px',
                    marginTop: '8px',
                }}>
                    <CheckCircle size={36} color="#4db6b6" style={{ marginBottom: '12px' }} />
                    <p style={{ fontSize: '15px', fontWeight: 600, color: '#111827', margin: '0 0 4px 0' }}>
                        All caught up!
                    </p>
                    <p style={{ fontSize: '13.5px', color: '#9ca3af', margin: 0 }}>
                        No pending approvals remaining in the queue.
                    </p>
                </div>
            )}

            <style>{`
                @keyframes slideInRight {
                    from { opacity: 0; transform: translateX(20px); }
                    to   { opacity: 1; transform: translateX(0); }
                }
            `}</style>
        </div>
    );
}