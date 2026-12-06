import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { store } from '../redux/store'
import SingleImage from './SingleImage'

const originalFetch = global.fetch

afterEach(() => {
  global.fetch = originalFetch
})

test('the artwork image opens the enlargement dialog', async () => {
  const artwork = { _id: 'pond', title: 'Pond', primaryImage: '/pond.jpg', objectURL: 'https://example.test/pond' }
  global.fetch = jest.fn(async url => {
    if (url.endsWith('/gallery/pond')) return { json: async () => artwork }
    throw new Error('Palette service unavailable')
  })

  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/gallery/pond']}>
        <Routes>
          <Route path='/gallery/:_id' element={<SingleImage />} />
        </Routes>
      </MemoryRouter>
    </Provider>
  )

  expect(await screen.findByRole('heading', { name: 'Ask about this painting' })).toBeTruthy()
  const guide = screen.getByRole('region', { name: 'Ask about this painting' })
  const decor = screen.getByRole('region', { name: 'Use the palette at home' })
  const decorQuestion = { name: 'How could I use these colors at home?' }
  expect(within(guide).queryByRole('button', decorQuestion)).toBeNull()
  expect(within(decor).getByRole('button', decorQuestion)).toBeTruthy()
  expect(screen.getByRole('link', { name: artwork.objectURL }).getAttribute('href')).toBe(artwork.objectURL)
  const trigger = await screen.findByRole('button', { name: 'Enlarge Pond' })
  expect(trigger.tagName).toBe('BUTTON')
  act(() => trigger.focus())
  fireEvent.click(within(trigger).getByRole('img', { name: 'Pond' }))

  const dialog = screen.getByRole('dialog', { name: 'Enlarged view of Pond' })
  expect(within(dialog).getByRole('img', { name: 'Pond' }).getAttribute('src')).toBe('/pond.jpg')
  const close = within(dialog).getByRole('button', { name: 'Close' })
  expect(document.activeElement).toBe(close)
  fireEvent.keyDown(close, { key: 'Escape' })
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.activeElement).toBe(trigger)
})
