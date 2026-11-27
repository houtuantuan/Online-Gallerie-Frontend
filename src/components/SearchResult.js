import React from 'react'
import { useSearchParams } from 'react-router-dom'
import { useState } from 'react'
import ImageListItem from '@mui/material/ImageListItem'
import ImageListItemBar from '@mui/material/ImageListItemBar'
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Typography } from '@mui/material'

export default function SearchResult () {
  const [searchParams] = useSearchParams()
  const [items, setItems] = useState([])

  const searchInput = searchParams.get('q')

  const [status, setStatus] = useState('')

  useEffect(() => {
    setItems([])
    if (!searchInput) {
      setStatus('Enter a search term.')
      return
    }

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
          Search Results
        </Typography>
        <Typography role='status'>{status}</Typography>
        <Grid
          container
          spacing={{ xs: 2, md: 2, xl: 2 }}
          columns={{ xs: 4, sm: 8, md: 10, lg: 12 }}
          sx={{ display: 'flex', justifyContent: 'center' }}
        >
          {items.map(item => (
            <Grid
              item
              key={item._id}
              columnSpacing={{ xs: 1, sm: 1, md: 1 }}
              sx={{ display: 'flex', justifyContent: 'center' }}
            >
              <ImageListItem className='infoParent'>
                <Link to={`/gallery/${item._id}`} aria-label={item.title || 'View artwork'}>
                  <Box
                    xs={6}
                    sm={5}
                    md={4}
                    lg={3}
                    className='center-cropped'
                    sx={{
                      backgroundImage: `url(${item.primaryImageSmall})`,
                      display: 'flex',
                      justifyContent: 'center',
                      boxShadow: 'grey 0px 7px 29px 0px',
                      borderRadius: '25px'
                    }}
                  ></Box>
                </Link>
                <ImageListItemBar
                  sx={{ borderRadius: '0 0 25px 25px' }}
                  className='imageInfo'
                  xs={6}
                  sm={4}
                  md={4}
                  xl={3}
                  title={item.title}
                  subtitle={item.artistDisplayName}
                />
              </ImageListItem>
            </Grid>
          ))}
        </Grid>
      </Box>
    </>
  )
}
