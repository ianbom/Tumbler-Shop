import { cn } from '@/lib/utils';

export default function AppLogo({ className }: { className?: string }) {
    return (
        <img
            src="/img/tumbler/mark.png"
            alt="Tumbler"
            className={cn(
                'h-8 w-auto object-contain',
                className,
            )}
        />
    );
}
