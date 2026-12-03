import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import Header from './Header'

function SearchDestination () {
  const { search } = useLocation()
  return <h1>{new URLSearchParams(search).get('q')}</h1>
}

test('desktop navigation exposes a single active link for a nested gallery route', () => {
  render(
    <MemoryRouter initialEntries={['/gallery/artwork-id']}>
      <Header />
    </MemoryRouter>
  )

  const navigation = screen.getByRole('navigation', { name: 'Main navigation' })
  const explore = within(navigation).getByRole('link', { name: 'Explore' })
  expect(explore.getAttribute('aria-current')).toBe('page')
  expect(within(explore).queryByRole('button')).toBeNull()
  expect(within(navigation).getByRole('link', { name: 'Home' }).hasAttribute('aria-current')).toBe(false)
})

test('submitting the search form preserves punctuation in the query', () => {
  render(
    <MemoryRouter>
      <Header />
      <Routes>
        <Route path='/' element={null} />
        <Route path='/gallery/search' element={<SearchDestination />} />
      </Routes>
    </MemoryRouter>
  )

  const search = screen.getByRole('search', { name: 'Artwork search' })
  fireEvent.change(within(search).getByRole('searchbox', { name: 'Search artworks' }), {
    target: { value: 'red & blue' }
  })
  fireEvent.submit(search)

  expect(screen.getByRole('heading', { name: 'red & blue' })).toBeTruthy()
  const navigation = screen.getByRole('navigation', { name: 'Main navigation' })
  const findPainting = within(navigation).getByRole('link', { name: 'Find a painting' })
  expect(findPainting.getAttribute('href')).toBe('/gallery/search')
  expect(findPainting.getAttribute('aria-current')).toBe('page')
  expect(within(navigation).getByRole('link', { name: 'Explore' }).hasAttribute('aria-current')).toBe(false)
})
