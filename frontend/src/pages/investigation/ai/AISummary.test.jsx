import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import AISummary from '@/pages/investigation/ai/AISummary'

const mockCaseItem = {
  id: 'ACC-2026-0419',
  aiSummary: {
    overview: 'Complainant alleges wrongful retention of KES 1,450,000 land sale proceeds.',
    timeline: [
      { date: '2026-03-10', event: 'Complainant instructs Otieno & Associates for Kitengela land sale.' },
      { date: '2026-07-14', event: 'Purchaser transfers KES 1,450,000 to advocate client account (RTGS).' },
    ],
  },
}

describe('AISummary.jsx', () => {
  it('renders the AI case summary overview', () => {
    render(<AISummary caseItem={mockCaseItem} />)

    expect(screen.getByText(mockCaseItem.aiSummary.overview)).toBeInTheDocument()
  })

  it('renders the timeline entries', () => {
    render(<AISummary caseItem={mockCaseItem} />)

    mockCaseItem.aiSummary.timeline.forEach((entry) => {
      expect(screen.getByText(entry.date)).toBeInTheDocument()
      expect(screen.getByText(entry.event)).toBeInTheDocument()
    })
  })

  it('shows fallback message when no summary is available', () => {
    render(<AISummary caseItem={{}} />)

    expect(screen.getByText(/No summary available./)).toBeInTheDocument()
  })
})
