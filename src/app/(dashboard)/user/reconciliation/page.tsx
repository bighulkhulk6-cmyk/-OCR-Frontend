"use client";
import ReconciliationView from '@/features/reconciliation/ReconciliationView';
import { useDashboard } from '@/Context/dashboard-context';

export default function UserReconciliationPage() {
    const { vendors } = useDashboard();
    return <ReconciliationView role="user" vendors={vendors} />;
}
