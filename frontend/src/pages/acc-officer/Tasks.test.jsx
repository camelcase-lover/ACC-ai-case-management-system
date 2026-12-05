import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import Tasks from '@/pages/acc-officer/Tasks'

beforeEach(() => {
  vi.clearAllMocks()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Tasks.jsx', () => {
  const initialTasks = [
    { id: 'TSK-1', title: 'Serve Notice to Respond', dueDate: '2026-12-06', completed: false },
    { id: 'TSK-2', title: 'Request fee note', dueDate: '2026-12-08', completed: true },
  ]

  it('renders task list with titles and due dates', () => {
    render(<Tasks initialTasks={initialTasks} />)

    expect(screen.getByText('Serve Notice to Respond')).toBeInTheDocument()
    expect(screen.getByText('Request fee note')).toBeInTheDocument()
    expect(screen.getByText('2026-12-06')).toBeInTheDocument()
  })

  it('toggles task completion', () => {
    const onToggle = vi.fn()
    render(<Tasks initialTasks={initialTasks} onToggle={onToggle} />)

    const checkboxes = screen.getAllByRole('checkbox')
    // TSK-1 is not completed, TSK-2 is completed
    expect(checkboxes[0].checked).toBe(false)
    expect(checkboxes[1].checked).toBe(true)

    fireEvent.click(checkboxes[0])

    expect(onToggle).toHaveBeenCalledWith('TSK-1')
  })

  it('shows empty state when no tasks', () => {
    render(<Tasks initialTasks={[]} />)

    expect(screen.getByText(/No tasks assigned/)).toBeInTheDocument()
  })
})
