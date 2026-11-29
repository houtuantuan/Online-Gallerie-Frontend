import { useEffect, useRef, useState } from 'react'
import { Box, Button } from '@mui/material'
import InfiniteScroll from 'react-infinite-scroll-component'
import ScrollToTop from 'react-scroll-to-top'
import PaintingResults from './PaintingResults'

export default function OverviewByTime ({ yearRange }) {
  const [items, setItems] = useState([])
  const [hasMore, setHasMore] = useState(true)
  const [status, setStatus] = useState('')
  const [loadFailed, setLoadFailed] = useState(false)
  const pending = useRef(false)

  const getMorePost = async () => {
    if (pending.current || !hasMore) return
    pending.current = true
    setLoadFailed(false)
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
      setStatus('Could not load artworks.')
      setLoadFailed(true)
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
        <Box sx={{ width: 'calc(100% - 2rem)', maxWidth: '83rem', mx: 'auto', my: 5 }}>
          <PaintingResults items={items} />
        </Box>
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <p role='status'>{status}</p>
          {loadFailed && (
            <Button variant='contained' onClick={getMorePost}>
              Retry loading artworks
            </Button>
          )}
        </Box>
      </InfiniteScroll>
    </div>
  )
}
