export default function SuperAdminSystem() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>System Modules</h1>
                <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Expandable system modules — Coming in Phase 6.</p>
            </div>
            <div className="rounded-2xl p-12 border text-center" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-primary)' }}>
                <p className="text-4xl mb-3">⚙️</p>
                <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>System Modules</p>
                <p className="text-sm mt-1" style={{ color: 'var(--text-tertiary)' }}>Health monitoring, deployments, and module management.</p>
            </div>
        </div>
    );
}
