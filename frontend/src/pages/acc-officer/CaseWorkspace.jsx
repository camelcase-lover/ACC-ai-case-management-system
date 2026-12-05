import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { MOCK_CASES, MOCK_LEGAL_RAG_SEED } from '@/utils/constant'
import AISummary from '@/pages/investigation/ai/AISummary'
import ClassificationResult from '@/pages/results/ClassificationResult'
import DocumentViewer from '@/pages/documents/DocumentViewer'
import LegalAssistant from '@/pages/errors/LegalAssistant'
import SimilarCases from '@/pages/errors/SimilarCases'

export default function CaseWorkspace() {
  const { caseId } = useParams()
  const navigate = useNavigate()

  const caseItem = MOCK_CASES.find((c) => c.id === caseId) || MOCK_CASES[0]
  const [leftTab, setLeftTab] = useState('brief')
  const [rightTab, setRightTab] = useState('triage')
  const [notes, setNotes] = useState([...caseItem.investigationNotes])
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
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-xl py-xl flex flex-col gap-xl">
      <section aria-label="Case context" className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-md pb-lg border-b border-divider">
        <div className="flex flex-col gap-xs">
          <h1 className="font-headline text-headline-md text-on-background">
            {caseItem.id} — {caseItem.complainant.fullName} vs. {caseItem.advocate.fullName}
          </h1>
          <p className="font-mono text-mono-sm tabular-nums text-on-background">
            {caseItem.advocate.lskNumber} • Claim: KES {caseItem.claimAmountKes.toLocaleString()} • SLA: 48h
          </p>
        </div>

        <button
          type="button"
          className="shrink-0 bg-primary text-on-primary border border-primary rounded-sm px-md font-label text-label-md inline-flex items-center justify-center transition-colors duration-state-change ease-state-change hover:bg-on-background hover:border-on-background focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background cursor-pointer"
        >
          Issue Notice
        </button>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg items-start">
        <section aria-label="Case details" className="lg:col-span-8 bg-surface rounded-sm p-xl flex flex-col gap-lg">
          <div className="flex flex-wrap items-center gap-xl border-b border-divider" role="tablist" aria-label="Case details tabs">
            <button
              type="button"
              role="tab"
              aria-selected={leftTab === 'brief'}
              onClick={() => setLeftTab('brief')}
              className={`font-label text-label-md border-b-2 pb-sm cursor-pointer transition-colors duration-state-change ease-state-change ${
                leftTab === 'brief' ? 'text-on-surface border-primary' : 'text-on-surface border-transparent hover:underline underline-offset-4'
              }`}
            >
              Case Brief & Timeline
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={leftTab === 'evidence'}
              onClick={() => setLeftTab('evidence')}
              className={`font-body text-body-md border-b-2 pb-sm cursor-pointer transition-colors duration-state-change ease-state-change ${
                leftTab === 'evidence' ? 'text-on-surface border-primary' : 'text-on-surface border-transparent hover:underline underline-offset-4'
              }`}
            >
              Evidence & OCR ({caseItem.documents.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={leftTab === 'notes'}
              onClick={() => setLeftTab('notes')}
              className={`font-body text-body-md border-b-2 pb-sm cursor-pointer transition-colors duration-state-change ease-state-change ${
                leftTab === 'notes' ? 'text-on-surface border-primary' : 'text-on-surface border-transparent hover:underline underline-offset-4'
              }`}
            >
              Officer Notes ({notes.length})
            </button>
          </div>

          {leftTab === 'brief' && (
            <div className="left-panel flex flex-col gap-lg">
              <AISummary caseItem={caseItem} />
            </div>
          )}

          {leftTab === 'evidence' && (
            <div className="left-panel flex flex-col gap-md">
              <DocumentViewer documents={caseItem.documents} />
            </div>
          )}

          {leftTab === 'notes' && (
            <div className="left-panel flex flex-col gap-sm">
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
                  className="shrink-0 bg-primary text-on-primary border border-primary rounded-sm px-md font-label text-label-md inline-flex items-center justify-center cursor-pointer"
                >
                  Add Note
                </button>
              </form>
            </div>
          )}
        </section>

        <aside aria-label="AI tools and precedents" className="lg:col-span-4 bg-surface rounded-sm p-xl flex flex-col gap-lg">
          <div className="flex flex-wrap items-center gap-lg border-b border-divider" role="tablist" aria-label="Intelligence tabs">
            <button
              type="button"
              role="tab"
              aria-selected={rightTab === 'triage'}
              onClick={() => setRightTab('triage')}
              className={`font-label text-label-md border-b-2 pb-sm cursor-pointer transition-colors duration-state-change ease-state-change ${
                rightTab === 'triage' ? 'text-on-surface border-primary' : 'text-on-surface border-transparent hover:underline underline-offset-4'
              }`}
            >
              AI Triage
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={rightTab === 'rag'}
              onClick={() => setRightTab('rag')}
              className={`font-body text-body-md border-b-2 pb-sm cursor-pointer transition-colors duration-state-change ease-state-change ${
                rightTab === 'rag' ? 'text-on-surface border-primary' : 'text-on-surface border-transparent hover:underline underline-offset-4'
              }`}
            >
              Legal Assistant
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={rightTab === 'precedents'}
              onClick={() => setRightTab('precedents')}
              className={`font-body text-body-md border-b-2 pb-sm cursor-pointer transition-colors duration-state-change ease-state-change ${
                rightTab === 'precedents' ? 'text-on-surface border-primary' : 'text-on-surface border-transparent hover:underline underline-offset-4'
              }`}
            >
              Similar Cases ({caseItem.similarCases.length})
            </button>
          </div>

          {rightTab === 'triage' && (
            <div className="right-panel flex flex-col gap-lg">
              <ClassificationResult caseItem={caseItem} />
            </div>
          )}

          {rightTab === 'rag' && (
            <div className="right-panel flex flex-col gap-md">
              <LegalAssistant seed={MOCK_LEGAL_RAG_SEED} />
            </div>
          )}

          {rightTab === 'precedents' && (
            <div className="right-panel flex flex-col gap-md">
              <SimilarCases cases={caseItem.similarCases} />
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
