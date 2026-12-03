import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Overview from './Overview'
import { LOCAL_STORAGE_YEAR_RANGE_KEY } from '../utils/constants'

const originalFetch = global.fetch

afterEach(() => {
  global.fetch = originalFetch
  localStorage.removeItem(LOCAL_STORAGE_YEAR_RANGE_KEY)
})

test('shows complete year ranges and loads artwork for the selected period', async () => {
  global.fetch = jest.fn(async url => ({
    ok: true,
    json: async () => url.includes('beginYear=1430')
      ? [{ _id: 'portrait', title: 'Portrait' }]
      : []
  }))

  render(<MemoryRouter><Overview /></MemoryRouter>)

  expect(screen.getByRole('tab', { name: '1200 to 1430', selected: true })).toBeTruthy()
  const next = screen.getByRole('tab', { name: '1430 to 1510' })
  expect(next.textContent).toBe('1430–1510')
  fireEvent.click(next)

  expect(await screen.findByRole('link', { name: 'Portrait' })).toBeTruthy()
  expect(screen.getByRole('tab', { name: '1430 to 1510', selected: true })).toBeTruthy()
  expect(localStorage.getItem(LOCAL_STORAGE_YEAR_RANGE_KEY)).toBe('1')
})
