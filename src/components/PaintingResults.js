import { Link } from 'react-router-dom'
import { Box, Grid, ImageListItem, ImageListItemBar } from '@mui/material'
import '../css/overview.css'

export default function PaintingResults ({ items }) {
  if (!items.length) return null

  return (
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
                  boxShadow: 'grey 0px 7px 29px 0px'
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
  )
}
