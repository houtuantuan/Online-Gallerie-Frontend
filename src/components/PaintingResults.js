import { Link } from 'react-router-dom'
import { Box, ImageListItem, ImageListItemBar, Skeleton } from '@mui/material'
import '../css/overview.css'

const paintingGrid = wide => ({
  display: 'grid',
  gridTemplateColumns: {
    xs: 'minmax(0, 1fr)',
    sm: 'repeat(2, minmax(0, 1fr))',
    md: 'repeat(3, minmax(0, 1fr))',
    ...(wide && { lg: 'repeat(4, minmax(0, 1fr))' })
  },
  gap: { xs: 2, md: 3 },
})

export default function PaintingResults ({ items, wide = false, loading = false }) {
  const grid = paintingGrid(wide)
  if (!loading && !items.length) return null

  if (loading) {
    return (
      <Box sx={grid} aria-hidden='true'>
        {[1, 2, 3].map((slot) => (
          <Skeleton
            key={slot}
            variant='rounded'
            animation={false}
            sx={{
              display: { xs: slot === 1 ? 'block' : 'none', sm: slot < 3 ? 'block' : 'none', md: 'block' },
              height: 'auto',
              aspectRatio: 1,
              paddingBottom: '6.25rem',
              boxSizing: 'content-box'
            }}
          />
        ))}
      </Box>
    )
  }

  return (
    <Box sx={grid}>
      {items.map(item => (
        <ImageListItem key={item._id} component='div' className='infoParent'>
          <Link to={`/gallery/${item._id}`} aria-label={item.title || 'View artwork'}>
            <Box
              className='center-cropped'
              sx={{ backgroundImage: `url(${item.primaryImageSmall})` }}
            />
          </Link>
          <ImageListItemBar
            className='imageInfo'
            title={item.title}
            subtitle={item.artistDisplayName}
          />
        </ImageListItem>
      ))}
    </Box>
  )
}
