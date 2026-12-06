import { useRef, useState } from 'react'
import { Box, IconButton, Typography, useMediaQuery } from '@mui/material'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import { A11y } from 'swiper'
import { Swiper, SwiperSlide } from 'swiper/react'
import 'swiper/css'
import RoomPreview, { livingRoom } from './RoomPreview'
import readingNookPhoto from '../assets/room/reading-nook.jpg'
import bedroomPhoto from '../assets/room/bedroom.jpg'

const scenes = [
  livingRoom,
  {
    title: 'Reading nook',
    photo: readingNookPhoto,
    width: 900,
    height: 675,
    wallLeft: 135,
    wallBottom: 393,
    rugPath: 'M 151 437 L 314 437 Q 325 468 338 475 L 571 475 Q 587 469 600 437 L 773 437 L 899 618 L 0 622 L 0 614 Z',
    cushionPath: 'M 395 191 Q 470 224 532 195 Q 549 190 541 209 Q 516 276 540 325 Q 466 309 381 320 Q 409 266 395 207 Z',
    referenceLuminance: [158, 158, 109]
  },
  {
    title: 'Bedroom',
    photo: bedroomPhoto,
    width: 900,
    height: 675,
    wallLeft: 126,
    wallBottom: 418,
    wallExclusion: { left: 358, top: 70, right: 543, bottom: 202 },
    rugPath: 'M 116 470 L 159 470 Q 147 515 156 530 Q 179 539 217 524 L 669 524 Q 710 543 733 532 Q 744 518 739 470 L 774 470 L 890 632 L 18 633 Z',
    cushionPath: 'M 356 252 Q 406 270 458 253 Q 469 253 459 273 L 453 285 Q 503 292 557 283 Q 552 311 557 337 L 354 338 Q 369 303 356 252 Z',
    referenceLuminance: [153, 126, 112]
  }
]

export default function RoomCarousel ({ walls, rug, cushions }) {
  const slider = useRef(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

  return (
    <Box role='region' aria-roledescription='carousel' aria-label='Room examples' sx={{ minWidth: 0, mb: 1.5 }}>
      <Swiper
        modules={[A11y]}
        onSwiper={instance => { slider.current = instance }}
        onSlideChange={instance => setActiveIndex(instance.activeIndex)}
        speed={reduceMotion ? 0 : 300}
        slidesPerView={1}
        spaceBetween={12}
      >
        {scenes.map((scene, index) => (
          <SwiperSlide key={scene.title} aria-hidden={activeIndex !== index}>
            <RoomPreview scene={scene} walls={walls} rug={rug} cushions={cushions} />
          </SwiperSlide>
        ))}
      </Swiper>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
        <IconButton
          aria-label='Previous room'
          disabled={activeIndex === 0}
          onClick={() => slider.current?.slidePrev()}
        >
          <ChevronLeftIcon />
        </IconButton>
        <Typography role='status' variant='body2' sx={{ textAlign: 'center' }}>
          {scenes[activeIndex].title} · {activeIndex + 1} of {scenes.length}
        </Typography>
        <IconButton
          aria-label='Next room'
          disabled={activeIndex === scenes.length - 1}
          onClick={() => slider.current?.slideNext()}
        >
          <ChevronRightIcon />
        </IconButton>
      </Box>
    </Box>
  )
}
