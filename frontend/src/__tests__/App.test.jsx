import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import App from '../App'

describe('App', () => {
  it('renders header with brand title', () => {
    render(<App />)
    expect(screen.getByText(/Tumor Detection AI/i)).toBeInTheDocument()
  })
})
