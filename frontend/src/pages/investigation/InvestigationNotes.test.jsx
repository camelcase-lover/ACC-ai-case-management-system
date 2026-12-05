import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import InvestigationNotes from '@/pages/investigation/InvestigationNotes'

beforeEach(() => {
  vi.clearAllMocks()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('InvestigationNotes.jsx', () => {
  const initialNotes = [
    {
      id: 'NOTE-01',
      author: 'Grace Wanjiku',
      role: 'Senior State Counsel',
      createdAt: '2026-11-29T14:20:00Z',
      content: 'Verified LSK Roll status.',
    },
  ]

  it('renders initial notes', () => {
    render(<InvestigationNotes initialNotes={initialNotes} />)

    expect(screen.getByText('Verified LSK Roll status.')).toBeInTheDocument()
    expect(screen.getByText(/Grace Wanjiku/)).toBeInTheDocument()
  })

  it('adds a new note when form is submitted', () => {
    const onAdd = vi.fn()
    render(<InvestigationNotes initialNotes={[]} onAdd={onAdd} />)

    const textarea = screen.getByPlaceholderText(/Add an investigation note/i)
    fireEvent.change(textarea, { target: { value: 'New investigation note' } })
    fireEvent.click(screen.getByRole('button', { name: /Add Note/i }))

    expect(screen.getByText('New investigation note')).toBeInTheDocument()
    expect(onAdd).toHaveBeenCalled()
  })

  it('does not add empty note', () => {
    render(<InvestigationNotes initialNotes={[]} />)

    const textarea = screen.getByPlaceholderText(/Add an investigation note/i)
    fireEvent.change(textarea, { target: { value: '' } })
    fireEvent.click(screen.getByRole('button', { name: /Add Note/i }))

    expect(screen.queryByText(/New investigation note/)).toBeNull()
    expect(screen.getAllByRole('button', { name: /Add Note/i })).toHaveLength(1)
  })
})
