import { render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import App from './App'
import { COPYRIGHT, cv } from './data/cv.ts'

vi.mock('./scene/Experience.tsx', () => ({
  default: () => <div data-testid="experience">3D Experience</div>,
}))

describe('App', () => {
  test('renders the hidden accessible heading', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      `${cv.name}, ${cv.title}`,
    )
  })

  test('renders the copyright notice', () => {
    render(<App />)
    expect(screen.getByText(COPYRIGHT)).toBeInTheDocument()
  })
})