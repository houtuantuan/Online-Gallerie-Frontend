import React from 'react'
import ScrollToTop from 'react-scroll-to-top'

import { useRef, useState } from 'react'
import Button from '@mui/material/Button'
import InfiniteScroll from 'react-infinite-scroll-component'
import ImageListItem from '@mui/material/ImageListItem'
import ImageListItemBar from '@mui/material/ImageListItemBar'
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import { useEffect } from 'react'
import '../css/overview.css'
import { Link } from 'react-router-dom'

export default function OverviewByTime ({ yearRange }) {
  const [items, setItems] = useState([])
  const [hasMore, setHasMore] = useState(true)
  const [status, setStatus] = useState('')
  const pending = useRef(false)

  const getMorePost = async () => {
    if (pending.current || !hasMore) return
    pending.current = true
    setStatus('Loading artworks…')
    try {
      const res = await fetch(
        `${process.env.REACT_APP_BLOG_API}/gallery?itemOffset=${items.length}&limit=20&beginYear=${yearRange.beginYear}&endYear=${yearRange.endYear}`
      )
      if (!res.ok) throw new Error('Loading artworks failed')
      const newItems = await res.json()
      setHasMore(newItems.length > 0)
      setItems(prevItems => [...prevItems, ...newItems])
      setStatus(newItems.length ? `Artworks added: ${newItems.length}` : 'No more artworks.')
    } catch {
      setStatus('Could not load artworks. Use Load more artworks to retry.')
    } finally {
      pending.current = false
    }
  }
  useEffect(() => {
    getMorePost()
  }, [])
  return (
    <div>
      <InfiniteScroll
        dataLength={items.length}
        next={getMorePost}
        hasMore={hasMore}
        loader={null}
      >
        <ScrollToTop />
        <Box margin={{ xs: 5, sm: 5, md: 5 }}>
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
                <ImageListItem 
                key={item._id}
                className='infoParent'>
                  <Link 
                  key={`/gallery/${item._id}`}
                  to={item._id} aria-label={item.title || 'View artwork'}>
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
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <p role='status'>{status}</p>
          <Button
            variant='contained'
            onClick={getMorePost}
            aria-disabled={!hasMore || pending.current}
          >
            Load more artworks
          </Button>
        </Box>
      </InfiniteScroll>
    </div>
  )
}
