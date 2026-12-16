import {
    Bell,
    ClipboardList,
    Palette,
    Share2,
    ShieldCheck,
    UserRound,
} from 'lucide-react';
import { useState } from 'react';
import { notify } from '@/components/admin/demo';
import Account from '@/components/admin/settings/account';
import Preferences from '@/components/admin/settings/preferences';

const tabs = [
    { label: 'Account Settings', icon: UserRound },
    { label: 'Billing & Subscription', icon: ShieldCheck },
    { label: 'Appearance', icon: Palette },
    { label: 'Notifications', icon: Bell },
    { label: 'Integrations', icon: Share2 },
    { label: 'Privacy & Data', icon: ClipboardList },
];
export default function Settings() {
    const [tab, setTab] = useState(tabs[0].label);

    return (
        <>
            <header className="ka-title">
                <h1>Settings</h1>
                <button
                    type="submit"
                    form="demo-settings"
                    className="ka-btn primary"
                >
                    Save Changes
                </button>
            </header>
            <nav className="ka-tabs my-2 w-fit" aria-label="Settings sections">
                {tabs.map(({ label, icon: Icon }) => (
                    <button
                        key={label}
                        type="button"
                        aria-pressed={tab === label}
                        onClick={() => setTab(label)}
                    >
                        <Icon size={16} />
                        {label}
                    </button>
                ))}
            </nav>
            <form
                className="grid gap-8"
                id="demo-settings"
                onSubmit={(e) => {
                    e.preventDefault();
                    const fields = Array.from(
                        e.currentTarget.querySelectorAll<HTMLInputElement>(
                            'input[type=password]',
                        ),
                    );

                    if (fields.some((f) => f.value)) {
                        if (
                            fields.some((f) => !f.value) ||
                            fields[1].value !== fields[2].value
                        ) {
                            notify(
                                'Enter all three demo passwords and confirm the new password.',
                            );

                            return;
                        }

                        fields.forEach((f) => {
                            f.value = '';
                        });
                    }

                    notify('Your changes have been saved successfully.');
                }}
            >
                {tab === tabs[0].label ? (
                    <Account />
                ) : (
                    <Preferences key={tab} tab={tab} />
                )}
            </form>
        </>
    );
}
