'use client';

import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useRef,
    useState,
} from 'react';
import { CheckCircle2, Info, XCircle } from 'lucide-react';

type ToastType = 'success' | 'error' | 'info';

interface ToastState {
    visible: boolean;
    message: string;
    type: ToastType;
}

interface ToastContextValue {
    showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

function Toast({ visible, message, type }: ToastState) {
    const palette = {
        success: {
            background: '#e6f7f2',
            border: '#b3ead8',
            color: '#0d9e6e',
            Icon: CheckCircle2,
        },
        error: {
            background: '#fef2f2',
            border: '#fecaca',
            color: '#dc2626',
            Icon: XCircle,
        },
        info: {
            background: '#eff6ff',
            border: '#bfdbfe',
            color: '#2563eb',
            Icon: Info,
        },
    } as const;

    const current = palette[type];
    const Icon = current.Icon;

    return (
        <div
            style={{
                position: 'fixed',
                bottom: '28px',
                right: '28px',
                zIndex: 400,
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '12px 18px',
                borderRadius: '10px',
                backgroundColor: current.background,
                border: `1px solid ${current.border}`,
                boxShadow: '0 8px 24px rgba(0,0,0,0.10)',
                fontSize: '13.5px',
                fontWeight: 500,
                color: current.color,
                transition: 'opacity 0.25s, transform 0.25s',
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(12px)',
                pointerEvents: 'none',
                maxWidth: '360px',
            }}
        >
            <Icon size={16} color={current.color} />
            <span>{message}</span>
        </div>
    );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
    const [toast, setToast] = useState<ToastState>({
        visible: false,
        message: '',
        type: 'info',
    });
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const showToast = useCallback((message: string, type: ToastType = 'info') => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }

        setToast({
            visible: true,
            message,
            type,
        });

        timerRef.current = setTimeout(() => {
            setToast((current) => ({ ...current, visible: false }));
        }, 3000);
    }, []);

    const value = useMemo(
        () => ({
            showToast,
        }),
        [showToast]
    );

    return (
        <ToastContext.Provider value={value}>
            {children}
            <Toast visible={toast.visible} message={toast.message} type={toast.type} />
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);

    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }

    return context;
}
