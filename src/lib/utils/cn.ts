// ===========================================
// Class Name Utility (cn)
// ===========================================

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merges class names with conflict resolution via tailwind-merge.
 * Use this everywhere you compose TailwindCSS classes.
 */
export function cn(...inputs: ClassValue[]): string {
    return twMerge(clsx(inputs));
}
