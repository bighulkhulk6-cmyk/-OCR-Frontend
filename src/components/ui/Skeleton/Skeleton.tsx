// ===========================================
// Skeleton Loader Component
// ===========================================

import { cn } from '@/lib/utils/cn';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: 'text' | 'circular' | 'rectangular';
    width?: string | number;
    height?: string | number;
}

export function Skeleton({
    className,
    variant = 'rectangular',
    width,
    height,
    ...props
}: SkeletonProps) {
    return (
        <div
            className={cn(
                'animate-pulse',
                variant === 'circular' && 'rounded-full',
                variant === 'text' && 'rounded-md h-4',
                variant === 'rectangular' && 'rounded-xl',
                className
            )}
            style={{
                backgroundColor: 'var(--bg-input)',
                width: width,
                height: height,
            }}
            {...props}
        />
    );
}

// Common skeleton compositions
export function SkeletonCard() {
    return (
        <div className="rounded-2xl p-6 border space-y-4" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-primary)' }}>
            <div className="flex items-center justify-between">
                <Skeleton variant="circular" width={40} height={40} />
                <Skeleton variant="text" width={60} />
            </div>
            <Skeleton variant="text" width="60%" height={28} />
            <Skeleton variant="text" width="40%" />
        </div>
    );
}

export function SkeletonTable() {
    return (
        <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-primary)' }}>
            <div className="p-4 space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4">
                        <Skeleton variant="circular" width={32} height={32} />
                        <Skeleton variant="text" className="flex-1" />
                        <Skeleton variant="text" width={80} />
                        <Skeleton variant="text" width={60} />
                    </div>
                ))}
            </div>
        </div>
    );
}
