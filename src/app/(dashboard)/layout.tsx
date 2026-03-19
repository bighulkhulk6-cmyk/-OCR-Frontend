'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
    BarChart3, MapPin, RefreshCw, FolderOpen,
    CheckSquare, Clock, Settings, ChevronDown, Menu,
    Bell, Search, LogOut, User,
} from 'lucide-react';
import { useNotifications } from '@/providers/NotificationProvider';
import { useToast } from '@/providers/ToastProvider';
import { useAuthStore } from '@/store/auth-store';
import { DashboardProvider } from '@/Context/dashboard-context';

// ─── Nav config (role-aware) ──────────────────────────────────────────────────

const NAV_CONFIG: Record<string, { id: string; label: string; icon: React.ElementType; href: string }[]> = {
    super_admin: [
        { id: 'analytics', label: 'Analytics', icon: BarChart3, href: '/super-admin/analytics' },
        { id: 'vendors', label: 'Vendors & Pharmacies', icon: MapPin, href: '/super-admin/vendors' },
        { id: 'recon', label: 'Reconciliation', icon: RefreshCw, href: '/super-admin/reconciliation' },
        { id: 'docs', label: 'Financial Docs', icon: FolderOpen, href: '/super-admin/financial' },
        { id: 'approvals', label: 'Approvals', icon: CheckSquare, href: '/super-admin/approvals' },
        { id: 'audit', label: 'Audit Trail', icon: Clock, href: '/super-admin/audit-trail' },
        { id: 'settings', label: 'Settings', icon: Settings, href: '/super-admin/settings' },
    ],
    admin: [
        { id: 'analytics', label: 'Analytics', icon: BarChart3, href: '/admin/analytics' },
        { id: 'vendors', label: 'Vendors & Pharmacies', icon: MapPin, href: '/admin/vendors' },
        { id: 'recon', label: 'Reconciliation', icon: RefreshCw, href: '/admin/reconciliation' },
        { id: 'docs', label: 'Financial Docs', icon: FolderOpen, href: '/admin/financials' },
    ],
    user: [
        { id: 'analytics', label: 'Analytics', icon: BarChart3, href: '/user/analytics' },
        { id: 'recon', label: 'Reconciliation', icon: RefreshCw, href: '/user/reconciliation' },
    ],
};

const SIDEBAR_W = 232;

// ─── Helper: derive initials from a full name ─────────────────────────────────
function getInitials(name: string): string {
    return name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
}

// ─── Helper: prettify role enum value ────────────────────────────────────────
function formatRole(role: string): string {
    return role
        .replace(/_/g, ' ')
        .toLowerCase()
        .replace(/\b\w/g, (c) => c.toUpperCase());
}

// ─── Layout ───────────────────────────────────────────────────────────────────

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const { showToast } = useToast();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [notificationOpen, setNotificationOpen] = useState(false);
    const notificationRef = useRef<HTMLDivElement>(null);

    // ── User dropdown state ──
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // ── Auth store ──
    const { user, logout, isAuthenticated } = useAuthStore();
    const {
        notifications,
        unreadCount,
        isLoading: notificationsLoading,
        activeFilter: notificationFilter,
        setActiveFilter: setNotificationFilter,
        markAsRead,
        markAllAsRead,
    } = useNotifications();

    // Derived display values
    const displayName = user?.name ?? '';
    const displayRole = user?.role ? formatRole(user.role) : '';
    const displayEmail = (user as { email?: string } | null)?.email ?? '';
    const displayInitials = user ? getInitials(user.name) : '';

    // Role-aware nav items
    const roleNavItems = user ? (NAV_CONFIG[user.role] || []) : [];

    // close mobile sidebar on route change
    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => setMobileOpen(false), [pathname]);

    // Role-based route protection (secondary guard)
    useEffect(() => {
        if (!user) return;

        const isSuperAdminRoute = pathname.startsWith('/super-admin');
        const isAdminRoute = pathname.startsWith('/admin');
        const isUserRoute = pathname.startsWith('/user');
        const isProfileRoute = pathname.startsWith('/profile');

        if (isProfileRoute) return;

        if (user.role === 'super_admin' && (isAdminRoute || isUserRoute)) {
            router.replace('/super-admin/analytics');
        } else if (user.role === 'admin' && (isSuperAdminRoute || isUserRoute)) {
            router.replace('/admin/analytics');
        } else if (user.role === 'user' && (isSuperAdminRoute || isAdminRoute)) {
            router.replace('/user/analytics');
        }
    }, [user, pathname, router]);

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setDropdownOpen(false);
            }
            if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
                setNotificationOpen(false);
            }
        }
        function handleEscape(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setDropdownOpen(false);
                setNotificationOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, []);

    // ── Logout handler ──
    const handleLogout = async () => {
        setDropdownOpen(false);
        setNotificationOpen(false);
        await logout();
        showToast('Signed out successfully', 'success');
        if (typeof window !== 'undefined') {
            window.location.replace('/login');
            return;
        }
        router.replace('/login');
        router.refresh();
    };

    useEffect(() => {
        if (!isAuthenticated || !user) {
            if (typeof window !== 'undefined') {
                window.location.replace('/login');
                return;
            }
            router.replace('/login');
        }
    }, [isAuthenticated, router, user]);

    if (!isAuthenticated || !user) {
        return null;
    }

    return (
        <DashboardProvider>
            <div className="dashboard-shell">

                {/* ── Mobile overlay ── */}
                {mobileOpen && (
                    <div
                        onClick={() => setMobileOpen(false)}
                        style={{
                            position: 'fixed', inset: 0, zIndex: 40,
                            backgroundColor: 'rgba(0,0,0,0.35)',
                        }}
                    />
                )}

                {/* ── Sidebar ──
                    FIX 1: On mobile (<md) sidebar is off-screen by default (translateX(-100%))
                            and slides in only when mobileOpen=true.
                            On md+ it is always visible at translateX(0), no overlay needed.
                ── */}
                <aside
                    style={{
                        position: 'fixed',
                        top: 0, left: 0, bottom: 0,
                        width: `${SIDEBAR_W}px`,
                        backgroundColor: '#fff',
                        borderRight: '1px solid #e5e7eb',
                        display: 'flex',
                        flexDirection: 'column',
                        zIndex: 50,
                        transition: 'transform 0.25s ease',
                    }}
                    className={`sidebar-panel ${mobileOpen ? 'sidebar-open' : ''}`}
                >
                    {/* Brand header */}
                    <div
                        style={{
                            height: '64px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '0 18px',
                            borderBottom: '1px solid #e5e7eb',
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            {/* Logo mark */}
                            <div
                                style={{
                                    width: '32px', height: '32px',
                                    borderRadius: '6px',
                                    background: 'linear-gradient(135deg, #4db6b6 0%, #3a9fa0 100%)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    flexShrink: 0,
                                }}
                            >
                                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                                    <rect x="1" y="1" width="5" height="5" rx="1" fill="white" />
                                    <rect x="8" y="1" width="5" height="5" rx="1" fill="white" />
                                    <rect x="1" y="8" width="5" height="5" rx="1" fill="white" />
                                    <rect x="8" y="8" width="5" height="5" rx="1" fill="white" />
                                </svg>
                            </div>
                            <div>
                                <div style={{ fontSize: '13px', fontWeight: 700, color: '#111827', lineHeight: 1.2 }}>
                                    ORION Health &amp;...
                                </div>
                            </div>
                        </div>
                        <ChevronDown size={16} color="#9ca3af" />
                    </div>

                    {/* Nav */}
                    <nav style={{ flex: 1, padding: '10px 10px', overflowY: 'auto' }}>
                        {roleNavItems.map((item) => {
                            const Icon = item.icon;
                            const active = pathname === item.href || pathname.startsWith(item.href + '/');
                            return (
                                <Link
                                    key={item.id}
                                    href={item.href}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        padding: '9px 12px',
                                        borderRadius: '8px',
                                        marginBottom: '2px',
                                        fontSize: '13.5px',
                                        fontWeight: active ? 600 : 400,
                                        color: active ? '#4db6b6' : '#6b7280',
                                        backgroundColor: active ? '#e6f7f7' : 'transparent',
                                        textDecoration: 'none',
                                        transition: 'background-color 0.15s, color 0.15s',
                                    }}
                                    onMouseEnter={(e) => {
                                        if (!active) {
                                            e.currentTarget.style.backgroundColor = '#f9fafb';
                                            e.currentTarget.style.color = '#374151';
                                        }
                                    }}
                                    onMouseLeave={(e) => {
                                        if (!active) {
                                            e.currentTarget.style.backgroundColor = 'transparent';
                                            e.currentTarget.style.color = '#6b7280';
                                        }
                                    }}
                                >
                                    <Icon
                                        size={16}
                                        strokeWidth={active ? 2 : 1.75}
                                        color={active ? '#4db6b6' : '#9ca3af'}
                                    />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>
                </aside>

                {/* ── Main ──
                    FIX 2: On mobile (<md) no left margin — sidebar overlays content.
                            On md+ restore the 232px margin via the responsive class.
                ── */}
                <div className="main-content">

                    {/* ── Top header ──
                        FIX 3: Reduced horizontal padding on small screens via responsive class.
                        FIX 4: Header children use min-width:0 so flex items don't overflow.
                    ── */}
                    <header className="dashboard-header">

                        {/* FIX 5: Mobile menu toggle — shown via CSS only on <md screens */}
                        <button
                            onClick={() => setMobileOpen(true)}
                            className="mobile-menu-btn"
                            aria-label="Open menu"
                            style={{
                                padding: '6px',
                                border: 'none',
                                backgroundColor: 'transparent',
                                cursor: 'pointer',
                                color: '#6b7280',
                                flexShrink: 0,
                            }}
                        >
                            <Menu size={20} />
                        </button>

                        {/* FIX 6: Search bar — hidden on very small screens, visible md+
                            Uses flex:1 with a max-width cap; min-width:0 prevents overflow.
                        ── */}
                        <div className="header-search">
                            <Search size={15} color="#9ca3af" />
                            <input
                                type="text"
                                placeholder="Search here..."
                                style={{
                                    border: 'none',
                                    outline: 'none',
                                    backgroundColor: 'transparent',
                                    fontSize: '13.5px',
                                    color: '#374151',
                                    flex: 1,
                                    minWidth: 0,
                                }}
                            />
                        </div>

                        {/* Spacer */}
                        <div style={{ flex: 1 }} />

                        {/* Right side */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>

                            {/* Notification bell */}
                            <div ref={notificationRef} style={{ position: 'relative' }}>
                                <button
                                    onClick={() => setNotificationOpen((prev) => !prev)}
                                    style={{
                                        position: 'relative',
                                        padding: '8px',
                                        border: 'none',
                                        backgroundColor: notificationOpen ? '#f3f4f6' : 'transparent',
                                        cursor: 'pointer',
                                        color: '#6b7280',
                                        flexShrink: 0,
                                        borderRadius: '10px',
                                    }}
                                    aria-label="Notifications"
                                >
                                    <Bell size={20} />
                                    {unreadCount > 0 && (
                                        <span
                                            style={{
                                                position: 'absolute',
                                                top: '2px',
                                                right: '2px',
                                                minWidth: '17px',
                                                height: '17px',
                                                borderRadius: '999px',
                                                backgroundColor: '#4db6b6',
                                                border: '2px solid #fff',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                padding: '0 4px',
                                                color: '#fff',
                                                fontSize: '10px',
                                                fontWeight: 700,
                                            }}
                                        >
                                            {unreadCount > 9 ? '9+' : unreadCount}
                                        </span>
                                    )}
                                </button>

                                {notificationOpen && (
                                    <div
                                        style={{
                                            position: 'absolute',
                                            top: 'calc(100% + 8px)',
                                            right: 0,
                                            width: '360px',
                                            maxWidth: 'calc(100vw - 24px)',
                                            backgroundColor: '#fff',
                                            border: '1px solid #e5e7eb',
                                            borderRadius: '14px',
                                            boxShadow: '0 8px 24px rgba(0,0,0,0.10), 0 2px 6px rgba(0,0,0,0.06)',
                                            overflow: 'hidden',
                                            zIndex: 110,
                                        }}
                                    >
                                        <div style={{ padding: '14px 16px', borderBottom: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                                            <div>
                                                <div style={{ fontSize: '14px', fontWeight: 700, color: '#111827' }}>Notifications</div>
                                                <div style={{ fontSize: '12px', color: '#6b7280' }}>{unreadCount} unread</div>
                                            </div>
                                            <button
                                                onClick={() => void markAllAsRead()}
                                                style={{
                                                    border: 'none',
                                                    background: 'none',
                                                    color: '#4db6b6',
                                                    fontSize: '12.5px',
                                                    fontWeight: 600,
                                                    cursor: 'pointer',
                                                }}
                                            >
                                                Mark all read
                                            </button>
                                        </div>

                                        <div style={{ display: 'flex', gap: '8px', padding: '12px 16px', borderBottom: '1px solid #f3f4f6' }}>
                                            {(['all', 'unread', 'read'] as const).map((filter) => (
                                                <button
                                                    key={filter}
                                                    onClick={() => setNotificationFilter(filter)}
                                                    style={{
                                                        border: `1px solid ${notificationFilter === filter ? '#4db6b6' : '#e5e7eb'}`,
                                                        backgroundColor: notificationFilter === filter ? '#e6f7f7' : '#fff',
                                                        color: notificationFilter === filter ? '#4db6b6' : '#6b7280',
                                                        borderRadius: '999px',
                                                        padding: '5px 12px',
                                                        fontSize: '12px',
                                                        fontWeight: 600,
                                                        cursor: 'pointer',
                                                        textTransform: 'capitalize',
                                                    }}
                                                >
                                                    {filter}
                                                </button>
                                            ))}
                                        </div>

                                        <div style={{ maxHeight: '420px', overflowY: 'auto' }}>
                                            {notificationsLoading ? (
                                                <div style={{ padding: '18px 16px', fontSize: '13px', color: '#6b7280' }}>Loading notifications...</div>
                                            ) : notifications.length === 0 ? (
                                                <div style={{ padding: '18px 16px', fontSize: '13px', color: '#9ca3af' }}>No notifications found.</div>
                                            ) : (
                                                notifications.map((notification) => (
                                                    <button
                                                        key={notification.id}
                                                        onClick={() => void markAsRead(notification.id)}
                                                        style={{
                                                            width: '100%',
                                                            border: 'none',
                                                            background: notification.isRead ? '#fff' : '#f8fdfd',
                                                            borderBottom: '1px solid #f3f4f6',
                                                            padding: '14px 16px',
                                                            textAlign: 'left',
                                                            cursor: 'pointer',
                                                        }}
                                                    >
                                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '4px' }}>
                                                            <span style={{ fontSize: '12px', fontWeight: 700, color: '#4db6b6' }}>{notification.category}</span>
                                                            <span style={{ fontSize: '11px', color: '#9ca3af' }}>{notification.timestampLabel}</span>
                                                        </div>
                                                        <div style={{ fontSize: '13px', fontWeight: 600, color: '#111827', marginBottom: '4px' }}>{notification.title || '--'}</div>
                                                        <div style={{ fontSize: '12.5px', color: '#6b7280', lineHeight: 1.5 }}>{notification.description || '--'}</div>
                                                        {(notification.actorName || notification.actorRole) && (
                                                            <div style={{ marginTop: '6px', fontSize: '11.5px', color: '#4b5563' }}>
                                                                By: {notification.actorName || '--'}{notification.actorRole ? ` (${formatRole(notification.actorRole)})` : ''}
                                                            </div>
                                                        )}
                                                        {!notification.isRead && (
                                                            <div style={{ marginTop: '8px', fontSize: '11px', fontWeight: 700, color: '#0d9e6e' }}>Unread</div>
                                                        )}
                                                    </button>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* ── User dropdown wrapper ── */}
                            <div ref={dropdownRef} style={{ position: 'relative', minWidth: 0 }}>
                                {/* Trigger button
                                    FIX 7: Name+role text hidden on small screens to avoid overflow.
                                            Only avatar + chevron shown on mobile.
                                ── */}
                                <button
                                    id="user-menu-trigger"
                                    onClick={() => setDropdownOpen((prev) => !prev)}
                                    aria-expanded={dropdownOpen}
                                    aria-haspopup="true"
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        cursor: 'pointer',
                                        background: 'none',
                                        border: 'none',
                                        padding: '4px 6px',
                                        borderRadius: '10px',
                                        transition: 'background-color 0.15s',
                                        backgroundColor: dropdownOpen ? '#f3f4f6' : 'transparent',
                                        minWidth: 0,
                                    }}
                                    onMouseEnter={(e) => {
                                        if (!dropdownOpen) e.currentTarget.style.backgroundColor = '#f9fafb';
                                    }}
                                    onMouseLeave={(e) => {
                                        if (!dropdownOpen) e.currentTarget.style.backgroundColor = 'transparent';
                                    }}
                                >
                                    {/* Avatar */}
                                    {user?.avatar ? (
                                        <img
                                            src={user.avatar}
                                            alt={displayName}
                                            style={{
                                                width: '36px', height: '36px',
                                                borderRadius: '50%',
                                                objectFit: 'cover',
                                                flexShrink: 0,
                                                border: '2px solid #b2d8d8',
                                            }}
                                        />
                                    ) : (
                                        <div
                                            style={{
                                                width: '36px', height: '36px',
                                                borderRadius: '50%',
                                                backgroundColor: '#d1eaea',
                                                flexShrink: 0,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '13px',
                                                fontWeight: 700,
                                                color: '#3a9fa0',
                                                letterSpacing: '0.5px',
                                                border: '2px solid #b2d8d8',
                                            }}
                                        >
                                            {displayInitials}
                                        </div>
                                    )}

                                    {/* FIX 7: Name + Role hidden on mobile via CSS class */}
                                    <div className="user-text-info" style={{ textAlign: 'left', minWidth: 0 }}>
                                        <div
                                            style={{
                                                fontSize: '13.5px', fontWeight: 600, color: '#111827',
                                                lineHeight: 1.2, whiteSpace: 'nowrap',
                                                overflow: 'hidden', textOverflow: 'ellipsis',
                                                maxWidth: '120px',
                                            }}
                                        >
                                            {displayName}
                                        </div>
                                        <div style={{ fontSize: '11.5px', color: '#9ca3af', lineHeight: 1.2, whiteSpace: 'nowrap' }}>
                                            {displayRole}
                                        </div>
                                    </div>

                                    {/* Chevron */}
                                    <ChevronDown
                                        size={15}
                                        color="#9ca3af"
                                        style={{
                                            transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                                            transition: 'transform 0.2s ease',
                                            flexShrink: 0,
                                        }}
                                    />
                                </button>

                                {/* ── Dropdown panel ── */}
                                {dropdownOpen && (
                                    <div
                                        id="user-dropdown-panel"
                                        role="menu"
                                        style={{
                                            position: 'absolute',
                                            top: 'calc(100% + 8px)',
                                            right: 0,
                                            minWidth: '220px',
                                            backgroundColor: '#ffffff',
                                            border: '1px solid #e5e7eb',
                                            borderRadius: '12px',
                                            boxShadow: '0 8px 24px rgba(0,0,0,0.10), 0 2px 6px rgba(0,0,0,0.06)',
                                            overflow: 'hidden',
                                            zIndex: 100,
                                            animation: 'dropdownFadeIn 0.18s ease',
                                        }}
                                    >
                                        {/* Profile section */}
                                        <div
                                            style={{
                                                padding: '14px 16px',
                                                backgroundColor: '#f9fafb',
                                                borderBottom: '1px solid #e5e7eb',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '12px',
                                            }}
                                        >
                                            {user?.avatar ? (
                                                <img
                                                    src={user.avatar}
                                                    alt={displayName}
                                                    style={{
                                                        width: '44px', height: '44px',
                                                        borderRadius: '50%',
                                                        objectFit: 'cover',
                                                        border: '2px solid #b2d8d8',
                                                        flexShrink: 0,
                                                    }}
                                                />
                                            ) : (
                                                <div
                                                    style={{
                                                        width: '44px', height: '44px',
                                                        borderRadius: '50%',
                                                        backgroundColor: '#d1eaea',
                                                        border: '2px solid #b2d8d8',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        fontSize: '15px',
                                                        fontWeight: 700,
                                                        color: '#3a9fa0',
                                                        flexShrink: 0,
                                                    }}
                                                >
                                                    {displayInitials}
                                                </div>
                                            )}
                                            <div style={{ minWidth: 0 }}>
                                                <div
                                                    style={{
                                                        fontSize: '13.5px', fontWeight: 700, color: '#111827',
                                                        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                                                    }}
                                                >
                                                    {displayName}
                                                </div>
                                                {displayEmail && (
                                                    <div
                                                        style={{
                                                            fontSize: '11.5px', color: '#9ca3af',
                                                            whiteSpace: 'nowrap', overflow: 'hidden',
                                                            textOverflow: 'ellipsis', marginTop: '1px',
                                                        }}
                                                    >
                                                        {displayEmail}
                                                    </div>
                                                )}
                                                <div
                                                    style={{
                                                        marginTop: '4px',
                                                        display: 'inline-block',
                                                        fontSize: '10.5px', fontWeight: 600, color: '#3a9fa0',
                                                        backgroundColor: '#e6f7f7', borderRadius: '20px',
                                                        padding: '1px 8px', letterSpacing: '0.3px',
                                                    }}
                                                >
                                                    {displayRole}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Menu items */}
                                        <div style={{ padding: '6px' }}>
                                            <button
                                                role="menuitem"
                                                onClick={() => { setDropdownOpen(false); router.push('/profile'); }}
                                                style={{
                                                    width: '100%', display: 'flex', alignItems: 'center', gap: '10px',
                                                    padding: '9px 12px', border: 'none', backgroundColor: 'transparent',
                                                    borderRadius: '8px', fontSize: '13.5px', color: '#374151',
                                                    cursor: 'pointer', textAlign: 'left', transition: 'background-color 0.12s',
                                                }}
                                                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f3f4f6'; }}
                                                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                                            >
                                                <User size={15} color="#6b7280" />
                                                My Profile
                                            </button>

                                            <div style={{ height: '1px', backgroundColor: '#f3f4f6', margin: '4px 0' }} />

                                            <button
                                                id="logout-btn"
                                                role="menuitem"
                                                onClick={handleLogout}
                                                style={{
                                                    width: '100%', display: 'flex', alignItems: 'center', gap: '10px',
                                                    padding: '9px 12px', border: 'none', backgroundColor: 'transparent',
                                                    borderRadius: '8px', fontSize: '13.5px', color: '#ef4444',
                                                    cursor: 'pointer', textAlign: 'left', fontWeight: 500,
                                                    transition: 'background-color 0.12s',
                                                }}
                                                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#fef2f2'; }}
                                                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                                            >
                                                <LogOut size={15} color="#ef4444" />
                                                Sign Out
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </header>

                    {/* Page content */}
                    <main
                        className="page-content"
                        style={{
                            flex: 1,
                            padding: 'clamp(16px, 3vw, 28px)',
                            backgroundColor: '#f9fafb',
                            overflowX: 'hidden',
                            overflowY: 'auto',
                            minHeight: 0,
                        }}
                    >
                        {(() => {
                            if (!user) return null;
                            const isSuperAdminPath = pathname.startsWith('/super-admin');
                            const isAdminPath = pathname.startsWith('/admin');
                            const isUserPath = pathname.startsWith('/user');
                            const isProfilePath = pathname.startsWith('/profile');

                            if (isProfilePath) return children;
                            if (user.role === 'super_admin' && !isSuperAdminPath) return null;
                            if (user.role === 'admin' && !isAdminPath) return null;
                            if (user.role === 'user' && !isUserPath) return null;

                            return children;
                        })()}
                    </main>
                </div>

                {/* ── All responsive rules in one place ── */}
                <style>{`
                    @keyframes dropdownFadeIn {
                        from { opacity: 0; transform: translateY(-6px) scale(0.97); }
                        to   { opacity: 1; transform: translateY(0) scale(1); }
                    }

                    /* ── Sidebar: off-screen by default on mobile ── */
                    .sidebar-panel {
                        transform: translateX(-100%);
                    }
                    .sidebar-panel.sidebar-open {
                        transform: translateX(0);
                    }

                    /* ── lg+ (1024px): sidebar always visible, no transform ── */
                    @media (min-width: 1024px) {
                        .sidebar-panel {
                            transform: translateX(0) !important;
                        }
                    }

                    /* ── Main content: no left margin below lg (sidebar overlays) ── */
                    .main-content {
                        margin-left: 0;
                        display: flex;
                        flex-direction: column;
                        min-height: 100vh;
                    }
                    @media (min-width: 1024px) {
                        .main-content {
                            margin-left: ${SIDEBAR_W}px;
                        }
                    }
                    /* ── Header: tighter padding on mobile ── */
                    .dashboard-header {
                        height: 64px;
                        position: sticky;
                        top: 0;
                        z-index: 30;
                        background-color: #fff;
                        border-bottom: 1px solid #e5e7eb;
                        display: flex;
                        align-items: center;
                        gap: 8px;
                        padding: 0 12px;
                    }
                    @media (min-width: 640px) {
                        .dashboard-header {
                            padding: 0 20px;
                            gap: 12px;
                        }
                    }
                    @media (min-width: 768px) {
                        .dashboard-header {
                            padding: 0 24px;
                            gap: 16px;
                        }
                    }

                    /* ── Mobile menu button: shown only below md ── */
                    .mobile-menu-btn {
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        flex-shrink: 0;
                    }
                    @media (min-width: 1024px) {
                        .mobile-menu-btn {
                            display: none;
                        }
                    }

                    /* ── Search bar: hidden on very small screens, visible sm+ ── */
                    .header-search {
                        display: none;
                    }
                    @media (min-width: 480px) {
                        .header-search {
                            display: flex;
                            align-items: center;
                            gap: 8px;
                            padding: 8px 14px;
                            border-radius: 8px;
                            background-color: #f9fafb;
                            border: 1px solid #e5e7eb;
                            flex: 1;
                            min-width: 0;
                            max-width: 240px;
                        }
                    }
                    @media (min-width: 768px) {
                        .header-search {
                            max-width: 360px;
                        }
                    }

                    /* ── User name+role text: hidden on mobile, shown sm+ ── */
                    .user-text-info {
                        display: none;
                    }
                    @media (min-width: 480px) {
                        .user-text-info {
                            display: block;
                        }
                    }
                `}</style>
            </div>
        </DashboardProvider>
    );
}
