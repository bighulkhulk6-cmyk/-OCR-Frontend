'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, LoaderCircle, Search } from 'lucide-react';
import { getAuditLogs, type AuditLogItem } from '@/lib/api/audit-logs';
import { type ActivityCategory } from '@/lib/activity/presenter';
import { useToast } from '@/providers/ToastProvider';

type AuditCategory = ActivityCategory;

const ITEMS_PER_PAGE = 5;
const CATEGORY_OPTIONS: AuditCategory[] = ['Approvals', 'Vendors', 'Financial Docs', 'Reconciliation', 'Settings', 'Profile', 'Auth'];

const categoryColor: Record<AuditCategory, string> = {
    Approvals: '#4db6b6',
    Vendors: '#f59e0b',
    'Financial Docs': '#3b82f6',
    Reconciliation: '#ec4899',
    Settings: '#6b7280',
    Profile: '#7c6ef5',
    Auth: '#0d9e6e',
};

function AuditCard({ entry }: { entry: AuditLogItem }) {
    const category = (CATEGORY_OPTIONS.includes(entry.category as AuditCategory) ? entry.category : 'Settings') as AuditCategory;
    const color = categoryColor[category];

    return (
        <div
            style={{
                backgroundColor: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                padding: '20px 24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                transition: 'box-shadow 0.15s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.06)')}
            onMouseLeave={(e) => (e.currentTarget.style.boxShadow = 'none')}
        >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2px', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '13px', fontWeight: 600, color }}>{entry.category}</span>
                <span
                    style={{
                        display: 'inline-block',
                        padding: '4px 14px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: 500,
                        backgroundColor: '#e6f7f2',
                        color: '#0d9e6e',
                        border: '1px solid #b3ead8',
                        whiteSpace: 'nowrap',
                    }}
                >
                    By: {entry.performedBy}
                </span>
            </div>
            <p style={{ fontSize: '14.5px', fontWeight: 600, color: '#111827', margin: 0 }}>{entry.title || '--'}</p>
            <p style={{ fontSize: '13.5px', color: '#6b7280', margin: 0 }}>{entry.description || '--'}</p>
            <p style={{ fontSize: '13px', color: '#374151', margin: 0, fontVariantNumeric: 'tabular-nums' }}>{entry.timestamp}</p>
        </div>
    );
}

function PaginationBtn({
    children,
    onClick,
    disabled,
    active = false,
}: {
    children: React.ReactNode;
    onClick: () => void;
    disabled?: boolean;
    active?: boolean;
}) {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                minWidth: '34px',
                height: '34px',
                padding: '0 10px',
                borderRadius: '7px',
                border: `1px solid ${active ? '#4db6b6' : '#e5e7eb'}`,
                backgroundColor: active ? '#e6f7f7' : '#fff',
                fontSize: '13px',
                fontWeight: active ? 600 : 400,
                color: disabled ? '#d1d5db' : active ? '#4db6b6' : '#374151',
                cursor: disabled ? 'not-allowed' : 'pointer',
                whiteSpace: 'nowrap',
            }}
        >
            {children}
        </button>
    );
}

export default function SuperAdminAuditTrail() {
    const { showToast } = useToast();
    const [search, setSearch] = useState('');
    const [activeCategory, setActiveCategory] = useState<AuditCategory | 'All'>('All');
    const [currentPage, setCurrentPage] = useState(1);
    const [isLoading, setIsLoading] = useState(true);
    const [entries, setEntries] = useState<AuditLogItem[]>([]);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: ITEMS_PER_PAGE,
        total: 0,
        totalPages: 1,
    });

    const loadAuditLogs = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await getAuditLogs({
                page: currentPage,
                limit: ITEMS_PER_PAGE,
                search: search.trim() || undefined,
                category: activeCategory === 'Reconciliation' ? undefined : activeCategory,
            });
            const visibleEntries =
                activeCategory === 'Reconciliation'
                    ? response.items.filter((item) => item.category === 'Reconciliation')
                    : activeCategory === 'Settings'
                        ? response.items.filter((item) => item.category === 'Settings')
                        : response.items;
            setEntries(visibleEntries);
            setPagination(response.pagination);
        } catch (error) {
            setEntries([]);
            showToast(error instanceof Error ? error.message : 'Failed to load audit logs', 'error');
        } finally {
            setIsLoading(false);
        }
    }, [activeCategory, currentPage, search, showToast]);

    useEffect(() => {
        void loadAuditLogs();
    }, [loadAuditLogs]);

    useEffect(() => {
        const handleRealtimeAudit = () => {
            void loadAuditLogs();
        };

        window.addEventListener('app:audit-log-created', handleRealtimeAudit);
        return () => window.removeEventListener('app:audit-log-created', handleRealtimeAudit);
    }, [loadAuditLogs]);

    const handleSearch = (value: string) => {
        setSearch(value);
        setCurrentPage(1);
    };

    const handleCategory = (category: AuditCategory | 'All') => {
        setActiveCategory(category);
        setCurrentPage(1);
    };

    const visiblePages = useMemo(() => {
        const totalPages = pagination.totalPages;
        const safePage = pagination.page;
        if (totalPages <= 5) return Array.from({ length: totalPages }, (_, index) => index + 1);
        if (safePage <= 3) return [1, 2, 3, 4];
        if (safePage >= totalPages - 2) return [totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
        return [safePage - 1, safePage, safePage + 1];
    }, [pagination.page, pagination.totalPages]);

    const showStartEllipsis = visiblePages[0] > 1;
    const showEndEllipsis = visiblePages[visiblePages.length - 1] < pagination.totalPages;
    const pageStart = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
    const pageEnd = Math.min(pagination.page * pagination.limit, pagination.total);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                    <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#111827', margin: 0 }}>Audit Trail</h1>
                    <p style={{ fontSize: '13.5px', color: '#6b7280', marginTop: '4px', marginBottom: 0 }}>
                        Review who did what across the platform.
                    </p>
                </div>
                <div
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        padding: '7px 16px',
                        borderRadius: '20px',
                        backgroundColor: '#f3f4f6',
                        border: '1px solid #e5e7eb',
                        fontSize: '13px',
                        fontWeight: 600,
                        color: '#6b7280',
                    }}
                >
                    {pagination.total} Total Events
                </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '9px 14px',
                        borderRadius: '8px',
                        border: '1px solid #e5e7eb',
                        backgroundColor: '#fff',
                        flex: '1',
                        maxWidth: '340px',
                        minWidth: '180px',
                        boxSizing: 'border-box',
                    }}
                >
                    <Search size={15} color="#9ca3af" />
                    <input
                        type="text"
                        placeholder="Search audit events..."
                        value={search}
                        onChange={(e) => handleSearch(e.target.value)}
                        style={{
                            border: 'none',
                            outline: 'none',
                            backgroundColor: 'transparent',
                            fontSize: '13.5px',
                            color: '#374151',
                            flex: 1,
                            minWidth: 0,
                        }}
                    />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    {(['All', ...CATEGORY_OPTIONS] as (AuditCategory | 'All')[]).map((category) => {
                        const isActive = activeCategory === category;
                        const color = category === 'All' ? '#374151' : categoryColor[category];
                        return (
                            <button
                                key={category}
                                onClick={() => handleCategory(category)}
                                style={{
                                    padding: '6px 14px',
                                    borderRadius: '20px',
                                    border: `1px solid ${isActive ? color : '#e5e7eb'}`,
                                    backgroundColor: isActive ? `${color}18` : '#fff',
                                    fontSize: '12.5px',
                                    fontWeight: isActive ? 600 : 400,
                                    color: isActive ? color : '#6b7280',
                                    cursor: 'pointer',
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                {category}
                            </button>
                        );
                    })}
                </div>
            </div>

            {isLoading ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#6b7280' }}>
                    <LoaderCircle size={18} className="animate-spin" />
                    Loading audit history...
                </div>
            ) : entries.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {entries.map((entry) => (
                        <AuditCard key={entry.id} entry={entry} />
                    ))}
                </div>
            ) : (
                <div
                    style={{
                        textAlign: 'center',
                        padding: '48px 24px',
                        border: '1px dashed #e5e7eb',
                        borderRadius: '12px',
                    }}
                >
                    <p style={{ fontSize: '15px', fontWeight: 600, color: '#111827', margin: '0 0 4px 0' }}>No events found</p>
                    <p style={{ fontSize: '13.5px', color: '#9ca3af', margin: 0 }}>Try adjusting your search or filter.</p>
                </div>
            )}

            {pagination.total > 0 && (
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '12px',
                        padding: '14px 20px',
                        backgroundColor: '#fff',
                        border: '1px solid #e5e7eb',
                        borderRadius: '12px',
                    }}
                >
                    <span style={{ fontSize: '13px', color: '#6b7280' }}>
                        Showing {pageStart}-{pageEnd} of {pagination.total} event{pagination.total !== 1 ? 's' : ''}
                    </span>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <PaginationBtn onClick={() => setCurrentPage((page) => Math.max(1, page - 1))} disabled={pagination.page === 1}>
                            <ChevronLeft size={14} /> Previous
                        </PaginationBtn>

                        {showStartEllipsis && (
                            <>
                                <PaginationBtn onClick={() => setCurrentPage(1)} active={pagination.page === 1}>1</PaginationBtn>
                                <span style={{ fontSize: '13px', color: '#9ca3af', padding: '0 4px' }}>...</span>
                            </>
                        )}

                        {visiblePages.map((page) => (
                            <PaginationBtn key={page} onClick={() => setCurrentPage(page)} active={pagination.page === page}>
                                {page}
                            </PaginationBtn>
                        ))}

                        {showEndEllipsis && (
                            <>
                                <span style={{ fontSize: '13px', color: '#9ca3af', padding: '0 4px' }}>...</span>
                                <PaginationBtn onClick={() => setCurrentPage(pagination.totalPages)} active={pagination.page === pagination.totalPages}>
                                    {pagination.totalPages}
                                </PaginationBtn>
                            </>
                        )}

                        <PaginationBtn
                            onClick={() => setCurrentPage((page) => Math.min(pagination.totalPages, page + 1))}
                            disabled={pagination.page === pagination.totalPages}
                        >
                            Next <ChevronRight size={14} />
                        </PaginationBtn>
                    </div>
                </div>
            )}
        </div>
    );
}
