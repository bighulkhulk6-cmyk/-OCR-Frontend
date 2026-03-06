'use client';

import { useState, useRef } from 'react';
import { Upload, MoreVertical, ChevronLeft, ChevronRight, Download, X } from 'lucide-react';

// ─── Role type ────────────────────────────────────────────────────────────────

export type ReconciliationRole = 'super_admin' | 'admin' | 'user';

// ─── Types ────────────────────────────────────────────────────────────────────

type ReconciliationStatus = 'Matched' | 'Discrepancy' | 'Pending';
type SourceType = 'Petty Cash' | 'Invoice' | 'EHR';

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
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const ALL_LOGS: ReconciliationLog[] = [
    { id: '1', status: 'Matched', sourceType: 'Petty Cash', recordDate: '2023-11-01', reportedAmount: '$450', ocrExtracted: '$450', confidence: 78, clinic: 'Downtown Clinic', certainty: 98 },
    { id: '2', status: 'Discrepancy', sourceType: 'Invoice', recordDate: '2023-11-01', reportedAmount: '$450', ocrExtracted: '$450', confidence: 42, clinic: 'Westside Medical', certainty: 74 },
    { id: '3', status: 'Matched', sourceType: 'EHR', recordDate: '2023-11-01', reportedAmount: '$450', ocrExtracted: '$450', confidence: 55, clinic: 'North Health Hub', certainty: 88 },
    { id: '4', status: 'Pending', sourceType: 'Invoice', recordDate: '2023-11-01', reportedAmount: '$450', ocrExtracted: '$450', confidence: 90, clinic: 'East Care Center', certainty: 95 },
    { id: '5', status: 'Discrepancy', sourceType: 'Petty Cash', recordDate: '2023-11-01', reportedAmount: '$450', ocrExtracted: '$450', confidence: 30, clinic: 'City Pharmacy', certainty: 62 },
    { id: '6', status: 'Matched', sourceType: 'EHR', recordDate: '2023-11-02', reportedAmount: '$820', ocrExtracted: '$820', confidence: 95, clinic: 'South Clinic', certainty: 99 },
    { id: '7', status: 'Pending', sourceType: 'Invoice', recordDate: '2023-11-02', reportedAmount: '$310', ocrExtracted: '$310', confidence: 67, clinic: 'Lakeside Pharmacy', certainty: 81 },
    { id: '8', status: 'Discrepancy', sourceType: 'Petty Cash', recordDate: '2023-11-03', reportedAmount: '$275', ocrExtracted: '$290', confidence: 38, clinic: 'Metro Dispensary', certainty: 55 },
    { id: '9', status: 'Matched', sourceType: 'EHR', recordDate: '2023-11-03', reportedAmount: '$650', ocrExtracted: '$650', confidence: 88, clinic: 'Harbor Health', certainty: 96 },
    { id: '10', status: 'Pending', sourceType: 'Invoice', recordDate: '2023-11-04', reportedAmount: '$190', ocrExtracted: '$190', confidence: 72, clinic: 'Uptown Clinic', certainty: 78 },
];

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

// ─── Sub-components ───────────────────────────────────────────────────────────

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

// ─── OCR Review Modal ─────────────────────────────────────────────────────────

function OcrReviewModal({ log, onClose }: { log: ReconciliationLog; onClose: () => void }) {
    const [notes, setNotes] = useState('');

    return (
        <div
            onClick={(e) => e.target === e.currentTarget && onClose()}
            style={{
                position: 'fixed', inset: 0, zIndex: 100,
                backgroundColor: 'rgba(0,0,0,0.50)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                padding: '16px',
                // Allow scrolling on very small screens
                overflowY: 'auto',
            }}
        >
            <div style={{
                width: '100%', maxWidth: '540px',
                backgroundColor: '#fff', borderRadius: '16px',
                // Responsive padding: smaller on mobile
                padding: 'clamp(16px, 4vw, 28px)',
                boxShadow: '0 24px 64px rgba(0,0,0,0.2)',
                boxSizing: 'border-box',
                animation: 'fadeInUp 0.2s ease',
                // Prevent modal from being taller than viewport
                maxHeight: 'calc(100vh - 32px)',
                overflowY: 'auto',
                // Ensure it doesn't shrink below a readable width
                minWidth: 0,
                // Push away from screen edges on very small screens
                margin: 'auto',
            }}>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', gap: '12px' }}>
                    <h2 style={{ fontSize: 'clamp(15px, 3vw, 18px)', fontWeight: 700, color: '#111827', margin: 0 }}>
                        OCR Extraction Review
                    </h2>
                    <button onClick={onClose} style={{
                        border: 'none', background: 'none', cursor: 'pointer',
                        color: '#9ca3af', padding: '4px', display: 'flex', flexShrink: 0,
                    }}>
                        <X size={18} />
                    </button>
                </div>

                {/* Entry card */}
                <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '14px 16px', borderRadius: '10px',
                    backgroundColor: '#f9fafb', marginBottom: '20px', gap: '12px',
                    // Allow wrapping on very narrow screens
                    flexWrap: 'wrap',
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
                                {log.clinic} • {log.recordDate}
                            </p>
                        </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <p style={{
                            fontSize: '13px', fontWeight: 700,
                            color: systemStatusColor[log.status],
                            margin: 0, letterSpacing: '0.03em',
                        }}>
                            {systemStatusLabel[log.status]}
                        </p>
                        <p style={{ fontSize: '10.5px', color: '#9ca3af', margin: '2px 0 0 0', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                            System Status
                        </p>
                    </div>
                </div>

                {/* Two amount cards — stack to single column on narrow screens */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                    gap: '12px',
                    marginBottom: '20px',
                }}>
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

                {/* Auditor Notes */}
                <div style={{ marginBottom: '24px' }}>
                    <label style={{
                        display: 'block', fontSize: '11px', fontWeight: 700,
                        color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.07em',
                        marginBottom: '8px',
                    }}>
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
                            fontFamily: 'inherit', lineHeight: 1.5,
                            transition: 'border-color 0.15s',
                        }}
                        onFocus={(e) => (e.currentTarget.style.borderColor = '#4db6b6')}
                        onBlur={(e) => (e.currentTarget.style.borderColor = '#e5e7eb')}
                    />
                </div>

                {/* Footer buttons — wrap gracefully on small screens */}
                <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    gap: '10px', flexWrap: 'wrap',
                }}>
                    <button
                        onClick={onClose}
                        style={{
                            padding: '10px 20px', borderRadius: '8px',
                            border: 'none', backgroundColor: 'transparent',
                            fontSize: '14px', fontWeight: 500, color: '#374151',
                            cursor: 'pointer', whiteSpace: 'nowrap',
                        }}
                    >
                        Close
                    </button>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <button style={{
                            padding: '10px 20px', borderRadius: '8px',
                            border: 'none', backgroundColor: '#dc2626',
                            fontSize: '14px', fontWeight: 600, color: '#fff',
                            cursor: 'pointer', transition: 'background-color 0.15s',
                            whiteSpace: 'nowrap', flexShrink: 0,
                        }}
                            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#b91c1c')}
                            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#dc2626')}
                        >
                            Discrepancy
                        </button>
                        <button style={{
                            padding: '10px 20px', borderRadius: '8px',
                            border: 'none', backgroundColor: '#4db6b6',
                            fontSize: '14px', fontWeight: 600, color: '#fff',
                            cursor: 'pointer', transition: 'background-color 0.15s',
                            whiteSpace: 'nowrap', flexShrink: 0,
                        }}
                            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#3da5a5')}
                            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#4db6b6')}
                        >
                            Confirm Verified Match
                        </button>
                    </div>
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

interface ReconciliationViewProps {
    // role is accepted for future extensibility but does not gate any content
    role: ReconciliationRole;
}

export default function ReconciliationView({ role: _role }: ReconciliationViewProps) {
    const [dragOver, setDragOver] = useState(false);
    const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedLog, setSelectedLog] = useState<ReconciliationLog | null>(null);
    const fileRef = useRef<HTMLInputElement>(null);

    const totalPages = Math.ceil(ALL_LOGS.length / ITEMS_PER_PAGE);
    const paginated = ALL_LOGS.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
    const visiblePages = Array.from({ length: Math.min(totalPages, 3) }, (_, i) => i + 1);

    const handleFileDrop = (e: React.DragEvent) => {
        e.preventDefault(); setDragOver(false);
        const files = Array.from(e.dataTransfer.files).map((f) => f.name);
        setUploadedFiles((prev) => [...prev, ...files]);
    };

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files ?? []).map((f) => f.name);
        setUploadedFiles((prev) => [...prev, ...files]);
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            {/* OCR Review Modal */}
            {selectedLog && (
                <OcrReviewModal log={selectedLog} onClose={() => setSelectedLog(null)} />
            )}

            {/* ── Page Header ── */}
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
                    Download Templates
                </button>
            </div>

            {/* ── AI Assistant Banner ── */}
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

            {/* ── Drop Zone ── */}
            <div
                onClick={() => fileRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleFileDrop}
                style={{
                    border: `1.5px dashed ${dragOver ? '#4db6b6' : '#d1d5db'}`,
                    borderRadius: '12px', padding: '48px 20px',
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center', gap: '12px',
                    cursor: 'pointer', backgroundColor: dragOver ? '#f0fbfb' : 'transparent',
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
                {uploadedFiles.length > 0 ? (
                    <div style={{ textAlign: 'center' }}>
                        <p style={{ fontSize: '14px', fontWeight: 600, color: '#4db6b6', margin: 0 }}>
                            {uploadedFiles.length} file{uploadedFiles.length > 1 ? 's' : ''} ready for OCR review
                        </p>
                        <p style={{ fontSize: '12.5px', color: '#9ca3af', margin: '4px 0 0 0' }}>
                            {uploadedFiles.join(', ')}
                        </p>
                    </div>
                ) : (
                    <div style={{ textAlign: 'center' }}>
                        <p style={{ fontSize: '14px', fontWeight: 500, color: '#374151', margin: 0 }}>
                            Drop files to start OCR review
                        </p>
                        <p style={{ fontSize: '12.5px', color: '#9ca3af', margin: '4px 0 0 0' }}>
                            Supports PDF, JPG (handwritten), and CSV/EHR exports
                        </p>
                    </div>
                )}
            </div>
            <input ref={fileRef} type="file" multiple style={{ display: 'none' }} onChange={handleFileInput} />

            {/* ── Reconciliation Logs Table ── */}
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
                                {['Status', 'Source Type', 'Record Date', 'Reported Amount', 'OCR Extracted', 'Confidence', ''].map((col, i) => (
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
                            {paginated.map((log, idx) => (
                                <tr
                                    key={log.id}
                                    onClick={() => setSelectedLog(log)}
                                    style={{
                                        borderBottom: idx < paginated.length - 1 ? '1px solid #f3f4f6' : 'none',
                                        cursor: 'pointer', transition: 'background-color 0.12s',
                                    }}
                                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f0fbfb')}
                                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                                >
                                    <td style={{ padding: '18px 20px' }}><StatusBadge status={log.status} /></td>
                                    <td style={{ padding: '18px 20px', fontSize: '13.5px', color: '#374151' }}>{log.sourceType}</td>
                                    <td style={{ padding: '18px 20px', fontSize: '13.5px', color: '#374151', fontVariantNumeric: 'tabular-nums' }}>{log.recordDate}</td>
                                    <td style={{ padding: '18px 20px', fontSize: '13.5px', color: '#374151' }}>{log.reportedAmount}</td>
                                    <td style={{ padding: '18px 20px', fontSize: '13.5px', color: '#374151' }}>{log.ocrExtracted}</td>
                                    <td style={{ padding: '18px 20px' }}><ConfidenceBar value={log.confidence} /></td>
                                    <td style={{ padding: '18px 20px' }}>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); }}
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
                        {Math.min(currentPage * ITEMS_PER_PAGE, ALL_LOGS.length)} of 2,846 results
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
        </div>
    );
}

