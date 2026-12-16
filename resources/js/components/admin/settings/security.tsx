import { Form, router, useHttp } from '@inertiajs/react';
import { useState } from 'react';
import TwoFactorRecoveryCodes from '@/components/two-factor-recovery-codes';
import TwoFactorSetupModal from '@/components/two-factor-setup-modal';
import { useTwoFactorAuth } from '@/hooks/use-two-factor-auth';
import { store } from '@/routes/password/confirm';
import { disable, enable } from '@/routes/two-factor';
import type { AdminAccount } from './account';
import { Row, Section } from './fields';

export default function Security({ user }: { user: AdminAccount }) {
    const password = useHttp({ password: '' });
    const [showSetupModal, setShowSetupModal] = useState(false);
    const {
        qrCodeSvg,
        hasSetupData,
        manualSetupKey,
        clearSetupData,
        clearTwoFactorAuthData,
        fetchSetupData,
        recoveryCodesList,
        fetchRecoveryCodes,
        errors,
    } = useTwoFactorAuth();

    if (user.twoFactor === null) {
        return null;
    }

    return (
        <Section
            title="Security"
            description="Protect your account with an authenticator app."
        >
            <Row label="Two-Factor Authentication">
                <div className="grid justify-items-start gap-3">
                    <span
                        className={
                            user.twoFactor
                                ? 'font-medium text-green-700'
                                : 'text-muted-foreground'
                        }
                    >
                        {user.twoFactor ? 'Enabled' : 'Disabled'}
                    </span>
                    {user.needsPassword ? (
                        <form
                            className="grid w-full gap-2"
                            onSubmit={async (event) => {
                                event.preventDefault();

                                try {
                                    await password.submit(store());
                                    password.reset();
                                    router.reload({ only: ['account'] });
                                } catch {
                                    password.setError(
                                        'password',
                                        'Could not confirm your password. Check it and try again.',
                                    );
                                }
                            }}
                        >
                            <label htmlFor="security-password">
                                Confirm your password to manage 2FA
                            </label>
                            <input
                                id="security-password"
                                type="password"
                                required
                                autoComplete="current-password"
                                className="ka-input w-full"
                                value={password.data.password}
                                onChange={(e) =>
                                    password.setData('password', e.target.value)
                                }
                            />
                            {password.errors.password && (
                                <p role="alert" className="text-destructive">
                                    {password.errors.password}
                                </p>
                            )}
                            <button
                                disabled={password.processing}
                                className="ka-btn w-fit"
                            >
                                Confirm password
                            </button>
                        </form>
                    ) : user.twoFactor ? (
                        <>
                            <Form
                                {...disable.form()}
                                options={{ preserveScroll: true }}
                                onSuccess={clearTwoFactorAuthData}
                            >
                                {({ processing }) => (
                                    <button
                                        className="ka-btn text-destructive"
                                        disabled={processing}
                                    >
                                        Disable 2FA
                                    </button>
                                )}
                            </Form>
                            <TwoFactorRecoveryCodes
                                recoveryCodesList={recoveryCodesList}
                                fetchRecoveryCodes={fetchRecoveryCodes}
                                errors={errors}
                            />
                        </>
                    ) : hasSetupData ? (
                        <button
                            className="ka-btn"
                            type="button"
                            onClick={() => setShowSetupModal(true)}
                        >
                            Continue setup
                        </button>
                    ) : (
                        <Form
                            {...enable.form()}
                            options={{ preserveScroll: true }}
                            onSuccess={() => setShowSetupModal(true)}
                        >
                            {({ processing }) => (
                                <button
                                    className="ka-btn"
                                    disabled={processing}
                                >
                                    Enable 2FA
                                </button>
                            )}
                        </Form>
                    )}
                </div>
                <TwoFactorSetupModal
                    isOpen={showSetupModal}
                    onClose={() => setShowSetupModal(false)}
                    requiresConfirmation={user.requiresConfirmation}
                    twoFactorEnabled={user.twoFactor}
                    qrCodeSvg={qrCodeSvg}
                    manualSetupKey={manualSetupKey}
                    clearSetupData={clearSetupData}
                    fetchSetupData={fetchSetupData}
                    errors={errors}
                />
            </Row>
        </Section>
    );
}
