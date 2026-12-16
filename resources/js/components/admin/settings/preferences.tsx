import { useState } from 'react';
import { exportRows, notify, useDemo } from '@/components/admin/demo';
import { Modal } from '@/components/admin/shared';
import { Choice, Field, Row, Section, Toggle } from './fields';

const apps = [
    ['Slack', 'Get order and message alerts in your Slack channels.'],
    ['Google Analytics', 'Track store traffic and conversion metrics.'],
    ['Stripe', 'Accept card payments and manage payouts.'],
    ['Mailchimp', 'Sync customers and send marketing campaigns.'],
    ['Zapier', 'Automate workflows with 5,000+ apps.'],
];
export default function Preferences({ tab }: { tab: string }) {
    const [dialog, setDialog] = useState(''),
        [plan, setPlan] = useDemo('settings.plan', 'Business Pro'),
        [card, setCard] = useDemo('settings.payment', 'Visa ending in 4242'),
        [connected, setConnected] = useDemo(
            'settings.integrations',
            apps.slice(0, 3).map((a) => a[0]),
        ),
        [deleted, setDeleted] = useDemo('settings.deleted', false);

    if (tab === 'Appearance') {
        return (
            <>
                <Section
                    title="Theme"
                    description="Customize how the dashboard looks on your device."
                >
                    <Choice
                        label="Language"
                        items={['English', 'Deutsch', 'Español']}
                        initial="English"
                    />
                </Section>
                <Section
                    title="Preferences"
                    description="Fine-tune the interface to your liking."
                >
                    <Toggle
                        label="Compact Mode"
                        description="Reduce paddings and font sizes to fit more content on screen."
                    />
                    <Toggle
                        label="Reduce Motion"
                        description="Minimize animations and transition effects across the dashboard."
                    />
                </Section>
            </>
        );
    }

    if (tab === 'Notifications') {
        return (
            <>
                <Section
                    title="Email Notifications"
                    description="Choose which updates you want to receive in your inbox."
                >
                    <Toggle
                        initial
                        label="New Orders"
                        description="Get an email every time a new order is placed."
                    />
                    <Toggle
                        initial
                        label="Order Status Updates"
                        description="Shipping, delivery and cancellation updates for your orders."
                    />
                    <Toggle
                        label="Weekly Summary"
                        description="A weekly report of your store's sales and performance."
                    />
                    <Toggle
                        label="Marketing & Promotions"
                        description="Product news, tips and special offers from our team."
                    />
                </Section>
                <Section
                    title="Push Notifications"
                    description="Real-time alerts delivered to your browser and mobile devices."
                >
                    <Toggle
                        initial
                        label="New Messages"
                        description="Notify me when a customer sends a new message."
                    />
                    <Toggle
                        initial
                        label="Low Stock Alerts"
                        description="Warn me when a product's stock falls below the threshold."
                    />
                    <Toggle
                        label="Product Reviews"
                        description="Notify me when a customer leaves a new review."
                    />
                </Section>
            </>
        );
    }

    if (tab === 'Integrations') {
        return (
            <Section
                title="Connected Apps"
                description="Connect third-party tools to extend your store's capabilities."
            >
                {apps.map(([name, description]) => (
                    <div
                        key={name}
                        className="flex max-w-3xl items-center justify-between gap-3 border-b pb-4"
                    >
                        <div>
                            <strong>{name}</strong>
                            <p className="text-muted-foreground">
                                {description}
                            </p>
                        </div>
                        <button
                            aria-pressed={connected.includes(name)}
                            type="button"
                            className="ka-btn"
                            onClick={() =>
                                setConnected((old) =>
                                    old.includes(name)
                                        ? old.filter((x) => x !== name)
                                        : [...old, name],
                                )
                            }
                        >
                            {connected.includes(name) ? 'Connected' : 'Connect'}
                        </button>
                    </div>
                ))}
            </Section>
        );
    }

    if (tab === 'Privacy & Data') {
        return (
            <>
                <Section
                    title="Privacy"
                    description="Control how your information is used and shared."
                >
                    <Choice
                        label="Profile Visibility"
                        initial="Team only"
                        items={['Everyone', 'Team only', 'Only me']}
                    />
                    <Toggle
                        initial
                        label="Show Activity Status"
                        description="Let teammates see when you are online."
                    />
                    <Toggle
                        label="Data Sharing"
                        description="Share anonymized usage data to help improve the product."
                    />
                </Section>
                <Section
                    title="Data"
                    description="Export or permanently remove your account data."
                >
                    <Row label="Export Data">
                        <button
                            className="ka-btn"
                            type="button"
                            onClick={() =>
                                exportRows('demo-account', [
                                    [
                                        'Plan',
                                        'Payment method',
                                        'Connected apps',
                                    ],
                                    [plan, card, connected.join(', ')],
                                ])
                            }
                        >
                            Export Data
                        </button>
                    </Row>
                    <Row label="Delete Account">
                        <button
                            className="ka-btn"
                            type="button"
                            disabled={deleted}
                            onClick={() => setDialog('Delete your account?')}
                        >
                            {deleted
                                ? 'Demo account deleted'
                                : 'Delete Account'}
                        </button>
                    </Row>
                </Section>
                {dialog && (
                    <Modal title={dialog} close={() => setDialog('')}>
                        <p>This removes the demo account for this session.</p>
                        <button
                            className="ka-btn"
                            type="button"
                            onClick={() => setDialog('')}
                        >
                            Cancel
                        </button>
                        <button
                            className="ka-btn primary"
                            type="button"
                            onClick={() => {
                                setDeleted(true);
                                setDialog('');
                                notify('Demo account deleted.');
                            }}
                        >
                            Delete Account
                        </button>
                    </Modal>
                )}
            </>
        );
    }

    return (
        <>
            <Section
                title="Current Plan"
                description="Manage your subscription plan and billing preferences."
            >
                <Row label="Plan">
                    <strong>{plan}</strong>{' '}
                    <span className="rounded-full bg-muted px-2">
                        {plan === 'Cancelled' ? 'Inactive' : 'Active'}
                    </span>
                    <p className="my-2 text-muted-foreground">
                        {plan === 'Business Pro'
                            ? '$49/month — renews on 01 January, 2026'
                            : plan === 'Starter'
                              ? '$19/month'
                              : 'No upcoming renewal'}
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {['Change Plan', 'Cancel Subscription'].map((a) => (
                            <button
                                type="button"
                                key={a}
                                className="ka-btn"
                                onClick={() => setDialog(a)}
                            >
                                {a}
                            </button>
                        ))}
                    </div>
                </Row>
                <Row label="Payment Method">
                    <p>{card}</p>
                    <p className="text-muted-foreground">Expires 08/2027</p>
                    <button
                        type="button"
                        className="ka-btn mt-2"
                        onClick={() => setDialog('Edit Payment Method')}
                    >
                        Edit
                    </button>
                </Row>
                <Field
                    label="Billing Email"
                    type="email"
                    value="billing@boutiq.co"
                />
            </Section>
            <Section
                title="Invoices"
                description="Download your previous invoices and receipts."
            >
                <Row label="Invoice History">
                    {['Dec', 'Nov', 'Oct'].map((month, i) => {
                        const id = 'INV-2025-0' + (12 - i);

                        return (
                            <button
                                type="button"
                                key={id}
                                className="flex w-full flex-wrap justify-between gap-2 border-b py-3 text-left"
                                onClick={() =>
                                    exportRows(id, [
                                        ['Invoice', 'Date', 'Amount', 'Status'],
                                        [
                                            id,
                                            '01 ' + month + ', 2025',
                                            '$49.00',
                                            'Paid',
                                        ],
                                    ])
                                }
                            >
                                <span>{id}</span>
                                <span>01 {month}, 2025</span>
                                <span>$49.00</span>
                                <span>Paid</span>
                            </button>
                        );
                    })}
                </Row>
            </Section>
            {dialog && (
                <Modal title={dialog} close={() => setDialog('')}>
                    {(dialog === 'Change Plan'
                        ? ['Starter', 'Business Pro']
                        : dialog === 'Cancel Subscription'
                          ? ['Confirm cancellation']
                          : ['Visa ending in 4242', 'Mastercard ending in 4444']
                    ).map((choice) => (
                        <button
                            type="button"
                            className="ka-btn"
                            key={choice}
                            onClick={() => {
                                if (dialog === 'Edit Payment Method') {
                                    setCard(choice);
                                } else {
                                    setPlan(
                                        dialog === 'Cancel Subscription'
                                            ? 'Cancelled'
                                            : choice,
                                    );
                                }

                                setDialog('');
                            }}
                        >
                            {choice}
                        </button>
                    ))}
                </Modal>
            )}
        </>
    );
}
