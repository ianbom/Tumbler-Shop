import { Form, Head } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Spinner } from '@/components/ui/spinner';
import { register } from '@/routes';
import { redirect as googleRedirect } from '@/routes/auth/google';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
    canRegister: boolean;
};

export default function Login({
    status,
    canResetPassword,
    canRegister,
}: Props) {
    return (
        <>
            <Head title="Masuk" />

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-5"
            >
                {({ processing, errors }) => (
                    <>
                        {status && (
                            <div
                                role="status"
                                className="rounded-lg border border-input bg-surface-soft px-4 py-3 text-sm font-semibold text-ink"
                            >
                                {status}
                            </div>
                        )}

                        <div className="space-y-5">
                            <div className="grid gap-2.5">
                                <label
                                    htmlFor="email"
                                    className="text-[12px] font-extrabold text-ink"
                                >
                                    Email
                                </label>
                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    aria-invalid={Boolean(errors.email)}
                                    aria-describedby={
                                        errors.email ? 'email-error' : undefined
                                    }
                                    required
                                    autoFocus
                                    autoComplete="email"
                                    placeholder="nama@contoh.com"
                                    className="h-12 w-full rounded-md border border-input bg-white px-4 text-[15px] font-medium text-ink outline-none placeholder:text-muted-foreground focus:border-primary"
                                />
                                <InputError
                                    id="email-error"
                                    message={errors.email}
                                />
                            </div>

                            <div className="grid gap-2.5">
                                <div className="flex items-center justify-between gap-4">
                                    <label
                                        htmlFor="password"
                                        className="text-[12px] font-extrabold text-ink"
                                    >
                                        Kata sandi
                                    </label>
                                    {canResetPassword && (
                                        <TextLink
                                            href={request()}
                                            className="text-[11px] font-bold text-primary underline hover:text-primary-hover"
                                        >
                                            Lupa kata sandi?
                                        </TextLink>
                                    )}
                                </div>
                                <PasswordInput
                                    id="password"
                                    name="password"
                                    aria-invalid={Boolean(errors.password)}
                                    aria-describedby={
                                        errors.password
                                            ? 'password-error'
                                            : undefined
                                    }
                                    required
                                    autoComplete="current-password"
                                    placeholder="Kata sandi"
                                    className="h-12 rounded-md border-input bg-white pr-12 text-[15px] font-medium text-ink placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-0"
                                />
                                <InputError
                                    id="password-error"
                                    message={errors.password}
                                />
                            </div>

                            <div className="flex items-center gap-3 pt-1">
                                <Checkbox
                                    id="remember"
                                    name="remember"
                                    className="size-4 rounded-md border-input data-[state=checked]:border-primary data-[state=checked]:bg-primary"
                                />
                                <label
                                    htmlFor="remember"
                                    className="text-sm font-medium text-ink"
                                >
                                    Ingat saya
                                </label>
                            </div>

                            <Button
                                type="submit"
                                className="mt-1 h-12 w-full rounded-md bg-primary text-[12px] font-extrabold text-white shadow-none hover:bg-primary-hover focus-visible:ring-0"
                                disabled={processing}
                                data-test="login-button"
                            >
                                {processing && <Spinner />}
                                Masuk
                            </Button>
                        </div>

                        <div className="relative py-1 text-center">
                            <div className="absolute inset-x-0 top-1/2 border-t border-hairline" />
                            <span className="relative bg-white px-4 text-sm font-medium text-muted-foreground">
                                atau
                            </span>
                        </div>

                        <Button
                            type="button"
                            variant="outline"
                            className="h-12 w-full rounded-md border-primary bg-white text-[12px] font-extrabold text-primary shadow-none hover:bg-surface-soft hover:text-primary"
                            onClick={() => {
                                window.location.href = googleRedirect.url();
                            }}
                        >
                            <svg
                                aria-hidden="true"
                                className="size-4"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    fill="currentColor"
                                    d="M21.35 11.1h-9.18v2.98h5.29c-.23 1.6-1.6 4.69-5.29 4.69-3.18 0-5.78-2.63-5.78-5.88S8.99 7 12.17 7c1.81 0 3.03.77 3.72 1.44l2.53-2.44c-1.62-1.51-3.72-2.44-6.25-2.44C7.01 3.56 2.82 7.74 2.82 12.9s4.19 9.34 9.35 9.34c5.39 0 8.96-3.79 8.96-9.13 0-.61-.07-1.08-.15-1.55z"
                                />
                            </svg>
                            Masuk dengan Google
                        </Button>

                        {canRegister && (
                            <p className="text-center text-sm font-medium text-muted-foreground">
                                Belum punya akun?{' '}
                                <TextLink
                                    href={register()}
                                    className="font-bold text-primary no-underline hover:text-primary-hover"
                                >
                                    Daftar
                                </TextLink>
                            </p>
                        )}
                    </>
                )}
            </Form>
        </>
    );
}

Login.layout = {
    title: 'Masuk',
    description: 'Masuk untuk melihat pesanan dan melanjutkan belanja.',
};
