import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import Chatbot from '@/pages/education-chatbot/Chatbot'

beforeEach(() => {
  vi.clearAllMocks()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Chatbot.jsx', () => {
  it('renders question input and Send button', () => {
    render(<Chatbot />)

    expect(screen.getByPlaceholderText(/Ask a legal question/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Send/i })).toBeInTheDocument()
  })

  it('shows placeholder question initially', () => {
    render(<Chatbot />)

    expect(screen.getByText(/Ask a legal question/)).toBeInTheDocument()
  })

  it('submits a question and shows answer', () => {
    render(<Chatbot />)

    const input = screen.getByPlaceholderText(/Ask a legal question/i)
    fireEvent.change(input, { target: { value: 'What are my rights?' } })
    fireEvent.click(screen.getByRole('button', { name: /Send/i }))

    expect(screen.getByText(/demo placeholder/)).toBeInTheDocument()
  })

  it('uses custom placeholder when provided', () => {
    render(<Chatbot placeholderQuestion="Ask about the law..." />)

    expect(screen.getByPlaceholderText(/Ask about the law/)).toBeInTheDocument()
  })
})
