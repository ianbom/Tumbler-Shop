import { Form, Head, Link } from '@inertiajs/react';
import { CreditCard, Store, Truck, UserRound } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import Account from '@/components/admin/settings/account';
import type { AdminAccount } from '@/components/admin/settings/account';
import { Row, Section } from '@/components/admin/settings/fields';
import Security from '@/components/admin/settings/security';
import Shipping from '@/components/admin/settings/shipping';
import DeleteUser from '@/components/delete-user';
import {
    account,
    index,
    payment,
    shipping,
    store,
    update,
} from '@/routes/admin/settings';

const tabs = [
    ['account', 'Account Settings', UserRound, index],
    ['store', 'Store Settings', Store, store],
    ['payment', 'Payment Settings', CreditCard, payment],
    ['shipping', 'Shipping Settings', Truck, shipping],
] as const;
type SectionKey = (typeof tabs)[number][0];
type Props = {
    activeSection: SectionKey;
    account: AdminAccount;
    sections: Record<
        Exclude<SectionKey, 'account'>,
        {
            title: string;
            description: string;
            fields: { key: string; label: string; input?: string }[];
        }
    >;
    values: Record<string, string | null>;
};

export default function Settings({
    activeSection,
    account: user,
    sections,
    values,
}: Props) {
    const [revision, saved] = useState(0);
    const [lookingUp, setLookingUp] = useState(false);
    const section =
        activeSection === 'account' ? null : sections[activeSection];

    return (
        <>
            <Head title="Settings" />
            <Form
                key={activeSection + revision}
                action={section ? update() : account()}
                className="contents"
                options={{ preserveScroll: true }}
                onSuccess={() => {
                    saved((n) => n + 1);
                    toast.success('Changes saved.');
                }}
                onError={() => toast.error('Review the highlighted fields.')}
            >
                {({ processing, errors, isDirty }) => (
                    <>
                        <header className="ka-title">
                            <h1>Settings</h1>
                            <button
                                type="submit"
                                disabled={processing || lookingUp}
                                className="ka-btn primary"
                            >
                                {processing ? 'Saving…' : 'Save Changes'}
                            </button>
                        </header>
                        <nav
                            className="ka-tabs my-2 w-fit"
                            aria-label="Settings sections"
                        >
                            {tabs.map(([key, label, Icon, route]) => (
                                <Link
                                    key={key}
                                    href={route()}
                                    aria-current={
                                        activeSection === key
                                            ? 'page'
                                            : undefined
                                    }
                                    onBefore={() =>
                                        !processing &&
                                        (!isDirty ||
                                            window.confirm(
                                                'Discard unsaved changes?',
                                            ))
                                    }
                                    className={
                                        'flex shrink-0 items-center gap-2 rounded-full px-3 py-1 font-medium ' +
                                        (activeSection === key
                                            ? 'bg-white shadow-xs'
                                            : 'text-muted-foreground')
                                    }
                                >
                                    <Icon size={16} />
                                    {label}
                                </Link>
                            ))}
                        </nav>
                        <fieldset
                            disabled={processing}
                            className="grid min-w-0 gap-8"
                        >
                            {!section ? (
                                <Account user={user} errors={errors} />
                            ) : (
                                <Section
                                    title={section.title}
                                    description={section.description}
                                >
                                    {activeSection === 'shipping' && (
                                        <Shipping
                                            values={values}
                                            errors={errors}
                                            setLookingUp={setLookingUp}
                                        />
                                    )}
                                    {section.fields
                                        .filter(
                                            ({ key }) =>
                                                activeSection !== 'shipping' ||
                                                key === 'origin_note' ||
                                                key === 'shipping_couriers',
                                        )
                                        .map(({ key, label, input }) => (
                                            <SettingField
                                                key={key}
                                                name={key}
                                                label={label}
                                                input={input}
                                                value={values[key]}
                                                error={errors[key]}
                                            />
                                        ))}
                                </Section>
                            )}
                        </fieldset>
                    </>
                )}
            </Form>
            {!section && user.verified && (
                <div className="ka-account grid max-w-3xl min-w-0 gap-4 border-t pt-8">
                    <Security user={user} />
                    <DeleteUser />
                </div>
            )}
        </>
    );
}

function SettingField({
    name,
    label,
    input,
    value,
    error,
}: {
    name: string;
    label: string;
    input?: string;
    value?: string | null;
    error?: string;
}) {
    const duration = name === 'payment_expiry_duration';
    const fee = name === 'payment_service_fee';
    const props = {
        id: name,
        name,
        defaultValue: value ?? (duration ? '1440' : fee ? '0' : ''),
        'aria-invalid': !!error,
    };

    return (
        <Row label={label} id={name} error={error}>
            {input === 'textarea' ? (
                <textarea
                    {...props}
                    rows={3}
                    className="ka-input min-h-24 w-full resize-y py-2"
                />
            ) : (
                <input
                    {...props}
                    className="ka-input w-full"
                    type={input ?? 'text'}
                    required={duration || fee}
                    min={duration ? 1 : fee ? 0 : undefined}
                    max={duration ? 10080 : undefined}
                    step={fee ? '0.01' : undefined}
                />
            )}
            {name === 'shipping_couriers' && (
                <p className="mt-1 text-xs text-muted-foreground">
                    Separate courier codes with commas, e.g. jne,jnt,sicepat.
                </p>
            )}
        </Row>
    );
}
