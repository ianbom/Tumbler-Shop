import { router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { getPaginationDirection } from '@/lib/pagination';

type Paginator = {
    per_page?: number;
};

const perPageOptions = [10, 50, 100];

export function PaginationLabel({ label }: { label: string }) {
    const direction = getPaginationDirection(label);

    if (!direction) {
        return <span>{label.replace(/&hellip;|&#8230;/g, '…')}</span>;
    }

    const Icon = direction === 'previous' ? ChevronLeft : ChevronRight;

    return (
        <>
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="sr-only">
                {direction === 'previous' ? 'Previous page' : 'Next page'}
            </span>
        </>
    );
}

export function PerPageSelect({ paginator }: { paginator: Paginator }) {
    return (
        <Select
            value={String(paginator.per_page ?? 10)}
            onValueChange={(value) => {
                const url = new URL(window.location.href);

                url.searchParams.set('per_page', value);
                url.searchParams.set('page', '1');

                router.get(
                    `${url.pathname}${url.search}`,
                    {},
                    { preserveState: true, replace: true },
                );
            }}
        >
            <SelectTrigger className="h-9 w-[92px] rounded-md border-input bg-white text-xs text-muted-foreground shadow-none">
                <SelectValue />
            </SelectTrigger>
            <SelectContent align="end" side="top">
                {perPageOptions.map((perPage) => (
                    <SelectItem key={perPage} value={String(perPage)}>
                        {perPage}/page
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
