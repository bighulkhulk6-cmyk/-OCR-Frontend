'use client';

import { useState } from 'react';
import { Search, ChevronLeft, ChevronRight, Plus, X, ChevronDown } from 'lucide-react';

// ─── Role type ────────────────────────────────────────────────────────────────

export type VendorsRole = 'super_admin' | 'admin' | 'user';

// ─── Types ────────────────────────────────────────────────────────────────────

type VendorStatus = 'Active' | 'Pending' | 'Flagged' | 'Inactive';
type VendorType = 'Pharmacy' | 'Supplier' | 'Distributor' | 'Manufacturer';

interface Vendor {
    id: string;
    name: string;
    type: VendorType;
    contact: string;
    location: string;
    status: VendorStatus;
    invoiceCount: number;
    totalValue: string;
    initials: string;
    avatarColor: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const ALL_VENDORS: Vendor[] = [
    { id: '1', name: 'PharmaCore Ltd.', type: 'Pharmacy', contact: 'j.doe@pharmacore.com', location: 'New York, NY', status: 'Active', invoiceCount: 24, totalValue: '$142,000', initials: 'PC', avatarColor: '#4db6b6' },
    { id: '2', name: 'MedLink Distributors', type: 'Distributor', contact: 'hr@medlink.com', location: 'Chicago, IL', status: 'Flagged', invoiceCount: 7, totalValue: '$38,200', initials: 'MD', avatarColor: '#7c6ef5' },
    { id: '3', name: 'BioCore Supplies', type: 'Supplier', contact: 'supply@biocore.net', location: 'Austin, TX', status: 'Active', invoiceCount: 18, totalValue: '$97,500', initials: 'BS', avatarColor: '#f59e0b' },
    { id: '4', name: 'Apex Medical Mfg.', type: 'Manufacturer', contact: 'apex@apexmed.io', location: 'San Francisco, CA', status: 'Pending', invoiceCount: 3, totalValue: '$21,800', initials: 'AM', avatarColor: '#3b82f6' },
    { id: '5', name: 'SwiftRx Pharmacy', type: 'Pharmacy', contact: 'ops@swiftrx.com', location: 'Houston, TX', status: 'Inactive', invoiceCount: 0, totalValue: '$0', initials: 'SR', avatarColor: '#6b7280' },
    { id: '6', name: 'NovaMed Services', type: 'Supplier', contact: 'nova@novamed.co', location: 'Seattle, WA', status: 'Active', invoiceCount: 11, totalValue: '$58,750', initials: 'NM', avatarColor: '#22c55e' },
    { id: '7', name: 'Precision Pharma', type: 'Pharmacy', contact: 'info@precisionpharma.rx', location: 'Phoenix, AZ', status: 'Active', invoiceCount: 33, totalValue: '$208,000', initials: 'PP', avatarColor: '#ef4444' },
    { id: '8', name: 'GlobalMed Co.', type: 'Distributor', contact: 'gm@globalmed.com', location: 'Miami, FL', status: 'Pending', invoiceCount: 5, totalValue: '$33,400', initials: 'GM', avatarColor: '#d4920a' },
];

const ITEMS_PER_PAGE = 5;

const statusStyles: Record<VendorStatus, { bg: string; color: string; border: string }> = {
    Active: { bg: '#e6f7f2', color: '#0d9e6e', border: '#b3ead8' },
    Pending: { bg: '#fef9ec', color: '#d4920a', border: '#f5dfaa' },
    Flagged: { bg: '#fdecea', color: '#e04545', border: '#f5b8b8' },
    Inactive: { bg: '#f3f4f6', color: '#9ca3af', border: '#e5e7eb' },
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: VendorStatus }) {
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

function FilterDropdown({
    label, options, value, onChange,
}: {
    label: string; options: string[]; value: string; onChange: (v: string) => void;
}) {
    const [open, setOpen] = useState(false);

    return (
        <div style={{ position: 'relative' }}>
            <button
                onClick={() => setOpen(!open)}
                style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px',
                    padding: '9px 14px', borderRadius: '8px',
                    border: open ? '1px solid #4db6b6' : '1px solid #e5e7eb',
                    backgroundColor: '#fff', fontSize: '13.5px', color: '#374151',
                    cursor: 'pointer', outline: 'none', minWidth: '160px',
                    boxShadow: open ? '0 0 0 3px rgba(77, 182, 182, 0.2)' : '0 1px 2px rgba(0,0,0,0.05)',
                    transition: 'all 0.2s ease',
                    fontWeight: value ? 500 : 400,
                }}
            >
                {value || label}
                <ChevronDown size={15} color={open || value ? "#4db6b6" : "#9ca3af"} style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }} />
            </button>

            {open && (
                <>
                    <div
                        style={{ position: 'fixed', inset: 0, zIndex: 40 }}
                        onClick={() => setOpen(false)}
                    />
                    <div style={{
                        position: 'absolute', top: 'calc(100% + 6px)', left: 0,
                        backgroundColor: '#fff', borderRadius: '10px', border: '1px solid #e5e7eb',
                        boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)',
                        zIndex: 50, minWidth: '100%',
                        padding: '6px',
                        animation: 'fadeInUp 0.15s ease-out'
                    }}>
                        <button
                            onClick={() => { onChange(''); setOpen(false); }}
                            style={{
                                display: 'block', width: '100%', textAlign: 'left',
                                padding: '8px 12px', borderRadius: '6px', border: 'none',
                                backgroundColor: value === '' ? '#e6f7f7' : 'transparent',
                                color: value === '' ? '#4db6b6' : '#374151',
                                fontSize: '13.5px', fontWeight: value === '' ? 600 : 400,
                                cursor: 'pointer', transition: 'all 0.15s ease'
                            }}
                            onMouseEnter={(e) => { if (value !== '') e.currentTarget.style.backgroundColor = '#f9fafb'; }}
                            onMouseLeave={(e) => { if (value !== '') e.currentTarget.style.backgroundColor = 'transparent'; }}
                        >
                            {label}
                        </button>
                        {options.map((opt) => (
                            <button
                                key={opt}
                                onClick={() => { onChange(opt); setOpen(false); }}
                                style={{
                                    display: 'block', width: '100%', textAlign: 'left',
                                    padding: '8px 12px', borderRadius: '6px', border: 'none',
                                    backgroundColor: value === opt ? '#e6f7f7' : 'transparent',
                                    color: value === opt ? '#4db6b6' : '#374151',
                                    fontSize: '13.5px', fontWeight: value === opt ? 600 : 400,
                                    cursor: 'pointer', transition: 'all 0.15s ease',
                                    marginTop: '2px'
                                }}
                                onMouseEnter={(e) => { if (value !== opt) e.currentTarget.style.backgroundColor = '#f9fafb'; }}
                                onMouseLeave={(e) => { if (value !== opt) e.currentTarget.style.backgroundColor = 'transparent'; }}
                            >
                                {opt}
                            </button>
                        ))}
                    </div>
                </>
            )}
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
                            {(['Pharmacy', 'Supplier', 'Distributor', 'Manufacturer'] as VendorType[]).map((t) => (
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
                    <button
                        onClick={onClose}
                        style={{
                            padding: '10px 22px', borderRadius: '8px',
                            border: 'none', backgroundColor: '#4db6b6',
                            fontSize: '14px', fontWeight: 600, color: '#fff', cursor: 'pointer',
                        }}
                    >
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

// ─── Main exported view ───────────────────────────────────────────────────────

interface VendorsViewProps {
    role: VendorsRole;
}

export default function VendorsView({ role: _role }: VendorsViewProps) {
    const [search, setSearch] = useState('');
    const [searchFocused, setSearchFocused] = useState(false);
    const [typeFilter, setTypeFilter] = useState('');
    const [statusFilter, setStatus] = useState('');
    const [currentPage, setPage] = useState(1);
    const [showModal, setShowModal] = useState(false);

    const filtered = ALL_VENDORS.filter((v) => {
        const matchSearch = search === '' ||
            v.name.toLowerCase().includes(search.toLowerCase()) ||
            v.contact.toLowerCase().includes(search.toLowerCase()) ||
            v.location.toLowerCase().includes(search.toLowerCase());
        const matchType = typeFilter === '' || v.type === typeFilter;
        const matchStatus = statusFilter === '' || v.status === statusFilter;
        return matchSearch && matchType && matchStatus;
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
    const safePage = Math.min(currentPage, totalPages);
    const paginated = filtered.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);

    const handleSearch = (val: string) => { setSearch(val); setPage(1); };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            {showModal && <AddVendorModal onClose={() => setShowModal(false)} />}

            {/* ── Page Header ── */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                    <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#111827', margin: 0 }}>
                        Vendors &amp; Pharmacies
                    </h1>
                    <p style={{ fontSize: '13.5px', color: '#6b7280', marginTop: '4px', marginBottom: 0 }}>
                        Manage vendor relationships, contracts, and compliance status.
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
                    <Plus size={15} /> Add Vendor
                </button>
            </div>

            {/* ── Toolbar ── */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                {/* Search */}
                <div style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    padding: '9px 14px', borderRadius: '8px',
                    border: searchFocused ? '1px solid #4db6b6' : '1px solid #e5e7eb',
                    backgroundColor: '#fff',
                    flex: '1', maxWidth: '340px', minWidth: '180px',
                    boxShadow: searchFocused ? '0 0 0 3px rgba(77, 182, 182, 0.2)' : '0 1px 2px rgba(0,0,0,0.05)',
                    transition: 'all 0.2s ease',
                }}>
                    <Search size={15} color={searchFocused ? '#4db6b6' : '#9ca3af'} style={{ transition: 'color 0.2s ease' }} />
                    <input
                        type="text"
                        placeholder="Search vendors..."
                        value={search}
                        onFocus={() => setSearchFocused(true)}
                        onBlur={() => setSearchFocused(false)}
                        onChange={(e) => handleSearch(e.target.value)}
                        style={{
                            border: 'none', outline: 'none', backgroundColor: 'transparent',
                            fontSize: '13.5px', color: '#374151', flex: 1, minWidth: 0,
                        }}
                    />
                </div>

                <FilterDropdown
                    label="All Types"
                    options={['Pharmacy', 'Supplier', 'Distributor', 'Manufacturer']}
                    value={typeFilter}
                    onChange={(v) => { setTypeFilter(v); setPage(1); }}
                />
                <FilterDropdown
                    label="All Statuses"
                    options={['Active', 'Pending', 'Flagged', 'Inactive']}
                    value={statusFilter}
                    onChange={(v) => { setStatus(v); setPage(1); }}
                />
            </div>

            {/* ── Table ── */}
            <div style={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid #f3f4f6' }}>
                                {['Vendor', 'Type', 'Contact', 'Location', 'Status', 'Invoices', 'Total Value'].map((h, i) => (
                                    <th key={i} style={{
                                        padding: '12px 20px', textAlign: 'left',
                                        fontSize: '13px', fontWeight: 500, color: '#6b7280',
                                        whiteSpace: 'nowrap',
                                    }}>
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {paginated.length > 0 ? paginated.map((vendor, idx) => (
                                <tr key={vendor.id} style={{
                                    borderBottom: idx < paginated.length - 1 ? '1px solid #f3f4f6' : 'none',
                                    transition: 'background-color 0.12s',
                                }}
                                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f9fafb')}
                                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                                >
                                    {/* Vendor name + avatar */}
                                    <td style={{ padding: '16px 20px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{
                                                width: '36px', height: '36px', borderRadius: '8px',
                                                backgroundColor: vendor.avatarColor,
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                fontSize: '12px', fontWeight: 700, color: '#fff', flexShrink: 0,
                                            }}>
                                                {vendor.initials}
                                            </div>
                                            <span style={{ fontSize: '13.5px', fontWeight: 600, color: '#111827' }}>
                                                {vendor.name}
                                            </span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '16px 20px', fontSize: '13.5px', color: '#6b7280' }}>{vendor.type}</td>
                                    <td style={{ padding: '16px 20px', fontSize: '13.5px', color: '#6b7280' }}>{vendor.contact}</td>
                                    <td style={{ padding: '16px 20px', fontSize: '13.5px', color: '#6b7280', whiteSpace: 'nowrap' }}>{vendor.location}</td>
                                    <td style={{ padding: '16px 20px' }}><StatusBadge status={vendor.status} /></td>
                                    <td style={{ padding: '16px 20px', fontSize: '13.5px', color: '#374151', textAlign: 'center' }}>{vendor.invoiceCount}</td>
                                    <td style={{ padding: '16px 20px', fontSize: '13.5px', fontWeight: 600, color: '#111827' }}>{vendor.totalValue}</td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={7} style={{ padding: '48px', textAlign: 'center' }}>
                                        <p style={{ fontSize: '15px', fontWeight: 600, color: '#111827', margin: '0 0 4px 0' }}>No vendors found</p>
                                        <p style={{ fontSize: '13.5px', color: '#9ca3af', margin: 0 }}>Try adjusting your search or filters.</p>
                                    </td>
                                </tr>
                            )}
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
                        Showing {Math.min((safePage - 1) * ITEMS_PER_PAGE + 1, filtered.length)}–{Math.min(safePage * ITEMS_PER_PAGE, filtered.length)} of {filtered.length} vendors
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <PaginationBtn onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={safePage === 1}>
                            <ChevronLeft size={14} /> Previous
                        </PaginationBtn>
                        {Array.from({ length: totalPages }, (_, i) => i + 1)
                            .filter((p) => p === 1 || p === totalPages || Math.abs(p - safePage) <= 1)
                            .map((page) => (
                                <PaginationBtn key={page} onClick={() => setPage(page)} active={safePage === page}>
                                    {page}
                                </PaginationBtn>
                            ))}
                        <PaginationBtn onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={safePage === totalPages}>
                            Next <ChevronRight size={14} />
                        </PaginationBtn>
                    </div>
                </div>
            </div>
        </div>
    );
}
