import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import AppLogo from '@/components/app-logo';
import { home } from '@/routes';

type AuthLayoutProps = {
    title?: string;
    description?: string;
    children: ReactNode;
};

export default function AuthLayout({
    title,
    description,
    children,
}: AuthLayoutProps) {
    return (
        <main className="shop-surface grid min-h-svh lg:grid-cols-2">
            <div className="flex min-w-0 items-center justify-center px-5 py-8 sm:px-10 sm:py-12">
                <div className="w-full max-w-[460px]">
                    <Link
                        href={home.url()}
                        className="mb-8 inline-flex min-h-11 items-center gap-3 rounded-md text-ink"
                        aria-label="Beranda Tumbler"
                    >
                        <AppLogo className="size-9" />
                        <span className="shop-page-title text-2xl">
                            Tumbler
                        </span>
                    </Link>

                    {(title || description) && (
                        <header className="mb-7 space-y-2">
                            {title && (
                                <h1 className="shop-page-title text-4xl leading-tight text-ink sm:text-5xl">
                                    {title}
                                </h1>
                            )}
                            {description && (
                                <p className="text-sm leading-6 text-muted-foreground">
                                    {description}
                                </p>
                            )}
                        </header>
                    )}

                    {children}
                </div>
            </div>

            <div className="relative hidden bg-surface-soft lg:block">
                <div className="absolute inset-0 grid place-items-center p-8 xl:p-12">
                    <img
                        src="/img/tumbler/site/auth.webp"
                        alt=""
                        className="max-h-full w-full object-contain"
                    />
                </div>
            </div>
        </main>
    );
}
