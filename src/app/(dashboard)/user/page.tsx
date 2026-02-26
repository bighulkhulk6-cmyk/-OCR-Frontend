// ===========================================
// User Dashboard root — redirect to Analytics
// ===========================================

import { redirect } from 'next/navigation';

export default function UserDashboard() {
    redirect('/user/analytics');
}
