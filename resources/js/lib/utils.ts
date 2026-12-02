import type { InertiaLinkProps } from '@inertiajs/react';
import { clsx } from 'clsx';
import type { ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function toUrl(url: NonNullable<InertiaLinkProps['href']>): string {
    return typeof url === 'string' ? url : url.url;
}

export function normalizeWhatsappPhone(value?: string | null): string | null {
    const digits = (value ?? '').replace(/[\s()+.-]/g, '');
    const phone = digits.startsWith('0') ? '62' + digits.slice(1) : digits;

    return /^[1-9]\d{7,14}$/.test(phone) ? phone : null;
}
