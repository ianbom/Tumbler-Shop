import { cn } from '@/lib/utils';

export default function AppLogo({ className }: { className?: string }) {
    return (
        <img
            src="/img/icon.jpg"
            alt="Kenkay Drinkware"
            width={1254}
            height={1254}
            className={cn('h-8 w-auto object-contain', className)}
        />
    );
}
