import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ClassificationResult from '@/pages/results/ClassificationResult'
import { MOCK_CASES } from '@/utils/constant'

describe('ClassificationResult.jsx', () => {
  it('renders the AI classification category and confidence', () => {
    const caseItem = MOCK_CASES[0]
    render(<ClassificationResult caseItem={caseItem} />)

    expect(screen.getByText(/Category/i)).toBeInTheDocument()
    expect(screen.getByText(new RegExp(caseItem.aiClassification.primaryCategory.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))).toBeInTheDocument()
    expect(screen.getByText(/94% AI/)).toBeInTheDocument()
  })

  it('renders the recommended track', () => {
    const caseItem = MOCK_CASES[0]
    render(<ClassificationResult caseItem={caseItem} />)

    expect(screen.getByText(/Recommended Track/i)).toBeInTheDocument()
    expect(screen.getByText(caseItem.aiClassification.recommendedTrack)).toBeInTheDocument()
  })
})
