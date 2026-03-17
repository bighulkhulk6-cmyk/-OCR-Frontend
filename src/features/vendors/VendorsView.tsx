'use client';

import { useState, useRef, useEffect } from 'react';
import {
  Search, ChevronLeft, ChevronRight, Plus, X,
  SlidersHorizontal, MoreVertical, User, Trash2,
  MapPin, Mail, Phone, Calendar, ArrowLeft, Pencil,
  ShieldCheck, FolderOpen,
} from 'lucide-react';
import { useToast } from '@/providers/ToastProvider';
import {
  useDashboard,
  ContextVendor,
  VendorProduct as ContextVendorProduct,
  VendorStatus,
  VendorType,
  ComplianceStatus,
  SharedVendorUpdate,
} from '@/Context/dashboard-context';
import {
  createVendor,
  createVendorProduct,
  deleteVendor as deleteVendorRequest,
  deleteVendorProduct as deleteVendorProductRequest,
  getVendorById,
  getVendorDocuments,
  getVendors,
  updateVendor as updateVendorRequest,
  updateVendorProduct as updateVendorProductRequest,
} from '@/lib/api/vendors';

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────
// Types are imported from @/Context/dashboard-context

// Re-export so downstream can import from one place
export type VendorProduct = ContextVendorProduct;
export type VendorsRole = 'super_admin' | 'admin' | 'user';


export const VENDOR_TYPE_OPTIONS: VendorType[] = ['Pharmacy', 'Supplier', 'Distributor', 'Manufacturer', 'Service'];

const AVATAR_COLORS: string[] = [];
void AVATAR_COLORS;

export interface Vendor {
  id: string;
  name: string;
  vendorCode: string;
  type: VendorType;
  contact: string;
  phone: string;
  location: string;
  status: VendorStatus;
  contractEnd: string;
  lastInvoice: string;
  priceVariance: string;
  confidence: number;
  avatarUrl?: string;
  initials: string;
  avatarColor: string;
  activeContracts: number;
  paymentTerms: string;
  ocrEnabled: boolean;
  products: VendorProduct[];
  contractDocuments?: string[];
}

export interface VendorPartnershipFormData {
  entityName: string;
  entityType: VendorType | '';
  contractDocuments: File[];
  net30PaymentTerms: boolean;
  automatedOCR: boolean;
}

export interface VendorProductFormData {
  name: string;
  unitPrice: string;
  supplyCost: string;
  shipping: string;
  contractTerms: string;
  complianceStatus: ComplianceStatus;
  lastAudited: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// MOCK DATA
// ─────────────────────────────────────────────────────────────────────────────
export const INITIAL_VENDORS: Vendor[] = [];

const ITEMS_PER_PAGE = 5;
// ─────────────────────────────────────────────────────────────────────────────
// DESIGN TOKENS
// ─────────────────────────────────────────────────────────────────────────────
const C = {
  teal: '#4db6b6',
  tealHover: '#3da5a5',
  tealLight: 'rgba(77,182,182,0.12)',
  tealBorder: '#b3e8e8',
  border: '#e5e7eb',
  borderLight: '#f3f4f6',
  text: '#111827',
  textMid: '#374151',
  textSub: '#6b7280',
  textMuted: '#9ca3af',
  bg: '#fff',
  bgSoft: '#f9fafb',
  red: '#dc2626',
  redHover: '#b91c1c',
  redBg: '#fef2f2',
  redBorder: '#fecaca',
  green: '#16a34a',
  greenBg: '#dcfce7',
  margin: '#16a34a',
};

const statusStyles: Record<VendorStatus, { bg: string; color: string }> = {
  Active: { bg: '#e6f7f2', color: '#0d9e6e' },
  Pending: { bg: '#fff7e6', color: '#d97706' },
  Flagged: { bg: '#fdecea', color: '#e04545' },
  Inactive: { bg: '#f3f4f6', color: '#9ca3af' },
};

const complianceColors: Record<ComplianceStatus, { color: string; bg: string }> = {
  'Fully Compliant with Clinical Standards': { color: '#16a34a', bg: '#dcfce7' },
  'Partially Compliant': { color: '#d97706', bg: '#fff7e6' },
  'Non-Compliant': { color: '#dc2626', bg: '#fef2f2' },
  'Under Review': { color: '#6b7280', bg: '#f3f4f6' },
};

// ─────────────────────────────────────────────────────────────────────────────
// SHARED STYLE HELPERS
// ─────────────────────────────────────────────────────────────────────────────
const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: '10.5px', fontWeight: 700,
  color: C.textMid, letterSpacing: '0.06em', marginBottom: '6px',
  textTransform: 'uppercase',
};

const inputStyle: React.CSSProperties = {
  width: '100%', boxSizing: 'border-box', padding: '9px 12px',
  borderRadius: '8px', border: `1px solid ${C.border}`,
  fontSize: '13.5px', color: C.textMid, outline: 'none',
  backgroundColor: C.bg, transition: 'border-color 0.15s',
};

const focusTeal = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
  (e.currentTarget.style.borderColor = C.teal);
const blurGray = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
  (e.currentTarget.style.borderColor = C.border);

// ─────────────────────────────────────────────────────────────────────────────
// SMALL REUSABLE COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: VendorStatus }) {
  const s = statusStyles[status];
  return (
    <span style={{
      display: 'inline-block', padding: '4px 14px', borderRadius: '20px',
      fontSize: '12.5px', fontWeight: 500, backgroundColor: s.bg, color: s.color, whiteSpace: 'nowrap',
    }}>{status}</span>
  );
}

function PaginationBtn({ children, onClick, disabled, active = false }: {
  children: React.ReactNode; onClick: () => void; disabled?: boolean; active?: boolean;
}) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px',
      minWidth: '32px', height: '32px', padding: '0 10px', borderRadius: '6px',
      border: `1px solid ${active ? C.teal : C.border}`,
      backgroundColor: active ? C.teal : C.bg,
      fontSize: '13px', fontWeight: active ? 600 : 400,
      color: disabled ? '#d1d5db' : active ? '#fff' : C.textMid,
      cursor: disabled ? 'not-allowed' : 'pointer',
      whiteSpace: 'nowrap', transition: 'all 0.15s',
    }}>{children}</button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ROW ACTION MENU (3-dot)
// ─────────────────────────────────────────────────────────────────────────────
function RowActionMenu({ vendorId, onViewDetails, onViewDocuments, onDelete, onClose, direction = 'down', anchorX, anchorY }: {
  vendorId: string;
  onViewDetails: (id: string) => void;
  onViewDocuments: (id: string) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
  direction?: 'up' | 'down';
  anchorX: number;
  anchorY: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) onClose(); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [onClose]);

  return (
    <div ref={ref} style={{
      position: 'fixed',
      left: Math.max(12, anchorX - 170),
      top: direction === 'down' ? anchorY + 8 : Math.max(12, anchorY - 140),
      bottom: 'auto',
      zIndex: 200,
      backgroundColor: C.bg, border: `1px solid ${C.border}`, borderRadius: '10px',
      boxShadow: '0 8px 24px rgba(0,0,0,0.12)', minWidth: '170px',
      overflow: 'hidden', animation: 'menuFadeIn 0.12s ease',
    }}>
      <button onClick={() => { onViewDetails(vendorId); onClose(); }} style={menuItemBase}
        onMouseEnter={e => (e.currentTarget.style.backgroundColor = C.bgSoft)}
        onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}>
        <User size={14} color={C.textMid} /><span>View Details</span>
      </button>
      <button onClick={() => { onViewDocuments(vendorId); onClose(); }} style={menuItemBase}
        onMouseEnter={e => (e.currentTarget.style.backgroundColor = C.bgSoft)}
        onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}>
        <FolderOpen size={14} color={C.teal} /><span>View Documents</span>
      </button>
      <div style={{ height: '1px', backgroundColor: C.borderLight }} />
      <button onClick={() => { onDelete(vendorId); onClose(); }} style={{ ...menuItemBase, color: C.red }}
        onMouseEnter={e => (e.currentTarget.style.backgroundColor = C.redBg)}
        onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}>
        <Trash2 size={14} color={C.red} /><span>Delete Vendor</span>
      </button>
      <style>{`@keyframes menuFadeIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:translateY(0)}}`}</style>
    </div>
  );
}

const menuItemBase: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: '10px',
  width: '100%', padding: '10px 14px', border: 'none',
  background: 'transparent', fontSize: '13.5px', fontWeight: 500,
  color: C.textMid, cursor: 'pointer', textAlign: 'left', transition: 'background-color 0.12s',
};

// ─────────────────────────────────────────────────────────────────────────────
// VENDOR PARTNERSHIP MODAL  (reused Add + Edit)
// ─────────────────────────────────────────────────────────────────────────────
export interface VendorPartnershipModalProps {
  mode: 'add' | 'edit';
  initialData?: Partial<VendorPartnershipFormData>;
  onClose: () => void;
  onSubmit: (data: VendorPartnershipFormData) => void;
}

export function VendorPartnershipModal({ mode, initialData, onClose, onSubmit }: VendorPartnershipModalProps) {
  const [form, setForm] = useState<VendorPartnershipFormData>({
    entityName: initialData?.entityName ?? '',
    entityType: initialData?.entityType ?? '',
    contractDocuments: initialData?.contractDocuments ?? [],
    net30PaymentTerms: initialData?.net30PaymentTerms ?? false,
    automatedOCR: initialData?.automatedOCR ?? false,
  });
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    setForm(f => ({ ...f, contractDocuments: [...f.contractDocuments, ...Array.from(files)] }));
  };

  return (
    <div onClick={e => e.target === e.currentTarget && onClose()} style={{
      position: 'fixed', inset: 0, zIndex: 200, backgroundColor: 'rgba(0,0,0,0.45)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px',
    }}>
      <div style={{
        width: '100%', maxWidth: '520px', backgroundColor: C.bg, borderRadius: '16px',
        padding: '28px 28px 24px', boxSizing: 'border-box',
        boxShadow: '0 24px 64px rgba(0,0,0,0.18)', animation: 'fadeInUp 0.2s ease',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '22px' }}>
          <h2 style={{ fontSize: '17px', fontWeight: 700, color: C.text, margin: 0 }}>
            {mode === 'add' ? 'Add New Vendor Partnership' : 'Edit Vendor Partnership'}
          </h2>
          <button onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', color: C.textMuted, display: 'flex', padding: '4px', borderRadius: '6px' }}>
            <X size={18} />
          </button>
        </div>
        <div style={{ display: 'flex', gap: '16px', marginBottom: '18px' }}>
          {/* Entity Name */}
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>ENTITY NAME</label>
            <input type="text" value={form.entityName} placeholder="e.g. MedCore Ltd."
              onChange={e => setForm(f => ({ ...f, entityName: e.target.value }))}
              style={inputStyle} onFocus={focusTeal} onBlur={blurGray} />
          </div>
          {/* Entity Type — dropdown, not free text */}
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>ENTITY TYPE</label>
            <select
              value={form.entityType}
              onChange={e => setForm(f => ({ ...f, entityType: e.target.value as VendorType | '' }))}
              onFocus={focusTeal} onBlur={blurGray}
              style={{ ...inputStyle, appearance: 'none', cursor: 'pointer' }}>
              <option value="">Select type...</option>
              {VENDOR_TYPE_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>
        <div style={{ marginBottom: '18px' }}>
          <label style={labelStyle}>CONTRACT DOCUMENTS</label>
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={e => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
            style={{
              border: `1.5px dashed ${dragOver ? C.teal : '#c8d4d4'}`, borderRadius: '10px',
              backgroundColor: dragOver ? C.tealLight : '#fafbfb',
              padding: '28px 20px', display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              gap: '8px', cursor: 'pointer', transition: 'all 0.2s', minHeight: '100px',
            }}
          >
            <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
              <path d="M6 24v4a2 2 0 002 2h20a2 2 0 002-2v-4" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" />
              <path d="M12 14l6-6 6 6M18 8v16" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span style={{ fontSize: '13px', color: C.textMuted, textAlign: 'center' }}>Upload signed MSA, Price Lists, or COIs</span>
            {form.contractDocuments.length > 0 && (
              <div style={{ width: '100%', marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {form.contractDocuments.map((file, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: C.borderLight, borderRadius: '6px', padding: '6px 10px' }}>
                    <span style={{ fontSize: '12px', color: C.textMid, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '80%' }}>{file.name}</span>
                    <button onClick={e => { e.stopPropagation(); setForm(f => ({ ...f, contractDocuments: f.contractDocuments.filter((_, i) => i !== idx) })); }}
                      style={{ border: 'none', background: 'none', cursor: 'pointer', color: C.textMuted, display: 'flex' }}>
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <input ref={fileInputRef} type="file" multiple style={{ display: 'none' }} onChange={e => handleFiles(e.target.files)} />
        </div>
        <div style={{ marginBottom: '24px' }}>
          <label style={{ ...labelStyle, display: 'block', marginBottom: '10px' }}>KEY CONTRACTUAL ITEMS</label>
          {([
            { key: 'net30PaymentTerms' as const, label: 'Net 30 Payment Terms' },
            { key: 'automatedOCR' as const, label: 'Automated OCR Invoice Processing' },
          ] as const).map(({ key, label }) => (
            <label key={key} onClick={() => setForm(f => ({ ...f, [key]: !f[key] }))}
              style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '13.5px', color: C.textMid, marginBottom: '10px' }}>
              <div style={{
                width: '16px', height: '16px', flexShrink: 0, borderRadius: '4px',
                border: `1.5px solid ${form[key] ? C.teal : '#d1d5db'}`,
                backgroundColor: form[key] ? C.teal : C.bg,
                display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s',
              }}>
                {form[key] && <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4l3 3 5-6" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>}
              </div>
              {label}
            </label>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button onClick={onClose} style={{ padding: '10px 24px', borderRadius: '8px', border: `1px solid ${C.border}`, backgroundColor: C.bg, fontSize: '13.5px', fontWeight: 500, color: C.textMid, cursor: 'pointer' }}>Close</button>
          <button onClick={() => onSubmit(form)} style={{ padding: '10px 24px', borderRadius: '8px', border: 'none', backgroundColor: C.teal, fontSize: '13.5px', fontWeight: 600, color: '#fff', cursor: 'pointer' }}
            onMouseEnter={e => (e.currentTarget.style.backgroundColor = C.tealHover)}
            onMouseLeave={e => (e.currentTarget.style.backgroundColor = C.teal)}>Save Changes</button>
        </div>
      </div>
      <style>{`@keyframes fadeInUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}`}</style>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PRODUCT MODAL  — Add & Edit Pricing (reusable)
// ─────────────────────────────────────────────────────────────────────────────
export interface ProductModalProps {
  mode: 'add' | 'edit';
  initial?: VendorProduct;
  onClose: () => void;
  onSubmit: (data: VendorProductFormData) => void;
}

export function ProductModal({ mode, initial, onClose, onSubmit }: ProductModalProps) {
  const [form, setForm] = useState<VendorProductFormData>({
    name: initial?.name ?? '',
    unitPrice: initial?.unitPrice != null ? String(initial.unitPrice) : '',
    supplyCost: initial?.supplyCost != null ? String(initial.supplyCost) : '',
    shipping: initial?.shipping != null ? String(initial.shipping) : '',
    contractTerms: initial?.contractTerms ?? '',
    complianceStatus: initial?.complianceStatus ?? 'Fully Compliant with Clinical Standards',
    lastAudited: initial?.lastAudited ?? '',
  });

  const title = mode === 'add' ? 'Add Product' : 'Edit Pricing';

  return (
    <div onClick={e => e.target === e.currentTarget && onClose()} style={{
      position: 'fixed', inset: 0, zIndex: 300, backgroundColor: 'rgba(0,0,0,0.45)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px',
    }}>
      <div style={{
        width: '100%', maxWidth: '500px', backgroundColor: C.bg, borderRadius: '16px',
        padding: '28px', boxSizing: 'border-box',
        boxShadow: '0 24px 64px rgba(0,0,0,0.18)', animation: 'fadeInUp 0.2s ease',
        maxHeight: '90vh', overflowY: 'auto',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '22px' }}>
          <h2 style={{ fontSize: '17px', fontWeight: 700, color: C.text, margin: 0 }}>{title}</h2>
          <button onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', color: C.textMuted, display: 'flex', padding: '4px', borderRadius: '6px' }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* Product Name — only shown in add mode */}
          {mode === 'add' && (
            <div>
              <label style={labelStyle}>PRODUCT NAME</label>
              <input type="text" value={form.name} placeholder="e.g. Amoxicillin 500mg"
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                style={inputStyle} onFocus={focusTeal} onBlur={blurGray} />
            </div>
          )}

          {/* Pricing row */}
          <div style={{ display: 'flex', gap: '12px' }}>
            {([
              { key: 'unitPrice' as const, label: 'UNIT PRICE', placeholder: '$0.00' },
              { key: 'supplyCost' as const, label: 'SUPPLY COST', placeholder: '$0.00' },
              { key: 'shipping' as const, label: 'SHIPPING', placeholder: '$0.00' },
            ] as const).map(({ key, label, placeholder }) => (
              <div key={key} style={{ flex: 1 }}>
                <label style={labelStyle}>{label}</label>
                <input type="number" min="0" step="0.01" value={form[key]} placeholder={placeholder}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  style={inputStyle} onFocus={focusTeal} onBlur={blurGray} />
              </div>
            ))}
          </div>

          {/* Contract Terms */}
          <div>
            <label style={labelStyle}>CONTRACT TERMS</label>
            <textarea
              value={form.contractTerms}
              placeholder="e.g. Net 30. All pricing subject to quarterly review..."
              rows={3}
              onChange={e => setForm(f => ({ ...f, contractTerms: e.target.value }))}
              onFocus={focusTeal} onBlur={blurGray}
              style={{
                ...inputStyle, resize: 'vertical', fontFamily: 'inherit',
                lineHeight: '1.5', minHeight: '80px',
              }}
            />
          </div>

          {/* Compliance Status */}
          <div>
            <label style={labelStyle}>COMPLIANCE STATUS</label>
            <select value={form.complianceStatus}
              onChange={e => setForm(f => ({ ...f, complianceStatus: e.target.value as ComplianceStatus }))}
              onFocus={focusTeal} onBlur={blurGray}
              style={{ ...inputStyle, appearance: 'none', cursor: 'pointer' }}>
              {(['Fully Compliant with Clinical Standards', 'Partially Compliant', 'Non-Compliant', 'Under Review'] as ComplianceStatus[]).map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Last Audited */}
          <div>
            <label style={labelStyle}>LAST AUDITED</label>
            <input type="text" value={form.lastAudited} placeholder="e.g. March 1, 2024"
              onChange={e => setForm(f => ({ ...f, lastAudited: e.target.value }))}
              style={inputStyle} onFocus={focusTeal} onBlur={blurGray} />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px' }}>
          <button onClick={onClose} style={{ padding: '10px 24px', borderRadius: '8px', border: `1px solid ${C.border}`, backgroundColor: C.bg, fontSize: '13.5px', fontWeight: 500, color: C.textMid, cursor: 'pointer' }}>Cancel</button>
          <button onClick={() => onSubmit(form)} style={{ padding: '10px 24px', borderRadius: '8px', border: 'none', backgroundColor: C.teal, fontSize: '13.5px', fontWeight: 600, color: '#fff', cursor: 'pointer' }}
            onMouseEnter={e => (e.currentTarget.style.backgroundColor = C.tealHover)}
            onMouseLeave={e => (e.currentTarget.style.backgroundColor = C.teal)}>Save Product</button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CONFIRM DELETE MODAL
// ─────────────────────────────────────────────────────────────────────────────
function ConfirmDeleteModal({ productName, onCancel, onConfirm }: {
  productName: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div onClick={e => e.target === e.currentTarget && onCancel()} style={{
      position: 'fixed', inset: 0, zIndex: 400, backgroundColor: 'rgba(0,0,0,0.45)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px',
    }}>
      <div style={{
        width: '100%', maxWidth: '420px', backgroundColor: C.bg, borderRadius: '16px',
        padding: '28px', boxSizing: 'border-box',
        boxShadow: '0 24px 64px rgba(0,0,0,0.18)', animation: 'fadeInUp 0.2s ease',
      }}>
        {/* Icon */}
        <div style={{
          width: '48px', height: '48px', borderRadius: '12px',
          backgroundColor: C.redBg, border: `1px solid ${C.redBorder}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: '18px',
        }}>
          <Trash2 size={22} color={C.red} />
        </div>

        <h2 style={{ fontSize: '17px', fontWeight: 700, color: C.text, margin: '0 0 8px' }}>
          Remove Product
        </h2>
        <p style={{ fontSize: '13.5px', color: C.textSub, margin: '0 0 24px', lineHeight: 1.6 }}>
          Are you sure you want to delete{' '}
          <span style={{ fontWeight: 600, color: C.textMid }}>&quot;{productName}&quot;</span>?
          This action cannot be undone and may affect associated clinical records.
        </p>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button onClick={onCancel} style={{
            padding: '10px 24px', borderRadius: '8px', border: `1px solid ${C.border}`,
            backgroundColor: C.bg, fontSize: '13.5px', fontWeight: 500, color: C.textMid, cursor: 'pointer',
          }}>Cancel</button>
          <button onClick={onConfirm} style={{
            padding: '10px 24px', borderRadius: '8px', border: 'none',
            backgroundColor: C.red, fontSize: '13.5px', fontWeight: 600, color: '#fff', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: '7px', transition: 'background-color 0.15s',
          }}
            onMouseEnter={e => (e.currentTarget.style.backgroundColor = C.redHover)}
            onMouseLeave={e => (e.currentTarget.style.backgroundColor = C.red)}>
            <Trash2 size={14} /> Remove Product
          </button>
        </div>
      </div>
    </div>
  );
}

function DocumentsModal({
  vendorName,
  documents,
  loading,
  onClose,
}: {
  vendorName: string;
  documents: string[];
  loading: boolean;
  onClose: () => void;
}) {
  return (
    <div
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 320,
        backgroundColor: 'rgba(0,0,0,0.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '560px',
          backgroundColor: C.bg,
          borderRadius: '16px',
          padding: '28px',
          boxSizing: 'border-box',
          boxShadow: '0 24px 64px rgba(0,0,0,0.18)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div>
            <h2 style={{ fontSize: '17px', fontWeight: 700, color: C.text, margin: 0 }}>Vendor Documents</h2>
            <p style={{ fontSize: '13px', color: C.textSub, margin: '6px 0 0' }}>{vendorName || 'Vendor'}</p>
          </div>
          <button onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', color: C.textMuted, display: 'flex', padding: '4px', borderRadius: '6px' }}>
            <X size={18} />
          </button>
        </div>

        {loading ? (
          <p style={{ fontSize: '13.5px', color: C.textSub, margin: 0 }}>Loading documents...</p>
        ) : documents.length === 0 ? (
          <p style={{ fontSize: '13.5px', color: C.textSub, margin: 0 }}>No documents available.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {documents.map((documentUrl, index) => (
              <a
                key={documentUrl}
                href={documentUrl}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  border: `1px solid ${C.border}`,
                  borderRadius: '10px',
                  padding: '12px 14px',
                  color: C.teal,
                  textDecoration: 'none',
                  fontSize: '13.5px',
                  fontWeight: 600,
                }}
              >
                <span style={{ color: C.textMid }}>{`Document ${index + 1}`}</span>
                <span>Open</span>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PRODUCT DETAIL PAGE
// ─────────────────────────────────────────────────────────────────────────────
interface ProductDetailPageProps {
  product: VendorProduct;
  vendorName: string;
  onBack: () => void;
  onUpdate: (updated: VendorProduct) => Promise<void> | void;
  onDelete: (productId: string) => Promise<void> | void;
}

function ProductDetailPage({ product: initialProduct, vendorName, onBack, onUpdate, onDelete }: ProductDetailPageProps) {
  const [product, setProduct] = useState<VendorProduct>(initialProduct);
  const [showEditPricing, setShowEdit] = useState(false);
  const [showDeleteConfirm, setShowDel] = useState(false);

  const handleEditSubmit = async (data: VendorProductFormData) => {
    const updated: VendorProduct = {
      ...product,
      unitPrice: parseFloat(data.unitPrice) || product.unitPrice,
      supplyCost: parseFloat(data.supplyCost) || product.supplyCost,
      shipping: parseFloat(data.shipping) || product.shipping,
      contractTerms: data.contractTerms || product.contractTerms,
      complianceStatus: data.complianceStatus,
      lastAudited: data.lastAudited || product.lastAudited,
    };
    setProduct(updated);
    await onUpdate(updated);
    setShowEdit(false);
  };

  const handleConfirmDelete = async () => {
    await onDelete(product.id);
    // onBack called by parent after delete
  };

  const fmt = (n: number) => `$${n.toFixed(2)}`;
  const margin = product.unitPrice - product.supplyCost - product.shipping;
  const cc = complianceColors[product.complianceStatus];

  const statCards = [
    { label: 'Unit Price', value: fmt(product.unitPrice), sub: 'Current Contract Rate', valueColor: C.text },
    { label: 'Supply Cost', value: fmt(product.supplyCost), sub: 'Internal Procurement Cost', valueColor: C.text },
    { label: 'Shipping Fee', value: fmt(product.shipping), sub: 'Per Standard Delivery', valueColor: C.text },
    { label: 'Margin', value: fmt(margin), sub: 'Gross Profit per Unit', valueColor: margin >= 0 ? C.margin : C.red },
  ];

  return (
    <>
      {/* Edit Pricing Modal */}
      {showEditPricing && (
        <ProductModal
          mode="edit"
          initial={product}
          onClose={() => setShowEdit(false)}
          onSubmit={handleEditSubmit}
        />
      )}

      {/* Confirm Delete Modal */}
      {showDeleteConfirm && (
        <ConfirmDeleteModal
          productName={product.name}
          onCancel={() => setShowDel(false)}
          onConfirm={handleConfirmDelete}
        />
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>

        {/* ── Page Header ── */}
        <div>
          {/* Back */}
          <button onClick={onBack} style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            border: 'none', background: 'none', cursor: 'pointer',
            fontSize: '13.5px', color: C.textSub, padding: '0 0 14px 0', transition: 'color 0.15s',
          }}
            onMouseEnter={e => (e.currentTarget.style.color = C.text)}
            onMouseLeave={e => (e.currentTarget.style.color = C.textSub)}>
            <ArrowLeft size={15} /> Back
          </button>

          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
            {/* Left */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <h1 style={{ fontSize: '22px', fontWeight: 700, color: C.text, margin: 0 }}>
                  {product.name}
                </h1>
                {/* SKU pill */}
                <span style={{
                  fontSize: '12px', fontWeight: 500,
                  color: C.teal, backgroundColor: C.tealLight,
                  padding: '3px 12px', borderRadius: '20px', whiteSpace: 'nowrap',
                }}>
                  Product SKU: {product.sku}
                </span>
              </div>
              <p style={{ fontSize: '13.5px', color: C.textSub, margin: '6px 0 0' }}>
                Managed under {vendorName} contract.
              </p>
            </div>

            {/* Right: Edit Pricing + Remove Product */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
              <button onClick={() => setShowEdit(true)} style={{
                display: 'flex', alignItems: 'center', gap: '7px',
                padding: '10px 20px', borderRadius: '8px',
                border: `1px solid ${C.border}`, backgroundColor: C.bg,
                fontSize: '13.5px', fontWeight: 500, color: C.textMid,
                cursor: 'pointer', whiteSpace: 'nowrap', transition: 'border-color 0.15s',
              }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = '#d1d5db')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = C.border)}>
                <Pencil size={14} color={C.textSub} /> Edit Pricing
              </button>

              <button onClick={() => setShowDel(true)} style={{
                display: 'flex', alignItems: 'center', gap: '7px',
                padding: '10px 20px', borderRadius: '8px',
                border: 'none', backgroundColor: C.red,
                fontSize: '13.5px', fontWeight: 600, color: '#fff',
                cursor: 'pointer', whiteSpace: 'nowrap', transition: 'background-color 0.15s',
              }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = C.redHover)}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = C.red)}>
                <Trash2 size={14} /> Remove Product
              </button>
            </div>
          </div>
        </div>

        {/* ── Stat Cards Row ── */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '16px',
        }} className="product-stats-grid">
          {statCards.map((card, i) => (
            <div key={i} style={{
              backgroundColor: C.bg, border: `1px solid ${C.border}`,
              borderRadius: '12px', padding: '22px 24px',
              display: 'flex', flexDirection: 'column', gap: '6px',
            }}>
              <span style={{ fontSize: '13px', color: C.textSub, fontWeight: 400 }}>{card.label}</span>
              <span style={{ fontSize: '28px', fontWeight: 700, color: card.valueColor, lineHeight: 1.1 }}>
                {card.value}
              </span>
              <span style={{ fontSize: '12px', color: C.textMuted }}>{card.sub}</span>
            </div>
          ))}
        </div>

        {/* ── Contract Terms & Compliance ── */}
        <div style={{
          backgroundColor: C.bg, border: `1px solid ${C.border}`,
          borderRadius: '12px', padding: '28px 28px 32px',
        }}>
          <h2 style={{ fontSize: '16px', fontWeight: 700, color: C.text, margin: '0 0 20px' }}>
            Contract Terms &amp; Compliance
          </h2>
          <div style={{ height: '1px', backgroundColor: C.borderLight, marginBottom: '28px' }} />

          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px',
          }} className="contract-grid">
            {/* Terms of Service */}
            <div>
              <h3 style={{ fontSize: '14px', fontWeight: 600, color: C.text, margin: '0 0 12px' }}>
                Terms of Service
              </h3>
              <p style={{ fontSize: '13.5px', color: C.textSub, lineHeight: 1.7, margin: 0 }}>
                {product.contractTerms || '—'}
              </p>
            </div>

            {/* Compliance Status */}
            <div>
              <h3 style={{ fontSize: '14px', fontWeight: 600, color: C.text, margin: '0 0 12px' }}>
                Compliance Status
              </h3>
              {/* Badge with shield icon */}
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: '7px',
                backgroundColor: cc.bg, padding: '6px 14px',
                borderRadius: '8px', marginBottom: '10px',
              }}>
                <ShieldCheck size={15} color={cc.color} />
                <span style={{ fontSize: '13px', fontWeight: 600, color: cc.color }}>
                  {product.complianceStatus}
                </span>
              </div>
              {product.lastAudited && (
                <p style={{ fontSize: '13px', color: C.textSub, margin: 0 }}>
                  Last audited: {product.lastAudited}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .product-stats-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 560px) {
          .product-stats-grid { grid-template-columns: 1fr !important; }
          .contract-grid      { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// VENDOR DETAIL PAGE
// ─────────────────────────────────────────────────────────────────────────────
interface VendorDetailPageProps {
  vendor: Vendor;
  onBack: () => void;
  onUpdate: (updated: Vendor) => void;
  role?: VendorsRole;
}

function VendorDetailPage({ vendor: initialVendor, onBack, onUpdate, role }: VendorDetailPageProps) {
  const { pushAuditEvent, pushApproval } = useDashboard();
  const { showToast } = useToast();
  const actorLabel = role === 'super_admin' ? 'Super Admin' : role === 'admin' ? 'Admin' : 'User';

  const [vendor, setVendor] = useState<Vendor>(initialVendor);
  const [showEditVendor, setShowEdit] = useState(false);
  const [productModal, setProductModal] = useState<{ open: boolean }>({ open: false });
  const [activeProductId, setActiveProductId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [documentsOpen, setDocumentsOpen] = useState(false);
  const [documentsLoading, setDocumentsLoading] = useState(false);
  const [documents, setDocuments] = useState<string[]>(initialVendor.contractDocuments || []);

  const pushUpdate = (updated: Vendor) => { setVendor(updated); onUpdate(updated); };

  useEffect(() => {
    setVendor(initialVendor);
    setDocuments(initialVendor.contractDocuments || []);
  }, [initialVendor]);

  // ── If a product is open, show its detail page ──
  const activeProduct = activeProductId ? vendor.products.find(p => p.id === activeProductId) ?? null : null;

  if (activeProduct) {
    return (
        <ProductDetailPage
          product={activeProduct}
          vendorName={vendor.name}
          onBack={() => setActiveProductId(null)}
          onUpdate={async updatedProduct => {
            try {
              await updateVendorProductRequest(vendor.id, updatedProduct.id, {
                unitPrice: String(updatedProduct.unitPrice),
                supplyCost: String(updatedProduct.supplyCost),
                shipping: String(updatedProduct.shipping),
                contractTerms: updatedProduct.contractTerms,
                complianceStatus: updatedProduct.complianceStatus,
                lastAudited: updatedProduct.lastAudited,
              });
              const refreshedVendor = await getVendorById(vendor.id);
              pushUpdate(refreshedVendor);
              pushAuditEvent({
                id: `audit-prod-edit-${updatedProduct.id}-${Date.now()}`,
                category: 'Vendors',
                title: 'Product Pricing Updated',
                description: `${updatedProduct.name} pricing or terms updated by ${actorLabel}.`,
                timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
                performedBy: actorLabel,
              });
              pushApproval({
                title: `Update Product: ${updatedProduct.name}`,
                requester: actorLabel,
                date: new Date().toISOString().slice(0, 10),
                description: `Pricing or terms modified for ${updatedProduct.name} at ${vendor.name}. Requires Super Admin review.`,
                amount: `$${updatedProduct.unitPrice.toFixed(2)}`,
                vendor: vendor.name,
                invoiceRef: `prod-edit-${updatedProduct.id}-${Date.now()}`,
                documentDate: new Date().toISOString().slice(0, 10),
                totalAmount: `USD${updatedProduct.unitPrice.toFixed(2)}`,
                clinicLocation: vendor.location || 'N/A',
              });
              showToast('Product updated successfully.', 'success');
            } catch (error) {
              showToast(error instanceof Error ? error.message : 'Failed to update product.', 'error');
            }
          }}
          onDelete={async productId => {
            try {
              await deleteVendorProductRequest(vendor.id, productId);
              const refreshedVendor = await getVendorById(vendor.id);
              pushUpdate(refreshedVendor);
              pushAuditEvent({
                id: `audit-prod-del-${productId}-${Date.now()}`,
                category: 'Vendors',
                title: 'Product Removed',
                description: `${activeProduct.name} removed from ${vendor.name} catalog by ${actorLabel}.`,
                timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
                performedBy: actorLabel,
              });
              pushApproval({
                title: `Product Removal: ${activeProduct.name}`,
                requester: actorLabel,
                date: new Date().toISOString().slice(0, 10),
                description: `Product ${activeProduct.name} removed from ${vendor.name} contracted catalog. Requires Super Admin sign-off.`,
                amount: 'N/A',
                vendor: vendor.name,
                invoiceRef: `prod-del-${productId}-${Date.now()}`,
                documentDate: new Date().toISOString().slice(0, 10),
                totalAmount: 'N/A',
                clinicLocation: vendor.location || 'N/A',
              });
              setActiveProductId(null);
              showToast('Product deleted successfully.', 'success');
            } catch (error) {
              showToast(error instanceof Error ? error.message : 'Failed to delete product.', 'error');
            }
          }}
        />
      );
  }

  const handleEditVendor = async (data: VendorPartnershipFormData) => {
    try {
      const updatedVendor = await updateVendorRequest(vendor.id, {
        vendorName: data.entityName || vendor.name,
        vendorType: data.entityType || vendor.type,
        contractDocuments: data.contractDocuments,
        net30PaymentTerms: data.net30PaymentTerms,
        automatedOCR: data.automatedOCR,
      });
      pushUpdate(updatedVendor);
      setDocuments(updatedVendor.contractDocuments || []);
      pushAuditEvent({
        id: `audit-vendor-edit-${vendor.id}-${Date.now()}`,
        category: 'Vendors',
        title: 'Vendor Settings Updated',
        description: `Partnership details modified for ${vendor.name} by ${actorLabel}.`,
        timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
        performedBy: actorLabel,
      });
      pushApproval({
        title: `Vendor Update: ${updatedVendor.name || vendor.name}`,
        requester: actorLabel,
        date: new Date().toISOString().slice(0, 10),
        description: `Partnership details modified for ${updatedVendor.name || vendor.name}. Requires Super Admin review.`,
        amount: 'N/A',
        vendor: updatedVendor.name || vendor.name,
        invoiceRef: `vendor-edit-${vendor.id}-${Date.now()}`,
        documentDate: new Date().toISOString().slice(0, 10),
        totalAmount: 'N/A',
        clinicLocation: updatedVendor.location || 'N/A',
      });
      setShowEdit(false);
      showToast('Vendor updated successfully.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to update vendor.', 'error');
    }
  };

  const handleAddProduct = async (data: VendorProductFormData) => {
    try {
      const newProduct = await createVendorProduct(vendor.id, {
        name: data.name,
        unitPrice: data.unitPrice,
        supplyCost: data.supplyCost,
        shipping: data.shipping,
        contractTerms: data.contractTerms,
        complianceStatus: data.complianceStatus,
        lastAudited: data.lastAudited,
        sku: `P${vendor.products.length + 1}`,
      });
      const refreshedVendor = await getVendorById(vendor.id);
      pushUpdate(refreshedVendor);
      pushAuditEvent({
        id: `audit-prod-add-${newProduct.id}`,
        category: 'Vendors',
        title: 'Product Added',
        description: `${newProduct.name} added to ${vendor.name} catalog by ${actorLabel}.`,
        timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
        performedBy: actorLabel,
      });
      pushApproval({
        title: `New Product: ${newProduct.name}`,
        requester: actorLabel,
        date: new Date().toISOString().slice(0, 10),
        description: `New contracted product ${newProduct.name} added to ${vendor.name}. Super Admin sign-off required.`,
        amount: `$${newProduct.unitPrice.toFixed(2)}`,
        vendor: vendor.name,
        invoiceRef: `prod-add-${newProduct.id}`,
        documentDate: new Date().toISOString().slice(0, 10),
        totalAmount: `USD${newProduct.unitPrice.toFixed(2)}`,
        clinicLocation: vendor.location || 'N/A',
      });
      setProductModal({ open: false });
      setActiveProductId(newProduct.id);
      showToast('Product added successfully.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to add product.', 'error');
    }
  };

  const handleDeleteProductFromTable = async (productId: string) => {
    const prod = vendor.products.find(p => p.id === productId);
    try {
      await deleteVendorProductRequest(vendor.id, productId);
      const refreshedVendor = await getVendorById(vendor.id);
      pushUpdate(refreshedVendor);
      if (prod) {
        pushAuditEvent({
          id: `audit-prod-del-${prod.id}-${Date.now()}`,
          category: 'Vendors',
          title: 'Product Removed',
          description: `${prod.name} removed from ${vendor.name} catalog by ${actorLabel}.`,
          timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
          performedBy: actorLabel,
        });
        pushApproval({
          title: `Product Removal: ${prod.name}`,
          requester: actorLabel,
          date: new Date().toISOString().slice(0, 10),
          description: `Product ${prod.name} removed from ${vendor.name} contracted catalog. Requires Super Admin sign-off.`,
          amount: 'N/A',
          vendor: vendor.name,
          invoiceRef: `prod-del-${prod.id}-${Date.now()}`,
          documentDate: new Date().toISOString().slice(0, 10),
          totalAmount: 'N/A',
          clinicLocation: vendor.location || 'N/A',
        });
      }
      showToast('Product deleted successfully.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to delete product.', 'error');
    }
  };

  const fmt = (n: number) => `$${n.toFixed(2)}`;
  const handleViewDocuments = async () => {
    setDocumentsOpen(true);
    setDocumentsLoading(true);

    try {
      const vendorDocuments = await getVendorDocuments(vendor.id);
      setDocuments(vendorDocuments);
    } catch (error) {
      setDocuments([]);
      showToast(error instanceof Error ? error.message : 'Failed to load vendor documents.', 'error');
    } finally {
      setDocumentsLoading(false);
    }
  };

  return (
    <>
      {documentsOpen && (
        <DocumentsModal
          vendorName={vendor.name}
          documents={documents}
          loading={documentsLoading}
          onClose={() => setDocumentsOpen(false)}
        />
      )}
      {showEditVendor && (
        <VendorPartnershipModal
          mode="edit"
          initialData={{ entityName: vendor.name, entityType: vendor.type, net30PaymentTerms: vendor.paymentTerms === 'Net 30', automatedOCR: vendor.ocrEnabled }}
          onClose={() => setShowEdit(false)}
          onSubmit={handleEditVendor}
        />
      )}
      {productModal.open && (
        <ProductModal
          mode="add"
          onClose={() => setProductModal({ open: false })}
          onSubmit={handleAddProduct}
        />
      )}
      {confirmDeleteId && (() => {
        const prod = vendor.products.find(p => p.id === confirmDeleteId);
        return prod ? (
          <ConfirmDeleteModal
            productName={prod.name}
            onCancel={() => setConfirmDeleteId(null)}
            onConfirm={() => {
              handleDeleteProductFromTable(confirmDeleteId);
              setConfirmDeleteId(null);
            }}
          />
        ) : null;
      })()}

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {/* Page Header */}
        <div style={{ marginBottom: '28px' }}>
          <button onClick={onBack} style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            border: 'none', background: 'none', cursor: 'pointer',
            fontSize: '13.5px', color: C.textSub, padding: '0 0 14px 0', transition: 'color 0.15s',
          }}
            onMouseEnter={e => (e.currentTarget.style.color = C.text)}
            onMouseLeave={e => (e.currentTarget.style.color = C.textSub)}>
            <ArrowLeft size={15} /> Back
          </button>

          <div className="vendor-detail-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '20px' }}>
            <div className="vendor-detail-info">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '8px' }}>
                <h1 style={{ fontSize: '22px', fontWeight: 700, color: C.text, margin: 0 }}>{vendor.name}</h1>
                <StatusBadge status={vendor.status} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px 20px', flexWrap: 'wrap' }}>
                {[
                  { icon: <MapPin size={13} color={C.textMuted} />, text: vendor.location, label: 'Location' },
                  { icon: <Mail size={13} color={C.textMuted} />, text: vendor.contact, label: 'Contact' },
                  { icon: <Phone size={13} color={C.textMuted} />, text: vendor.phone, label: 'Phone' },
                  { icon: <Calendar size={13} color={C.textMuted} />, text: vendor.contractEnd !== '—' && vendor.contractEnd ? `Contract Ends: ${vendor.contractEnd}` : '', label: 'Contract' },
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    {item.icon}
                    <span style={{ fontSize: '13px', color: item.text ? C.textSub : C.textMuted }}>
                      {item.text || '—'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="vendor-detail-actions" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {/* View Documents */}
              <button
                onClick={handleViewDocuments}
                style={{
                  display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 18px', borderRadius: '8px',
                  border: `1px solid ${C.tealBorder}`, backgroundColor: C.tealLight,
                  fontSize: '13.5px', fontWeight: 500, color: C.teal, cursor: 'pointer', whiteSpace: 'nowrap',
                }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#d0f0f0')}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = C.tealLight)}
              >
                <FolderOpen size={14} /> View Documents
              </button>
              <button onClick={() => setShowEdit(true)} style={{
                display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 20px', borderRadius: '8px',
                border: `1px solid ${C.border}`, backgroundColor: C.bg, fontSize: '13.5px', fontWeight: 500, color: C.textMid, cursor: 'pointer', whiteSpace: 'nowrap',
              }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = '#d1d5db')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = C.border)}>
                <Pencil size={14} color={C.textSub} /> Edit Vendor
              </button>
              <button onClick={() => setProductModal({ open: true })} style={{
                display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 20px', borderRadius: '8px',
                border: 'none', backgroundColor: C.teal, fontSize: '13.5px', fontWeight: 600, color: '#fff', cursor: 'pointer', whiteSpace: 'nowrap',
              }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = C.tealHover)}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = C.teal)}>
                <Plus size={15} strokeWidth={2.5} /> Add Product
              </button>
            </div>
          </div>
        </div>

        {/* Body */}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 300px', gap: '20px', alignItems: 'start' }} className="vendor-detail-grid">
          {/* Products table */}
          <div style={{ backgroundColor: C.bg, border: `1px solid ${C.border}`, borderRadius: '12px', overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px 16px' }}>
              <h2 style={{ fontSize: '15px', fontWeight: 700, color: C.text, margin: 0 }}>Products &amp; Contracted Pricing</h2>
              <span style={{ fontSize: '13px', color: C.textMuted }}>{vendor.products.length} {vendor.products.length === 1 ? 'Item' : 'Items'}</span>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '400px' }}>
                <thead>
                  <tr style={{ borderTop: `1px solid ${C.borderLight}`, borderBottom: `1px solid ${C.borderLight}` }}>
                    {['Reported Amount', 'Unit Price', 'Supply Cost', 'Shipping', 'Action'].map((h, i) => (
                      <th key={i} style={{ padding: '12px 24px', textAlign: 'left', fontSize: '13px', fontWeight: 400, color: C.textMuted, whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {vendor.products.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ padding: '40px 24px', textAlign: 'center' }}>
                        <p style={{ fontSize: '14px', fontWeight: 600, color: C.text, margin: '0 0 4px' }}>No products yet</p>
                        <p style={{ fontSize: '13px', color: C.textMuted, margin: 0 }}>Click &quot;+ Add Product&quot; to add contracted pricing.</p>
                      </td>
                    </tr>
                  ) : vendor.products.map((product, idx) => (
                    <tr key={product.id}
                      style={{ borderBottom: idx < vendor.products.length - 1 ? `1px solid ${C.borderLight}` : 'none', transition: 'background-color 0.12s', cursor: 'pointer' }}
                      onMouseEnter={e => (e.currentTarget.style.backgroundColor = C.bgSoft)}
                      onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
                    >
                      {/* Clickable name cell → opens product detail */}
                      <td style={{ padding: '16px 24px' }}>
                        <button onClick={() => setActiveProductId(product.id)} style={{
                          background: 'none', border: 'none', cursor: 'pointer', padding: 0,
                          fontSize: '13.5px', color: C.teal, fontWeight: 600, textAlign: 'left',
                          textDecoration: 'none', transition: 'color 0.15s',
                        }}
                          onMouseEnter={e => (e.currentTarget.style.color = C.tealHover)}
                          onMouseLeave={e => (e.currentTarget.style.color = C.teal)}>
                          {product.name}
                        </button>
                      </td>
                      <td style={{ padding: '16px 24px', fontSize: '13.5px', color: C.textMid }}>{fmt(product.unitPrice)}</td>
                      <td style={{ padding: '16px 24px', fontSize: '13.5px', color: C.textMid }}>{fmt(product.supplyCost)}</td>
                      <td style={{ padding: '16px 24px', fontSize: '13.5px', color: C.textMid }}>{fmt(product.shipping)}</td>
                      <td style={{ padding: '16px 24px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <button onClick={() => setActiveProductId(product.id)} title="View product"
                            style={{ border: 'none', background: 'none', cursor: 'pointer', color: C.textMuted, display: 'flex', padding: '4px', borderRadius: '6px', transition: 'color 0.15s' }}
                            onMouseEnter={e => (e.currentTarget.style.color = C.teal)}
                            onMouseLeave={e => (e.currentTarget.style.color = C.textMuted)}>
                            <Pencil size={15} />
                          </button>
                          <button onClick={() => setConfirmDeleteId(product.id)} title="Delete product"
                            style={{ border: 'none', background: 'none', cursor: 'pointer', color: C.textMuted, display: 'flex', padding: '4px', borderRadius: '6px', transition: 'color 0.15s' }}
                            onMouseEnter={e => (e.currentTarget.style.color = C.red)}
                            onMouseLeave={e => (e.currentTarget.style.color = C.textMuted)}>
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Contract Summary */}
          <div style={{ backgroundColor: C.bg, border: `1px solid ${C.border}`, borderRadius: '12px', padding: '24px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: C.text, margin: '0 0 16px' }}>Contract Summary</h3>
            {[
              { label: 'Active Contracts', value: <span style={{ fontSize: '14px', fontWeight: 600, color: C.text }}>{vendor.activeContracts}</span> },
              { label: 'Payment Terms', value: <span style={{ fontSize: '14px', fontWeight: 600, color: C.text }}>{vendor.paymentTerms}</span> },
              {
                label: 'OCR Enabled',
                value: (
                  <span style={{ fontSize: '12.5px', fontWeight: 600, padding: '3px 12px', borderRadius: '20px', backgroundColor: vendor.ocrEnabled ? '#e6f7f2' : C.borderLight, color: vendor.ocrEnabled ? '#0d9e6e' : C.textMuted }}>
                    {vendor.ocrEnabled ? 'Yes' : 'No'}
                  </span>
                ),
              },
            ].map((row, i, arr) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: i < arr.length - 1 ? `1px solid ${C.borderLight}` : 'none' }}>
                <span style={{ fontSize: '13.5px', color: C.textSub }}>{row.label}</span>
                {row.value}
              </div>
            ))}
          </div>
        </div>
      </div>
      <style>{`
        @media (max-width: 850px) {
          .vendor-detail-header { flex-direction: column !important; align-items: stretch !important; }
          .vendor-detail-actions { flex-wrap: wrap !important; justify-content: flex-start !important; margin-top: 4px; }
        }
        @media (max-width: 768px) {
          .vendor-detail-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>

    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN VENDORS VIEW
// ─────────────────────────────────────────────────────────────────────────────
interface VendorsViewProps {
  role: VendorsRole;
  vendorUpdates?: SharedVendorUpdate[];
  onVendorUpdateApplied?: (vendorId: string) => void;
}

export default function VendorsView({ role, vendorUpdates = [], onVendorUpdateApplied }: VendorsViewProps) {
    const { setVendors: setContextVendors, vendors: contextVendors, pushAuditEvent, pushApproval } = useDashboard();
    const { showToast } = useToast();
  const actorLabel = role === 'super_admin' ? 'Super Admin' : role === 'admin' ? 'Admin' : 'User';
  const [isLoadingVendors, setIsLoadingVendors] = useState(false);
  const [hasLoadedVendors, setHasLoadedVendors] = useState(false);


  // ── Seed INITIAL_VENDORS into context on first mount ──
  // This ensures ReconciliationView always sees vendors even on fresh load.
  useEffect(() => {
    let isMounted = true;

    const loadVendors = async () => {
      setIsLoadingVendors(true);

      try {
        const vendorList = await getVendors();
        if (!isMounted) return;
        setContextVendors(vendorList as ContextVendor[]);
      } catch (error) {
        if (!isMounted) return;
        setContextVendors([]);
        showToast(error instanceof Error ? error.message : 'Failed to load vendors.', 'error');
      } finally {
        if (isMounted) {
          setIsLoadingVendors(false);
          setHasLoadedVendors(true);
        }
      }
    };

    void loadVendors();

    return () => {
      isMounted = false;
    };
  }, [setContextVendors, showToast]);

  // ── Derive local vendor list from context (single source of truth) ──
  const vendors: Vendor[] = contextVendors as Vendor[];

  const setVendors = (updater: Vendor[] | ((prev: Vendor[]) => Vendor[])) => {
    setContextVendors(prev => {
      const resolved = typeof updater === 'function'
        ? updater(prev as Vendor[])
        : updater;
      return resolved as ContextVendor[];
    });
  };

  const [search, setSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [currentPage, setPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [documentsOpen, setDocumentsOpen] = useState(false);
  const [documentsLoading, setDocumentsLoading] = useState(false);
  const [documents, setDocuments] = useState<string[]>([]);
  const [documentsVendorName, setDocumentsVendorName] = useState('');
  const [menuPosition, setMenuPosition] = useState<{ x: number; y: number; direction: 'up' | 'down' }>({
    x: 0,
    y: 0,
    direction: 'down',
  });
  const [detailVendorId, setDetailId] = useState<string | null>(null);

  // ── Apply OCR vendor updates ──
  useEffect(() => {
    if (vendorUpdates.length === 0) return;
    vendorUpdates.forEach(update => {
      setVendors(prev => prev.map(v =>
        v.id === update.vendorId
          ? {
            ...v,
            lastInvoice: update.lastInvoice,
            priceVariance: update.priceVariance,
            confidence: update.confidence,
            status: update.status as VendorStatus,
            // Apply extracted info if present
            ...(update.location && { location: update.location }),
            ...(update.contact && { contact: update.contact }),
            ...(update.phone && { phone: update.phone }),
            ...(update.contractEnd && { contractEnd: update.contractEnd }),
          }
          : v
      ));
      onVendorUpdateApplied?.(update.vendorId);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vendorUpdates]);
  const detailVendor = detailVendorId ? vendors.find(v => v.id === detailVendorId) ?? null : null;

  if (detailVendor) {
    return (
      <VendorDetailPage
        vendor={detailVendor}
        onBack={() => setDetailId(null)}
        onUpdate={updated => setVendors(prev => prev.map(v => v.id === updated.id ? updated : v))}
        role={role}
      />
    );
  }

  const filtered = vendors.filter(v => {
    if (!search) return true;
    const q = search.toLowerCase();
    return v.name.toLowerCase().includes(q) || v.type.toLowerCase().includes(q) ||
      v.location.toLowerCase().includes(q) || v.status.toLowerCase().includes(q);
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = filtered.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter(p => p === 1 || p === totalPages || Math.abs(p - safePage) <= 1);

  const handleViewDocumentsFromList = async (vendorId: string) => {
    const vendor = vendors.find(v => v.id === vendorId);
    setDocumentsVendorName(vendor?.name || 'Vendor');
    setDocumentsOpen(true);
    setDocumentsLoading(true);

    try {
      const vendorDocuments = await getVendorDocuments(vendorId);
      setDocuments(vendorDocuments);
    } catch (error) {
      setDocuments([]);
      showToast(error instanceof Error ? error.message : 'Failed to load vendor documents.', 'error');
    } finally {
      setDocumentsLoading(false);
    }
  };

  const handleAddVendor = async (data: VendorPartnershipFormData) => {
    if (!data.entityName.trim()) {
      showToast('Vendor name is required.', 'error');
      return;
    }
    try {
      const newVendor = await createVendor({
        vendorName: data.entityName.trim(),
        vendorType: data.entityType || 'Supplier',
        contractDocuments: data.contractDocuments,
        net30PaymentTerms: data.net30PaymentTerms,
        automatedOCR: data.automatedOCR,
      });
      setVendors(prev => [newVendor, ...prev]);
      setShowAddModal(false);
      pushAuditEvent({
        id: `audit-vendor-add-${newVendor.id}`,
        category: 'Vendors',
        title: 'Vendor Added',
        description: `${newVendor.name} (${newVendor.vendorCode}) added as a new ${newVendor.type} partner by ${actorLabel}.`,
        timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
        performedBy: actorLabel,
      });
      pushApproval({
        title: `New Vendor: ${newVendor.name}`,
        requester: actorLabel,
        date: new Date().toISOString().slice(0, 10),
        description: `New ${newVendor.type} partnership with ${newVendor.name} (${newVendor.vendorCode}) requires Super Admin sign-off.`,
        amount: 'N/A',
        vendor: newVendor.name,
        invoiceRef: `vendor-add-${newVendor.id}`,
        documentDate: new Date().toISOString().slice(0, 10),
        totalAmount: 'N/A',
        clinicLocation: newVendor.location || 'N/A',
      });
      showToast('Vendor created successfully.', 'success');
      return;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to create vendor.', 'error');
      return;
    }
    const nv: Vendor = {
      id: crypto.randomUUID(),
      name: data.entityName.trim(),
      vendorCode: `V-${String(vendors.length + 1).padStart(3, '0')}`,
      type: (data.entityType as VendorType) || 'Supplier',
      contact: '', phone: '', location: '', status: 'Pending',
      contractEnd: '—',
      lastInvoice: '',        // empty → shows Pending label
      priceVariance: '',      // empty → shows Pending label
      confidence: 0,          // 0     → shows Pending label
      initials: data.entityName.trim().slice(0, 2).toUpperCase(),
      avatarColor: AVATAR_COLORS[vendors.length % AVATAR_COLORS.length],
      activeContracts: 0,
      paymentTerms: data.net30PaymentTerms ? 'Net 30' : '—',
      ocrEnabled: data.automatedOCR,
      products: [],
      // Note: data.contractDocuments are ready for upload to backend
      // TODO: upload to /api/vendors/{id}/contracts when backend is ready
    };
    setVendors(prev => [nv, ...prev]);
    setShowAddModal(false);
    // Push audit event
    pushAuditEvent({
      id: `audit-vendor-add-${nv.id}`,
      category: 'Vendors',
      title: 'Vendor Added',
      description: `${nv.name} (${nv.vendorCode}) added as a new ${nv.type} partner by ${actorLabel}.`,
      timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
      performedBy: actorLabel,
    });
    // Queue for Super Admin approval
    pushApproval({
      title: `New Vendor: ${nv.name}`,
      requester: actorLabel,
      date: new Date().toISOString().slice(0, 10),
      description: `New ${nv.type} partnership with ${nv.name} (${nv.vendorCode}) requires Super Admin sign-off.`,
      amount: 'N/A',
      vendor: nv.name,
      invoiceRef: `vendor-add-${nv.id}`,
      documentDate: new Date().toISOString().slice(0, 10),
      totalAmount: 'N/A',
      clinicLocation: nv.location || 'TBD',
    });
  };

  const handleDelete = async (id: string) => {
    const existingVendor = vendors.find(v => v.id === id);
    try {
      await deleteVendorRequest(id);
      setVendors(prev => prev.filter(v => v.id !== id));
      if (detailVendorId === id) {
        setDetailId(null);
      }
      if (existingVendor) {
        pushAuditEvent({
          id: `audit-vendor-del-${id}-${Date.now()}`,
          category: 'Vendors',
          title: 'Vendor Removed',
          description: `${existingVendor.name} (${existingVendor.vendorCode}) removed from the system by ${actorLabel}.`,
          timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
          performedBy: actorLabel,
        });
        pushApproval({
          title: `Vendor Removal: ${existingVendor.name}`,
          requester: actorLabel,
          date: new Date().toISOString().slice(0, 10),
          description: `${existingVendor.type} vendor ${existingVendor.name} (${existingVendor.vendorCode}) was removed and requires Super Admin review.`,
          amount: 'N/A',
          vendor: existingVendor.name,
          invoiceRef: `vendor-del-${id}-${Date.now()}`,
          documentDate: new Date().toISOString().slice(0, 10),
          totalAmount: 'N/A',
          clinicLocation: existingVendor.location || 'N/A',
        });
      }
      showToast('Vendor deleted successfully.', 'success');
      return;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to delete vendor.', 'error');
      return;
    }
    const v = vendors.find(v => v.id === id);
    setVendors(prev => prev.filter(v => v.id !== id));
    if (v) {
      pushAuditEvent({
        id: `audit-vendor-del-${id}-${Date.now()}`,
        category: 'Vendors',
        title: 'Vendor Removed',
        description: `${v.name} (${v.vendorCode}) removed from the system by ${actorLabel}.`,
        timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
        performedBy: actorLabel,
      });
      // Queue for Super Admin approval
      pushApproval({
        title: `Vendor Removal: ${v.name}`,
        requester: actorLabel,
        date: new Date().toISOString().slice(0, 10),
        description: `${v.type} vendor ${v.name} (${v.vendorCode}) was removed and requires Super Admin review.`,
        amount: 'N/A',
        vendor: v.name,
        invoiceRef: `vendor-del-${id}-${Date.now()}`,
        documentDate: new Date().toISOString().slice(0, 10),
        totalAmount: 'N/A',
        clinicLocation: v.location || 'N/A',
      });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {documentsOpen && (
        <DocumentsModal
          vendorName={documentsVendorName}
          documents={documents}
          loading={documentsLoading}
          onClose={() => setDocumentsOpen(false)}
        />
      )}
      {showAddModal && (
        <VendorPartnershipModal mode="add" onClose={() => setShowAddModal(false)} onSubmit={handleAddVendor} />
      )}

      {/* Page Header */}
      <div>
        <h1 style={{ fontSize: '22px', fontWeight: 700, color: C.text, margin: '0 0 4px' }}>Vendors &amp; Pharmacies</h1>
        <p style={{ fontSize: '13.5px', color: C.textSub, margin: 0 }}>Manage external partners, contracts, and supply chain costs.</p>
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', borderRadius: '8px',
          border: `1px solid ${searchFocused ? C.teal : C.border}`, backgroundColor: C.bg,
          flex: '1', maxWidth: '420px', minWidth: '200px',
          boxShadow: searchFocused ? `0 0 0 3px ${C.tealLight}` : '0 1px 2px rgba(0,0,0,0.05)',
          transition: 'all 0.2s', boxSizing: 'border-box',
        }}>
          <Search size={15} color={searchFocused ? C.teal : C.textMuted} style={{ flexShrink: 0 }} />
          <input type="text" placeholder="Search vendors by name...." value={search}
            onFocus={() => setSearchFocused(true)} onBlur={() => setSearchFocused(false)}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: '13.5px', color: C.textMid, flex: 1, minWidth: 0 }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
          <button style={{
            display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 18px', borderRadius: '8px',
            border: `1px solid ${C.border}`, backgroundColor: C.bg, fontSize: '13.5px', fontWeight: 500, color: C.textMid, cursor: 'pointer', whiteSpace: 'nowrap',
          }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = '#d1d5db')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = C.border)}>
            <SlidersHorizontal size={14} color={C.textSub} /> All Filters
          </button>
          <button onClick={() => setShowAddModal(true)} style={{
            display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 18px', borderRadius: '8px',
            border: 'none', backgroundColor: C.teal, fontSize: '13.5px', fontWeight: 600, color: '#fff', cursor: 'pointer', whiteSpace: 'nowrap',
          }}
            onMouseEnter={e => (e.currentTarget.style.backgroundColor = C.tealHover)}
            onMouseLeave={e => (e.currentTarget.style.backgroundColor = C.teal)}>
            <Plus size={15} strokeWidth={2.5} /> Add Vendor
          </button>
        </div>
      </div>

      {/* Table */}
      <div style={{ backgroundColor: C.bg, border: `1px solid ${C.border}`, borderRadius: '12px', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '820px' }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${C.borderLight}` }}>
                {[
                  { label: 'Vendor Name', w: '22%' }, { label: 'Type', w: '10%' },
                  { label: 'Status', w: '10%' }, { label: 'Contract End', w: '13%' },
                  { label: 'Last Invoice', w: '12%' }, { label: 'Price Variance', w: '13%' },
                  { label: 'Confidence', w: '12%' }, { label: 'Actions', w: '8%' },
                ].map((h, i) => (
                  <th key={i} style={{ padding: '13px 20px', textAlign: 'left', fontSize: '13px', fontWeight: 500, color: C.textMuted, whiteSpace: 'nowrap', width: h.w }}>{h.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.length > 0 ? paginated.map((vendor, idx) => (
                <tr key={vendor.id}
                  style={{ borderBottom: idx < paginated.length - 1 ? `1px solid ${C.borderLight}` : 'none', transition: 'background-color 0.12s' }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = C.bgSoft)}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}>
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '38px', height: '38px', borderRadius: '50%', backgroundColor: vendor.avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700, color: '#fff', flexShrink: 0 }}>{vendor.initials}</div>
                      <div>
                        <div style={{ fontSize: '13.5px', fontWeight: 600, color: C.text }}>{vendor.name}</div>
                        <div style={{ fontSize: '12px', color: C.textMuted, marginTop: '1px' }}>{vendor.vendorCode}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '14px 20px', fontSize: '13.5px', color: C.textSub }}>{vendor.type}</td>
                  <td style={{ padding: '14px 20px' }}><StatusBadge status={vendor.status} /></td>
                  <td style={{ padding: '14px 20px', fontSize: '13.5px', color: C.textMid, whiteSpace: 'nowrap' }}>
                    {vendor.contractEnd && vendor.contractEnd !== '—'
                      ? vendor.contractEnd
                      : <><span style={{ color: C.textMuted }}>—</span><span style={{ marginLeft: '6px', fontSize: '11px', color: C.textMuted, fontWeight: 500 }}>Pending</span></>}
                  </td>
                  {/* Last Invoice — show Pending label when empty */}
                  <td style={{ padding: '14px 20px', fontSize: '13.5px', color: C.textMid }}>
                    {vendor.lastInvoice
                      ? vendor.lastInvoice
                      : <><span style={{ color: C.textMuted }}>—</span><span style={{ marginLeft: '6px', fontSize: '11px', color: C.textMuted, fontWeight: 500 }}>Pending</span></>}
                  </td>
                  {/* Price Variance — show Pending label when empty */}
                  <td style={{ padding: '14px 20px', fontSize: '13.5px', fontWeight: 600, color: C.text }}>
                    {vendor.priceVariance
                      ? vendor.priceVariance
                      : <><span style={{ color: C.textMuted }}>—</span><span style={{ marginLeft: '6px', fontSize: '11px', color: C.textMuted, fontWeight: 500 }}>Pending</span></>}
                  </td>
                  {/* Confidence — rendered as progress bar, show Pending when 0 */}
                  <td style={{ padding: '14px 20px' }}>
                    {vendor.confidence > 0 ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '80px', height: '6px', borderRadius: '99px', backgroundColor: C.borderLight, overflow: 'hidden', flexShrink: 0 }}>
                          <div style={{ width: `${vendor.confidence}%`, height: '100%', borderRadius: '99px', backgroundColor: vendor.confidence >= 80 ? '#0d9e6e' : vendor.confidence >= 60 ? '#d97706' : '#e04545', transition: 'width 0.3s' }} />
                        </div>
                        <span style={{ fontSize: '12.5px', color: C.textMid, fontWeight: 500 }}>{vendor.confidence}%</span>
                      </div>
                    ) : (
                      <><span style={{ color: C.textMuted }}>—</span><span style={{ marginLeft: '6px', fontSize: '11px', color: C.textMuted, fontWeight: 500 }}>Pending</span></>
                    )}
                  </td>
                  <td style={{ padding: '14px 20px', position: 'relative' }}>
                    <button onClick={(e) => {
                      if (openMenuId === vendor.id) {
                        setOpenMenuId(null);
                        return;
                      }
                      const rect = e.currentTarget.getBoundingClientRect();
                      const direction = idx >= Math.max(0, paginated.length - 2) ? 'up' : 'down';
                      setMenuPosition({
                        x: rect.right,
                        y: direction === 'down' ? rect.bottom : rect.top,
                        direction,
                      });
                      setOpenMenuId(vendor.id);
                    }} style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      width: '32px', height: '32px',
                      border: `1px solid ${openMenuId === vendor.id ? '#d1d5db' : C.border}`,
                      borderRadius: '8px', backgroundColor: openMenuId === vendor.id ? C.bgSoft : C.bg,
                      cursor: 'pointer', color: C.textSub, transition: 'all 0.15s',
                    }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.backgroundColor = C.bgSoft; }}
                      onMouseLeave={e => { if (openMenuId !== vendor.id) { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.backgroundColor = C.bg; } }}>
                      <MoreVertical size={15} />
                    </button>
                    {openMenuId === vendor.id && (
                      <RowActionMenu
                        vendorId={vendor.id}
                        onViewDetails={id => { setDetailId(id); setOpenMenuId(null); }}
                        onViewDocuments={id => { void handleViewDocumentsFromList(id); setOpenMenuId(null); }}
                        onDelete={id => { handleDelete(id); setOpenMenuId(null); }}
                        onClose={() => setOpenMenuId(null)}
                        direction={menuPosition.direction}
                        anchorX={menuPosition.x}
                        anchorY={menuPosition.y}
                      />
                    )}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={8} style={{ padding: '48px', textAlign: 'center' }}>
                    <p style={{ fontSize: '15px', fontWeight: 600, color: C.text, margin: '0 0 4px' }}>
                      {isLoadingVendors ? 'Loading vendors...' : hasLoadedVendors ? 'No vendors found' : 'Preparing vendors...'}
                    </p>
                    <p style={{ fontSize: '13.5px', color: C.textMuted, margin: 0 }}>
                      {isLoadingVendors ? 'Please wait while vendor data loads.' : 'Try adjusting your search or filters.'}
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderTop: `1px solid ${C.borderLight}`, flexWrap: 'wrap', gap: '12px' }}>
          <span style={{ fontSize: '13px', color: C.textSub }}>
            Showing {Math.min((safePage - 1) * ITEMS_PER_PAGE + 1, filtered.length)} to{' '}
            {Math.min(safePage * ITEMS_PER_PAGE, filtered.length)} of {filtered.length.toLocaleString()} result
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <PaginationBtn onClick={() => setPage(p => Math.max(1, p - 1))} disabled={safePage === 1}>
              <ChevronLeft size={14} /> Previous
            </PaginationBtn>
            {pageNumbers.map((page, i) => {
              const prev = pageNumbers[i - 1];
              const gap = prev !== undefined && page - prev > 1;
              return (
                <span key={page} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  {gap && <span style={{ fontSize: '13px', color: C.textMuted, padding: '0 4px' }}>…</span>}
                  <PaginationBtn onClick={() => setPage(page)} active={safePage === page}>{page}</PaginationBtn>
                </span>
              );
            })}
            <PaginationBtn onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={safePage === totalPages}>
              Next <ChevronRight size={14} />
            </PaginationBtn>
          </div>
        </div>
      </div>
    </div>
  );
}
