'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle, CheckCircle2, ClipboardList, LoaderCircle, XCircle } from 'lucide-react';
import {
    approveApprovalRequest,
    getApprovalDetail,
    getApprovalQueue,
    rejectApprovalRequest,
    type ApprovalDetailApiModel,
    type ApprovalItemApiModel,
} from '@/lib/api/approvals';
import { useToast } from '@/providers/ToastProvider';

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
    vendor: string;
    invoiceRef: string;
    documentDate: string;
    totalAmount: string;
    lineItems: LineItem[];
    clinicLocation: string;
    uploadedBy: string;
    uploadDate: string;
}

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

function formatDate(value?: string) {
    if (!value) return '--';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '--';
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: '2-digit' });
}

function toApprovalItem(item: ApprovalItemApiModel, detail?: ApprovalDetailApiModel | null): ApprovalItem {
    const doc = detail?.financialDocument;
    const invoiceRef = doc?.invoiceNumber || item.invoiceNumber || doc?.id || item.targetId || '--';
    const description =
        invoiceRef && item.description
            ? item.description.replace(/Document\s+[A-Za-z0-9_]+/i, `Document ${invoiceRef}`)
            : item.description || '--';

    return {
        id: item.id,
        title: item.title || 'Untitled approval request',
        requester: item.requester || '--',
        date: formatDate(item.createdAt),
        description,
        amount: doc ? doc.amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' }) : item.amount || '--',
        status: item.status,
        vendor: doc?.vendorName || item.vendorName || '--',
        invoiceRef,
        documentDate: formatDate(doc?.transactionDate),
        totalAmount: doc ? doc.amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' }) : item.amount || '--',
        lineItems: [],
        clinicLocation: doc?.location || item.location || '--',
        uploadedBy: doc?.submittedBy || item.requester || '--',
        uploadDate: formatDate(doc?.transactionDate || item.createdAt),
    };
}

function ApprovalCard({
    item,
    busyId,
    onApprove,
    onReject,
    onClick,
}: {
    item: ApprovalItem;
    busyId: string | null;
    onApprove: (id: string) => void;
    onReject: (id: string) => void;
    onClick: (id: string) => void;
}) {
    const isApproved = item.status === 'approved';
    const isRejected = item.status === 'rejected';
    const isResolved = isApproved || isRejected;
    const isBusy = busyId === item.id;

    return (
        <div
            onClick={() => onClick(item.id)}
            style={{
                backgroundColor: C.bg,
                border: `1px solid ${isApproved ? C.greenBorder : isRejected ? C.redBorder : C.border}`,
                borderRadius: '12px',
                padding: '20px 24px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '16px',
                opacity: isResolved ? 0.72 : 1,
                transition: 'all 0.2s ease',
                cursor: 'pointer',
            }}
            onMouseEnter={(e) => {
                if (!isResolved) e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.07)';
            }}
            onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = 'none';
            }}
        >
            <div
                style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '10px',
                    flexShrink: 0,
                    backgroundColor: isApproved ? C.greenBg : isRejected ? C.redBg : C.borderLight,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <ClipboardList
                    size={20}
                    strokeWidth={1.75}
                    color={isApproved ? C.green : isRejected ? C.red : C.textMuted}
                />
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        gap: '16px',
                        flexWrap: 'wrap',
                    }}
                >
                    <div>
                        <p style={{ fontSize: '15px', fontWeight: 600, color: C.text, margin: 0 }}>{item.title}</p>
                        <p style={{ fontSize: '13px', color: C.textMuted, margin: '3px 0 0' }}>
                            Requested by {item.requester} • {item.date}
                        </p>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px', flexShrink: 0 }}>
                        <p style={{ fontSize: '20px', fontWeight: 700, color: C.text, margin: 0 }}>{item.amount}</p>

                        {isResolved ? (
                            <span
                                style={{
                                    display: 'inline-block',
                                    padding: '5px 16px',
                                    borderRadius: '20px',
                                    fontSize: '12.5px',
                                    fontWeight: 600,
                                    backgroundColor: isApproved ? C.greenBg : C.redBg,
                                    color: isApproved ? C.green : C.red,
                                    border: `1px solid ${isApproved ? C.greenBorder : C.redBorder}`,
                                }}
                            >
                                {isApproved ? 'Approved' : 'Rejected'}
                            </span>
                        ) : (
                            <div style={{ display: 'flex', gap: '8px' }} onClick={(e) => e.stopPropagation()}>
                                <button
                                    onClick={() => onReject(item.id)}
                                    disabled={isBusy}
                                    style={{
                                        padding: '7px 20px',
                                        borderRadius: '8px',
                                        border: `1px solid ${C.border}`,
                                        backgroundColor: C.bg,
                                        fontSize: '13.5px',
                                        fontWeight: 500,
                                        color: C.textMid,
                                        cursor: isBusy ? 'not-allowed' : 'pointer',
                                    }}
                                >
                                    {isBusy ? 'Working...' : 'Reject'}
                                </button>
                                <button
                                    onClick={() => onApprove(item.id)}
                                    disabled={isBusy}
                                    style={{
                                        padding: '7px 20px',
                                        borderRadius: '8px',
                                        border: 'none',
                                        backgroundColor: isBusy ? '#9ad4d4' : C.teal,
                                        fontSize: '13.5px',
                                        fontWeight: 600,
                                        color: '#fff',
                                        cursor: isBusy ? 'not-allowed' : 'pointer',
                                    }}
                                >
                                    {isBusy ? 'Working...' : 'Approve'}
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                <p style={{ fontSize: '13px', color: C.textMuted, margin: '12px 0 0', fontStyle: 'italic' }}>
                    {item.description}
                </p>
            </div>
        </div>
    );
}

function ApprovalDetailPage({
    item,
    busyId,
    onBack,
    onApprove,
    onReject,
}: {
    item: ApprovalItem;
    busyId: string | null;
    onBack: () => void;
    onApprove: (id: string) => void;
    onReject: (id: string) => void;
}) {
    const isApproved = item.status === 'approved';
    const isRejected = item.status === 'rejected';
    const isResolved = isApproved || isRejected;
    const isBusy = busyId === item.id;

    const fieldLabel: React.CSSProperties = {
        fontSize: '10.5px',
        fontWeight: 700,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        color: C.tealLabel,
        marginBottom: '6px',
        display: 'block',
    };

    const fieldValue: React.CSSProperties = {
        fontSize: '14.5px',
        fontWeight: 500,
        color: C.text,
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
                <button
                    onClick={onBack}
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        border: 'none',
                        background: 'none',
                        cursor: 'pointer',
                        fontSize: '13.5px',
                        color: C.textSub,
                        padding: '0 0 12px 0',
                    }}
                >
                    <ArrowLeft size={15} /> Back
                </button>

                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                        <h1 style={{ fontSize: '22px', fontWeight: 700, color: C.text, margin: '0 0 4px' }}>
                            Record Details: {item.invoiceRef || item.id}
                        </h1>
                        <p style={{ fontSize: '13.5px', color: C.textSub, margin: 0 }}>
                            Review pending financial requests, contract overrides, and audit-level changes.
                        </p>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0, flexWrap: 'wrap' }}>
                        {isResolved ? (
                            <span
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    padding: '7px 18px',
                                    borderRadius: '20px',
                                    fontSize: '13px',
                                    fontWeight: 600,
                                    backgroundColor: isApproved ? C.greenBg : C.redBg,
                                    color: isApproved ? C.green : C.red,
                                    border: `1px solid ${isApproved ? C.greenBorder : C.redBorder}`,
                                }}
                            >
                                {isApproved ? <CheckCircle size={14} color={C.green} /> : <XCircle size={14} color={C.red} />}
                                {isApproved ? 'Approved' : 'Rejected'}
                            </span>
                        ) : (
                            <>
                                <span
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        padding: '7px 16px',
                                        borderRadius: '20px',
                                        backgroundColor: C.tealLight,
                                        border: `1px solid ${C.tealBorder}`,
                                        fontSize: '13px',
                                        fontWeight: 600,
                                        color: C.teal,
                                        whiteSpace: 'nowrap',
                                    }}
                                >
                                    Pending Actions
                                </span>
                                <button
                                    onClick={() => void onReject(item.id)}
                                    disabled={isBusy}
                                    style={{
                                        padding: '9px 22px',
                                        borderRadius: '8px',
                                        border: `1px solid ${C.border}`,
                                        backgroundColor: C.bg,
                                        fontSize: '13.5px',
                                        fontWeight: 500,
                                        color: C.textMid,
                                        cursor: isBusy ? 'not-allowed' : 'pointer',
                                    }}
                                >
                                    {isBusy ? 'Working...' : 'Reject'}
                                </button>
                                <button
                                    onClick={() => void onApprove(item.id)}
                                    disabled={isBusy}
                                    style={{
                                        padding: '9px 22px',
                                        borderRadius: '8px',
                                        border: 'none',
                                        backgroundColor: isBusy ? '#9ad4d4' : C.teal,
                                        fontSize: '13.5px',
                                        fontWeight: 600,
                                        color: '#fff',
                                        cursor: isBusy ? 'not-allowed' : 'pointer',
                                    }}
                                >
                                    {isBusy ? 'Working...' : 'Approve'}
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>

            <div style={{ backgroundColor: C.bg, border: `1px solid ${C.border}`, borderRadius: '12px', padding: '28px' }}>
                <h2 style={{ fontSize: '16px', fontWeight: 700, color: C.text, margin: '0 0 24px' }}>Extracted OCR Data</h2>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px 40px', marginBottom: '32px' }} className="ocr-meta-grid">
                    <div>
                        <span style={fieldLabel}>Vendor / Entity</span>
                        <span style={fieldValue}>{item.vendor || '--'}</span>
                    </div>
                    <div>
                        <span style={fieldLabel}>Invoice / Ref Number</span>
                        <span style={fieldValue}>{item.invoiceRef || '--'}</span>
                    </div>
                    <div>
                        <span style={fieldLabel}>Document Date</span>
                        <span style={fieldValue}>{item.documentDate || '--'}</span>
                    </div>
                    <div>
                        <span style={fieldLabel}>Total Amount</span>
                        <span style={fieldValue}>{item.totalAmount || '--'}</span>
                    </div>
                </div>

                <span style={{ ...fieldLabel, marginBottom: '16px' }}>Line Items</span>

                {item.lineItems.length === 0 ? (
                    <div style={{ fontSize: '13.5px', color: C.textMuted }}>No line items available.</div>
                ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                                {['Description', 'Qty', 'Price', 'Total'].map((header) => (
                                    <th
                                        key={header}
                                        style={{
                                            padding: '10px 12px 12px',
                                            textAlign: header === 'Description' ? 'left' : header === 'Total' ? 'right' : 'center',
                                            fontSize: '13.5px',
                                            fontWeight: 600,
                                            color: C.text,
                                        }}
                                    >
                                        {header}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {item.lineItems.map((line, index) => {
                                const total = line.qty * line.price;
                                return (
                                    <tr key={line.id} style={{ borderBottom: index < item.lineItems.length - 1 ? `1px solid ${C.borderLight}` : 'none' }}>
                                        <td style={{ padding: '16px 12px', fontSize: '13.5px', color: C.textMid }}>{line.description}</td>
                                        <td style={{ padding: '16px 12px', fontSize: '13.5px', color: C.textMid, textAlign: 'center' }}>{line.qty}</td>
                                        <td style={{ padding: '16px 12px', fontSize: '13.5px', color: C.textMid, textAlign: 'center' }}>${line.price.toFixed(2)}</td>
                                        <td style={{ padding: '16px 12px', fontSize: '13.5px', fontWeight: 600, color: C.teal, textAlign: 'right' }}>
                                            ${total.toFixed(2)}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            <div style={{ backgroundColor: C.bg, border: `1px solid ${C.border}`, borderRadius: '12px', padding: '28px' }}>
                <h2 style={{ fontSize: '16px', fontWeight: 700, color: C.text, margin: '0 0 24px' }}>Document Information</h2>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px 40px' }} className="doc-info-grid">
                    <div>
                        <span style={fieldLabel}>Clinic Location</span>
                        <span style={fieldValue}>{item.clinicLocation || '--'}</span>
                    </div>
                    <div>
                        <span style={fieldLabel}>Uploaded By</span>
                        <span style={fieldValue}>{item.uploadedBy || '--'}</span>
                    </div>
                    <div>
                        <span style={fieldLabel}>Upload Date</span>
                        <span style={fieldValue}>{item.uploadDate || '--'}</span>
                    </div>
                </div>
            </div>

            <style>{`
                @media (max-width: 640px) {
                    .ocr-meta-grid { grid-template-columns: 1fr !important; }
                    .doc-info-grid { grid-template-columns: 1fr !important; }
                }
            `}</style>
        </div>
    );
}

export default function SuperAdminApprovals() {
    const { showToast } = useToast();
    const [items, setItems] = useState<ApprovalItemApiModel[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [busyId, setBusyId] = useState<string | null>(null);
    const [detailId, setDetailId] = useState<string | null>(null);
    const [detail, setDetail] = useState<ApprovalDetailApiModel | null>(null);
    const [isDetailLoading, setIsDetailLoading] = useState(false);

    const loadQueue = useCallback(async () => {
        setIsLoading(true);
        try {
            const queue = await getApprovalQueue();
            setItems(queue);
        } catch (error) {
            showToast(error instanceof Error ? error.message : 'Failed to load approval queue', 'error');
            setItems([]);
        } finally {
            setIsLoading(false);
        }
    }, [showToast]);

    useEffect(() => {
        void loadQueue();
    }, [loadQueue]);

    useEffect(() => {
        if (!detailId) {
            setDetail(null);
            return;
        }

        const current = items.find((item) => item.id === detailId);
        if (!current) {
            setDetail(null);
            return;
        }

        setIsDetailLoading(true);
        void getApprovalDetail(current)
            .then((response) => setDetail(response))
            .catch(() => setDetail({ approval: current, financialDocument: null }))
            .finally(() => setIsDetailLoading(false));
    }, [detailId, items]);

    const pendingCount = useMemo(() => items.filter((item) => item.status === 'pending').length, [items]);

    const decideApproval = async (id: string, action: 'approve' | 'reject') => {
        setBusyId(id);
        try {
            if (action === 'approve') {
                await approveApprovalRequest(id);
                showToast('Approval request approved successfully.', 'success');
            } else {
                await rejectApprovalRequest(id);
                showToast('Approval request rejected successfully.', 'success');
            }

            setItems((current) => current.filter((item) => item.id !== id));
            if (detailId === id) {
                setDetailId(null);
                setDetail(null);
            }
        } catch (error) {
            showToast(error instanceof Error ? error.message : 'Failed to update approval request', 'error');
        } finally {
            setBusyId(null);
        }
    };

    if (detailId) {
        if (isDetailLoading || !detail) {
            return (
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: C.textSub }}>
                    <LoaderCircle size={18} className="animate-spin" />
                    Loading approval detail...
                </div>
            );
        }

        return (
            <ApprovalDetailPage
                item={toApprovalItem(detail.approval, detail)}
                busyId={busyId}
                onBack={() => setDetailId(null)}
                onApprove={(id) => void decideApproval(id, 'approve')}
                onReject={(id) => void decideApproval(id, 'reject')}
            />
        );
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                    <h1 style={{ fontSize: '22px', fontWeight: 700, color: C.text, margin: 0 }}>
                        Governance &amp; Approval Queue
                    </h1>
                    <p style={{ fontSize: '13.5px', color: C.textSub, marginTop: '4px', marginBottom: 0 }}>
                        Review pending financial requests, contract overrides, and audit-level changes.
                    </p>
                </div>
                <div
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        padding: '7px 16px',
                        borderRadius: '20px',
                        backgroundColor: C.tealLight,
                        border: `1px solid ${C.tealBorder}`,
                        fontSize: '13px',
                        fontWeight: 600,
                        color: C.teal,
                        whiteSpace: 'nowrap',
                    }}
                >
                    {pendingCount} Pending Action{pendingCount !== 1 ? 's' : ''}
                </div>
            </div>

            {isLoading ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: C.textSub }}>
                    <LoaderCircle size={18} className="animate-spin" />
                    Loading approval queue...
                </div>
            ) : items.length === 0 ? (
                <div
                    style={{
                        textAlign: 'center',
                        padding: '48px 24px',
                        border: `1px dashed ${C.border}`,
                        borderRadius: '12px',
                        marginTop: '8px',
                    }}
                >
                    <CheckCircle2 size={36} color={C.teal} style={{ marginBottom: '12px' }} />
                    <p style={{ fontSize: '15px', fontWeight: 600, color: C.text, margin: '0 0 4px' }}>All caught up!</p>
                    <p style={{ fontSize: '13.5px', color: C.textMuted, margin: 0 }}>No pending approvals remaining in the queue.</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {items.map((item) => (
                        <ApprovalCard
                            key={item.id}
                            item={toApprovalItem(item)}
                            busyId={busyId}
                            onApprove={(id) => void decideApproval(id, 'approve')}
                            onReject={(id) => void decideApproval(id, 'reject')}
                            onClick={setDetailId}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
