// ===========================================
// Super Admin root — redirect to Analytics
// ===========================================

import { redirect } from 'next/navigation';

export default function SuperAdminPage() {
    redirect('/super-admin/analytics');
}
