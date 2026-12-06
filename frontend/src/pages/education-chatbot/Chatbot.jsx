// src/pages/education-chatbot/Chatbot.jsx
// Deferred: legal education chatbot (not in MVP scope).
// Plain JavaScript (no TypeScript).

import { useState } from 'react'

export default function Chatbot({ placeholderQuestion = 'Ask a legal question...' }) {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState(null)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!question.trim()) return
    setAnswer(`Received: "${question}". This is a demo placeholder — legal chatbot is deferred post-MVP.`)
    setQuestion('')
  }

  return (
    <div className="flex flex-col gap-sm">
      <div className="bg-surface rounded-sm p-lg">
        {answer ? (
          <p className="font-body text-body-md text-on-surface">{answer}</p>
        ) : (
          <p className="font-body text-body-md text-on-surface">
            {placeholderQuestion || 'Ask a legal question...'}
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row sm:items-center gap-sm pt-sm border-t border-divider" noValidate>
        <label htmlFor="chatbot-input" className="sr-only">
          Chatbot question
        </label>
        <input
          id="chatbot-input"
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={placeholderQuestion}
          className="w-full sm:w-auto flex-1 min-w-0 min-h-[44px] bg-surface text-on-surface border border-border rounded-sm px-md font-body text-body-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
        />
        <button
          type="submit"
          className="shrink-0 w-full sm:w-auto min-h-[44px] bg-primary text-on-primary border border-primary rounded-sm px-md font-label text-label-md inline-flex items-center justify-center cursor-pointer"
        >
          Send
        </button>
      </form>
    </div>
  )
}
