import { Link } from '@inertiajs/react';
import { send } from '@/routes/verification';
import { Row, Section } from './fields';

export type AdminAccount = {
    name: string;
    email: string;
    phone: string | null;
    verified: boolean;
    google: boolean;
    verificationSent: boolean;
    needsPassword: boolean;
    requiresConfirmation: boolean;
    twoFactor: boolean | null;
};

export default function Account({
    user,
    errors,
}: {
    user: AdminAccount;
    errors: Record<string, string>;
}) {
    return (
        <>
            <Section
                title="Profile Information"
                description="Manage your personal details and keep your contact info up to date."
            >
                {(
                    [
                        ['name', 'Name', 'text'],
                        ['email', 'Email', 'email'],
                        ['phone', 'Phone Number', 'tel'],
                    ] as const
                ).map(([key, label, type]) => (
                    <Row key={key} label={label} id={key} error={errors[key]}>
                        <input
                            name={key}
                            id={key}
                            type={type}
                            className="ka-input w-full"
                            defaultValue={user[key] ?? ''}
                            required={key !== 'phone'}
                            readOnly={key === 'email' && user.google}
                            aria-invalid={!!errors[key]}
                        />
                        {key === 'email' && (
                            <p className="mt-1 text-xs text-muted-foreground">
                                {user.google
                                    ? 'Email is managed by Google.'
                                    : 'To change your email, enter your current password and verify the new address after saving.'}
                                {!user.verified && (
                                    <Link
                                        className="ml-1 underline"
                                        href={send()}
                                        as="button"
                                        type="button"
                                    >
                                        {user.verificationSent
                                            ? 'Verification link sent'
                                            : 'Resend verification email'}
                                    </Link>
                                )}
                            </p>
                        )}
                    </Row>
                ))}
            </Section>
            <Section
                title="Password Management"
                description={
                    user.verified
                        ? 'Leave these fields blank to keep your current password.'
                        : 'Verify your email before changing your password.'
                }
            >
                {(
                    [
                        ['current_password', 'Current Password'],
                        ['password', 'New Password'],
                        ['password_confirmation', 'Confirm New Password'],
                    ] as const
                ).map(([key, label]) => (
                    <Row key={key} label={label} id={key} error={errors[key]}>
                        <input
                            id={key}
                            name={key}
                            type="password"
                            className="ka-input w-full"
                            placeholder={label}
                            autoComplete={
                                key === 'current_password'
                                    ? 'current-password'
                                    : 'new-password'
                            }
                            disabled={
                                !user.verified && key !== 'current_password'
                            }
                            aria-invalid={!!errors[key]}
                        />
                    </Row>
                ))}
            </Section>
        </>
    );
}
