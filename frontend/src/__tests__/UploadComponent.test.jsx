import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import App from '../App'

describe('Upload area', () => {
  it('shows New Prediction area and choose file button (when logged in)', () => {
    // set a token so ProtectedRoute allows dashboard
    localStorage.setItem('token', 'test-token')
    render(<App />)
    expect(screen.getByText(/New Prediction/i)).toBeInTheDocument()
    expect(screen.getByText(/Choose File/i)).toBeInTheDocument()
    localStorage.removeItem('token')
  })
})
