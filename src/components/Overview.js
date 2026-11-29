import React from 'react'
import { Box, Button, Grid } from '@mui/material'
import { Link } from 'react-router-dom'
import '../css/overview.css'
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs'
// import 'react-tabs/style/react-tabs.css'
import OverviewByTime from './OverviewByTime'
import {LOCAL_STORAGE_YEAR_RANGE_KEY, YEAR_RANGES} from '../utils/constants'

export default function Overview () {  

  const previousYearRangeIndex = localStorage.getItem(
    LOCAL_STORAGE_YEAR_RANGE_KEY
  )

  const handleSelect = index => {
    localStorage.setItem(LOCAL_STORAGE_YEAR_RANGE_KEY, index)
  }

  return (
    <>
      <h1 className='visually-hidden'>Explore artworks by period</h1>
      <Box sx={{ textAlign: 'center', mt: 3 }}>
        <Button component={Link} to='/gallery/search' variant='contained'>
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
          <TabList className='react-tabs__tab-list gallery-timeline-tabs' aria-label='Artwork by period'>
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
