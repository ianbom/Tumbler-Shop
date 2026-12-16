import { cn } from '@/lib/utils';

export default function AppLogo({ className }: { className?: string }) {
    return (
        <img
            src="/img/icon.png"
            alt="Kenkay Drinkware"
            width={1024}
            height={1024}
            className={cn('h-8 w-auto object-contain', className)}
        />
    );
}
