'use client';

import { useState } from 'react';
import { Search, ChevronLeft, ChevronRight, Plus, X, SlidersHorizontal, MoreVertical } from 'lucide-react';

// ─── Role type ────────────────────────────────────────────────────────────────
export type VendorsRole = 'super_admin' | 'admin' | 'user';

// ─── Types ────────────────────────────────────────────────────────────────────
type VendorStatus = 'Active' | 'Pending' | 'Flagged' | 'Inactive';
type VendorType = 'Pharmacy' | 'Supplier' | 'Distributor' | 'Manufacturer' | 'Service';

interface Vendor {
    id: string;
    name: string;
    vendorCode: string;
    type: VendorType;
    contact: string;
    location: string;
    status: VendorStatus;
    contractEnd: string;
    lastInvoice: string;
    priceVariance: string;
    confidence: number;
    avatarUrl?: string;
    initials: string;
    avatarColor: string;
}

// ─── Mock Data (matching Figma columns) ───────────────────────────────────────
const ALL_VENDORS: Vendor[] = [
    { id: '1', name: 'MedLink Pharma', vendorCode: 'V-001', type: 'Pharmacy',    contact: 'j.doe@medlink.com',    location: 'New York, NY',      status: 'Active',   contractEnd: '2025-12-01', lastInvoice: '$450', priceVariance: '$14,200', confidence: 92, initials: 'ML', avatarColor: '#c084fc' },
    { id: '2', name: 'MedLink Pharma', vendorCode: 'V-001', type: 'Supplier',    contact: 'hr@medlink.com',       location: 'Chicago, IL',       status: 'Flagged',  contractEnd: '2025-12-01', lastInvoice: '$450', priceVariance: '$450',    confidence: 61, initials: 'ML', avatarColor: '#f9a8d4' },
    { id: '3', name: 'MedLink Pharma', vendorCode: 'V-001', type: 'Service',     contact: 'supply@medlink.net',   location: 'Austin, TX',        status: 'Active',   contractEnd: '2025-12-01', lastInvoice: '$450', priceVariance: '$450',    confidence: 88, initials: 'ML', avatarColor: '#86efac' },
    { id: '4', name: 'MedLink Pharma', vendorCode: 'V-001', type: 'Supplier',    contact: 'apex@medlink.io',      location: 'San Francisco, CA', status: 'Pending',  contractEnd: '2025-12-01', lastInvoice: '$450', priceVariance: '$450',    confidence: 74, initials: 'ML', avatarColor: '#93c5fd' },
    { id: '5', name: 'MedLink Pharma', vendorCode: 'V-001', type: 'Service',     contact: 'ops@medlink.com',      location: 'Houston, TX',       status: 'Flagged',  contractEnd: '2025-12-01', lastInvoice: '$450', priceVariance: '$450',    confidence: 55, initials: 'ML', avatarColor: '#fca5a5' },
    { id: '6', name: 'MedLink Pharma', vendorCode: 'V-001', type: 'Service',     contact: 'nova@medlink.co',      location: 'Seattle, WA',       status: 'Pending',  contractEnd: '2025-12-01', lastInvoice: '$450', priceVariance: '$450',    confidence: 70, initials: 'ML', avatarColor: '#d8b4fe' },
    { id: '7', name: 'MedLink Pharma', vendorCode: 'V-001', type: 'Service',     contact: 'info@medlink.rx',      location: 'Phoenix, AZ',       status: 'Flagged',  contractEnd: '2025-12-01', lastInvoice: '$450', priceVariance: '$450',    confidence: 48, initials: 'ML', avatarColor: '#fda4af' },
    { id: '8', name: 'PharmaCore Ltd.', vendorCode: 'V-002', type: 'Pharmacy',   contact: 'gm@pharmacore.com',    location: 'Miami, FL',         status: 'Active',   contractEnd: '2025-12-01', lastInvoice: '$450', priceVariance: '$450',    confidence: 95, initials: 'PC', avatarColor: '#4db6b6' },
];

const ITEMS_PER_PAGE = 5;
const TOTAL_RESULTS = 2846;

// ─── Status badge styles (matching Figma exactly) ─────────────────────────────
const statusStyles: Record<VendorStatus, { bg: string; color: string }> = {
    Active:   { bg: '#e6f7f2', color: '#0d9e6e' },
    Pending:  { bg: '#fff7e6', color: '#d97706' },
    Flagged:  { bg: '#fdecea', color: '#e04545' },
    Inactive: { bg: '#f3f4f6', color: '#9ca3af' },
};

function StatusBadge({ status }: { status: VendorStatus }) {
    const s = statusStyles[status];
    return (
        <span style={{
            display: 'inline-block',
            padding: '4px 14px',
            borderRadius: '20px',
            fontSize: '12.5px',
            fontWeight: 500,
            backgroundColor: s.bg,
            color: s.color,
            whiteSpace: 'nowrap',
        }}>
            {status}
        </span>
    );
}

function PaginationBtn({ children, onClick, disabled, active = false }: {
    children: React.ReactNode; onClick: () => void; disabled?: boolean; active?: boolean;
}) {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px',
                minWidth: '32px', height: '32px', padding: '0 10px', borderRadius: '6px',
                border: `1px solid ${active ? '#4db6b6' : '#e5e7eb'}`,
                backgroundColor: active ? '#4db6b6' : '#fff',
                fontSize: '13px', fontWeight: active ? 600 : 400,
                color: disabled ? '#d1d5db' : active ? '#fff' : '#374151',
                cursor: disabled ? 'not-allowed' : 'pointer',
                whiteSpace: 'nowrap', transition: 'all 0.15s',
            }}
        >
            {children}
        </button>
    );
}

// ─── Add Vendor Modal ─────────────────────────────────────────────────────────
function AddVendorModal({ onClose }: { onClose: () => void }) {
    const [form, setForm] = useState({ name: '', type: '', contact: '', location: '' });
    const update = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
        setForm((f) => ({ ...f, [k]: e.target.value }));

    return (
        <div
            onClick={(e) => e.target === e.currentTarget && onClose()}
            style={{
                position: 'fixed', inset: 0, zIndex: 100,
                backgroundColor: 'rgba(0,0,0,0.45)',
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
                    <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#111827', margin: 0 }}>Add New Vendor</h2>
                    <button onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#9ca3af', display: 'flex' }}>
                        <X size={18} />
                    </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {[
                        { label: 'Vendor Name', key: 'name', placeholder: 'e.g. MedCore Ltd.' },
                        { label: 'Contact Email', key: 'contact', placeholder: 'contact@vendor.com' },
                        { label: 'Location', key: 'location', placeholder: 'e.g. New York, NY' },
                    ].map(({ label, key, placeholder }) => (
                        <div key={key}>
                            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 500, color: '#374151', marginBottom: '6px' }}>
                                {label}
                            </label>
                            <input
                                type="text"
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
                        <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 500, color: '#374151', marginBottom: '6px' }}>
                            Vendor Type
                        </label>
                        <select
                            value={form.type}
                            onChange={update('type')}
                            style={{
                                width: '100%', boxSizing: 'border-box',
                                padding: '10px 14px', borderRadius: '8px',
                                border: '1px solid #e5e7eb', fontSize: '13.5px',
                                color: '#374151', outline: 'none', backgroundColor: '#fff',
                            }}
                        >
                            <option value="">Select type</option>
                            {(['Pharmacy', 'Supplier', 'Distributor', 'Manufacturer', 'Service'] as VendorType[]).map((t) => (
                                <option key={t} value={t}>{t}</option>
                            ))}
                        </select>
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
                    <button onClick={onClose} style={{
                        padding: '10px 22px', borderRadius: '8px',
                        border: 'none', backgroundColor: '#4db6b6',
                        fontSize: '14px', fontWeight: 600, color: '#fff', cursor: 'pointer',
                    }}>
                        Add Vendor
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

// ─── Main View ────────────────────────────────────────────────────────────────
interface VendorsViewProps {
    role: VendorsRole;
}

export default function VendorsView({ role: _role }: VendorsViewProps) {
    const [search, setSearch] = useState('');
    const [searchFocused, setSearchFocused] = useState(false);
    const [currentPage, setPage] = useState(1);
    const [showModal, setShowModal] = useState(false);

    const filtered = ALL_VENDORS.filter((v) => {
        if (search === '') return true;
        const q = search.toLowerCase();
        return (
            v.name.toLowerCase().includes(q) ||
            v.type.toLowerCase().includes(q) ||
            v.location.toLowerCase().includes(q) ||
            v.status.toLowerCase().includes(q)
        );
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
    const safePage = Math.min(currentPage, totalPages);
    const paginated = filtered.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);

    // page numbers to show: always 1, 2, 3 then … then last
    const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1)
        .filter((p) => p === 1 || p === totalPages || Math.abs(p - safePage) <= 1);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

            {showModal && <AddVendorModal onClose={() => setShowModal(false)} />}

            {/* ── Page Header ── */}
            <div>
                <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#111827', margin: '0 0 4px 0' }}>
                    Vendors &amp; Pharmacies
                </h1>
                <p style={{ fontSize: '13.5px', color: '#6b7280', margin: 0 }}>
                    Manage external partners, contracts, and supply chain costs.
                </p>
            </div>

            {/* ── Toolbar: search left | filters + add right ── */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                flexWrap: 'wrap',
            }}>
                {/* Search — wide, left-aligned */}
                <div style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    padding: '10px 16px', borderRadius: '8px',
                    border: searchFocused ? '1px solid #4db6b6' : '1px solid #e5e7eb',
                    backgroundColor: '#fff',
                    flex: '1', maxWidth: '420px', minWidth: '200px',
                    boxShadow: searchFocused ? '0 0 0 3px rgba(77,182,182,0.15)' : '0 1px 2px rgba(0,0,0,0.05)',
                    transition: 'all 0.2s ease',
                    boxSizing: 'border-box',
                }}>
                    <Search size={15} color={searchFocused ? '#4db6b6' : '#9ca3af'} style={{ flexShrink: 0 }} />
                    <input
                        type="text"
                        placeholder="Search vendors by name...."
                        value={search}
                        onFocus={() => setSearchFocused(true)}
                        onBlur={() => setSearchFocused(false)}
                        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                        style={{
                            border: 'none', outline: 'none', backgroundColor: 'transparent',
                            fontSize: '13.5px', color: '#374151', flex: 1, minWidth: 0,
                        }}
                    />
                </div>

                {/* Right side: All Filters + Add Vendor */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
                    {/* All Filters button */}
                    <button style={{
                        display: 'flex', alignItems: 'center', gap: '7px',
                        padding: '10px 18px', borderRadius: '8px',
                        border: '1px solid #e5e7eb', backgroundColor: '#fff',
                        fontSize: '13.5px', fontWeight: 500, color: '#374151',
                        cursor: 'pointer', whiteSpace: 'nowrap',
                        transition: 'border-color 0.15s',
                    }}
                        onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#d1d5db')}
                        onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#e5e7eb')}
                    >
                        <SlidersHorizontal size={14} color="#6b7280" />
                        All Filters
                    </button>

                    {/* Add Vendor button */}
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
                        <Plus size={15} strokeWidth={2.5} />
                        Add Vendor
                    </button>
                </div>
            </div>

            {/* ── Table card ── */}
            <div style={{
                backgroundColor: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                overflow: 'hidden',
            }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '720px' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid #f3f4f6' }}>
                                {[
                                    { label: 'Vendor Name', width: '22%' },
                                    { label: 'Type',         width: '10%' },
                                    { label: 'Status',       width: '10%' },
                                    { label: 'Contract End', width: '13%' },
                                    { label: 'Last Invoice', width: '12%' },
                                    { label: 'Price Variance', width: '13%' },
                                    { label: 'Confidence',   width: '10%' },
                                    { label: '',             width: '6%'  },
                                ].map((h, i) => (
                                    <th key={i} style={{
                                        padding: '13px 20px',
                                        textAlign: 'left',
                                        fontSize: '13px',
                                        fontWeight: 500,
                                        color: '#9ca3af',
                                        whiteSpace: 'nowrap',
                                        width: h.width,
                                    }}>
                                        {h.label}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {paginated.length > 0 ? paginated.map((vendor, idx) => (
                                <tr
                                    key={vendor.id + idx}
                                    style={{
                                        borderBottom: idx < paginated.length - 1 ? '1px solid #f3f4f6' : 'none',
                                        transition: 'background-color 0.12s',
                                    }}
                                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#fafafa')}
                                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                                >
                                    {/* Vendor Name + code */}
                                    <td style={{ padding: '14px 20px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            {/* Circular avatar */}
                                            {vendor.avatarUrl ? (
                                                    <img
                                                        src={vendor.avatarUrl}
                                                        alt={vendor.name}
                                                        style={{
                                                            width: '38px', height: '38px',
                                                            borderRadius: '50%',
                                                            objectFit: 'cover',
                                                            flexShrink: 0,
                                                            display: 'block',
                                                        }}
                                                    />
                                                ) : (
                                                    <div style={{
                                                        width: '38px', height: '38px',
                                                        borderRadius: '50%',
                                                        backgroundColor: vendor.avatarColor,
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                        fontSize: '12px', fontWeight: 700, color: '#fff',
                                                        flexShrink: 0,
                                                        overflow: 'hidden',
                                                    }}>
                                                        {vendor.initials}
                                                    </div>
                                                )}
                                            <div>
                                                <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#111827', lineHeight: 1.3 }}>
                                                    {vendor.name}
                                                </div>
                                                <div style={{ fontSize: '12px', color: '#9ca3af', lineHeight: 1.3, marginTop: '1px' }}>
                                                    {vendor.vendorCode}
                                                </div>
                                            </div>
                                        </div>
                                    </td>

                                    {/* Type */}
                                    <td style={{ padding: '14px 20px', fontSize: '13.5px', color: '#6b7280' }}>
                                        {vendor.type}
                                    </td>

                                    {/* Status */}
                                    <td style={{ padding: '14px 20px' }}>
                                        <StatusBadge status={vendor.status} />
                                    </td>

                                    {/* Contract End */}
                                    <td style={{ padding: '14px 20px', fontSize: '13.5px', color: '#374151', whiteSpace: 'nowrap' }}>
                                        {vendor.contractEnd}
                                    </td>

                                    {/* Last Invoice */}
                                    <td style={{ padding: '14px 20px', fontSize: '13.5px', color: '#374151' }}>
                                        {vendor.lastInvoice}
                                    </td>

                                    {/* Price Variance */}
                                    <td style={{ padding: '14px 20px', fontSize: '13.5px', fontWeight: 600, color: '#111827' }}>
                                        {vendor.priceVariance}
                                    </td>

                                    {/* Confidence — just a dash as placeholder, Figma shows blank/dash */}
                                    <td style={{ padding: '14px 20px', fontSize: '13.5px', color: '#9ca3af' }}>
                                        —
                                    </td>

                                    {/* Three-dot menu */}
                                    <td style={{ padding: '14px 20px' }}>
                                        <button style={{
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            width: '32px', height: '32px',
                                            border: '1px solid #e5e7eb', borderRadius: '8px',
                                            backgroundColor: '#fff', cursor: 'pointer',
                                            color: '#6b7280', transition: 'border-color 0.15s, background-color 0.15s',
                                        }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.borderColor = '#d1d5db';
                                                e.currentTarget.style.backgroundColor = '#f9fafb';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.borderColor = '#e5e7eb';
                                                e.currentTarget.style.backgroundColor = '#fff';
                                            }}
                                        >
                                            <MoreVertical size={15} />
                                        </button>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={8} style={{ padding: '48px', textAlign: 'center' }}>
                                        <p style={{ fontSize: '15px', fontWeight: 600, color: '#111827', margin: '0 0 4px 0' }}>No vendors found</p>
                                        <p style={{ fontSize: '13.5px', color: '#9ca3af', margin: 0 }}>Try adjusting your search or filters.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* ── Pagination ── */}
                <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '14px 20px', borderTop: '1px solid #f3f4f6',
                    flexWrap: 'wrap', gap: '12px',
                }}>
                    {/* Left: result count */}
                    <span style={{ fontSize: '13px', color: '#6b7280' }}>
                        Showing {Math.min((safePage - 1) * ITEMS_PER_PAGE + 1, filtered.length)} to{' '}
                        {Math.min(safePage * ITEMS_PER_PAGE, filtered.length)} of {TOTAL_RESULTS.toLocaleString()} result
                    </span>

                    {/* Right: pagination controls */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        {/* Previous */}
                        <PaginationBtn
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            disabled={safePage === 1}
                        >
                            <ChevronLeft size={14} />
                            Previous
                        </PaginationBtn>

                        {/* Page numbers */}
                        {pageNumbers.map((page, i) => {
                            // insert ellipsis if there's a gap
                            const prev = pageNumbers[i - 1];
                            const showEllipsis = prev !== undefined && page - prev > 1;
                            return (
                                <span key={page} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    {showEllipsis && (
                                        <span style={{ fontSize: '13px', color: '#9ca3af', padding: '0 4px' }}>…</span>
                                    )}
                                    <PaginationBtn
                                        onClick={() => setPage(page)}
                                        active={safePage === page}
                                    >
                                        {page}
                                    </PaginationBtn>
                                </span>
                            );
                        })}

                        {/* Next */}
                        <PaginationBtn
                            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                            disabled={safePage === totalPages}
                        >
                            Next
                            <ChevronRight size={14} />
                        </PaginationBtn>
                    </div>
                </div>
            </div>
        </div>
    );
}