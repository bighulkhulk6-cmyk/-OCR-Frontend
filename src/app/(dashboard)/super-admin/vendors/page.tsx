'use client';

import { useEffect } from 'react';
import VendorsView from '@/features/vendors/VendorsView';
import { useDashboard } from '@/Context/dashboard-context';

export default function SuperAdminVendorsPage() {
  const { pendingVendorUpdates, clearVendorUpdate } = useDashboard();

  return (
    <VendorsView
      role="super_admin"
      vendorUpdates={pendingVendorUpdates}
      onVendorUpdateApplied={(vendorId) => clearVendorUpdate(vendorId)}
    />
  );
}