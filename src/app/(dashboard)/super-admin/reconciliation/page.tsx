'use client';

import ReconciliationView from '@/features/reconciliation/ReconciliationView';
import { useDashboard } from '@/Context/dashboard-context';

export default function SuperAdminReconciliationPage() {
  const { pushVendorUpdate, pushApproval, pushFinancialDoc, vendors } = useDashboard();

  return (
    <ReconciliationView
      role="super_admin"
      vendors={vendors}
      onVendorUpdated={(_, update) => pushVendorUpdate(update)}
      onApprovalSubmitted={(item) => pushApproval(item)}
      onDocumentProcessed={(doc) => pushFinancialDoc(doc)}
    />
  );
}