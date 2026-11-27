import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from './App'

jest.mock('./components/HomePage', () => function HomePage () {
  return <h1>Color Gallery home</h1>
})

test('the keyboard skip link moves focus to main content', () => {
  render(<MemoryRouter><App /></MemoryRouter>)

  userEvent.tab()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Skip to main content' }))

  userEvent.keyboard('{Enter}')
  expect(document.activeElement).toBe(screen.getByRole('main'))
})

test('client-side navigation moves focus to the new main content', () => {
  render(<MemoryRouter><App /></MemoryRouter>)

  fireEvent.click(screen.getByRole('link', { name: 'Sign In' }))
  expect(screen.getByRole('heading', { name: 'Sign in' })).toBeTruthy()
  expect(document.activeElement).toBe(screen.getByRole('main'))
})
