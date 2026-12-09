import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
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

test('keeps the favorite unchanged on an HTTP error and updates it after a successful retry', async () => {
  const updateFavorite = jest.fn()
    .mockResolvedValueOnce({ ok: false, status: 500 })
    .mockResolvedValueOnce({ ok: true, status: 204 })
  global.fetch = jest.fn(async (url, options) => {
    if (url.endsWith('/gallery/pond')) return { json: async () => ({ _id: 'pond', title: 'Pond' }) }
    if (url.endsWith('/users/like/pond')) return { json: async () => [] }
    if (url.endsWith('/users/like') && options?.method === 'POST') return updateFavorite()
    throw new Error('Unexpected request')
  })

  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/gallery/pond']}>
        <Routes>
          <Route path='/gallery/:_id' element={<SingleImage token='example-token' />} />
        </Routes>
      </MemoryRouter>
    </Provider>
  )

  const favorite = screen.getByRole('button', { name: 'Favorite artwork' })
  await waitFor(() => expect(favorite.disabled).toBe(false))
  fireEvent.click(favorite)
  await waitFor(() => expect(favorite.disabled).toBe(false))
  expect(favorite.getAttribute('aria-pressed')).toBe('false')

  fireEvent.click(favorite)
  await waitFor(() => expect(favorite.getAttribute('aria-pressed')).toBe('true'))
  expect(updateFavorite).toHaveBeenCalledTimes(2)
})
