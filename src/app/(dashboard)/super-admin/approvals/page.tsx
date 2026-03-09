'use client';

import { useState, useEffect } from 'react';
import { useDashboard } from '@/Context/dashboard-context';
import { ClipboardList, CheckCircle, XCircle, ArrowLeft } from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────
type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface LineItem {
    id: string;
    description: string;
    qty: number;
    price: number;
}

export interface ApprovalItem {
    id: string;
    title: string;
    requester: string;
    date: string;
    description: string;
    amount: string;
    status: ApprovalStatus;
    // Detail-page fields
    vendor: string;
    invoiceRef: string;
    documentDate: string;
    totalAmount: string;
    lineItems: LineItem[];
    clinicLocation: string;
    uploadedBy: string;
    uploadDate: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// MOCK DATA
// ─────────────────────────────────────────────────────────────────────────────
const INITIAL_ITEMS: ApprovalItem[] = [
    {
        id: '1',
        title: 'MedSupply Invoice #2034',
        requester: 'John Doe',
        date: '2024-03-20',
        description: '"Monthly replenish of generic sterile supplies."',
        amount: '$4,250',
        status: 'pending',
        vendor: 'MedSupply Co.',
        invoiceRef: 'INV-2034',
        documentDate: '2024-03-18',
        totalAmount: 'USD4,250',
        lineItems: [
            { id: 'l1', description: 'Sterile Gloves (Box × 50)', qty: 20, price: 12.50 },
            { id: 'l2', description: 'Surgical Masks (Box × 100)', qty: 15, price: 18.00 },
            { id: 'l3', description: 'IV Bags 500ml', qty: 60, price: 4.75 },
        ],
        clinicLocation: 'Med Supply',
        uploadedBy: 'John Doe',
        uploadDate: '2024-03-20',
    },
    {
        id: '2',
        title: 'Petty Cash Voucher #PC-44',
        requester: 'Sarah Connor',
        date: '2024-03-19',
        description: '"Emergency sanitization fluid purchase."',
        amount: '$585',
        status: 'pending',
        vendor: 'CleanPro Supplies',
        invoiceRef: 'PC-44',
        documentDate: '2024-03-19',
        totalAmount: 'USD585',
        lineItems: [
            { id: 'l4', description: 'Sanitization Fluid (5L)', qty: 6, price: 48.75 },
            { id: 'l5', description: 'Dispenser Pump Units', qty: 3, price: 22.00 },
            { id: 'l6', description: 'Microfiber Cloths × 20', qty: 2, price: 15.00 },
        ],
        clinicLocation: 'Downtown Clinic',
        uploadedBy: 'Sarah Connor',
        uploadDate: '2024-03-19',
    },
    {
        id: '3',
        title: 'Contract Renewal: Precision Pharmacies',
        requester: 'Dr. Michael Chen',
        date: '2024-03-18',
        description: '"Annual service agreement for Downtown location."',
        amount: '$12,500',
        status: 'pending',
        vendor: 'Precision Pharmacies',
        invoiceRef: 'INV-2024-001',
        documentDate: '2024-03-15',
        totalAmount: 'USD12,500',
        lineItems: [
            { id: 'l7', description: 'Printer Paper (10 reams)', qty: 10, price: 8.50 },
            { id: 'l8', description: 'Ink Cartridges (Black)', qty: 2, price: 19.75 },
        ],
        clinicLocation: 'Med Supply',
        uploadedBy: 'John Doe',
        uploadDate: '2024-03-20',
    },
];

// ─────────────────────────────────────────────────────────────────────────────
// DESIGN TOKENS
// ─────────────────────────────────────────────────────────────────────────────
const C = {
    teal: '#4db6b6',
    tealHover: '#3da5a5',
    tealLight: '#e6f7f7',
    tealBorder: '#b3e8e8',
    tealLabel: '#4db6b6',
    border: '#e5e7eb',
    borderLight: '#f3f4f6',
    text: '#111827',
    textMid: '#374151',
    textSub: '#6b7280',
    textMuted: '#9ca3af',
    bg: '#fff',
    bgSoft: '#f9fafb',
    green: '#0d9e6e',
    greenBg: '#e6f7f2',
    greenBorder: '#b3ead8',
    red: '#e04545',
    redBg: '#fdecea',
    redBorder: '#f5b8b8',
};

// ─────────────────────────────────────────────────────────────────────────────
// TOAST
// ─────────────────────────────────────────────────────────────────────────────
function Toast({ message, type }: { message: string; type: 'approve' | 'reject' }) {
    return (
        <div style={{
            position: 'fixed', bottom: '28px', right: '28px', zIndex: 200,
            display: 'flex', alignItems: 'center', gap: '10px',
            padding: '12px 18px', borderRadius: '10px',
            backgroundColor: type === 'approve' ? C.greenBg : C.redBg,
            border: `1px solid ${type === 'approve' ? C.greenBorder : C.redBorder}`,
            boxShadow: '0 8px 24px rgba(0,0,0,0.10)',
            fontSize: '13.5px', fontWeight: 500,
            color: type === 'approve' ? C.green : C.red,
            animation: 'slideInRight 0.25s ease',
        }}>
            {type === 'approve'
                ? <CheckCircle size={16} color={C.green} />
                : <XCircle size={16} color={C.red} />}
            {message}
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// APPROVAL CARD  (list view)
// ─────────────────────────────────────────────────────────────────────────────
function ApprovalCard({ item, onApprove, onReject, onClick }: {
    item: ApprovalItem;
    onApprove: (id: string) => void;
    onReject: (id: string) => void;
    onClick: (id: string) => void;
}) {
    const isApproved = item.status === 'approved';
    const isRejected = item.status === 'rejected';
    const isResolved = isApproved || isRejected;

    return (
        <div
            onClick={() => onClick(item.id)}
            style={{
                backgroundColor: C.bg,
                border: `1px solid ${isApproved ? C.greenBorder : isRejected ? C.redBorder : C.border}`,
                borderRadius: '12px', padding: '20px 24px',
                display: 'flex', alignItems: 'flex-start', gap: '16px',
                opacity: isResolved ? 0.72 : 1,
                transition: 'all 0.2s ease',
                cursor: 'pointer',
            }}
            onMouseEnter={e => { if (!isResolved) (e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.07)'); }}
            onMouseLeave={e => (e.currentTarget.style.boxShadow = 'none')}
        >
            {/* Icon */}
            <div style={{
                width: '44px', height: '44px', borderRadius: '10px', flexShrink: 0,
                backgroundColor: isApproved ? C.greenBg : isRejected ? C.redBg : C.borderLight,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
                <ClipboardList size={20} strokeWidth={1.75}
                    color={isApproved ? C.green : isRejected ? C.red : C.textMuted} />
            </div>

            {/* Body */}
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
                    {/* Left */}
                    <div>
                        <p style={{ fontSize: '15px', fontWeight: 600, color: C.text, margin: 0 }}>{item.title}</p>
                        <p style={{ fontSize: '13px', color: C.textMuted, margin: '3px 0 0' }}>
                            Requested by {item.requester} • {item.date}
                        </p>
                    </div>

                    {/* Right */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px', flexShrink: 0 }}>
                        <p style={{ fontSize: '20px', fontWeight: 700, color: C.text, margin: 0 }}>{item.amount}</p>

                        {isResolved ? (
                            <span style={{
                                display: 'inline-block', padding: '5px 16px', borderRadius: '20px',
                                fontSize: '12.5px', fontWeight: 600,
                                backgroundColor: isApproved ? C.greenBg : C.redBg,
                                color: isApproved ? C.green : C.red,
                                border: `1px solid ${isApproved ? C.greenBorder : C.redBorder}`,
                            }}>
                                {isApproved ? '✓ Approved' : '✕ Rejected'}
                            </span>
                        ) : (
                            <div style={{ display: 'flex', gap: '8px' }} onClick={e => e.stopPropagation()}>
                                <button onClick={() => onReject(item.id)} style={{
                                    padding: '7px 20px', borderRadius: '8px', border: `1px solid ${C.border}`,
                                    backgroundColor: C.bg, fontSize: '13.5px', fontWeight: 500,
                                    color: C.textMid, cursor: 'pointer', transition: 'all 0.15s',
                                }}
                                    onMouseEnter={e => { e.currentTarget.style.borderColor = C.redBorder; e.currentTarget.style.color = C.red; e.currentTarget.style.backgroundColor = C.redBg; }}
                                    onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.color = C.textMid; e.currentTarget.style.backgroundColor = C.bg; }}>
                                    Reject
                                </button>
                                <button onClick={() => onApprove(item.id)} style={{
                                    padding: '7px 20px', borderRadius: '8px', border: 'none',
                                    backgroundColor: C.teal, fontSize: '13.5px', fontWeight: 600,
                                    color: '#fff', cursor: 'pointer', transition: 'background-color 0.15s',
                                }}
                                    onMouseEnter={e => (e.currentTarget.style.backgroundColor = C.tealHover)}
                                    onMouseLeave={e => (e.currentTarget.style.backgroundColor = C.teal)}>
                                    Approve
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Description */}
                <p style={{ fontSize: '13px', color: C.textMuted, margin: '12px 0 0', fontStyle: 'italic' }}>
                    {item.description}
                </p>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// APPROVAL DETAIL PAGE
// ─────────────────────────────────────────────────────────────────────────────
function ApprovalDetailPage({ item, onBack, onApprove, onReject }: {
    item: ApprovalItem;
    onBack: () => void;
    onApprove: (id: string) => void;
    onReject: (id: string) => void;
}) {
    const isApproved = item.status === 'approved';
    const isRejected = item.status === 'rejected';
    const isResolved = isApproved || isRejected;

    const fmt = (n: number) => `$${n.toFixed(2)}`;

    // Teal uppercase label style — matches Figma exactly
    const fieldLabel: React.CSSProperties = {
        fontSize: '10.5px', fontWeight: 700, letterSpacing: '0.08em',
        textTransform: 'uppercase', color: C.tealLabel, marginBottom: '6px', display: 'block',
    };

    const fieldValue: React.CSSProperties = {
        fontSize: '14.5px', fontWeight: 500, color: C.text,
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            {/* ── Page Header ── */}
            <div>
                {/* Back */}
                <button onClick={onBack} style={{
                    display: 'inline-flex', alignItems: 'center', gap: '6px',
                    border: 'none', background: 'none', cursor: 'pointer',
                    fontSize: '13.5px', color: C.textSub, padding: '0 0 12px 0', transition: 'color 0.15s',
                }}
                    onMouseEnter={e => (e.currentTarget.style.color = C.text)}
                    onMouseLeave={e => (e.currentTarget.style.color = C.textSub)}>
                    <ArrowLeft size={15} /> Back
                </button>

                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                    {/* Left: title + subtitle */}
                    <div>
                        <h1 style={{ fontSize: '22px', fontWeight: 700, color: C.text, margin: '0 0 4px' }}>
                            Record Details: {item.id === '1' ? 'app-1' : item.id === '2' ? 'app-2' : 'app-3'}
                        </h1>
                        <p style={{ fontSize: '13.5px', color: C.textSub, margin: 0 }}>
                            Review pending financial requests, contract overrides, and audit-level changes.
                        </p>
                    </div>

                    {/* Right: status pill OR action buttons */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
                        {isResolved ? (
                            <span style={{
                                display: 'inline-flex', alignItems: 'center', gap: '6px',
                                padding: '7px 18px', borderRadius: '20px', fontSize: '13px', fontWeight: 600,
                                backgroundColor: isApproved ? C.greenBg : C.redBg,
                                color: isApproved ? C.green : C.red,
                                border: `1px solid ${isApproved ? C.greenBorder : C.redBorder}`,
                            }}>
                                {isApproved ? <CheckCircle size={14} color={C.green} /> : <XCircle size={14} color={C.red} />}
                                {isApproved ? 'Approved' : 'Rejected'}
                            </span>
                        ) : (
                            <>
                                {/* Pending Actions badge */}
                                <span style={{
                                    display: 'inline-flex', alignItems: 'center',
                                    padding: '7px 16px', borderRadius: '20px',
                                    backgroundColor: C.tealLight, border: `1px solid ${C.tealBorder}`,
                                    fontSize: '13px', fontWeight: 600, color: C.teal, whiteSpace: 'nowrap',
                                }}>
                                    Pending Actions
                                </span>
                                {/* Reject */}
                                <button onClick={() => { onReject(item.id); onBack(); }} style={{
                                    padding: '9px 22px', borderRadius: '8px', border: `1px solid ${C.border}`,
                                    backgroundColor: C.bg, fontSize: '13.5px', fontWeight: 500,
                                    color: C.textMid, cursor: 'pointer', transition: 'all 0.15s',
                                }}
                                    onMouseEnter={e => { e.currentTarget.style.borderColor = C.redBorder; e.currentTarget.style.color = C.red; e.currentTarget.style.backgroundColor = C.redBg; }}
                                    onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.color = C.textMid; e.currentTarget.style.backgroundColor = C.bg; }}>
                                    Reject
                                </button>
                                {/* Approve */}
                                <button onClick={() => { onApprove(item.id); onBack(); }} style={{
                                    padding: '9px 22px', borderRadius: '8px', border: 'none',
                                    backgroundColor: C.teal, fontSize: '13.5px', fontWeight: 600,
                                    color: '#fff', cursor: 'pointer', transition: 'background-color 0.15s',
                                }}
                                    onMouseEnter={e => (e.currentTarget.style.backgroundColor = C.tealHover)}
                                    onMouseLeave={e => (e.currentTarget.style.backgroundColor = C.teal)}>
                                    Approve
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* ── Extracted OCR Data card ── */}
            <div style={{
                backgroundColor: C.bg, border: `1px solid ${C.border}`,
                borderRadius: '12px', padding: '28px',
            }}>
                <h2 style={{ fontSize: '16px', fontWeight: 700, color: C.text, margin: '0 0 24px' }}>
                    Extracted OCR Data
                </h2>

                {/* 2-col meta grid */}
                <div style={{
                    display: 'grid', gridTemplateColumns: '1fr 1fr',
                    gap: '24px 40px', marginBottom: '32px',
                }} className="ocr-meta-grid">
                    <div>
                        <span style={fieldLabel}>Vendor / Entity</span>
                        <span style={fieldValue}>{item.vendor}</span>
                    </div>
                    <div>
                        <span style={fieldLabel}>Invoice / Ref Number</span>
                        <span style={fieldValue}>{item.invoiceRef}</span>
                    </div>
                    <div>
                        <span style={fieldLabel}>Document Date</span>
                        <span style={fieldValue}>{item.documentDate}</span>
                    </div>
                    <div>
                        <span style={fieldLabel}>Total Amount</span>
                        <span style={fieldValue}>{item.totalAmount}</span>
                    </div>
                </div>

                {/* LINE ITEMS label */}
                <span style={{ ...fieldLabel, marginBottom: '16px' }}>Line Items</span>

                {/* Line items table */}
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                            {['Description', 'Qty', 'Price', 'Total'].map((h, i) => (
                                <th key={i} style={{
                                    padding: '10px 12px 12px',
                                    textAlign: i === 0 ? 'left' : i === 3 ? 'right' : 'center',
                                    fontSize: '13.5px', fontWeight: 600, color: C.text,
                                }}>{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {item.lineItems.map((li, idx) => {
                            const total = li.qty * li.price;
                            return (
                                <tr key={li.id} style={{
                                    borderBottom: idx < item.lineItems.length - 1 ? `1px solid ${C.borderLight}` : 'none',
                                    transition: 'background-color 0.12s',
                                }}
                                    onMouseEnter={e => (e.currentTarget.style.backgroundColor = C.bgSoft)}
                                    onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}>
                                    <td style={{ padding: '16px 12px', fontSize: '13.5px', color: C.textMid }}>{li.description}</td>
                                    <td style={{ padding: '16px 12px', fontSize: '13.5px', color: C.textMid, textAlign: 'center' }}>{li.qty}</td>
                                    <td style={{ padding: '16px 12px', fontSize: '13.5px', color: C.textMid, textAlign: 'center' }}>{fmt(li.price)}</td>
                                    <td style={{ padding: '16px 12px', fontSize: '13.5px', fontWeight: 600, color: C.teal, textAlign: 'right' }}>
                                        {fmt(total)}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* ── Document Information card ── */}
            <div style={{
                backgroundColor: C.bg, border: `1px solid ${C.border}`,
                borderRadius: '12px', padding: '28px',
            }}>
                <h2 style={{ fontSize: '16px', fontWeight: 700, color: C.text, margin: '0 0 24px' }}>
                    Document Information
                </h2>

                <div style={{
                    display: 'grid', gridTemplateColumns: '1fr 1fr 1fr',
                    gap: '24px 40px',
                }} className="doc-info-grid">
                    <div>
                        <span style={fieldLabel}>Clinic Location</span>
                        <span style={fieldValue}>{item.clinicLocation}</span>
                    </div>
                    <div>
                        <span style={fieldLabel}>Uploaded By</span>
                        <span style={fieldValue}>{item.uploadedBy}</span>
                    </div>
                    <div>
                        <span style={fieldLabel}>Upload Date</span>
                        <span style={fieldValue}>{item.uploadDate}</span>
                    </div>
                </div>
            </div>

            <style>{`
        @media (max-width: 640px) {
          .ocr-meta-grid  { grid-template-columns: 1fr !important; }
          .doc-info-grid  { grid-template-columns: 1fr !important; }
        }
      `}</style>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────────────────────────────────────
export default function SuperAdminApprovals() {
    const [items, setItems] = useState<ApprovalItem[]>(INITIAL_ITEMS);
    const [toast, setToast] = useState<{ message: string; type: 'approve' | 'reject' } | null>(null);
    const [detailId, setDetailId] = useState<string | null>(null);
    const { pendingApprovals, clearPendingApprovals, updateExpenseStatus } = useDashboard();

    useEffect(() => {
        if (pendingApprovals.length === 0) return;

        setItems(prev => {
            const existingRefs = new Set(prev.map(i => i.invoiceRef));
            const distinctPending = pendingApprovals.filter(p => !existingRefs.has(p.invoiceRef));
            if (distinctPending.length === 0) return prev;

            const newItems: ApprovalItem[] = distinctPending.map((p) => ({
                id: p.invoiceRef + '-' + Date.now(),
                title: p.title,
                requester: p.requester,
                date: p.date,
                description: p.description,
                amount: p.amount,
                status: 'pending' as const,
                vendor: p.vendor,
                invoiceRef: p.invoiceRef,
                documentDate: p.documentDate,
                totalAmount: p.totalAmount,
                lineItems: [],
                clinicLocation: p.clinicLocation,
                uploadedBy: 'System — Tracker',
                uploadDate: p.date,
            }));
            return [...newItems, ...prev];
        });

        clearPendingApprovals();
    }, [pendingApprovals]);
    const pendingCount = items.filter(i => i.status === 'pending').length;

    const showToast = (message: string, type: 'approve' | 'reject') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const handleApprove = (id: string) => {
        setItems(prev => prev.map(item => item.id === id ? { ...item, status: 'approved' } : item));
        const item = items.find(i => i.id === id);
        showToast(`Approved: ${item?.title}`, 'approve');
        // Sync status back to FinancialView transaction table
        if (item?.invoiceRef?.startsWith('exp-')) {
            updateExpenseStatus(item.invoiceRef, 'Approved', 'Super Admin');
        }
    };

    const handleReject = (id: string) => {
        setItems(prev => prev.map(item => item.id === id ? { ...item, status: 'rejected' } : item));
        const item = items.find(i => i.id === id);
        showToast(`Rejected: ${item?.title}`, 'reject');
        // Sync status back to FinancialView transaction table
        if (item?.invoiceRef?.startsWith('exp-')) {
            updateExpenseStatus(item.invoiceRef, 'Rejected', 'Super Admin');
        }
    };

    // ── Detail page ──
    const detailItem = detailId ? items.find(i => i.id === detailId) ?? null : null;

    if (detailItem) {
        return (
            <>
                {toast && <Toast message={toast.message} type={toast.type} />}
                <ApprovalDetailPage
                    item={detailItem}
                    onBack={() => setDetailId(null)}
                    onApprove={handleApprove}
                    onReject={handleReject}
                />
                <style>{`
          @keyframes slideInRight {
            from { opacity: 0; transform: translateX(20px); }
            to   { opacity: 1; transform: translateX(0); }
          }
        `}</style>
            </>
        );
    }

    // ── List view ──
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            {toast && <Toast message={toast.message} type={toast.type} />}

            {/* Page Header */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                    <h1 style={{ fontSize: '22px', fontWeight: 700, color: C.text, margin: 0 }}>
                        Governance &amp; Approval Queue
                    </h1>
                    <p style={{ fontSize: '13.5px', color: C.textSub, marginTop: '4px', marginBottom: 0 }}>
                        Review pending financial requests, contract overrides, and audit-level changes.
                    </p>
                </div>
                <div style={{
                    display: 'inline-flex', alignItems: 'center', padding: '7px 16px', borderRadius: '20px',
                    backgroundColor: C.tealLight, border: `1px solid ${C.tealBorder}`,
                    fontSize: '13px', fontWeight: 600, color: C.teal, whiteSpace: 'nowrap',
                }}>
                    {pendingCount} Pending Action{pendingCount !== 1 ? 's' : ''}
                </div>
            </div>

            {/* Cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {items.map(item => (
                    <ApprovalCard
                        key={item.id}
                        item={item}
                        onApprove={handleApprove}
                        onReject={handleReject}
                        onClick={id => setDetailId(id)}
                    />
                ))}
            </div>

            {/* Empty state */}
            {pendingCount === 0 && (
                <div style={{
                    textAlign: 'center', padding: '48px 24px',
                    border: `1px dashed ${C.border}`, borderRadius: '12px', marginTop: '8px',
                }}>
                    <CheckCircle size={36} color={C.teal} style={{ marginBottom: '12px' }} />
                    <p style={{ fontSize: '15px', fontWeight: 600, color: C.text, margin: '0 0 4px' }}>All caught up!</p>
                    <p style={{ fontSize: '13.5px', color: C.textMuted, margin: 0 }}>No pending approvals remaining in the queue.</p>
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