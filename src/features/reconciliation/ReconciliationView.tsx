'use client';

import { useEffect, useRef, useState } from 'react';
import { Upload, MoreVertical, ChevronLeft, ChevronRight, Download, X, FileText, Wallet, Loader2 } from 'lucide-react';
import { SharedVendorUpdate, SharedApprovalItem, ContextVendor } from '@/Context/dashboard-context';
import { useToast } from '@/providers/ToastProvider';
import {
    confirmReconciliationMatch,
    exportReconciliationLogs,
    flagReconciliationDiscrepancy,
    getReconciliationLogById,
    getReconciliationLogs,
    processReconciliationDocument,
} from '@/lib/api/reconciliation';

// --- Role type ----------------------------------------------------------------

export type ReconciliationRole = 'super_admin' | 'admin' | 'user';

// --- Types --------------------------------------------------------------------

type ReconciliationStatus = 'Matched' | 'Discrepancy' | 'Pending';
type SourceType = 'Petty Cash' | 'Invoice' | 'EHR';
type DocumentType = 'invoice' | 'petty_cash';

export type ReconciliationVendor = ContextVendor;

interface ReconciliationLog {
    id: string;
    status: ReconciliationStatus;
    sourceType: SourceType;
    recordDate: string;
    reportedAmount: string;
    ocrExtracted: string;
    confidence: number;
    clinic: string;
    certainty: number;
    vendorId?: string;
    vendorName?: string;
    documentType?: 'invoice' | 'petty_cash' | 'ehr';
    location?: string;
    extractedFields?: Array<{ label: string; value: string; confidence: number }>;
    lineItems?: Array<{
        name: string;
        quantity: string;
        billedUnitPrice: string;
        contractedUnitPrice: string;
        variance: string;
        status: string;
    }>;
    discrepancies?: Array<{ type: string; message: string; severity: string }>;
    comparisonSummary?: {
        ocrCashTotal: string;
        ehrCashTotal: string;
        ocrCardTotal: string;
        ehrCardTotal: string;
        varianceTotal: string;
        overchargeTotal: string;
    };
}

// --- Mock Data ----------------------------------------------------------------

const ITEMS_PER_PAGE = 5;

const sourceEntryLabel: Record<SourceType, string> = {
    'Petty Cash': 'Petty Cash Entry',
    'Invoice': 'Invoice Entry',
    'EHR': 'EHR Record',
};

const sourceInitial: Record<SourceType, string> = {
    'Petty Cash': 'P',
    'Invoice': 'I',
    'EHR': 'E',
};

const systemStatusLabel: Record<ReconciliationStatus, string> = {
    Matched: 'VERIFIED',
    Discrepancy: 'MISMATCH',
    Pending: 'PENDING',
};

const systemStatusColor: Record<ReconciliationStatus, string> = {
    Matched: '#0d9e6e',
    Discrepancy: '#e04545',
    Pending: '#d4920a',
};

const statusStyles: Record<ReconciliationStatus, { bg: string; color: string; border: string }> = {
    Matched: { bg: '#e6f7f2', color: '#0d9e6e', border: '#b3ead8' },
    Discrepancy: { bg: '#fdecea', color: '#e04545', border: '#f5b8b8' },
    Pending: { bg: '#fef9ec', color: '#d4920a', border: '#f5dfaa' },
};

// --- Sub-components -----------------------------------------------------------

function StatusBadge({ status }: { status: ReconciliationStatus }) {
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

function SourceTypeBadge({ type }: { type: SourceType }) {
    const styles: Record<SourceType, { bg: string; color: string; border: string }> = {
        'Invoice': { bg: '#eff6ff', color: '#2563eb', border: '#bfdbfe' },
        'Petty Cash': { bg: '#f5f3ff', color: '#7c3aed', border: '#ddd6fe' },
        'EHR': { bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0' },
    };
    const s = styles[type];
    return (
        <span style={{
            display: 'inline-block', padding: '3px 10px', borderRadius: '20px',
            fontSize: '12px', fontWeight: 500,
            backgroundColor: s.bg, color: s.color, border: `1px solid ${s.border}`,
            whiteSpace: 'nowrap',
        }}>
            {type}
        </span>
    );
}

function ConfidenceBar({ value }: { value: number }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
                width: '110px', height: '6px', borderRadius: '99px',
                backgroundColor: '#e5e7eb', overflow: 'hidden', flexShrink: 0,
            }}>
                <div style={{
                    width: `${value}%`, height: '100%', borderRadius: '99px',
                    backgroundColor: '#4db6b6', transition: 'width 0.3s ease',
                }} />
            </div>
            <span style={{ fontSize: '12.5px', color: '#6b7280', whiteSpace: 'nowrap' }}>
                {value}%
            </span>
        </div>
    );
}

function PaginationBtn({ children, onClick, disabled, active = false }: {
    children: React.ReactNode; onClick: () => void; disabled?: boolean; active?: boolean;
}) {
    return (
        <button onClick={onClick} disabled={disabled} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px',
            minWidth: '32px', height: '32px', padding: '0 10px', borderRadius: '6px',
            border: `1px solid ${active ? '#4db6b6' : '#e5e7eb'}`,
            backgroundColor: active ? '#e6f7f7' : '#fff',
            fontSize: '13px', fontWeight: active ? 600 : 400,
            color: disabled ? '#d1d5db' : active ? '#4db6b6' : '#374151',
            cursor: disabled ? 'not-allowed' : 'pointer',
            whiteSpace: 'nowrap', transition: 'all 0.15s',
        }}>
            {children}
        </button>
    );
}

// --- OCR Review Modal ---------------------------------------------------------

function OcrReviewModal({ log, onClose, onConfirmMatch, onFlagDiscrepancy }: {
    log: ReconciliationLog;
    onClose: () => void;
    onConfirmMatch: (log: ReconciliationLog, notes: string) => Promise<boolean>;
    onFlagDiscrepancy: (log: ReconciliationLog, notes: string) => Promise<boolean>;
}) {
    const [notes, setNotes] = useState('');
    const [actionDone, setActionDone] = useState<'matched' | 'flagged' | null>(null);
    const extractedFields = log.extractedFields || [];
    const lineItems = log.lineItems || [];
    const discrepancies = log.discrepancies || [];
    const summary = log.comparisonSummary || {
        ocrCashTotal: '--',
        ehrCashTotal: '--',
        ocrCardTotal: '--',
        ehrCardTotal: '--',
        varianceTotal: '--',
        overchargeTotal: '--',
    };

    return (
        <div
            onClick={(e) => e.target === e.currentTarget && onClose()}
            style={{
                position: 'fixed', inset: 0, zIndex: 100,
                backgroundColor: 'rgba(0,0,0,0.50)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                padding: '16px', overflowY: 'auto',
            }}
        >
            <div style={{
                width: '100%', maxWidth: '540px',
                backgroundColor: '#fff', borderRadius: '16px',
                padding: 'clamp(16px, 4vw, 28px)',
                boxShadow: '0 24px 64px rgba(0,0,0,0.2)',
                boxSizing: 'border-box',
                animation: 'fadeInUp 0.2s ease',
                maxHeight: 'calc(100vh - 32px)',
                overflowY: 'auto', minWidth: 0, margin: 'auto',
            }}>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', gap: '12px' }}>
                    <h2 style={{ fontSize: 'clamp(15px, 3vw, 18px)', fontWeight: 700, color: '#111827', margin: 0 }}>
                        OCR Extraction Review
                    </h2>
                    <button onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#9ca3af', padding: '4px', display: 'flex', flexShrink: 0 }}>
                        <X size={18} />
                    </button>
                </div>

                {/* Entry card */}
                <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '14px 16px', borderRadius: '10px',
                    backgroundColor: '#f9fafb', marginBottom: '20px', gap: '12px', flexWrap: 'wrap',
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                        <div style={{
                            width: '42px', height: '42px', borderRadius: '10px',
                            backgroundColor: '#e6f7f7',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '16px', fontWeight: 700, color: '#4db6b6', flexShrink: 0,
                        }}>
                            {sourceInitial[log.sourceType]}
                        </div>
                        <div style={{ minWidth: 0 }}>
                            <p style={{ fontSize: '14px', fontWeight: 600, color: '#111827', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {sourceEntryLabel[log.sourceType]}
                            </p>
                            <p style={{ fontSize: '12.5px', color: '#9ca3af', margin: '2px 0 0 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {log.vendorName ?? log.clinic} • {log.recordDate}
                            </p>
                        </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <p style={{ fontSize: '13px', fontWeight: 700, color: systemStatusColor[log.status], margin: 0, letterSpacing: '0.03em' }}>
                            {systemStatusLabel[log.status]}
                        </p>
                        <p style={{ fontSize: '10.5px', color: '#9ca3af', margin: '2px 0 0 0', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                            System Status
                        </p>
                    </div>
                </div>

                {/* Two amount cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                    <div style={{ padding: '16px', borderRadius: '10px', border: '1px solid #e5e7eb', backgroundColor: '#fff' }}>
                        <p style={{ fontSize: '11px', fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 8px 0' }}>
                            OCR Extracted Amount
                        </p>
                        <p style={{ fontSize: 'clamp(20px, 5vw, 26px)', fontWeight: 700, color: '#111827', margin: '0 0 10px 0', lineHeight: 1 }}>
                            {log.ocrExtracted}
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#4db6b6', flexShrink: 0, display: 'inline-block' }} />
                            <span style={{ fontSize: '12.5px', color: '#6b7280' }}>{log.certainty}% Certainty</span>
                        </div>
                    </div>
                    <div style={{ padding: '16px', borderRadius: '10px', border: '1px solid #e5e7eb', backgroundColor: '#fff' }}>
                        <p style={{ fontSize: '11px', fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 8px 0' }}>
                            EHR Ledger Balance
                        </p>
                        <p style={{ fontSize: 'clamp(20px, 5vw, 26px)', fontWeight: 700, color: '#111827', margin: '0 0 10px 0', lineHeight: 1 }}>
                            {log.reportedAmount}
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#22c55e', flexShrink: 0, display: 'inline-block' }} />
                            <span style={{ fontSize: '12.5px', color: '#6b7280' }}>Verified System Data</span>
                        </div>
                    </div>
                </div>

                <div style={{ marginBottom: '20px' }}>
                    <p style={{ fontSize: '11px', fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 10px 0' }}>
                        Extracted OCR Data
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
                        {extractedFields.length > 0 ? extractedFields.map((field) => (
                            <div key={field.label} style={{ padding: '12px 14px', borderRadius: '10px', border: '1px solid #e5e7eb', backgroundColor: '#fff' }}>
                                <p style={{ margin: '0 0 6px 0', fontSize: '11px', fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                                    {field.label}
                                </p>
                                <p style={{ margin: 0, fontSize: '14px', fontWeight: 600, color: '#111827' }}>{field.value}</p>
                                <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#6b7280' }}>Confidence: {field.confidence}%</p>
                            </div>
                        )) : (
                            <div style={{ padding: '12px 14px', borderRadius: '10px', border: '1px solid #e5e7eb', backgroundColor: '#fff', fontSize: '13px', color: '#9ca3af' }}>
                                No extracted fields available.
                            </div>
                        )}
                    </div>
                </div>

                <div style={{ marginBottom: '20px' }}>
                    <p style={{ fontSize: '11px', fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 10px 0' }}>
                        Comparison Summary
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px' }}>
                        {[
                            ['OCR Cash', summary.ocrCashTotal],
                            ['EHR Cash', summary.ehrCashTotal],
                            ['OCR Card', summary.ocrCardTotal],
                            ['EHR Card', summary.ehrCardTotal],
                            ['Variance', summary.varianceTotal],
                            ['Overcharge', summary.overchargeTotal],
                        ].map(([label, value]) => (
                            <div key={label} style={{ padding: '12px 14px', borderRadius: '10px', border: '1px solid #e5e7eb', backgroundColor: '#fff' }}>
                                <p style={{ margin: '0 0 6px 0', fontSize: '11px', fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</p>
                                <p style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#111827' }}>{value}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div style={{ marginBottom: '20px' }}>
                    <p style={{ fontSize: '11px', fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 10px 0' }}>
                        Intelligent Review Findings
                    </p>
                    {discrepancies.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {discrepancies.map((item, index) => (
                                <div key={`${item.type}-${index}`} style={{ padding: '12px 14px', borderRadius: '10px', border: '1px solid #f5d0d0', backgroundColor: '#fff7f7' }}>
                                    <p style={{ margin: '0 0 4px 0', fontSize: '13px', fontWeight: 700, color: '#991b1b' }}>{item.type}</p>
                                    <p style={{ margin: 0, fontSize: '13px', color: '#7f1d1d' }}>{item.message}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{ padding: '12px 14px', borderRadius: '10px', border: '1px solid #d1fae5', backgroundColor: '#f0fdf4', fontSize: '13px', color: '#166534' }}>
                            No discrepancy reasons were provided by the system for this record.
                        </div>
                    )}
                </div>

                <div style={{ marginBottom: '24px' }}>
                    <p style={{ fontSize: '11px', fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 10px 0' }}>
                        {log.documentType === 'invoice' ? 'Medication / Contract Line Items' : 'Reconciliation Line Items'}
                    </p>
                    {lineItems.length > 0 ? (
                        <div style={{ overflowX: 'auto', border: '1px solid #e5e7eb', borderRadius: '10px' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '540px' }}>
                                <thead>
                                    <tr style={{ backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                                        {['Item', 'Qty', 'Billed', 'Contracted', 'Variance', 'Status'].map((heading) => (
                                            <th key={heading} style={{ padding: '10px 12px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#6b7280' }}>
                                                {heading}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {lineItems.map((item, index) => (
                                        <tr key={`${item.name}-${index}`} style={{ borderBottom: index < lineItems.length - 1 ? '1px solid #f3f4f6' : 'none' }}>
                                            <td style={{ padding: '10px 12px', fontSize: '13px', color: '#111827' }}>{item.name}</td>
                                            <td style={{ padding: '10px 12px', fontSize: '13px', color: '#374151' }}>{item.quantity}</td>
                                            <td style={{ padding: '10px 12px', fontSize: '13px', color: '#374151' }}>{item.billedUnitPrice}</td>
                                            <td style={{ padding: '10px 12px', fontSize: '13px', color: '#374151' }}>{item.contractedUnitPrice}</td>
                                            <td style={{ padding: '10px 12px', fontSize: '13px', color: '#374151' }}>{item.variance}</td>
                                            <td style={{ padding: '10px 12px', fontSize: '13px', color: '#374151' }}>{item.status}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div style={{ padding: '12px 14px', borderRadius: '10px', border: '1px solid #e5e7eb', backgroundColor: '#fff', fontSize: '13px', color: '#9ca3af' }}>
                            No line-item comparison data available.
                        </div>
                    )}
                </div>

                {/* Auditor Notes */}
                <div style={{ marginBottom: '24px' }}>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '8px' }}>
                        Auditor Resolution Notes
                    </label>
                    <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Explain why this mismatch is being accepted or how it was corrected..."
                        rows={4}
                        style={{
                            width: '100%', boxSizing: 'border-box',
                            padding: '12px 14px', borderRadius: '8px',
                            border: '1px solid #e5e7eb', fontSize: '13.5px',
                            color: '#374151', outline: 'none', resize: 'vertical',
                            fontFamily: 'inherit', lineHeight: 1.5, transition: 'border-color 0.15s',
                        }}
                        onFocus={(e) => (e.currentTarget.style.borderColor = '#4db6b6')}
                        onBlur={(e) => (e.currentTarget.style.borderColor = '#e5e7eb')}
                    />
                </div>

                {/* Footer */}
                {actionDone ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                        <div style={{
                            display: 'flex', alignItems: 'center', gap: '8px',
                            padding: '10px 16px', borderRadius: '8px',
                            backgroundColor: actionDone === 'matched' ? '#e6f7f2' : '#fdecea',
                            border: `1px solid ${actionDone === 'matched' ? '#b3ead8' : '#f5b8b8'}`,
                        }}>
                            <span style={{ fontSize: '13.5px', fontWeight: 600, color: actionDone === 'matched' ? '#0d9e6e' : '#e04545' }}>
                                {actionDone === 'matched' ? '? Verified and saved successfully' : '? Flagged and submitted for approval'}
                            </span>
                        </div>
                        <button
                            onClick={onClose}
                            style={{
                                padding: '10px 24px', borderRadius: '8px',
                                border: 'none', backgroundColor: '#4db6b6',
                                fontSize: '14px', fontWeight: 600, color: '#fff',
                                cursor: 'pointer', transition: 'background-color 0.15s',
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#3da5a5')}
                            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#4db6b6')}
                        >
                            Done
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                        <button onClick={onClose} style={{ padding: '10px 20px', borderRadius: '8px', border: 'none', backgroundColor: 'transparent', fontSize: '14px', fontWeight: 500, color: '#374151', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                            Close
                        </button>
                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                            <button
                                onClick={async () => {
                                    const ok = await onFlagDiscrepancy(log, notes);
                                    if (ok) setActionDone('flagged');
                                }}
                                style={{ padding: '10px 20px', borderRadius: '8px', border: 'none', backgroundColor: '#dc2626', fontSize: '14px', fontWeight: 600, color: '#fff', cursor: 'pointer', transition: 'background-color 0.15s', whiteSpace: 'nowrap', flexShrink: 0 }}
                                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#b91c1c')}
                                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#dc2626')}
                            >
                                Discrepancy
                            </button>
                            <button
                                onClick={async () => {
                                    const ok = await onConfirmMatch(log, notes);
                                    if (ok) setActionDone('matched');
                                }}
                                style={{ padding: '10px 20px', borderRadius: '8px', border: 'none', backgroundColor: '#4db6b6', fontSize: '14px', fontWeight: 600, color: '#fff', cursor: 'pointer', transition: 'background-color 0.15s', whiteSpace: 'nowrap', flexShrink: 0 }}
                                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#3da5a5')}
                                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#4db6b6')}
                            >
                                Confirm Verified Match
                            </button>
                        </div>
                    </div>
                )}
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

// --- Main exported view -------------------------------------------------------

export interface ReconciliationViewProps {
    role: ReconciliationRole;
    vendors?: ReconciliationVendor[];
    onVendorUpdated?: (vendorId: string, update: SharedVendorUpdate) => void;
    onApprovalSubmitted?: (item: SharedApprovalItem) => void;
    onDocumentProcessed?: (doc: {
        id: string;
        title: string;
        date: string;
        amount: string;
        status: 'Pending Review' | 'Approved' | 'Rejected';
        category: 'Pharmacy' | 'Supplies' | 'Equipment' | 'Services' | 'Utilities';
        submitter: string;
        vendorId?: string;
        vendorName?: string;
        docType: 'Invoice' | 'Petty Cash' | 'Contract';
        ocrConfidence?: number;
    }) => void;
}

export default function ReconciliationView({
    role,
    vendors = [],
    onVendorUpdated,
    onApprovalSubmitted,
    onDocumentProcessed,
}: ReconciliationViewProps) {
    const { showToast } = useToast();
    const canReview = role !== 'user';

    // -- Upload panel state --
    const [docType, setDocType] = useState<DocumentType>('invoice');
    const [selectedVendorId, setSelectedVendorId] = useState<string>('');
    const [dragOver, setDragOver] = useState(false);
    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [processedOnce, setProcessedOnce] = useState(false);

    // -- Reconciliation log state --
    const [logs, setLogs] = useState<ReconciliationLog[]>([]);
    const [totalItems, setTotalItems] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [isLoadingLogs, setIsLoadingLogs] = useState(true);
    const [isExporting, setIsExporting] = useState(false);

    // -- Table / modal state --
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedLog, setSelectedLog] = useState<ReconciliationLog | null>(null);
    const [isDetailLoading, setIsDetailLoading] = useState(false);

    const fileRef = useRef<HTMLInputElement>(null);

    const paginated = logs;
    const visiblePages = Array.from({ length: Math.min(totalPages, 3) }, (_, i) => Math.max(1, Math.min(totalPages, currentPage - 1 + i)))
        .filter((page, index, arr) => arr.indexOf(page) === index);

    // -- Derived --
    const canProcess = !!selectedVendorId && !!uploadedFile && !isProcessing;
    const selectedVendor = vendors.find(v => v.id === selectedVendorId);

    // -- File selection (no OCR yet — just store the file name) --
    const acceptFile = (file: File) => {
        setUploadedFile(file);
        setProcessedOnce(false);
    };

    const handleFileDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files[0];
        if (file) acceptFile(file);
    };

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) acceptFile(file);
    };

    const handleStartIntelligentReview = async () => {
        const targetLog =
            logs.find((log) => log.status === 'Pending') ||
            logs.find((log) => log.status === 'Discrepancy') ||
            logs[0];

        if (!targetLog) {
            showToast('No reconciliation records are available to review.', 'error');
            return;
        }

        setSelectedLog(targetLog);
        setIsDetailLoading(true);

        try {
            const detail = await getReconciliationLogById(targetLog.id);
            setSelectedLog(normalizeLog(detail));
            showToast('Intelligent review opened for the latest flagged record.', 'success');
        } catch {
            showToast('Opened review with the latest available record.', 'success');
        } finally {
            setIsDetailLoading(false);
        }
    };

    const normalizeLog = (log: Awaited<ReturnType<typeof getReconciliationLogById>>): ReconciliationLog => ({
        id: log.id,
        status: log.status,
        sourceType: log.sourceType,
        recordDate: log.recordDate,
        reportedAmount: log.reportedAmount,
        ocrExtracted: log.ocrExtracted,
        confidence: log.confidence,
        clinic: log.clinic,
        certainty: log.confidence,
        vendorId: log.vendorId,
        vendorName: log.vendorName,
        documentType: log.documentType,
        location: log.location,
        extractedFields: log.extractedFields,
        lineItems: log.lineItems,
        discrepancies: log.discrepancies,
        comparisonSummary: log.comparisonSummary,
    });

    const downloadCsv = (rows: ReconciliationLog[]) => {
        const headers = ['Record ID', 'Status', 'Source Type', 'Record Date', 'Reported Amount', 'OCR Extracted', 'Confidence', 'Clinic', 'Vendor'];
        const values = rows.map((row) => [
            row.id,
            row.status,
            row.sourceType,
            row.recordDate,
            row.reportedAmount,
            row.ocrExtracted,
            `${row.confidence}%`,
            row.clinic,
            row.vendorName || '--',
        ]);

        const csv = [headers, ...values]
            .map((line) =>
                line
                    .map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`)
                    .join(',')
            )
            .join('\n');

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'reconciliation_export.csv';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const loadLogs = async (page = currentPage) => {
        setIsLoadingLogs(true);
        try {
            const response = await getReconciliationLogs({ page, limit: ITEMS_PER_PAGE });
            setLogs(response.items.map(normalizeLog));
            setTotalItems(response.pagination.total || response.items.length);
            setTotalPages(response.pagination.totalPages || 1);
        } catch (error) {
            setLogs([]);
            setTotalItems(0);
            setTotalPages(1);
            showToast(error instanceof Error ? error.message : 'Failed to load reconciliation logs', 'error');
        } finally {
            setIsLoadingLogs(false);
        }
    };

    useEffect(() => {
        loadLogs(currentPage);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentPage]);

    // -- Process button ? OCR fires here, using real selectedVendorId --
    const handleProcess = async () => {
        if (!canProcess || !uploadedFile) return;
        setIsProcessing(true);

        try {
            const log = await processReconciliationDocument({
                vendorId: selectedVendorId,
                documentType: docType,
                file: uploadedFile,
            });

            onVendorUpdated?.(selectedVendorId, {
                vendorId: selectedVendorId,
                lastInvoice: log.reportedAmount,
                priceVariance: log.status === 'Discrepancy' ? 'Flagged' : '$0',
                confidence: log.confidence,
                status: log.status === 'Discrepancy' ? 'Flagged' : log.status === 'Pending' ? 'Pending' : 'Active',
                location: log.clinic !== '--' ? log.clinic : undefined,
            });

            onDocumentProcessed?.({
                id: log.id,
                title: `${selectedVendor?.name || log.vendorName || 'Vendor'} ${docType === 'invoice' ? 'Invoice' : 'Petty Cash'}`,
                date: log.recordDate,
                amount: log.reportedAmount,
                status: log.status === 'Matched' ? 'Approved' : log.status === 'Discrepancy' ? 'Rejected' : 'Pending Review',
                category: selectedVendor?.type === 'Pharmacy' ? 'Pharmacy' : 'Services',
                submitter: 'System (OCR)',
                vendorId: selectedVendorId,
                vendorName: selectedVendor?.name || log.vendorName,
                docType: docType === 'invoice' ? 'Invoice' : 'Petty Cash',
                ocrConfidence: log.confidence,
            });

            if (log.status === 'Pending') {
                onApprovalSubmitted?.({
                    title: `${log.sourceType}: ${log.id}`,
                    requester: 'System — OCR Engine',
                    date: log.recordDate,
                    description: `Reconciliation review required for ${log.vendorName ?? log.clinic}.`,
                    amount: log.reportedAmount,
                    vendor: log.vendorName ?? log.clinic,
                    invoiceRef: log.id,
                    documentDate: log.recordDate,
                    totalAmount: log.reportedAmount,
                    clinicLocation: log.clinic,
                });
            }

            await loadLogs(1);
            setCurrentPage(1);
            setProcessedOnce(true);
            setUploadedFile(null);
            if (fileRef.current) fileRef.current.value = '';
            showToast('Document processed successfully.', 'success');
        } catch (error) {
            showToast(error instanceof Error ? error.message : 'Failed to process document', 'error');
        } finally {
            setIsProcessing(false);
        }
    };

    // -- Modal handlers --
    const handleSubmitApproval = async (log: ReconciliationLog, notes: string) => {
        if (!canReview) {
            showToast('Only admin roles can confirm matches.', 'error');
            return false;
        }
        try {
            const updated = await confirmReconciliationMatch(log.id, notes);
            setLogs(prev => prev.map(l => l.id === log.id ? normalizeLog(updated) : l));
            setSelectedLog(normalizeLog(updated));
            showToast('Match confirmed successfully.', 'success');
            return true;
        } catch (error) {
            showToast(error instanceof Error ? error.message : 'Failed to confirm match', 'error');
            return false;
        }
    };

    const handleFlagDiscrepancy = async (log: ReconciliationLog, notes: string) => {
        if (!canReview) {
            showToast('Only admin roles can flag discrepancies.', 'error');
            return false;
        }
        try {
            const updated = await flagReconciliationDiscrepancy(log.id, notes);
            setLogs(prev => prev.map(l => l.id === log.id ? normalizeLog(updated) : l));
            setSelectedLog(normalizeLog(updated));
            showToast('Discrepancy flagged successfully.', 'success');
            return true;
        } catch (error) {
            showToast(error instanceof Error ? error.message : 'Failed to flag discrepancy', 'error');
            return false;
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            {/* OCR Review Modal */}
            {selectedLog && (
                <OcrReviewModal
                    log={isDetailLoading ? { ...selectedLog, reportedAmount: 'Loading...', ocrExtracted: 'Loading...' } : selectedLog}
                    onClose={() => setSelectedLog(null)}
                    onConfirmMatch={handleSubmitApproval}
                    onFlagDiscrepancy={handleFlagDiscrepancy}
                />
            )}

            {/* -- Page Header -- */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                    <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#111827', margin: 0 }}>
                        Financial Reconciliation
                    </h1>
                    <p style={{ fontSize: '13.5px', color: '#6b7280', marginTop: '4px', marginBottom: 0 }}>
                        Cross-reference EHR records with petty cash and external invoices.
                    </p>
                </div>
                <button
                    onClick={async () => {
                        setIsExporting(true);
                        try {
                            const rows = await exportReconciliationLogs();
                            downloadCsv(rows.map(normalizeLog));
                            showToast('Reconciliation export downloaded.', 'success');
                        } catch (error) {
                            showToast(error instanceof Error ? error.message : 'Failed to export reconciliation logs', 'error');
                        } finally {
                            setIsExporting(false);
                        }
                    }}
                    style={{
                        display: 'flex', alignItems: 'center', gap: '6px',
                        padding: '9px 18px', borderRadius: '8px',
                        border: '1px solid #e5e7eb', backgroundColor: '#fff',
                        fontSize: '13.5px', fontWeight: 500, color: '#374151',
                        cursor: 'pointer', whiteSpace: 'nowrap',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#4db6b6')}
                    onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#e5e7eb')}
                >
                    <Download size={14} color="#6b7280" />
                    {isExporting ? 'Exporting...' : 'Download Templates'}
                </button>
            </div>

            {/* -- AI Assistant Banner -- */}
            <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                gap: '16px', flexWrap: 'wrap',
                padding: '16px 20px', borderRadius: '12px',
                border: '1px solid #b3e8e8', backgroundColor: '#f0fbfb',
            }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <div style={{
                        width: '28px', height: '28px', borderRadius: '50%',
                        backgroundColor: '#4db6b6',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    }}>
                        <span style={{ color: '#fff', fontSize: '13px', fontWeight: 700, lineHeight: 1 }}>i</span>
                    </div>
                    <div>
                        <p style={{ fontSize: '14px', fontWeight: 600, color: '#111827', margin: 0 }}>AI Assistant</p>
                        <p style={{ fontSize: '13px', color: '#6b7280', margin: '2px 0 0 0' }}>
                            OCR scan identified 3 potential discrepancies in last week&apos;s EHR data. Reviewing the extraction confidence is recommended.
                        </p>
                    </div>
                </div>
                <button
                    onClick={handleStartIntelligentReview}
                    style={{
                        padding: '9px 18px', borderRadius: '8px',
                        border: '1px solid #4db6b6', backgroundColor: 'transparent',
                        fontSize: '13.5px', fontWeight: 600, color: '#4db6b6',
                        cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0,
                        transition: 'all 0.15s',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#4db6b6'; e.currentTarget.style.color = '#fff'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#4db6b6'; }}
                >
                    Start Intelligent Review
                </button>
            </div>

            {/* -- Upload Panel -- */}
            <div style={{
                backgroundColor: '#fff', border: '1px solid #e5e7eb',
                borderRadius: '12px', padding: '24px',
                display: 'flex', flexDirection: 'column', gap: '20px',
            }}>

                {/* Step 1 — Document type toggle */}
                <div>
                    <p style={{ fontSize: '11px', fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 10px 0' }}>
                        Step 1 — Document Type
                    </p>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        {([
                            { value: 'invoice', label: 'Pharmacy Invoice', icon: <FileText size={15} /> },
                            { value: 'petty_cash', label: 'Petty Cash Sheet', icon: <Wallet size={15} /> },
                        ] as { value: DocumentType; label: string; icon: React.ReactNode }[]).map(opt => {
                            const active = docType === opt.value;
                            return (
                                <button
                                    key={opt.value}
                                    onClick={() => { setDocType(opt.value); setUploadedFile(null); setProcessedOnce(false); }}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: '8px',
                                        padding: '10px 20px', borderRadius: '8px',
                                        border: `1.5px solid ${active ? '#4db6b6' : '#e5e7eb'}`,
                                        backgroundColor: active ? '#f0fbfb' : '#fff',
                                        fontSize: '13.5px', fontWeight: active ? 600 : 500,
                                        color: active ? '#4db6b6' : '#6b7280',
                                        cursor: 'pointer', transition: 'all 0.15s',
                                    }}
                                >
                                    {opt.icon}
                                    {opt.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Step 2 — Vendor selector */}
                <div>
                    <p style={{ fontSize: '11px', fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 10px 0' }}>
                        Step 2 — Select Vendor
                    </p>
                    {vendors.length === 0 ? (
                        <div style={{
                            padding: '12px 16px', borderRadius: '8px',
                            border: '1px solid #fde68a', backgroundColor: '#fffbeb',
                            fontSize: '13.5px', color: '#92400e',
                        }}>
                            No vendors registered yet. Add vendors in the Vendors &amp; Pharmacies module first.
                        </div>
                    ) : (
                        <div style={{ position: 'relative', maxWidth: '360px' }}>
                            <select
                                value={selectedVendorId}
                                onChange={(e) => setSelectedVendorId(e.target.value)}
                                style={{
                                    width: '100%', padding: '10px 36px 10px 14px',
                                    borderRadius: '8px',
                                    border: `1.5px solid ${selectedVendorId ? '#4db6b6' : '#e5e7eb'}`,
                                    fontSize: '13.5px',
                                    color: selectedVendorId ? '#111827' : '#9ca3af',
                                    backgroundColor: '#fff', outline: 'none',
                                    appearance: 'none', cursor: 'pointer',
                                    transition: 'border-color 0.15s',
                                }}
                                onFocus={(e) => (e.currentTarget.style.borderColor = '#4db6b6')}
                                onBlur={(e) => (e.currentTarget.style.borderColor = selectedVendorId ? '#4db6b6' : '#e5e7eb')}
                            >
                                <option value="">Select a vendor...</option>
                                {vendors.map(v => (
                                    <option key={v.id} value={v.id}>{v.name}</option>
                                ))}
                            </select>
                            <div style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#9ca3af' }}>
                                <ChevronRight size={14} style={{ transform: 'rotate(90deg)' }} />
                            </div>
                        </div>
                    )}
                </div>

                {/* Step 3 — Drop zone */}
                <div>
                    <p style={{ fontSize: '11px', fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 10px 0' }}>
                        Step 3 — Upload Document
                    </p>
                    <div
                        onClick={() => fileRef.current?.click()}
                        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                        onDragLeave={() => setDragOver(false)}
                        onDrop={handleFileDrop}
                        style={{
                            border: `1.5px dashed ${dragOver ? '#4db6b6' : uploadedFile ? '#4db6b6' : '#d1d5db'}`,
                            borderRadius: '12px', padding: '36px 20px',
                            display: 'flex', flexDirection: 'column',
                            alignItems: 'center', justifyContent: 'center', gap: '10px',
                            cursor: 'pointer',
                            backgroundColor: dragOver ? '#f0fbfb' : uploadedFile ? '#f0fbfb' : 'transparent',
                            transition: 'all 0.15s',
                        }}
                    >
                        <div style={{
                            width: '44px', height: '44px', borderRadius: '10px',
                            backgroundColor: '#e6f7f7',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                            <Upload size={22} color="#4db6b6" strokeWidth={1.75} />
                        </div>
                        {uploadedFile ? (
                            <div style={{ textAlign: 'center' }}>
                                <p style={{ fontSize: '14px', fontWeight: 600, color: '#4db6b6', margin: 0 }}>
                                    {uploadedFile.name}
                                </p>
                                <p style={{ fontSize: '12.5px', color: '#9ca3af', margin: '4px 0 0 0' }}>
                                    Click to replace file
                                </p>
                            </div>
                        ) : (
                            <div style={{ textAlign: 'center' }}>
                                <p style={{ fontSize: '14px', fontWeight: 500, color: '#374151', margin: 0 }}>
                                    {docType === 'invoice'
                                        ? 'Drop pharmacy invoice to start OCR review'
                                        : 'Drop petty cash sheet to start OCR review'}
                                </p>
                                <p style={{ fontSize: '12.5px', color: '#9ca3af', margin: '4px 0 0 0' }}>
                                    Supports PDF, JPG (handwritten), and CSV/EHR exports
                                </p>
                            </div>
                        )}
                    </div>
                    <input ref={fileRef} type="file" style={{ display: 'none' }} onChange={handleFileInput} />
                </div>

                {/* Process button row */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>

                    {/* Left side: hint or success message */}
                    {processedOnce && !isProcessing ? (
                        <div style={{
                            display: 'flex', alignItems: 'center', gap: '8px',
                            padding: '8px 14px', borderRadius: '8px',
                            backgroundColor: '#e6f7f2', border: '1px solid #b3ead8',
                        }}>
                            <span style={{ fontSize: '13.5px', fontWeight: 600, color: '#0d9e6e' }}>
                                ? OCR processing complete{selectedVendor ? ` — ${selectedVendor.name} updated` : ''}
                            </span>
                        </div>
                    ) : !isProcessing ? (
                        <p style={{ fontSize: '13px', color: '#9ca3af', margin: 0 }}>
                            {!selectedVendorId && !uploadedFile
                                ? 'Select a vendor and upload a file to continue.'
                                : !selectedVendorId
                                    ? 'Select a vendor to continue.'
                                    : !uploadedFile
                                        ? 'Upload a file to continue.'
                                        : 'Ready to process.'}
                        </p>
                    ) : <span />}

                    {/* Right side: Process button */}
                    <button
                        onClick={handleProcess}
                        disabled={!canProcess}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '8px',
                            padding: '11px 28px', borderRadius: '8px', border: 'none',
                            backgroundColor: canProcess ? '#4db6b6' : '#e5e7eb',
                            fontSize: '14px', fontWeight: 600,
                            color: canProcess ? '#fff' : '#9ca3af',
                            cursor: canProcess ? 'pointer' : 'not-allowed',
                            transition: 'all 0.15s', marginLeft: 'auto',
                        }}
                        onMouseEnter={(e) => { if (canProcess) e.currentTarget.style.backgroundColor = '#3da5a5'; }}
                        onMouseLeave={(e) => { if (canProcess) e.currentTarget.style.backgroundColor = '#4db6b6'; }}
                    >
                        {isProcessing ? (
                            <>
                                <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                                Processing OCR...
                            </>
                        ) : 'Process Document'}
                    </button>
                </div>
            </div>

            {/* -- Reconciliation Logs Table -- */}
            <div style={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', overflow: 'hidden' }}>
                <div style={{ padding: '20px 24px 0' }}>
                    <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#111827', margin: 0 }}>
                        Recent Reconciliation Logs
                    </h2>
                </div>

                <div style={{ overflowX: 'auto', marginTop: '16px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid #f3f4f6' }}>
                                {['Status', 'Type', 'Vendor', 'Record Date', 'Reported Amount', 'OCR Extracted', 'Confidence', ''].map((col, i) => (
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
                            {isLoadingLogs ? (
                                <tr>
                                    <td colSpan={8} style={{ padding: '24px 20px', textAlign: 'center', color: '#6b7280' }}>
                                        <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
                                    </td>
                                </tr>
                            ) : paginated.length === 0 ? (
                                <tr>
                                    <td colSpan={8} style={{ padding: '24px 20px', textAlign: 'center', color: '#9ca3af' }}>
                                        No reconciliation records found.
                                    </td>
                                </tr>
                            ) : paginated.map((log, idx) => (
                                <tr
                                    key={log.id}
                                    onClick={async () => {
                                        setSelectedLog(log);
                                        setIsDetailLoading(true);
                                        try {
                                            const detail = await getReconciliationLogById(log.id);
                                            setSelectedLog(normalizeLog(detail));
                                        } catch {
                                            // Keep list data if detail fetch fails.
                                        } finally {
                                            setIsDetailLoading(false);
                                        }
                                    }}
                                    style={{
                                        borderBottom: idx < paginated.length - 1 ? '1px solid #f3f4f6' : 'none',
                                        cursor: 'pointer', transition: 'background-color 0.12s',
                                    }}
                                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f0fbfb')}
                                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                                >
                                    <td style={{ padding: '16px 20px' }}><StatusBadge status={log.status} /></td>
                                    <td style={{ padding: '16px 20px' }}><SourceTypeBadge type={log.sourceType} /></td>
                                    <td style={{ padding: '16px 20px', fontSize: '13.5px', color: '#374151', whiteSpace: 'nowrap' }}>
                                        {log.vendorName ?? '—'}
                                    </td>
                                    <td style={{ padding: '16px 20px', fontSize: '13.5px', color: '#374151', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{log.recordDate}</td>
                                    <td style={{ padding: '16px 20px', fontSize: '13.5px', color: '#374151' }}>{log.reportedAmount}</td>
                                    <td style={{ padding: '16px 20px', fontSize: '13.5px', color: '#374151' }}>{log.ocrExtracted}</td>
                                    <td style={{ padding: '16px 20px' }}><ConfidenceBar value={log.confidence} /></td>
                                    <td style={{ padding: '16px 20px' }}>
                                        <button
                                            onClick={(e) => e.stopPropagation()}
                                            style={{
                                                width: '32px', height: '32px',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                borderRadius: '6px', border: '1px solid #e5e7eb',
                                                backgroundColor: '#fff', cursor: 'pointer', color: '#6b7280',
                                            }}
                                            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f9fafb')}
                                            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#fff')}
                                        >
                                            <MoreVertical size={15} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '14px 20px', borderTop: '1px solid #f3f4f6',
                    flexWrap: 'wrap', gap: '12px',
                }}>
                    <span style={{ fontSize: '13px', color: '#6b7280' }}>
                        Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{' '}
                        {Math.min(currentPage * ITEMS_PER_PAGE, totalItems)} of {totalItems} results
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <PaginationBtn onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1}>
                            <ChevronLeft size={14} /> Previous
                        </PaginationBtn>
                        {visiblePages.map((page) => (
                            <PaginationBtn key={page} onClick={() => setCurrentPage(page)} active={currentPage === page}>
                                {page}
                            </PaginationBtn>
                        ))}
                        {totalPages > 3 && (
                            <span style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', color: '#9ca3af' }}>
                                •••
                            </span>
                        )}
                        <PaginationBtn onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                            Next <ChevronRight size={14} />
                        </PaginationBtn>
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to   { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
}

