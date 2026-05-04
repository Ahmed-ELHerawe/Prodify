import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNotesStore } from '../stores/notesStore'
import { Plus, Trash2, Search, Pin, X, Edit3, Check } from 'lucide-react'
import clsx from 'clsx'

function NoteModal({ note, onClose }) {
  const addNote = useNotesStore((s) => s.addNote)
  const updateNote = useNotesStore((s) => s.updateNote)
  const categories = useNotesStore((s) => s.categories)
  const colors = useNotesStore((s) => s.colors)

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: note
      ? { title: note.title, content: note.content, category: note.category, color: note.color }
      : { color: colors[0], category: 'Ideas' }
  })

  const selectedColor = watch('color')

  const onSubmit = (data) => {
    if (note) updateNote(note.id, data)
    else addNote(data)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="card w-full max-w-lg animate-fade-up">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display font-bold text-lg text-cream">{note ? 'Edit Note' : 'New Note'}</h2>
          <button onClick={onClose} className="btn-ghost p-2"><X size={16} /></button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Title</label>
            <input className="input" placeholder="Note title..." {...register('title', { required: 'Required' })} />
            {errors.title && <p className="text-accent-red text-xs mt-1">{errors.title.message}</p>}
          </div>
          <div>
            <label className="label">Content</label>
            <textarea className="input resize-none h-36" placeholder="Write your note..." {...register('content', { required: 'Required' })} />
            {errors.content && <p className="text-accent-red text-xs mt-1">{errors.content.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Category</label>
              <select className="input" {...register('category')}>
                {['Ideas', 'Work', 'Personal', 'Health', 'Study', 'Other'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Color</label>
              <div className="flex gap-2 mt-1">
                {colors.map((c) => (
                  <button key={c} type="button" onClick={() => setValue('color', c)}
                    className={clsx('w-6 h-6 rounded-full transition-all flex items-center justify-center',
                      selectedColor === c ? 'ring-2 ring-offset-2 ring-offset-ink-muted scale-110' : ''
                    )}
                    style={{ background: c, ringColor: c }}>
                    {selectedColor === c && <Check size={10} className="text-ink font-bold" />}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <button type="submit" className="btn-primary w-full">{note ? 'Save Changes' : 'Add Note'}</button>
        </form>
      </div>
    </div>
  )
}

function NoteCard({ note, onEdit }) {
  const deleteNote = useNotesStore((s) => s.deleteNote)
  const togglePin = useNotesStore((s) => s.togglePin)

  return (
    <div className="card card-hover group animate-fade-up opacity-0 relative overflow-hidden" style={{ animationFillMode: 'forwards', borderTopColor: note.color, borderTopWidth: 3 }}>
      {note.pinned && (
        <div className="absolute top-3 right-3">
          <Pin size={11} className="text-accent-gold rotate-45" fill="currentColor" />
        </div>
      )}
      <div className="mb-2">
        <h3 className="font-display font-semibold text-cream text-sm pr-4 line-clamp-1">{note.title}</h3>
        <span className="text-xs font-mono px-1.5 py-0.5 rounded-md mt-1 inline-block" style={{ color: note.color, background: `${note.color}15` }}>
          {note.category}
        </span>
      </div>
      <p className="text-xs text-cream/40 leading-relaxed line-clamp-4 whitespace-pre-line">{note.content}</p>
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
        <span className="text-xs text-cream/20 font-mono">
          {new Date(note.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </span>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => togglePin(note.id)}
            className={clsx('p-1.5 rounded-lg transition-colors', note.pinned ? 'text-accent-gold' : 'text-cream/20 hover:text-cream/60')}>
            <Pin size={12} />
          </button>
          <button onClick={() => onEdit(note)} className="p-1.5 text-cream/20 hover:text-accent-blue transition-colors rounded-lg">
            <Edit3 size={12} />
          </button>
          <button onClick={() => deleteNote(note.id)} className="p-1.5 text-cream/20 hover:text-accent-red transition-colors rounded-lg">
            <Trash2 size={12} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Notes() {
  const [modal, setModal] = useState(null) // null | 'add' | note object
  const getFilteredNotes = useNotesStore((s) => s.getFilteredNotes)
  const activeCategory = useNotesStore((s) => s.activeCategory)
  const searchQuery = useNotesStore((s) => s.searchQuery)
  const categories = useNotesStore((s) => s.categories)
  const setActiveCategory = useNotesStore((s) => s.setActiveCategory)
  const setSearchQuery = useNotesStore((s) => s.setSearchQuery)
  const notes = useNotesStore((s) => s.notes)

  const filtered = getFilteredNotes()
  const pinned = filtered.filter((n) => n.pinned)
  const rest = filtered.filter((n) => !n.pinned)

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {modal && (
        <NoteModal
          note={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
        />
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-8 animate-fade-up opacity-0" style={{ animationFillMode: 'forwards' }}>
        <div>
          <h1 className="section-title">Notes</h1>
          <p className="text-cream/40 text-sm mt-0.5">{notes.length} notes total</p>
        </div>
        <button onClick={() => setModal('add')} className="btn-primary flex items-center gap-2">
          <Plus size={15} /> New Note
        </button>
      </div>

      {/* Search & Categories */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6 animate-fade-up opacity-0 animate-delay-100" style={{ animationFillMode: 'forwards' }}>
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-cream/30" />
          <input className="input pl-9" placeholder="Search notes..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
        <div className="flex gap-1 flex-wrap">
          {categories.map((cat) => (
            <button key={cat} onClick={() => setActiveCategory(cat)}
              className={clsx('px-3 py-1.5 rounded-xl text-xs font-display transition-all',
                activeCategory === cat ? 'bg-accent-gold/15 text-accent-gold border border-accent-gold/20' : 'text-cream/40 hover:text-cream bg-ink-soft border border-white/5'
              )}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Pinned */}
      {pinned.length > 0 && (
        <div className="mb-6 animate-fade-up opacity-0 animate-delay-200" style={{ animationFillMode: 'forwards' }}>
          <p className="text-xs font-mono uppercase tracking-widest text-cream/30 mb-3 flex items-center gap-1.5">
            <Pin size={10} fill="currentColor" /> Pinned
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {pinned.map((note, i) => (
              <div key={note.id} style={{ animationDelay: `${i * 50}ms` }}>
                <NoteCard note={note} onEdit={setModal} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Notes */}
      {rest.length > 0 && (
        <div className="animate-fade-up opacity-0 animate-delay-300" style={{ animationFillMode: 'forwards' }}>
          {pinned.length > 0 && (
            <p className="text-xs font-mono uppercase tracking-widest text-cream/30 mb-3">All Notes</p>
          )}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {rest.map((note, i) => (
              <div key={note.id} style={{ animationDelay: `${i * 40}ms` }}>
                <NoteCard note={note} onEdit={setModal} />
              </div>
            ))}
          </div>
        </div>
      )}

      {filtered.length === 0 && (
        <div className="card text-center py-16">
          <p className="text-cream/20 font-display text-lg mb-1">No notes found</p>
          <p className="text-cream/10 text-sm">Try a different search or category</p>
        </div>
      )}
    </div>
  )
}
