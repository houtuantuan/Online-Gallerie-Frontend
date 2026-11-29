import { useEffect } from 'react'
import { Box, Button, Grid, Typography } from '@mui/material'
import { Link } from 'react-router-dom'
import '../css/overview.css'
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs'
// import 'react-tabs/style/react-tabs.css'
import OverviewByTime from './OverviewByTime'
import {LOCAL_STORAGE_YEAR_RANGE_KEY, YEAR_RANGES} from '../utils/constants'

export default function Overview () {  

  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Explore artworks by period | Color Gallery'
    return () => { document.title = previousTitle }
  }, [])

  const previousYearRangeIndex = localStorage.getItem(
    LOCAL_STORAGE_YEAR_RANGE_KEY
  )

  const handleSelect = index => {
    localStorage.setItem(LOCAL_STORAGE_YEAR_RANGE_KEY, index)
  }

  return (
    <>
      <Box sx={{ textAlign: 'center', mt: { xs: 4, md: 6 }, px: 2 }}>
        <Typography component='h1' variant='h4' sx={{ mb: 1 }}>
          Explore artworks by period
        </Typography>
        <Typography id='gallery-timeline-instructions' sx={{ mb: 2 }}>
          Choose a year range to browse artworks from that period.
        </Typography>
        <Button component={Link} to='/gallery/search' variant='contained' disableElevation sx={{ fontWeight: 'bold' }}>
          Search by meaning
        </Button>
      </Box>
      <Tabs
        className='react-tabs gallery-timeline'
        onSelect={handleSelect}
        defaultIndex={previousYearRangeIndex ? Number(previousYearRangeIndex) : 0}
      >
        <Grid
          container
          spacing={{ xs: 2, md: 2, xl: 2 }}
          //   columns={{ xs: 4, sm: 8, md: 10, lg: 12 }}
          sx={{ display: 'flex', justifyContent: 'center' }}
        >
          <TabList
            className='react-tabs__tab-list gallery-timeline-tabs'
            aria-label='Year range'
            aria-describedby='gallery-timeline-instructions'
          >
            {YEAR_RANGES.map((el, i) => {
              return <Tab key={i} aria-label={`${el.beginYear} to ${el.endYear}`}>{el.beginYear.toString()}</Tab>
            })}
          </TabList>
          {YEAR_RANGES.map((yearRange, i) => {
            return (
              <TabPanel key={i} index={i}>
                <OverviewByTime key={i} yearRange={yearRange} />
              </TabPanel>
            )
          })}
        </Grid>
      </Tabs>
    </>
  )
}
