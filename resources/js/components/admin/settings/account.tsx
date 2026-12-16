import { useDemo } from '@/components/admin/demo';
import { Field, Row, Section, Toggle } from './fields';
export default function Account() {
    const [avatar, setAvatar] = useDemo(
        'settings.picture',
        '/img/admin/person2.webp',
    );

    return (
        <>
            <Section
                title="Profile Information"
                description="Manage your personal details and keep your contact info up to date."
            >
                <Row label="Profile Picture">
                    <div className="flex items-center gap-4">
                        {avatar ? (
                            <img
                                src={avatar}
                                alt="Profile"
                                className="size-12 rounded-full object-cover"
                            />
                        ) : (
                            <span className="grid size-12 place-items-center rounded-full bg-muted">
                                B
                            </span>
                        )}
                        <button
                            type="button"
                            className="text-muted-foreground"
                            onClick={() => setAvatar('')}
                        >
                            Delete
                        </button>
                        <label className="relative cursor-pointer">
                            Update
                            <input
                                type="file"
                                accept="image/*"
                                aria-label="Update profile picture"
                                className="absolute inset-0 w-full cursor-pointer opacity-0"
                                onChange={(e) => {
                                    const f = e.target.files?.[0];

                                    if (f?.type.startsWith('image/')) {
                                        const reader = new FileReader();
                                        reader.onload = () =>
                                            setAvatar(String(reader.result));
                                        reader.readAsDataURL(f);
                                    }

                                    e.target.value = '';
                                }}
                            />
                        </label>
                    </div>
                </Row>
                <Field label="Name" value="Bessie Cooper" />
                <Field label="Email" type="email" value="bcooper@boutiq.co" />
                <Field
                    label="Phone Number"
                    type="tel"
                    value="+62532 4892 0287"
                />
            </Section>
            <Section
                title="Security"
                description="Keep your account secure with extra authentication and alerts."
            >
                <Toggle
                    label="Two-Factor Authentication"
                    description="Add an extra layer of protection to your account."
                    initial
                />
                <Toggle
                    label="Login Alert Notification"
                    description="Get notified when your account is accessed from a new device."
                    initial
                />
            </Section>
            <Section
                title="Password Management"
                description="Change your password regularly to keep your account safe."
            >
                {['Old Password', 'New Password', 'Confirm New Password'].map(
                    (label, i) => (
                        <Row key={label} label={label} id={'password-' + i}>
                            <input
                                className="ka-input w-full"
                                id={'password-' + i}
                                type="password"
                                autoComplete="off"
                                name={'demoPassword' + i}
                                placeholder={
                                    [
                                        'Enter old password',
                                        'Enter new password',
                                        'Re-enter new password',
                                    ][i]
                                }
                            />
                        </Row>
                    ),
                )}
            </Section>
        </>
    );
}
