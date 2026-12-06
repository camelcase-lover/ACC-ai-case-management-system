import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ClassificationResult from '@/pages/results/ClassificationResult'

const mockCaseItem = {
  id: 'ACC-2026-0419',
  aiClassification: {
    primaryCategory: 'Withholding Client Funds',
    confidence: 0.94,
    recommendedTrack: 'Section 53(4)(b) Prosecution / Disciplinary Tribunal',
  },
}

describe('ClassificationResult.jsx', () => {
  it('renders the AI classification category and confidence', () => {
    render(<ClassificationResult caseItem={mockCaseItem} />)

    expect(screen.getByText(/Category/i)).toBeInTheDocument()
    expect(screen.getByText(new RegExp(mockCaseItem.aiClassification.primaryCategory.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))).toBeInTheDocument()
    expect(screen.getByText(/94% AI/)).toBeInTheDocument()
  })

  it('renders the recommended track', () => {
    render(<ClassificationResult caseItem={mockCaseItem} />)

    expect(screen.getByText(/Recommended Track/i)).toBeInTheDocument()
    expect(screen.getByText(mockCaseItem.aiClassification.recommendedTrack)).toBeInTheDocument()
  })
})
