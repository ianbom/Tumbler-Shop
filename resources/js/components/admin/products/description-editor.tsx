import Highlight from '@tiptap/extension-highlight';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
    Bold,
    Code,
    Highlighter,
    Italic,
    Link2,
    List,
    ListOrdered,
    Minus,
    Quote,
    Redo2,
    RemoveFormatting,
    Strikethrough,
    Underline,
    Undo2,
    Unlink,
} from 'lucide-react';
import { useState } from 'react';
import { Modal } from '@/components/admin/shared';

const levels = [1, 2, 3, 4, 5, 6] as const;

export default function DescriptionEditor({
    initial,
    disabled,
}: {
    initial: string;
    disabled: boolean;
}) {
    const [html, setHtml] = useState(initial);
    const [link, setLink] = useState<string | null>(null);
    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                link: { openOnClick: false, defaultProtocol: 'https' },
            }),
            Highlight,
        ],
        immediatelyRender: false,
        shouldRerenderOnTransaction: true,
        content: /<\/?[a-z][^>]*>/i.test(initial)
            ? initial
            : {
                  type: 'doc',
                  content: initial.split(/\r?\n/).map((text) => ({
                      type: 'paragraph',
                      content: text ? [{ type: 'text', text }] : [],
                  })),
              },
        editorProps: {
            attributes: {
                class: 'product-description max-h-96 min-h-48 overflow-y-auto px-4 py-3 outline-none',
                'aria-label': 'Product description',
                role: 'textbox',
                'aria-multiline': 'true',
            },
        },
        onUpdate: ({ editor }) =>
            setHtml(editor.isEmpty ? '' : editor.getHTML()),
    });

    if (!editor) {
        return <input type="hidden" name="description" value={initial} />;
    }

    const chain = () => editor.chain().focus();
    const tools = [
        ['Bold', Bold, 'bold', () => chain().toggleBold().run()],
        ['Italic', Italic, 'italic', () => chain().toggleItalic().run()],
        [
            'Underline',
            Underline,
            'underline',
            () => chain().toggleUnderline().run(),
        ],
        [
            'Strikethrough',
            Strikethrough,
            'strike',
            () => chain().toggleStrike().run(),
        ],
        [
            'Highlight',
            Highlighter,
            'highlight',
            () => chain().toggleHighlight().run(),
        ],
        ['Inline code', Code, 'code', () => chain().toggleCode().run()],
        [
            'Bullet list',
            List,
            'bulletList',
            () => chain().toggleBulletList().run(),
        ],
        [
            'Numbered list',
            ListOrdered,
            'orderedList',
            () => chain().toggleOrderedList().run(),
        ],
        [
            'Blockquote',
            Quote,
            'blockquote',
            () => chain().toggleBlockquote().run(),
        ],
        [
            'Horizontal rule',
            Minus,
            null,
            () => chain().setHorizontalRule().run(),
        ],
        [
            'Insert or edit link',
            Link2,
            'link',
            () => setLink(editor.getAttributes('link').href ?? ''),
        ],
        [
            'Remove link',
            Unlink,
            null,
            () => chain().extendMarkRange('link').unsetLink().run(),
            !editor.isActive('link'),
        ],
        [
            'Clear formatting',
            RemoveFormatting,
            null,
            () => chain().unsetAllMarks().clearNodes().run(),
        ],
        ['Undo', Undo2, null, () => chain().undo().run(), !editor.can().undo()],
        ['Redo', Redo2, null, () => chain().redo().run(), !editor.can().redo()],
    ] as const;

    return (
        <div className="min-w-0">
            <input type="hidden" name="description" value={html} />
            <div className="mb-2 flex items-center justify-between gap-2">
                <span className="font-medium">Description</span>
                <span className="text-xs text-muted-foreground">
                    {
                        editor.getText().trim().split(/\s+/).filter(Boolean)
                            .length
                    }{' '}
                    words
                </span>
            </div>
            <div className="overflow-hidden rounded-xl border focus-within:border-foreground/40">
                <div
                    role="group"
                    aria-label="Description formatting"
                    className="flex flex-wrap items-center gap-1 border-b bg-muted/50 p-2"
                >
                    <select
                        aria-label="Text style"
                        className="mr-1 h-8 rounded-lg border bg-background px-2 text-sm"
                        disabled={disabled}
                        value={editor.getAttributes('heading').level ?? 0}
                        onChange={(event) => {
                            const level = levels.find(
                                (n) => n === Number(event.target.value),
                            );

                            if (level) {
                                chain().setHeading({ level }).run();
                            } else {
                                chain().setParagraph().run();
                            }
                        }}
                    >
                        <option value={0}>Paragraph</option>
                        {levels.map((level) => (
                            <option key={level} value={level}>
                                Heading {level}
                            </option>
                        ))}
                    </select>
                    {tools.map(([label, Icon, mark, run, inactive]) => (
                        <button
                            key={label}
                            type="button"
                            title={label}
                            aria-label={label}
                            aria-pressed={
                                mark ? editor.isActive(mark) : undefined
                            }
                            disabled={disabled || inactive}
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={run}
                            className="grid size-8 place-items-center rounded-lg hover:bg-muted aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                        >
                            <Icon size={16} />
                        </button>
                    ))}
                </div>
                <EditorContent editor={editor} />
            </div>
            {link !== null && (
                <Modal
                    title="Product description link"
                    close={() => setLink(null)}
                >
                    <form
                        className="grid gap-4"
                        onSubmit={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const href = link.trim();
                            const command = chain().extendMarkRange('link');

                            if (
                                editor.state.selection.empty &&
                                !editor.isActive('link')
                            ) {
                                command
                                    .insertContent({
                                        type: 'text',
                                        text: href,
                                        marks: [
                                            { type: 'link', attrs: { href } },
                                        ],
                                    })
                                    .run();
                            } else {
                                command.setLink({ href }).run();
                            }

                            setLink(null);
                        }}
                    >
                        <label className="grid gap-2">
                            URL
                            <input
                                className="ka-input"
                                type="url"
                                required
                                pattern="https?://.+"
                                title="Use an https:// or http:// address"
                                placeholder="https://example.com"
                                value={link}
                                onChange={(e) => setLink(e.target.value)}
                            />
                        </label>
                        <button type="submit" className="ka-btn primary">
                            Apply link
                        </button>
                    </form>
                </Modal>
            )}
        </div>
    );
}
