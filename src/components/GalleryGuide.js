import { useEffect, useRef, useState } from 'react'
import { Alert, Box, Button, Link, TextField, Typography } from '@mui/material'
import { apiRequest } from '../utils/apiRequest'

const suggestedQuestions = [
  'What details should I look for?',
  'What do we know about when and why it was made?',
  'Which other paintings are similar?'
]

export default function GalleryGuide ({ painting }) {
  const [question, setQuestion] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const pending = useRef(null)
  const [askedQuestion, setAskedQuestion] = useState('')
  const context = [painting.title, painting.artistDisplayName].filter(Boolean).join(' by ').slice(0, 120)
  const contextPrefix = context ? `About ${context}: ` : ''
  const maxQuestionLength = 250 - contextPrefix.length
  const trimmedQuestion = question.trim()

  useEffect(() => () => pending.current?.abort(), [])

  async function askGallery (text) {
    if (!text || text.length > maxQuestionLength || pending.current) return

    const controller = new AbortController()
    pending.current = controller
    setAskedQuestion(text)
    setLoading(true)
    setResult(null)
    setError('')
    try {
      const answer = await apiRequest('/gallery/ask', {
        method: 'POST',
        body: { question: contextPrefix + text, painting_id: painting._id },
        signal: controller.signal
      })
      if (!controller.signal.aborted) setResult(answer)
    } catch {
      if (!controller.signal.aborted) {
        setError('The gallery guide is unavailable. Please try again.')
      }
    } finally {
      pending.current = null
      if (!controller.signal.aborted) setLoading(false)
    }
  }

  return (
    <Box component='section' aria-labelledby='gallery-guide-heading' sx={{ mb: 5 }}>
      <Typography id='gallery-guide-heading' component='h2' variant='h5' sx={{ mb: 2 }}>
        Ask about this painting
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        {suggestedQuestions.map(text => (
          <Button key={text} variant='outlined' disabled={loading} onClick={() => askGallery(text)}
            sx={{ color: 'text.primary', borderColor: 'text.secondary', textTransform: 'none' }}>
            {text}
          </Button>
        ))}
      </Box>
      <Box component='details' sx={{ mt: 2 }}>
        <Box component='summary' sx={{ cursor: 'pointer' }}>Ask your own question</Box>
        <Box component='form' aria-labelledby='gallery-guide-heading'
          onSubmit={event => {
            event.preventDefault()
            askGallery(trimmedQuestion)
          }}
          sx={{ display: 'flex', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2, mt: 2 }}>
          <TextField
            placeholder='What is this painting made of?'
            value={question}
            onChange={event => setQuestion(event.target.value)}
            inputProps={{ maxLength: maxQuestionLength, 'aria-label': 'Question about this painting' }}
            sx={{ flex: '1 1 18rem', minWidth: 0, maxWidth: 520 }}
          />
          <Button type='submit' variant='contained' disabled={loading || !trimmedQuestion}
            sx={{ minHeight: 56, fontWeight: 'bold' }}>
            Ask
          </Button>
        </Box>
      </Box>
      <Box aria-live='polite' sx={{ mt: 2 }}>
        {askedQuestion && <Typography fontWeight={700} sx={{ mb: 1 }}>{askedQuestion}</Typography>}
        {loading && <Typography>Looking up the answer…</Typography>}
        {error && <Alert severity='error'>{error}</Alert>}
        {result && (
          <>
            <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
              {result.answer.split(/\*\*([^*\n]+)\*\*/).map((part, index) =>
                index % 2 ? <strong key={index}>{part}</strong> : part
              )}
            </Typography>
            {result.sources.length > 0 && (
              <>
                <Typography component='h3' variant='subtitle1' sx={{ mt: 2 }}>Sources</Typography>
                <Box component='ul' sx={{ pl: 3 }}>
                  {result.sources.map(source => (
                    <li key={source.number}>
                      [{source.number}]{' '}
                      {/^https?:\/\//i.test(source.url) ? (
                        <Link href={source.url} target='_blank' rel='noreferrer'>{source.title || 'Untitled'}</Link>
                      ) : (source.title || 'Untitled')}
                    </li>
                  ))}
                </Box>
              </>
            )}
          </>
        )}
      </Box>
    </Box>
  )
}
