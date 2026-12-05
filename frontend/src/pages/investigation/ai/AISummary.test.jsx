import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import AISummary from '@/pages/investigation/ai/AISummary'
import { MOCK_CASES } from '@/utils/constant'

describe('AISummary.jsx', () => {
  it('renders the AI case summary overview', () => {
    const caseItem = MOCK_CASES[0]
    render(<AISummary caseItem={caseItem} />)

    expect(screen.getByText(caseItem.aiSummary.overview)).toBeInTheDocument()
  })

  it('renders the timeline entries', () => {
    const caseItem = MOCK_CASES[0]
    render(<AISummary caseItem={caseItem} />)

    caseItem.aiSummary.timeline.forEach((entry) => {
      expect(screen.getByText(entry.date)).toBeInTheDocument()
      expect(screen.getByText(entry.event)).toBeInTheDocument()
    })
  })

  it('shows fallback message when no summary is available', () => {
    render(<AISummary caseItem={{}} />)

    expect(screen.getByText(/No summary available./)).toBeInTheDocument()
  })
})
