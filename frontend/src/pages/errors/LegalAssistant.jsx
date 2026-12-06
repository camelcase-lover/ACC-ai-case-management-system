export default function LegalAssistant({ seed }) {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState(null)

  const seedItem = seed?.[0]

  const handleSubmit = (e) => {
    e.preventDefault()
    setAnswer(seedItem)
  }

  return (
    <div className="flex flex-col gap-md">
      <div className="bg-background rounded-sm p-md">
        <p className="font-body text-body-md text-on-background">
          {question || 'What statutory powers apply when an advocate withholds client funds?'}
        </p>
      </div>

      {answer && (
        <p className="font-body text-body-md text-on-surface">{answer.answer}</p>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row sm:items-center gap-sm pt-sm border-t border-divider" noValidate>
        <label htmlFor="rag-input" className="sr-only">
          Ask a statutory question
        </label>
        <input
          id="rag-input"
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a statutory question..."
          className="w-full sm:w-auto flex-1 min-w-0 min-h-[44px] bg-surface text-on-surface border border-border rounded-sm px-md font-body text-body-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
        />
        <button
          type="submit"
          className="shrink-0 w-full sm:w-auto min-h-[44px] bg-primary text-on-primary border border-primary rounded-sm px-md font-label text-label-md inline-flex items-center justify-center cursor-pointer"
        >
          Ask
        </button>
      </form>
    </div>
  )
}

import { useState } from 'react'
