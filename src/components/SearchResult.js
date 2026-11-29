import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Box, Typography } from '@mui/material'
import PaintingResults from './PaintingResults'
import SemanticSearch from './SemanticSearch'

export default function SearchResult () {
  const [searchParams] = useSearchParams()
  const [items, setItems] = useState([])

  const searchInput = searchParams.get('q')
  const description = (searchParams.get('meaning') || '').trim()

  const [status, setStatus] = useState('')

  useEffect(() => {
    setItems([])
    if (!searchInput) return

    const controller = new AbortController()
    setStatus('Searching artworks…')
    const query = new URLSearchParams({ q: searchInput })
    async function search () {
      try {
        const response = await fetch(
          `${process.env.REACT_APP_BLOG_API}/gallery/search?${query}`,
          { signal: controller.signal }
        )
        if (!response.ok) throw new Error('Search failed')
        const results = await response.json()
        if (controller.signal.aborted) return
        setItems(results)
        setStatus(results.length ? `Artworks found: ${results.length}` : 'No artworks found.')
      } catch {
        if (!controller.signal.aborted) setStatus('Search is unavailable. Please try again.')
      }
    }
    search()
    return () => controller.abort()
  }, [searchInput])
  return (
    <>
      <Box margin={{ xs: 5, sm: 5, md: 5 }}>
        <Typography component='h1' variant='h4' sx={{ margin: '1em' }}>
          Search artworks
        </Typography>
        <SemanticSearch key={searchParams.toString()} initialDescription={description} />
        {searchInput && (
          <Box component='section' aria-labelledby='title-search-heading'>
            <Typography id='title-search-heading' component='h2' variant='h5'>
              Title search results
            </Typography>
            <Typography role='status'>{status}</Typography>
            <PaintingResults items={items} />
          </Box>
        )}
      </Box>
    </>
  )
}
