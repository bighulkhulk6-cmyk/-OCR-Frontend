export default function SuperAdminUsers() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>User Management</h1>
                <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Manage platform users — Coming in Phase 6.</p>
            </div>
            <div className="rounded-2xl p-12 border text-center" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-primary)' }}>
                <p className="text-4xl mb-3">👥</p>
                <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>User Management</p>
                <p className="text-sm mt-1" style={{ color: 'var(--text-tertiary)' }}>Create, update, and manage users and their roles.</p>
            </div>
        </div>
    );
}
