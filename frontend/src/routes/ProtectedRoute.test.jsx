import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import ProtectedRoute from '@/routes/ProtectedRoute'

describe('ProtectedRoute.jsx', () => {
  const renderWithRoute = (userRole, path = '/officer/dashboard') => {
    return render(
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/officer/*" element={
            <ProtectedRoute userRole={userRole}>
              <div data-testid="officer-content">Officer Content</div>
            </ProtectedRoute>
          } />
        </Routes>
      </MemoryRouter>
    )
  }

  it('renders children for officer role', () => {
    renderWithRoute('acc_officer')
    expect(screen.getByTestId('officer-content')).toBeInTheDocument()
  })

  it('renders children for admin role', () => {
    renderWithRoute('admin')
    expect(screen.getByTestId('officer-content')).toBeInTheDocument()
  })

  it('renders children for investigator role', () => {
    renderWithRoute('investigator')
    expect(screen.getByTestId('officer-content')).toBeInTheDocument()
  })

  it('redirects to home for citizen role', () => {
    renderWithRoute('citizen', '/officer/dashboard')
    expect(screen.queryByTestId('officer-content')).toBeNull()
  })

  it('redirects to home for undefined role', () => {
    renderWithRoute(undefined, '/officer/dashboard')
    expect(screen.queryByTestId('officer-content')).toBeNull()
  })
})
