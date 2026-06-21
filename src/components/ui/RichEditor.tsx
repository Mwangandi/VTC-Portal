import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import { useEffect } from 'react'
import './RichEditor.css'

interface RichEditorProps {
  content: string
  onChange: (html: string) => void
  placeholder?: string
  disabled?: boolean
}

export default function RichEditor({ content, onChange, placeholder, disabled }: RichEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: placeholder ?? 'Write your announcement here…' }),
    ],
    content,
    editable: !disabled,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML())
    },
  })

  // Sync external content changes (e.g. when editing an existing item)
  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content, false)
    }
  }, [content]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={`rich-editor${disabled ? ' rich-editor--disabled' : ''}`}>
      <div className="rich-editor__toolbar">
        <button
          type="button"
          title="Bold"
          className={editor?.isActive('bold') ? 'active' : ''}
          onMouseDown={(e) => { e.preventDefault(); editor?.chain().focus().toggleBold().run() }}
        >
          <b>B</b>
        </button>
        <button
          type="button"
          title="Italic"
          className={editor?.isActive('italic') ? 'active' : ''}
          onMouseDown={(e) => { e.preventDefault(); editor?.chain().focus().toggleItalic().run() }}
        >
          <i>I</i>
        </button>
        <button
          type="button"
          title="Strike"
          className={editor?.isActive('strike') ? 'active' : ''}
          onMouseDown={(e) => { e.preventDefault(); editor?.chain().focus().toggleStrike().run() }}
        >
          <s>S</s>
        </button>
        <span className="rich-editor__sep" />
        <button
          type="button"
          title="Heading 2"
          className={editor?.isActive('heading', { level: 2 }) ? 'active' : ''}
          onMouseDown={(e) => { e.preventDefault(); editor?.chain().focus().toggleHeading({ level: 2 }).run() }}
        >
          H2
        </button>
        <button
          type="button"
          title="Heading 3"
          className={editor?.isActive('heading', { level: 3 }) ? 'active' : ''}
          onMouseDown={(e) => { e.preventDefault(); editor?.chain().focus().toggleHeading({ level: 3 }).run() }}
        >
          H3
        </button>
        <span className="rich-editor__sep" />
        <button
          type="button"
          title="Bullet list"
          className={editor?.isActive('bulletList') ? 'active' : ''}
          onMouseDown={(e) => { e.preventDefault(); editor?.chain().focus().toggleBulletList().run() }}
        >
          ≡
        </button>
        <button
          type="button"
          title="Ordered list"
          className={editor?.isActive('orderedList') ? 'active' : ''}
          onMouseDown={(e) => { e.preventDefault(); editor?.chain().focus().toggleOrderedList().run() }}
        >
          1.
        </button>
        <span className="rich-editor__sep" />
        <button
          type="button"
          title="Blockquote"
          className={editor?.isActive('blockquote') ? 'active' : ''}
          onMouseDown={(e) => { e.preventDefault(); editor?.chain().focus().toggleBlockquote().run() }}
        >
          "
        </button>
        <button
          type="button"
          title="Code block"
          className={editor?.isActive('codeBlock') ? 'active' : ''}
          onMouseDown={(e) => { e.preventDefault(); editor?.chain().focus().toggleCodeBlock().run() }}
        >
          {'</>'}
        </button>
        <span className="rich-editor__sep" />
        <button
          type="button"
          title="Undo"
          onMouseDown={(e) => { e.preventDefault(); editor?.chain().focus().undo().run() }}
        >
          ↩
        </button>
        <button
          type="button"
          title="Redo"
          onMouseDown={(e) => { e.preventDefault(); editor?.chain().focus().redo().run() }}
        >
          ↪
        </button>
      </div>
      <EditorContent editor={editor} />
    </div>
  )
}
