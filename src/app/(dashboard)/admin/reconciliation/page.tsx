'use client';
import ReconciliationView from '@/features/reconciliation/ReconciliationView';
import { useDashboard } from '@/Context/dashboard-context';

export default function AdminReconciliationPage() {
    const { vendors, pushVendorUpdate, pushApproval, pushFinancialDoc } = useDashboard();
    return (
        <ReconciliationView
            role="admin"
            vendors={vendors}
            onVendorUpdated={(_, update) => pushVendorUpdate(update)}
            onApprovalSubmitted={(item) => pushApproval(item)}
            onDocumentProcessed={(doc) => pushFinancialDoc(doc)}
        />
    );
}
