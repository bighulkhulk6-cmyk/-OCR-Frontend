// ===========================================
// Button Component
// ===========================================

'use client';

import { forwardRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils/cn';
import { Loader2 } from 'lucide-react';

const buttonVariants = cva(
    'inline-flex items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/50 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
    {
        variants: {
            variant: {
                primary: 'bg-gradient-to-r from-violet-600 to-violet-500 text-white hover:opacity-90 shadow-lg shadow-violet-500/20',
                secondary: 'bg-white/5 border border-white/10 text-white hover:bg-white/10',
                ghost: 'hover:bg-white/5 text-inherit',
                destructive: 'bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20',
                outline: 'border text-inherit hover:bg-white/5',
                link: 'text-violet-400 underline-offset-4 hover:underline',
            },
            size: {
                sm: 'h-9 px-3 text-xs',
                md: 'h-10 px-5 text-sm',
                lg: 'h-12 px-8 text-base',
                icon: 'h-10 w-10',
            },
        },
        defaultVariants: {
            variant: 'primary',
            size: 'md',
        },
    }
);

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
    isLoading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant, size, isLoading, children, disabled, ...props }, ref) => {
        return (
            <button
                className={cn(buttonVariants({ variant, size, className }))}
                ref={ref}
                disabled={disabled || isLoading}
                {...props}
            >
                {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                {children}
            </button>
        );
    }
);

Button.displayName = 'Button';

export { Button, buttonVariants };
