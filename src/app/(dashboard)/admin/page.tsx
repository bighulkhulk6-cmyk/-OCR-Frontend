// ===========================================
// Admin root — redirect to Analytics
// ===========================================

import { redirect } from 'next/navigation';

export default function AdminDashboard() {
    redirect('/admin/analytics');
}
