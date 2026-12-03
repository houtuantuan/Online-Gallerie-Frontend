import { useEffect } from 'react'
import { Box, Button, Container, Typography } from '@mui/material'
import { Link } from 'react-router-dom'
import '../css/overview.css'
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs'
import OverviewByTime from './OverviewByTime'
import { LOCAL_STORAGE_YEAR_RANGE_KEY, YEAR_RANGES } from '../utils/constants'

export default function Overview () {
  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Explore artworks by period | Color Gallery'
    return () => { document.title = previousTitle }
  }, [])

  const savedIndex = Number(localStorage.getItem(LOCAL_STORAGE_YEAR_RANGE_KEY))
  const initialIndex = Number.isInteger(savedIndex) && YEAR_RANGES[savedIndex] ? savedIndex : 0

  const handleSelect = index => {
    localStorage.setItem(LOCAL_STORAGE_YEAR_RANGE_KEY, index)
  }

  return (
    <Container maxWidth='lg' sx={{ pt: { xs: 4, md: 6 } }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 3 }}>
        <Box>
          <Typography component='h1' variant='h4' sx={{ mb: 1 }}>
            Explore artworks by period
          </Typography>
          <Typography id='gallery-timeline-instructions'>
            Choose a year range to browse artworks from that period.
          </Typography>
        </Box>
        <Button component={Link} to='/gallery/search' variant='contained' sx={{ fontWeight: 'bold' }}>
          Search by meaning
        </Button>
      </Box>
      <Tabs
        className='react-tabs gallery-timeline'
        onSelect={handleSelect}
        defaultIndex={initialIndex}
      >
        <TabList
          className='react-tabs__tab-list gallery-timeline-tabs'
          aria-label='Year range'
          aria-describedby='gallery-timeline-instructions'
        >
          {YEAR_RANGES.map(({ beginYear, endYear }) => (
            <Tab key={beginYear} aria-label={`${beginYear} to ${endYear}`}>
              {beginYear}–{endYear}
            </Tab>
          ))}
        </TabList>
        {YEAR_RANGES.map(yearRange => (
          <TabPanel key={yearRange.beginYear}>
            <OverviewByTime yearRange={yearRange} />
          </TabPanel>
        ))}
      </Tabs>
    </Container>
  )
}
