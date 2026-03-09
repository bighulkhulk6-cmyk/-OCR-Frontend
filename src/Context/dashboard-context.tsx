'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

// ── Types ──────────────────────────────────────────────────────────────────────

export interface SharedVendorUpdate {
  vendorId: string;
  lastInvoice: string;
  priceVariance: string;
  confidence: number;
  status: VendorStatus;
  // Extracted info from OCR
  location?: string;
  contact?: string;
  phone?: string;
  contractEnd?: string;
}

export type VendorStatus = 'Active' | 'Pending' | 'Flagged' | 'Inactive';
export type VendorType = 'Pharmacy' | 'Supplier' | 'Distributor' | 'Manufacturer' | 'Service';
export type ComplianceStatus = 'Fully Compliant with Clinical Standards' | 'Partially Compliant' | 'Non-Compliant' | 'Under Review';

export interface SharedApprovalItem {
  title: string;
  requester: string;
  date: string;
  description: string;
  amount: string;
  vendor: string;
  invoiceRef: string;
  documentDate: string;
  totalAmount: string;
  clinicLocation: string;
  lineItems?: Array<{ description: string; contractedPrice: number; billedPrice: number; qty: number }>;
}

// ── Expense Entry — submitted from FinancialView ───────────────────────────────
export type ExpenseCategory = 'Supplies' | 'Pharmacy' | 'Equipment' | 'Services' | 'Utilities';
export type ExpenseStatus = 'Pending Review' | 'Approved' | 'Rejected';

export interface ExpenseEntry {
  id: string;
  title: string;           // vendor name used as display title
  date: string;            // formatted display date e.g. "Mar 09, 2026"
  amount: string;          // formatted "$X,XXX.XX"
  category: ExpenseCategory;
  location: string;
  submitter: string;
  status: ExpenseStatus;
}

// ── Audit Event — pushed on any noteworthy action ─────────────────────────────
export type AuditEventCategory = 'Approvals' | 'Reconciliation' | 'Vendors' | 'Financial Docs' | 'Settings';

export interface AuditEvent {
  id: string;
  category: AuditEventCategory;
  title: string;
  description: string;
  timestamp: string;   // "YYYY-MM-DD HH:mm"
  performedBy: string;
}

// ── Shared Financial Doc (created automatically after OCR) ─────────────────────
export interface FinancialDoc {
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
}

// ── Shared Vendor type ─────────────────────────────────────────────────────────
// This matches exactly the Vendor interface in VendorsView.tsx.
// Both files share this definition so we never need `as unknown as`.
export interface VendorProduct {
  id: string;
  name: string;
  unitPrice: number;       // contracted price
  supplyCost: number;
  shipping: number;
  contractTerms: string;
  complianceStatus: ComplianceStatus;
  lastAudited: string;
  sku: string;
}

export interface ContextVendor {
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
  initials: string;
  avatarColor: string;
  activeContracts: number;
  paymentTerms: string;
  ocrEnabled: boolean;
  products: VendorProduct[];  // typed — no more unknown[]
}

// ── Context shape ──────────────────────────────────────────────────────────────
interface DashboardContextType {
  // Vendor list — single source of truth shared by VendorsView + ReconciliationView
  vendors: ContextVendor[];
  setVendors: React.Dispatch<React.SetStateAction<ContextVendor[]>>;

  // Vendor updates coming from Reconciliation OCR
  pendingVendorUpdates: SharedVendorUpdate[];
  pushVendorUpdate: (update: SharedVendorUpdate) => void;
  clearVendorUpdate: (vendorId: string) => void;

  // Approval items coming from Reconciliation
  pendingApprovals: SharedApprovalItem[];
  pushApproval: (item: SharedApprovalItem) => void;
  clearPendingApprovals: () => void;

  // Financial Docs — auto-populated after OCR uploads
  financialDocs: FinancialDoc[];
  pushFinancialDoc: (doc: FinancialDoc) => void;

  // ── Expense entries submitted from FinancialView ────────────────────────
  expenses: ExpenseEntry[];
  addExpense: (entry: ExpenseEntry) => void;
  updateExpenseStatus: (id: string, status: ExpenseStatus, performedBy: string) => void;

  // ── Audit events (real-time, across all pages) ──────────────────────────
  auditEvents: AuditEvent[];
  pushAuditEvent: (event: AuditEvent) => void;

  // ── Factory reset — clears all live logs ────────────────────────────────
  clearAllLogs: () => void;

  // Cross-page navigation intent
  navigateTo: { page: string; vendorId?: string } | null;
  setNavigateTo: (target: { page: string; vendorId?: string } | null) => void;
}

const DashboardContext = createContext<DashboardContextType | null>(null);

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [vendors, setVendors] = useState<ContextVendor[]>([]);
  const [pendingVendorUpdates, setPendingVendorUpdates] = useState<SharedVendorUpdate[]>([]);
  const [pendingApprovals, setPendingApprovals] = useState<SharedApprovalItem[]>([]);
  const [financialDocs, setFinancialDocs] = useState<FinancialDoc[]>([]);
  const [navigateTo, setNavigateTo] = useState<{ page: string; vendorId?: string } | null>(null);
  const [expenses, setExpenses] = useState<ExpenseEntry[]>([]);
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>([]);

  const pushVendorUpdate = (update: SharedVendorUpdate) => {
    // Also apply directly to context vendors so ReconciliationView selector stays fresh
    setVendors(prev =>
      prev.map(v =>
        v.id === update.vendorId
          ? {
            ...v,
            lastInvoice: update.lastInvoice,
            priceVariance: update.priceVariance,
            confidence: update.confidence,
            status: update.status,
            // Apply extracted info if present
            ...(update.location && { location: update.location }),
            ...(update.contact && { contact: update.contact }),
            ...(update.phone && { phone: update.phone }),
            ...(update.contractEnd && { contractEnd: update.contractEnd }),
          }
          : v
      )
    );
    setPendingVendorUpdates(prev => {
      const exists = prev.find(u => u.vendorId === update.vendorId);
      if (exists) return prev.map(u => u.vendorId === update.vendorId ? update : u);
      return [...prev, update];
    });
  };

  const clearVendorUpdate = (vendorId: string) => {
    setPendingVendorUpdates(prev => prev.filter(u => u.vendorId !== vendorId));
  };

  const pushApproval = (item: SharedApprovalItem) => {
    setPendingApprovals(prev => {
      if (prev.some(p => p.invoiceRef === item.invoiceRef)) return prev;
      return [...prev, item];
    });
  };

  const clearPendingApprovals = () => setPendingApprovals([]);

  const pushFinancialDoc = (doc: FinancialDoc) => {
    setFinancialDocs(prev => [doc, ...prev]);
  };

  // ── Expense & Audit helpers ────────────────────────────────────────────────

  const pushAuditEvent = (event: AuditEvent) => {
    setAuditEvents(prev => [event, ...prev]);
  };

  const addExpense = (entry: ExpenseEntry) => {
    setExpenses(prev => [entry, ...prev]);
    pushAuditEvent({
      id: `audit-exp-${entry.id}`,
      category: 'Financial Docs',
      title: 'Expense Logged',
      description: `New expense "${entry.title}" of ${entry.amount} submitted for review by ${entry.submitter}.`,
      timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
      performedBy: entry.submitter,
    });
  };

  const updateExpenseStatus = (id: string, status: ExpenseStatus, performedBy: string) => {
    let found: ExpenseEntry | undefined;
    setExpenses(prev => {
      found = prev.find(e => e.id === id);
      return prev.map(e => e.id === id ? { ...e, status } : e);
    });
    // Small delay so `found` is populated from the setter above
    setTimeout(() => {
      if (found) {
        const actionWord = status === 'Approved' ? 'Approved' : 'Rejected';
        pushAuditEvent({
          id: `audit-${status.toLowerCase()}-${id}-${Date.now()}`,
          category: 'Approvals',
          title: `Expense ${actionWord}`,
          description: `"${found.title}" (${found.amount}) ${actionWord.toLowerCase()} by ${performedBy}.`,
          timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
          performedBy,
        });
      }
    }, 0);
  };

  const clearAllLogs = () => {
    setAuditEvents([]);
    setExpenses([]);
    setPendingApprovals([]);
    setFinancialDocs([]);
    setPendingVendorUpdates([]);
  };

  return (
    <DashboardContext.Provider value={{
      vendors, setVendors,
      pendingVendorUpdates, pushVendorUpdate, clearVendorUpdate,
      pendingApprovals, pushApproval, clearPendingApprovals,
      financialDocs, pushFinancialDoc,
      expenses, addExpense, updateExpenseStatus,
      auditEvents, pushAuditEvent,
      clearAllLogs,
      navigateTo, setNavigateTo,
    }}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error('useDashboard must be used inside DashboardProvider');
  return ctx;
}