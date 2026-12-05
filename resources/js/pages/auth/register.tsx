import { Form, Head } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { login } from '@/routes';
import { store } from '@/routes/register';

export default function Register() {
    return (
        <>
            <Head title="Daftar" />

            <Form
                {...store.form()}
                resetOnSuccess={['password', 'password_confirmation']}
                disableWhileProcessing
                className="flex flex-col gap-5"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="space-y-5">
                            <div className="grid gap-2.5">
                                <label
                                    htmlFor="name"
                                    className="text-[12px] font-extrabold text-ink"
                                >
                                    Nama lengkap
                                </label>
                                <input
                                    id="name"
                                    type="text"
                                    required
                                    autoFocus
                                    autoComplete="name"
                                    name="name"
                                    aria-invalid={Boolean(errors.name)}
                                    aria-describedby={
                                        errors.name ? 'name-error' : undefined
                                    }
                                    placeholder="Nama lengkap"
                                    className="h-12 w-full rounded-md border border-input bg-white px-4 text-[15px] font-medium text-ink outline-none placeholder:text-muted-foreground focus:border-primary"
                                />
                                <InputError
                                    id="name-error"
                                    message={errors.name}
                                    className="mt-0"
                                />
                            </div>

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
                                    required
                                    autoComplete="email"
                                    name="email"
                                    aria-invalid={Boolean(errors.email)}
                                    aria-describedby={
                                        errors.email ? 'email-error' : undefined
                                    }
                                    placeholder="nama@contoh.com"
                                    className="h-12 w-full rounded-md border border-input bg-white px-4 text-[15px] font-medium text-ink outline-none placeholder:text-muted-foreground focus:border-primary"
                                />
                                <InputError
                                    id="email-error"
                                    message={errors.email}
                                />
                            </div>

                            <div className="grid gap-2.5">
                                <label
                                    htmlFor="password"
                                    className="text-[12px] font-extrabold text-ink"
                                >
                                    Kata sandi
                                </label>
                                <PasswordInput
                                    id="password"
                                    required
                                    autoComplete="new-password"
                                    name="password"
                                    aria-invalid={Boolean(errors.password)}
                                    aria-describedby={
                                        errors.password
                                            ? 'password-error'
                                            : undefined
                                    }
                                    placeholder="Kata sandi"
                                    className="h-12 rounded-md border-input bg-white pr-12 text-[15px] font-medium text-ink placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-0"
                                />
                                <InputError
                                    id="password-error"
                                    message={errors.password}
                                />
                            </div>

                            <div className="grid gap-2.5">
                                <label
                                    htmlFor="password_confirmation"
                                    className="text-[12px] font-extrabold text-ink"
                                >
                                    Konfirmasi kata sandi
                                </label>
                                <PasswordInput
                                    id="password_confirmation"
                                    required
                                    autoComplete="new-password"
                                    name="password_confirmation"
                                    aria-invalid={Boolean(
                                        errors.password_confirmation,
                                    )}
                                    aria-describedby={
                                        errors.password_confirmation
                                            ? 'password-confirmation-error'
                                            : undefined
                                    }
                                    placeholder="Konfirmasi kata sandi"
                                    className="h-12 rounded-md border-input bg-white pr-12 text-[15px] font-medium text-ink placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-0"
                                />
                                <InputError
                                    id="password-confirmation-error"
                                    message={errors.password_confirmation}
                                />
                            </div>

                            <Button
                                type="submit"
                                className="mt-1 h-12 w-full rounded-md bg-primary text-[12px] font-extrabold text-white shadow-none hover:bg-primary-hover focus-visible:ring-0"
                                disabled={processing}
                                data-test="register-user-button"
                            >
                                {processing && <Spinner />}
                                Buat akun
                            </Button>
                        </div>

                        <p className="text-center text-sm font-medium text-muted-foreground">
                            Sudah punya akun?{' '}
                            <TextLink
                                href={login()}
                                className="font-bold text-primary no-underline hover:text-primary-hover"
                            >
                                Masuk
                            </TextLink>
                        </p>
                    </>
                )}
            </Form>
        </>
    );
}

Register.layout = {
    title: 'Daftar',
    description: 'Buat akun untuk menyimpan alamat dan melihat pesanan.',
};
