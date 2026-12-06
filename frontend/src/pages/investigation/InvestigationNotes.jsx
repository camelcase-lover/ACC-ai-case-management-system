// src/pages/investigation/InvestigationNotes.jsx
// Officer notes list with add-note form.
// Plain JavaScript (no TypeScript).

import { useState } from 'react'

export default function InvestigationNotes({ initialNotes = [], onAdd }) {
  const [notes, setNotes] = useState([...initialNotes])
  const [newNote, setNewNote] = useState('')

  const handleAddNote = (e) => {
    e.preventDefault()
    if (!newNote.trim()) return
    const note = {
      id: `NOTE-${Date.now()}`,
      author: 'Officer',
      role: 'State Counsel',
      createdAt: new Date().toISOString(),
      content: newNote,
    }
    setNotes([...notes, note])
    setNewNote('')
    if (onAdd) onAdd(note)
  }

  return (
    <div className="flex flex-col gap-sm">
      {notes.map((note) => (
        <div key={note.id} className="flex flex-col gap-xs">
          <span className="font-mono text-mono-sm text-on-surface">
            {note.createdAt} • {note.author}
          </span>
          <p className="font-body text-body-md text-on-surface">{note.content}</p>
        </div>
      ))}

      <form onSubmit={handleAddNote} className="flex flex-col gap-sm pt-md border-t border-divider" noValidate>
        <label htmlFor="new-note" className="sr-only">
          Officer note
        </label>
        <textarea
          id="new-note"
          rows="3"
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          placeholder="Add an investigation note..."
          className="w-full bg-surface text-on-surface border border-border rounded-sm px-md font-body text-body-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
        />
        <button
          type="submit"
          className="shrink-0 self-end bg-primary text-on-primary border border-primary rounded-sm px-md font-label text-label-md inline-flex items-center justify-center cursor-pointer"
        >
          Add Note
        </button>
      </form>
    </div>
  )
}
