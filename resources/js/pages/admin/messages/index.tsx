import {
    ArrowLeft,
    ImagePlus,
    MessageSquareText,
    PanelRight,
    Search,
    Send,
    Smile,
    SquarePen,
    X,
} from 'lucide-react';
import { useState } from 'react';
import { useDemo } from '@/components/admin/demo';
import { Avatar, Find, Menu, Modal } from '@/components/admin/shared';

const contacts = [
    { name: 'Killan James', preview: 'Typing...', online: true, badge: 2 },
    {
        name: 'Marvin McKinney',
        preview: 'Hello! Everyone',
        online: true,
        badge: 0,
    },
    {
        name: 'Bessie Cooper',
        preview: 'Wow! Really Cool 🔥',
        online: false,
        badge: 0,
    },
    {
        name: 'Eleanor Pena',
        preview: 'Amazing Product 🔥',
        online: true,
        badge: 0,
    },
    {
        name: 'Ronald Richards',
        preview: 'Thanks for the quick support!',
        online: false,
        badge: 0,
    },
    {
        name: 'Jenny Wilson',
        preview: 'Is there a discount for bulk orders?',
        online: true,
        badge: 1,
    },
];
type Message = { text: string; image?: string };
export default function Messages() {
    const [selected, select] = useState<number | null>(null),
        [compose, setCompose] = useState(false),
        [query, setQuery] = useState(''),
        [customer, setCustomer] = useState(''),
        [draft, setDraft] = useState(''),
        [attachment, attach] = useState(''),
        [details, showDetails] = useState(false);
    const [read, mark] = useDemo<number[]>('messages.read', []),
        [threads, update] = useDemo<Record<number, Message[]>>(
            'messages.threads',
            {},
        );
    const open = (id: number) => {
        select(id);
        mark((prev) => [...new Set([...prev, id])]);
        setDraft('');
        attach('');
        showDetails(false);
        setCompose(false);
        setCustomer('');
    };
    const contact = selected === null ? null : contacts[selected];
    function row(id: number) {
        const c = contacts[id],
            last = threads[id]?.at(-1),
            badge = read.includes(id) ? 0 : c.badge;

        if (!c.name.toLowerCase().includes(query.toLowerCase())) {
            return null;
        }

        return (
            <button
                key={id}
                type="button"
                onClick={() => open(id)}
                className={
                    'flex h-[70px] w-full items-center gap-3 rounded-xl px-0.5 text-left hover:bg-muted ' +
                    (selected === id ? 'bg-muted' : '')
                }
            >
                <span className="relative">
                    <Avatar id={id} size={44} />
                    {c.online && (
                        <span className="absolute right-0 bottom-0 size-3 rounded-full border-2 border-white bg-green-500" />
                    )}
                </span>
                <span className="grid min-w-0 flex-1 gap-1">
                    <span className="flex items-center justify-between gap-1">
                        <span className="truncate text-base font-medium">
                            {c.name}
                        </span>
                        <small className="shrink-0 text-muted-foreground">
                            {last ? 'Now' : id < 4 ? '4:30 PM' : 'Yesterday'}
                        </small>
                    </span>
                    <span className="flex items-center justify-between gap-1">
                        <span
                            className={
                                'truncate ' +
                                (!last && id === 0
                                    ? 'text-green-600'
                                    : 'text-muted-foreground')
                            }
                        >
                            {last ? last.text || 'Photo' : c.preview}
                        </span>
                        {badge > 0 && (
                            <span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary text-[11px] font-medium text-primary-foreground">
                                {badge}
                            </span>
                        )}
                    </span>
                </span>
            </button>
        );
    }

    return (
        <>
            <h1>Messages</h1>
            <div className="ka-card flex h-[calc(100dvh-136px)] min-h-72 overflow-hidden border">
                <aside
                    className={
                        (contact ? 'hidden md:block ' : '') +
                        'w-full shrink-0 overflow-y-auto p-4 md:w-[min(336px,48%)] md:border-r'
                    }
                >
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-lg! font-semibold!">
                            Recent Messages
                        </h2>
                        <button
                            className="ka-icon primary size-8"
                            aria-label="New message"
                            onClick={() => setCompose(true)}
                        >
                            <SquarePen />
                        </button>
                    </div>
                    <label className="relative block">
                        <Search
                            size={16}
                            className="absolute top-3 left-3.5 text-muted-foreground"
                        />
                        <input
                            className="ka-input h-10 w-full pl-10"
                            aria-label="Search messages"
                            placeholder="Search here..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                    </label>
                    <div className="mt-1">{[0, 1, 2, 3].map(row)}</div>
                    <p className="mt-5 mb-2 flex items-center gap-2 px-1 text-base font-medium">
                        <MessageSquareText size={16} />
                        All Messages
                    </p>
                    {[4, 5].map(row)}
                    {!contacts.some((c) =>
                        c.name.toLowerCase().includes(query.toLowerCase()),
                    ) && <p>No conversations found</p>}
                </aside>
                {contact && selected !== null ? (
                    <section className="flex min-w-0 flex-1 flex-col">
                        <header className="flex items-center gap-3 border-b p-4">
                            <button
                                className="ka-icon md:hidden"
                                aria-label="Back to conversations"
                                onClick={() => select(null)}
                            >
                                <ArrowLeft />
                            </button>
                            <Avatar id={selected} />
                            <strong className="flex-1">{contact.name}</strong>
                            <button
                                aria-label="Toggle contact details"
                                className="ka-icon"
                                onClick={() => showDetails(!details)}
                            >
                                <PanelRight />
                            </button>
                        </header>
                        {details && (
                            <div className="border-b bg-muted p-4">
                                <strong>{contact.name}</strong>
                                <p>
                                    {contact.name
                                        .toLowerCase()
                                        .replace(' ', '.')}
                                    @example.test
                                </p>
                                <p>{contact.online ? 'Online' : 'Offline'}</p>
                            </div>
                        )}
                        <div
                            className="flex flex-1 flex-col gap-3 overflow-y-auto p-4"
                            aria-live="polite"
                        >
                            <p className="self-start rounded-2xl bg-muted px-4 py-2">
                                {selected === 0 ? 'Hello!' : contact.preview}
                            </p>
                            {(threads[selected] ?? []).map((m, i) => (
                                <div
                                    key={i}
                                    className="max-w-[85%] self-end rounded-2xl bg-primary px-4 py-2 break-words text-primary-foreground"
                                >
                                    {m.image && (
                                        <img
                                            src={m.image}
                                            className="max-h-40"
                                            alt="Shared attachment"
                                        />
                                    )}
                                    {m.text}
                                </div>
                            ))}
                        </div>
                        {attachment && (
                            <div className="flex items-center gap-2 px-4">
                                <img
                                    alt="Attachment preview"
                                    src={attachment}
                                    className="size-12 object-cover"
                                />
                                <button
                                    aria-label="Remove attachment"
                                    onClick={() => attach('')}
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        )}
                        <form
                            className="flex items-center gap-1 border-t p-3"
                            onSubmit={(e) => {
                                e.preventDefault();

                                if (!draft.trim() && !attachment) {
                                    return;
                                }

                                update((prev) => ({
                                    ...prev,
                                    [selected]: [
                                        ...(prev[selected] ?? []),
                                        {
                                            text: draft.trim(),
                                            image: attachment,
                                        },
                                    ],
                                }));
                                setDraft('');
                                attach('');
                            }}
                        >
                            <label className="ka-icon relative">
                                <ImagePlus />
                                <input
                                    className="absolute inset-0 w-full cursor-pointer opacity-0"
                                    aria-label="Attach image"
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => {
                                        const f = e.target.files?.[0];

                                        if (f?.type.startsWith('image/')) {
                                            const reader = new FileReader();
                                            reader.onload = () =>
                                                attach(String(reader.result));
                                            reader.readAsDataURL(f);
                                        }

                                        e.target.value = '';
                                    }}
                                />
                            </label>
                            <input
                                className="ka-input flex-1"
                                aria-label="Message"
                                placeholder="Add a comment..."
                                value={draft}
                                onChange={(e) => setDraft(e.target.value)}
                            />
                            <Menu label="Add emoji" trigger={<Smile />}>
                                {['👋', '🔥', '❤️', '👍'].map((emoji) => (
                                    <button
                                        type="button"
                                        key={emoji}
                                        onClick={() => setDraft(draft + emoji)}
                                    >
                                        {emoji}
                                    </button>
                                ))}
                            </Menu>
                            <button
                                className="ka-icon primary"
                                aria-label="Send message"
                            >
                                <Send />
                            </button>
                        </form>
                    </section>
                ) : (
                    <section className="hidden flex-1 flex-col items-center justify-center gap-2 text-muted-foreground md:flex">
                        <span className="grid size-12 place-items-center rounded-full bg-muted text-xl">
                            💬
                        </span>
                        Select a conversation to start messaging
                    </section>
                )}
            </div>
            {compose && (
                <Modal title="New Message" close={() => setCompose(false)}>
                    <p>Choose a customer to start a conversation with.</p>
                    <Find
                        label="Search customers..."
                        value={customer}
                        onChange={setCustomer}
                    />
                    {contacts.map(
                        (c, i) =>
                            c.name
                                .toLowerCase()
                                .includes(customer.toLowerCase()) && (
                                <button
                                    key={c.name}
                                    onClick={() => open(i)}
                                    className="flex items-center gap-3 rounded-xl p-2 hover:bg-muted"
                                >
                                    <Avatar id={i} />
                                    {c.name}
                                </button>
                            ),
                    )}
                    {!contacts.some((c) =>
                        c.name.toLowerCase().includes(customer.toLowerCase()),
                    ) && <p>No customers found</p>}
                </Modal>
            )}
        </>
    );
}
