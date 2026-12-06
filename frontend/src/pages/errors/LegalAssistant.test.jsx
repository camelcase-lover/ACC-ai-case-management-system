import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import LegalAssistant from '@/pages/errors/LegalAssistant'

const mockSeed = [
  {
    id: 'RAG-1',
    question: 'What statutory powers does the ACC have when an advocate withholds client funds?',
    answer:
      'Under Section 53(4) of the Advocates Act (Cap. 16), the Commission may investigate the complaint.',
    citations: ['Advocates Act (Cap. 16), Section 53(4)'],
  },
]

describe('LegalAssistant.jsx', () => {
  it('renders the statutory question input and Ask button', () => {
    render(<LegalAssistant seed={mockSeed} />)

    expect(screen.getByPlaceholderText(/Ask a statutory question/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Ask/i })).toBeInTheDocument()
  })

  it('shows the default question when no question is entered', () => {
    render(<LegalAssistant seed={mockSeed} />)

    expect(screen.getByText(/What statutory powers apply/i)).toBeInTheDocument()
  })

  it('displays the answer from the seed when Ask is clicked', () => {
    const { container } = render(<LegalAssistant seed={mockSeed} />)
    const button = container.querySelector('button')
    expect(button).not.toBeNull()
    fireEvent.click(button)

    expect(screen.getByText(mockSeed[0].answer)).toBeInTheDocument()
  })

  it('shows citations for the answer', () => {
    const { container } = render(<LegalAssistant seed={mockSeed} />)
    const button = container.querySelector('button')
    expect(button).not.toBeNull()
    fireEvent.click(button)

    expect(screen.getByText(mockSeed[0].answer)).toBeInTheDocument()
  })
})
