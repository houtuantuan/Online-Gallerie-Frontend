import { Link } from 'react-router-dom'
import { Box, Grid, ImageListItem, ImageListItemBar } from '@mui/material'
import '../css/overview.css'

export default function PaintingResults ({ items }) {
  if (!items.length) return null

  return (
    <Grid
      container
      spacing={2}
      sx={{ display: 'flex', justifyContent: 'center' }}
    >
      {items.map(item => (
        <Grid item key={item._id}>
          <ImageListItem component='div' className='infoParent'>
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
        </Grid>
      ))}
    </Grid>
  )
}
