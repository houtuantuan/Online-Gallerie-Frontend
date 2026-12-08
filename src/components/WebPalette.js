import { useId, useRef, useState } from 'react'
import { Box, Button, Typography } from '@mui/material'

const minimumTextContrast = 4.5

function relativeLuminance (hex) {
  const [red, green, blue] = rgbChannels(hex).map(value => {
    const channel = value / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function contrastRatio (first, second) {
  const a = relativeLuminance(first)
  const b = relativeLuminance(second)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

function rgbChannels (hex) {
  return [1, 3, 5].map(start => parseInt(hex.slice(start, start + 2), 16))
}

function PaletteCard ({ background, colors, title, caption, active }) {
  // Give the sample actions distinct fills and outline any weak boundary.
  const fills = colors.filter(color => color !== background).slice(0, 2)
  const actions = [fills[0] ?? readableText(background), fills[1] ?? background]

  return (
    <Box
      component='li'
      aria-label={`Color study on ${background}`}
      aria-hidden={!active}
      sx={{
        flex: '0 0 100%',
        minWidth: 0,
        scrollSnapAlign: 'start',
        bgcolor: background,
        color: readableText(background),
        borderRadius: 3,
        p: { xs: 2, sm: 2.5 },
        minHeight: { xs: 170, sm: 210 },
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 2
      }}
    >
      <Box>
        <Typography component='h3' sx={{ fontSize: { xs: '1.1rem', sm: '1.3rem' }, fontWeight: 700, lineHeight: 1.15, overflowWrap: 'anywhere' }}>
          {title}
        </Typography>
        <Typography variant='body2' sx={{ mt: 1 }}>{caption}</Typography>
      </Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        {actions.map((color, index) => (
          <Box key={index} component='span' sx={{
            bgcolor: color,
            color: readableText(color),
            border: '1px solid',
            borderColor: contrastRatio(color, background) >= 3 ? color : readableText(background),
            borderRadius: 999,
            fontSize: '0.75rem',
            lineHeight: 1.3,
            px: 1.5,
            py: 0.65
          }}>
            {index === 0 ? 'Primary' : 'Secondary'}
          </Box>
        ))}
      </Box>
    </Box>
  )
}

function readableText (background) {
  return contrastRatio(background, '#000000') >= minimumTextContrast
    ? '#000000'
    : '#FFFFFF'
}

export default function WebPalette ({ palette, artwork }) {
  const titleId = useId()
  const slides = useRef(null)
  const [slideIndex, setSlideIndex] = useState(0)
  const [copyStatus, setCopyStatus] = useState('')
  const colors = [...new Set(palette
    .filter(color => /^#[0-9a-f]{6}$/i.test(color))
    .map(color => color.toUpperCase()))]
  if (!colors.length) return null

  const ranked = [...colors].sort((a, b) => relativeLuminance(b) - relativeLuminance(a))
  const cardColors = ranked.length > 4 ? [ranked[0], ranked[1], ranked[3], ranked[4]] : ranked
  const titles = [artwork?.title || 'Artwork overview', 'Explore the collection', 'A closer look', 'Discover more art']
  const activeIndex = Math.min(slideIndex, cardColors.length - 1)

  function showSlide (index) {
    if (index < 0 || index >= cardColors.length) return
    slides.current.scrollLeft = index * slides.current.clientWidth
    setSlideIndex(index)
  }

  async function copy (hex) {
    try {
      await navigator.clipboard.writeText(hex)
      setCopyStatus(`Copied ${hex}`)
    } catch {
      setCopyStatus('Could not copy. You can select the HEX code to copy it.')
    }
  }

  return (
    <Box>
      <Box component='section' aria-labelledby={titleId}>
        <Typography id={titleId} component='h2' variant='h5' sx={{ mb: 1.5 }}>
          UI design inspiration
        </Typography>
        <Typography variant='body2' sx={{ mb: 2 }}>
          Preview text meets WCAG 2.2 AA contrast with a ratio of at least 4.5:1.
        </Typography>
        <Box component='ul' aria-label='Painting palette' sx={{
          display: 'flex', listStyle: 'none', p: 0, m: 0, mb: 2, borderRadius: 2, overflow: 'hidden'
        }}>
          {colors.map(hex => (
            <Box component='li' key={hex} sx={{ flex: '1 1 0', minWidth: 0 }}>
              <Button fullWidth onClick={() => copy(hex)} aria-label={`Copy painting color ${hex}`}
                sx={{
                  minWidth: 0, minHeight: 48, borderRadius: 0, bgcolor: hex, color: readableText(hex),
                  px: 0.25, fontSize: { xs: '0.6rem', sm: '0.75rem' },
                  '&:hover': { bgcolor: hex, textDecoration: 'underline' },
                  '&.Mui-focusVisible': { outline: '2px solid currentColor', outlineOffset: '-4px' }
                }}>
                {hex}
              </Button>
            </Box>
          ))}
        </Box>
        <Box component='ul' id={`${titleId}-studies`} aria-label='UI color studies' ref={slides}
          onScroll={event => {
            const { scrollLeft, clientWidth } = event.currentTarget
            if (clientWidth) setSlideIndex(Math.max(0, Math.round(scrollLeft / clientWidth)))
          }}
          sx={{
            display: 'flex', overflowX: 'auto', scrollSnapType: 'x mandatory',
            scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' },
            listStyle: 'none', p: 0, m: 0
          }}>
          {cardColors.map((background, index) => (
            <PaletteCard key={background} background={background} colors={colors} title={titles[index]} active={activeIndex === index}
              caption={index === 0 && artwork?.artistDisplayName ? artwork.artistDisplayName : background} />
          ))}
        </Box>
        {cardColors.length > 1 && (
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, mt: 1 }}>
            <Button size='small' aria-controls={`${titleId}-studies`} aria-disabled={activeIndex === 0}
              onClick={() => showSlide(activeIndex - 1)} sx={{ color: 'text.primary' }}>
              Previous
            </Button>
            <Typography role='status' variant='body2'>{activeIndex + 1} of {cardColors.length}</Typography>
            <Button size='small' aria-controls={`${titleId}-studies`} aria-disabled={activeIndex === cardColors.length - 1}
              onClick={() => showSlide(activeIndex + 1)} sx={{ color: 'text.primary' }}>
              Next
            </Button>
          </Box>
        )}
      </Box>
      <Typography role='status' variant='body2'>{copyStatus}</Typography>
    </Box>
  )
}
