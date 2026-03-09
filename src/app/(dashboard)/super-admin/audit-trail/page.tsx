'use client';

import { useState } from 'react';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { useDashboard } from '@/Context/dashboard-context';

// ─── Types ────────────────────────────────────────────────────────────────────

type AuditCategory = 'Approvals' | 'Reconciliation' | 'Vendors' | 'Financial Docs' | 'Settings';

interface AuditEntry {
    id: string;
    category: AuditCategory;
    title: string;
    description: string;
    timestamp: string;
    performedBy: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const ALL_ENTRIES: AuditEntry[] = [
    { id: '1', category: 'Approvals', title: 'Approved Invoice', description: 'Invoice #4521 approved for $1,200.00', timestamp: '2024-03-20 14:30', performedBy: 'Super Admin' },
    { id: '2', category: 'Approvals', title: 'Approved Invoice', description: 'Invoice #4521 approved for $1,200.00', timestamp: '2024-03-20 14:30', performedBy: 'Super Admin' },
    { id: '3', category: 'Approvals', title: 'Approved Invoice', description: 'Invoice #4521 approved for $1,200.00', timestamp: '2024-03-20 14:30', performedBy: 'Super Admin' },
    { id: '4', category: 'Approvals', title: 'Approved Invoice', description: 'Invoice #4521 approved for $1,200.00', timestamp: '2024-03-20 14:30', performedBy: 'Super Admin' },
    { id: '5', category: 'Reconciliation', title: 'Discrepancy Flagged', description: 'OCR mismatch detected on EHR record #7823.', timestamp: '2024-03-19 11:15', performedBy: 'Super Admin' },
    { id: '6', category: 'Vendors', title: 'Vendor Added', description: 'MedLink Pharma (V-009) added to the system.', timestamp: '2024-03-19 09:42', performedBy: 'Super Admin' },
    { id: '7', category: 'Financial Docs', title: 'Expense Logged', description: 'New petty cash entry of $320.00 submitted.', timestamp: '2024-03-18 16:05', performedBy: 'Super Admin' },
    { id: '8', category: 'Approvals', title: 'Rejected Contract', description: 'Contract renewal for Apex Distributors rejected.', timestamp: '2024-03-18 13:20', performedBy: 'Super Admin' },
    { id: '9', category: 'Settings', title: 'Role Updated', description: 'User Michael Chen promoted to Admin.', timestamp: '2024-03-17 10:00', performedBy: 'Super Admin' },
    { id: '10', category: 'Reconciliation', title: 'Match Confirmed', description: 'Petty cash entry #PC-44 verified and matched.', timestamp: '2024-03-17 08:55', performedBy: 'Super Admin' },
    { id: '11', category: 'Financial Docs', title: 'Document Uploaded', description: 'MSA contract uploaded for BioCore Supply.', timestamp: '2024-03-16 15:30', performedBy: 'Super Admin' },
    { id: '12', category: 'Vendors', title: 'Vendor Status Updated', description: 'SwiftRx Pharmacy status changed to Flagged.', timestamp: '2024-03-16 12:10', performedBy: 'Super Admin' },
    { id: '13', category: 'Approvals', title: 'Pending Request Reviewed', description: 'Petty Cash Voucher #PC-47 sent back for revision.', timestamp: '2024-03-15 09:00', performedBy: 'Super Admin' },
    { id: '14', category: 'Settings', title: 'System Config Changed', description: 'OCR confidence threshold updated from 70% to 80%.', timestamp: '2024-03-14 17:45', performedBy: 'Super Admin' },
    { id: '15', category: 'Reconciliation', title: 'EHR Export Processed', description: 'Monthly EHR export for February 2024 reconciled.', timestamp: '2024-03-14 10:20', performedBy: 'Super Admin' },
    { id: '16', category: 'Financial Docs', title: 'Invoice Archived', description: 'Invoice #3987 archived after 90-day retention.', timestamp: '2024-03-13 14:00', performedBy: 'Super Admin' },
    { id: '17', category: 'Vendors', title: 'Contract Renewed', description: 'Annual contract renewed with NovaMed Services.', timestamp: '2024-03-13 11:30', performedBy: 'Super Admin' },
    { id: '18', category: 'Approvals', title: 'Bulk Approval Completed', description: '5 invoices approved in batch processing run.', timestamp: '2024-03-12 16:15', performedBy: 'Super Admin' },
];

const ITEMS_PER_PAGE = 5;

const CATEGORY_OPTIONS: AuditCategory[] = ['Approvals', 'Reconciliation', 'Vendors', 'Financial Docs', 'Settings'];

const categoryColor: Record<AuditCategory, string> = {
    'Approvals': '#4db6b6',
    'Reconciliation': '#7c6ef5',
    'Vendors': '#f59e0b',
    'Financial Docs': '#3b82f6',
    'Settings': '#6b7280',
};

// ─── Audit Card ───────────────────────────────────────────────────────────────

function AuditCard({ entry, isNew = false }: { entry: AuditEntry; isNew?: boolean }) {
    const color = categoryColor[entry.category];
    return (
        <div
            style={{
                backgroundColor: '#fff',
                border: `1px solid ${isNew ? '#b3e8e8' : '#e5e7eb'}`,
                borderRadius: '12px',
                padding: '20px 24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                transition: 'box-shadow 0.15s',
                ...(isNew && { backgroundColor: '#fafffe' }),
            }}
            onMouseEnter={(e) => (e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.06)')}
            onMouseLeave={(e) => (e.currentTarget.style.boxShadow = 'none')}
        >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 600, color }}>{entry.category}</span>
                    {isNew && (
                        <span style={{
                            fontSize: '10px', fontWeight: 700, color: '#4db6b6',
                            backgroundColor: '#e6f7f7', border: '1px solid #b3e8e8',
                            borderRadius: '10px', padding: '2px 7px', letterSpacing: '0.05em',
                        }}>LIVE</span>
                    )}
                </div>
                <span style={{
                    display: 'inline-block', padding: '4px 14px', borderRadius: '20px',
                    fontSize: '12px', fontWeight: 500,
                    backgroundColor: '#e6f7f2', color: '#0d9e6e', border: '1px solid #b3ead8',
                    whiteSpace: 'nowrap',
                }}>
                    By: {entry.performedBy}
                </span>
            </div>
            <p style={{ fontSize: '14.5px', fontWeight: 600, color: '#111827', margin: 0 }}>{entry.title}</p>
            <p style={{ fontSize: '13.5px', color: '#6b7280', margin: 0 }}>{entry.description}</p>
            <p style={{ fontSize: '13px', color: '#374151', margin: 0, fontVariantNumeric: 'tabular-nums' }}>{entry.timestamp}</p>
        </div>
    );
}

// ─── Pagination Button ────────────────────────────────────────────────────────

function PaginationBtn({ children, onClick, disabled, active = false }: {
    children: React.ReactNode; onClick: () => void; disabled?: boolean; active?: boolean;
}) {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px',
                minWidth: '34px', height: '34px', padding: '0 10px', borderRadius: '7px',
                border: `1px solid ${active ? '#4db6b6' : '#e5e7eb'}`,
                backgroundColor: active ? '#e6f7f7' : '#fff',
                fontSize: '13px', fontWeight: active ? 600 : 400,
                color: disabled ? '#d1d5db' : active ? '#4db6b6' : '#374151',
                cursor: disabled ? 'not-allowed' : 'pointer',
                whiteSpace: 'nowrap', transition: 'all 0.15s',
            }}
        >
            {children}
        </button>
    );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function SuperAdminAuditTrail() {
    const [search, setSearch] = useState('');
    const [activeCategory, setActiveCategory] = useState<AuditCategory | 'All'>('All');
    const [currentPage, setCurrentPage] = useState(1);
    const { auditEvents } = useDashboard();

    // Merge live context events (newest first) on top of static mock data
    const ALL_ENTRIES_MERGED: AuditEntry[] = [
        ...auditEvents.map(e => ({
            id: e.id,
            category: e.category as AuditCategory,
            title: e.title,
            description: e.description,
            timestamp: e.timestamp,
            performedBy: e.performedBy,
        })),
        ...ALL_ENTRIES,
    ];

    // Filter
    const filtered = ALL_ENTRIES_MERGED.filter((e) => {
        const matchCat = activeCategory === 'All' || e.category === activeCategory;
        const matchSearch = search === '' ||
            e.title.toLowerCase().includes(search.toLowerCase()) ||
            e.description.toLowerCase().includes(search.toLowerCase()) ||
            e.category.toLowerCase().includes(search.toLowerCase());
        return matchCat && matchSearch;
    });

    // Pagination
    const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
    const safePage = Math.min(currentPage, totalPages);
    const paginated = filtered.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);

    // Reset to page 1 on filter/search change
    const handleSearch = (val: string) => { setSearch(val); setCurrentPage(1); };
    const handleCategory = (cat: AuditCategory | 'All') => { setActiveCategory(cat); setCurrentPage(1); };

    // Visible page numbers: always show up to 3, centred around current page
    const getVisiblePages = () => {
        if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
        if (safePage <= 3) return [1, 2, 3, 4];
        if (safePage >= totalPages - 2) return [totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
        return [safePage - 1, safePage, safePage + 1];
    };
    const visiblePages = getVisiblePages();
    const showStartEllipsis = visiblePages[0] > 1;
    const showEndEllipsis = visiblePages[visiblePages.length - 1] < totalPages;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            {/* ── Page Header ── */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                    <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#111827', margin: 0 }}>Audit Trail</h1>
                    <p style={{ fontSize: '13.5px', color: '#6b7280', marginTop: '4px', marginBottom: 0 }}>
                        Cross-reference EHR records with petty cash and external invoices.
                    </p>
                </div>
                <div style={{
                    display: 'inline-flex', alignItems: 'center',
                    padding: '7px 16px', borderRadius: '20px',
                    backgroundColor: '#f3f4f6', border: '1px solid #e5e7eb',
                    fontSize: '13px', fontWeight: 600, color: '#6b7280',
                }}>
                    {ALL_ENTRIES_MERGED.length} Total Events
                </div>
            </div>

            {/* ── Toolbar ── */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <div style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    padding: '9px 14px', borderRadius: '8px',
                    border: '1px solid #e5e7eb', backgroundColor: '#fff',
                    flex: '1', maxWidth: '340px', minWidth: '180px', boxSizing: 'border-box',
                }}>
                    <Search size={15} color="#9ca3af" />
                    <input
                        type="text"
                        placeholder="Search audit events..."
                        value={search}
                        onChange={(e) => handleSearch(e.target.value)}
                        style={{
                            border: 'none', outline: 'none', backgroundColor: 'transparent',
                            fontSize: '13.5px', color: '#374151', flex: 1, minWidth: 0,
                        }}
                    />
                </div>

                {/* Category filter pills */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    {(['All', ...CATEGORY_OPTIONS] as (AuditCategory | 'All')[]).map((cat) => {
                        const isActive = activeCategory === cat;
                        const color = cat === 'All' ? '#374151' : categoryColor[cat as AuditCategory];
                        return (
                            <button
                                key={cat}
                                onClick={() => handleCategory(cat)}
                                style={{
                                    padding: '6px 14px', borderRadius: '20px',
                                    border: `1px solid ${isActive ? color : '#e5e7eb'}`,
                                    backgroundColor: isActive ? `${color}18` : '#fff',
                                    fontSize: '12.5px', fontWeight: isActive ? 600 : 400,
                                    color: isActive ? color : '#6b7280',
                                    cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.15s',
                                }}
                            >
                                {cat}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* ── Cards ── */}
            {paginated.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {paginated.map((entry) => <AuditCard key={entry.id} entry={entry} isNew={auditEvents.some(e => e.id === entry.id)} />)}
                </div>
            ) : (
                <div style={{
                    textAlign: 'center', padding: '48px 24px',
                    border: '1px dashed #e5e7eb', borderRadius: '12px',
                }}>
                    <p style={{ fontSize: '15px', fontWeight: 600, color: '#111827', margin: '0 0 4px 0' }}>No events found</p>
                    <p style={{ fontSize: '13.5px', color: '#9ca3af', margin: 0 }}>Try adjusting your search or filter.</p>
                </div>
            )}

            {/* ── Pagination ── */}
            {filtered.length > 0 && (
                <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    flexWrap: 'wrap', gap: '12px',
                    padding: '14px 20px',
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '12px',
                }}>
                    {/* Result count */}
                    <span style={{ fontSize: '13px', color: '#6b7280' }}>
                        Showing {(safePage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(safePage * ITEMS_PER_PAGE, filtered.length)} of {filtered.length} event{filtered.length !== 1 ? 's' : ''}
                    </span>

                    {/* Page controls */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        {/* Previous */}
                        <PaginationBtn onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={safePage === 1}>
                            <ChevronLeft size={14} /> Previous
                        </PaginationBtn>

                        {/* First page + ellipsis */}
                        {showStartEllipsis && (
                            <>
                                <PaginationBtn onClick={() => setCurrentPage(1)} active={safePage === 1}>1</PaginationBtn>
                                <span style={{ fontSize: '13px', color: '#9ca3af', padding: '0 4px' }}>•••</span>
                            </>
                        )}

                        {/* Visible pages */}
                        {visiblePages.map((page) => (
                            <PaginationBtn key={page} onClick={() => setCurrentPage(page)} active={safePage === page}>
                                {page}
                            </PaginationBtn>
                        ))}

                        {/* Ellipsis + last page */}
                        {showEndEllipsis && (
                            <>
                                <span style={{ fontSize: '13px', color: '#9ca3af', padding: '0 4px' }}>•••</span>
                                <PaginationBtn onClick={() => setCurrentPage(totalPages)} active={safePage === totalPages}>
                                    {totalPages}
                                </PaginationBtn>
                            </>
                        )}

                        {/* Next */}
                        <PaginationBtn onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={safePage === totalPages}>
                            Next <ChevronRight size={14} />
                        </PaginationBtn>
                    </div>
                </div>
            )}
        </div>
    );
}