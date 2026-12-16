import { Form } from '@inertiajs/react';
import { Modal } from '@/components/admin/shared';
import type { Customer } from '@/data/admin/customers';
import { store, update } from '@/routes/admin/customers';

export default function CustomerForm({
    customer,
    close,
}: {
    customer?: Customer & { email: string; google_linked: boolean };
    close: () => void;
}) {
    return (
        <Modal title={customer ? 'Edit' : 'Add Customer'} close={close}>
            {!customer && (
                <p>New customers can set a password using Forgot Password.</p>
            )}
            <Form
                action={customer ? update.url(customer.id) : store.url()}
                method="post"
                onSuccess={close}
                options={{ preserveState: customer ? true : 'errors' }}
                className="grid gap-4"
            >
                {({ errors, processing }) => (
                    <>
                        {customer && (
                            <input type="hidden" name="_method" value="patch" />
                        )}
                        {(['name', 'email', 'phone'] as const).map((k) => (
                            <label key={k} className="grid gap-2 capitalize">
                                {k}
                                <input
                                    className="ka-input"
                                    name={k}
                                    type={
                                        k === 'email'
                                            ? 'email'
                                            : k === 'phone'
                                              ? 'tel'
                                              : 'text'
                                    }
                                    required={k !== 'phone'}
                                    pattern={
                                        k === 'phone' ? '[0-9]+' : undefined
                                    }
                                    maxLength={k === 'phone' ? 30 : 255}
                                    defaultValue={customer?.[k] ?? ''}
                                    readOnly={
                                        k === 'email' && customer?.google_linked
                                    }
                                />
                                {errors[k] && (
                                    <span
                                        role="alert"
                                        className="text-sm text-red-600 normal-case"
                                    >
                                        {errors[k]}
                                    </span>
                                )}
                            </label>
                        ))}
                        {customer?.google_linked && (
                            <p>Email is linked to Google.</p>
                        )}
                        {customer && (
                            <label className="grid gap-2">
                                Photo
                                <input
                                    name="avatar_url"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                />
                                {errors.avatar_url && (
                                    <span role="alert" className="text-red-600">
                                        {errors.avatar_url}
                                    </span>
                                )}
                            </label>
                        )}
                        <button
                            disabled={processing}
                            className="ka-btn primary"
                        >
                            {customer ? 'Save' : 'Add Customer'}
                        </button>
                    </>
                )}
            </Form>
        </Modal>
    );
}
