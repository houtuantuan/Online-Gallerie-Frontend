import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Alert, Box, Button, TextField, Typography } from '@mui/material'
import { Link, useNavigate } from 'react-router-dom'
import PaintingResults from './PaintingResults'

const exampleDescriptions = [
  'A quiet scene beside water',
  'A crowded room lit by candles',
  'A garden after the rain'
]

function meaningSearchPath (description) {
  return `/gallery/search?${new URLSearchParams({ meaning: description })}`
}

export default function SemanticSearch ({ initialDescription = '', onHomePage = false, showExamples = false }) {
  const navigate = useNavigate()
  const id = useId()
  const headingId = `${id}-heading`
  const [query, setQuery] = useState(initialDescription)
  const [items, setItems] = useState([])
  const [searchMode, setSearchMode] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [descriptionError, setDescriptionError] = useState(false)
  const [completed, setCompleted] = useState(false)
  const pending = useRef(null)
  const descriptionInput = useRef(null)

  const search = useCallback(async description => {
    if (pending.current) return

    const controller = new AbortController()
    pending.current = controller
    setLoading(true)
    setDescriptionError(false)
    setError('')
    setItems([])
    setSearchMode(null)
    setCompleted(false)

    try {
      const params = new URLSearchParams({ q: description, limit: '10' })
      const response = await fetch(
        `${process.env.REACT_APP_BLOG_API}/gallery/semantic-search?${params}`,
        { signal: controller.signal }
      )
      if (!response.ok) throw new Error(`Search failed (${response.status}).`)

      const results = await response.json()
      if (controller.signal.aborted) return
      setItems(results)
      setSearchMode(response.headers.get('X-Search-Mode'))
      setCompleted(true)
    } catch (error) {
      if (!controller.signal.aborted) setError(error.message)
    } finally {
      if (pending.current === controller) {
        pending.current = null
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    if (initialDescription) search(initialDescription)
    return () => {
      pending.current?.abort()
      pending.current = null
    }
  }, [initialDescription, search])

  function handleSubmit (event) {
    event.preventDefault()
    const description = query.trim()
    if (!description) {
      setDescriptionError(true)
      descriptionInput.current?.focus()
      return
    }

    if (onHomePage) {
      navigate(meaningSearchPath(description))
      return
    }

    search(description)
  }

  return (
    <Box
      component='section'
      aria-labelledby={headingId}
      sx={{ mb: onHomePage ? 0 : 5 }}
    >
      <Typography
        id={headingId}
        component={onHomePage ? 'h1' : 'h2'}
        variant={onHomePage ? 'h3' : 'h5'}
        sx={{ mb: 2, ...(onHomePage && { fontSize: { xs: '2rem', md: '2.5rem' } }) }}
      >
        {onHomePage ? 'Find a painting from memory' : 'Search by meaning'}
      </Typography>
      {onHomePage && (
        <Typography sx={{ mb: 3 }}>
          Try AI-powered search. Describe the colors, setting, or mood you remember.
        </Typography>
      )}
      <Box
        component='form'
        role='search'
        aria-labelledby={headingId}
        onSubmit={handleSubmit}
        sx={{ display: 'flex', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2, mb: onHomePage ? 0 : 2 }}
      >
        <TextField
          id={`${id}-description`}
          label='Describe a painting'
          placeholder='e.g. a quiet scene beside water'
          value={query}
          inputRef={descriptionInput}
          inputProps={{ maxLength: 250 }}
          error={descriptionError}
          helperText={descriptionError ? 'Enter a painting description.' : undefined}
          onChange={event => {
            setQuery(event.target.value)
            setDescriptionError(false)
          }}
          sx={{ flex: '1 1 18rem', minWidth: 0, maxWidth: 520 }}
        />
        <Button type='submit' variant='contained' disabled={loading} sx={{ minHeight: 56 }}>
          Search
        </Button>
      </Box>
      {(onHomePage || (showExamples && !loading && !items.length)) && (
        <Box component='section' aria-labelledby={`${id}-examples`} sx={{ mt: 2 }}>
          <Typography id={`${id}-examples`} component='h2' variant='subtitle1' sx={{ mb: 1 }}>
            Try a search
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {exampleDescriptions.map(description => (
              <Button
                key={description}
                component={Link}
                to={meaningSearchPath(description)}
                variant='outlined'
                sx={{ color: 'text.primary', borderColor: 'text.secondary', textTransform: 'none' }}
              >
                {description}
              </Button>
            ))}
          </Box>
        </Box>
      )}
      {error && <Alert severity='error'>{error}</Alert>}
      <Box role='status' sx={{ mb: 2 }}>
        {loading && <Typography>Searching…</Typography>}
        {completed && searchMode === 'title' && (
          <Typography>Showing title matches because search by meaning is unavailable.</Typography>
        )}
        {completed && !items.length && (
          <Typography>No paintings found. Try a different description.</Typography>
        )}
        {completed && items.length > 0 && (
          <span className='visually-hidden'>{items.length} paintings found.</span>
        )}
      </Box>
      <PaintingResults items={items} />
    </Box>
  )
}
