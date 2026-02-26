// ===========================================
// Badge Component
// ===========================================

'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils/cn';

const badgeVariants = cva(
    'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors',
    {
        variants: {
            variant: {
                default: 'bg-violet-500/10 text-violet-400 border border-violet-500/20',
                success: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
                warning: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
                danger: 'bg-red-500/10 text-red-400 border border-red-500/20',
                info: 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
                neutral: 'bg-gray-500/10 text-gray-400 border border-gray-500/20',
            },
        },
        defaultVariants: {
            variant: 'default',
        },
    }
);

export interface BadgeProps
    extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> { }

export function Badge({ className, variant, ...props }: BadgeProps) {
    return (
        <span className={cn(badgeVariants({ variant }), className)} {...props} />
    );
}
