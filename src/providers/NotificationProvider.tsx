'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { APP_CONFIG } from '@/constants/config';
import { getNotifications, markAllNotificationsRead, markNotificationRead, normalizeNotification, type NotificationItem } from '@/lib/api/notifications';
import { useAuthStore } from '@/store/auth-store';

type NotificationFilter = 'all' | 'read' | 'unread';

interface NotificationContextValue {
    notifications: NotificationItem[];
    unreadCount: number;
    isLoading: boolean;
    activeFilter: NotificationFilter;
    setActiveFilter: (filter: NotificationFilter) => void;
    refreshNotifications: () => Promise<void>;
    markAsRead: (notificationId: string) => Promise<void>;
    markAllAsRead: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

function buildWebSocketUrl(baseUrl: string, token: string) {
    const normalizedBase = baseUrl
        .replace(/^https:/i, 'wss:')
        .replace(/^http:/i, 'ws:')
        .replace(/\/$/, '');

    return `${normalizedBase}/ws/notifications?token=${encodeURIComponent(token)}`;
}

export function NotificationProvider({ children }: { children: React.ReactNode }) {
    const { token, isAuthenticated } = useAuthStore();
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [activeFilter, setActiveFilter] = useState<NotificationFilter>('all');
    const wsRef = useRef<WebSocket | null>(null);

    const refreshNotifications = useCallback(async () => {
        if (!isAuthenticated || !token) {
            setNotifications([]);
            setUnreadCount(0);
            return;
        }

        setIsLoading(true);
        try {
            const response = await getNotifications({ limit: 20, status: activeFilter });
            setNotifications(response.items);
            setUnreadCount(response.unreadCount);
        } catch {
            setNotifications([]);
            setUnreadCount(0);
        } finally {
            setIsLoading(false);
        }
    }, [activeFilter, isAuthenticated, token]);

    const markAsRead = useCallback(async (notificationId: string) => {
        const updated = await markNotificationRead(notificationId);
        let wasUnread = false;
        setNotifications((current) =>
            current.map((item) => {
                if (item.id !== notificationId) return item;
                wasUnread = !item.isRead;
                return updated;
            })
        );
        if (wasUnread) {
            setUnreadCount((current) => Math.max(0, current - 1));
        }
    }, []);

    const markAllAsReadHandler = useCallback(async () => {
        await markAllNotificationsRead();
        setNotifications((current) => current.map((item) => ({ ...item, isRead: true })));
        setUnreadCount(0);
    }, []);

    useEffect(() => {
        void refreshNotifications();
    }, [refreshNotifications]);

    useEffect(() => {
        if (!isAuthenticated || !token) return;

        const socket = new WebSocket(buildWebSocketUrl(APP_CONFIG.websocket.baseUrl, token));
        wsRef.current = socket;

        socket.onmessage = (event) => {
            try {
                const payload = JSON.parse(event.data) as {
                    type?: string;
                    notification?: Record<string, unknown>;
                    auditLog?: Record<string, unknown>;
                };

                if (payload.type === 'notification.created' && payload.notification) {
                    const notification = normalizeNotification(payload.notification);
                    setNotifications((current) => {
                        const next = [notification, ...current.filter((item) => item.id !== notification.id)];
                        return activeFilter === 'read' ? next.filter((item) => item.isRead) : activeFilter === 'unread' ? next.filter((item) => !item.isRead) : next;
                    });
                    if (!notification.isRead) {
                        setUnreadCount((current) => current + 1);
                    }
                }

                if (payload.auditLog) {
                    window.dispatchEvent(new CustomEvent('app:audit-log-created', { detail: payload.auditLog }));
                }
            } catch {
                return;
            }
        };

        return () => {
            socket.close();
            wsRef.current = null;
        };
    }, [activeFilter, isAuthenticated, token]);

    const value = useMemo(
        () => ({
            notifications,
            unreadCount,
            isLoading,
            activeFilter,
            setActiveFilter,
            refreshNotifications,
            markAsRead,
            markAllAsRead: markAllAsReadHandler,
        }),
        [activeFilter, isLoading, markAllAsReadHandler, markAsRead, notifications, refreshNotifications, unreadCount]
    );

    return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export function useNotifications() {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotifications must be used within NotificationProvider');
    }
    return context;
}
