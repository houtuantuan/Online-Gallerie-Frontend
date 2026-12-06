import { useEffect, useRef, useState } from 'react'
import { Image as CanvasImage, Layer, Stage } from 'react-konva/lib/ReactKonvaCore'
import 'konva/lib/shapes/Image'
import roomPhoto from '../assets/room/living-room.jpg'
import './RoomPreview.css'

export const livingRoom = {
  title: 'Living room',
  photo: roomPhoto,
  width: 900,
  height: 675,
  wallLeft: 59,
  wallBottom: 436,
  rugPath: 'M 111 473 L 772 473 L 891 614 L 7 616 Z',
  cushionPath: 'M 245 277 Q 300 295 352 274 Q 350 330 372 362 L 257 361 Q 264 338 245 277 Z M 564 278 Q 612 300 672 279 Q 652 326 665 364 L 546 362 Q 563 334 564 278 Z',
  referenceLuminance: [158, 158, 145]
}

function recolorRoom (photo, scene, walls, rug, cushions) {
  const { width: photoWidth, height: photoHeight, rugPath, cushionPath, wallLeft, wallBottom, wallExclusion, referenceLuminance } = scene
  const canvas = document.createElement('canvas')
  canvas.width = photoWidth
  canvas.height = photoHeight
  const context = canvas.getContext('2d')
  if (!context || typeof Path2D === 'undefined') return null

  context.fillStyle = '#f00'
  context.fill(new Path2D(rugPath))
  context.fillStyle = '#0f0'
  context.fill(new Path2D(cushionPath))
  const mask = context.getImageData(0, 0, photoWidth, photoHeight).data

  context.drawImage(photo, 0, 0, photoWidth, photoHeight)
  const frame = context.getImageData(0, 0, photoWidth, photoHeight)
  const pixels = frame.data
  const palette = [walls, rug, cushions].map(hex =>
    [1, 3, 5].map(offset => parseInt(hex.slice(offset, offset + 2), 16))
  )

  for (let offset = 0; offset < pixels.length; offset += 4) {
    const red = pixels[offset]
    const green = pixels[offset + 1]
    const blue = pixels[offset + 2]
    const pixel = offset / 4
    const x = pixel % photoWidth
    const y = Math.floor(pixel / photoWidth)
    const onWall = x >= wallLeft && y < wallBottom && blue > red + 4 && blue >= green
    const isExcluded = wallExclusion && x >= wallExclusion.left && x < wallExclusion.right &&
      y >= wallExclusion.top && y < wallExclusion.bottom
    const inBlueWall = onWall && !isExcluded
    if (!mask[offset + 3] && !inBlueWall) continue

    const area = mask[offset + 3] ? (mask[offset] > mask[offset + 1] ? 1 : 2) : 0
    const strength = area ? mask[offset + 3] / 255 : Math.min(1, (blue - red - 4) / 8)
    const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue
    const shade = 0.85 * (luminance - referenceLuminance[area])
    for (let channel = 0; channel < 3; channel++) {
      const current = pixels[offset + channel]
      pixels[offset + channel] = current + strength * (palette[area][channel] + shade - current)
    }
  }

  context.putImageData(frame, 0, 0)
  return canvas
}

export default function RoomPreview ({ walls, rug, cushions, scene = livingRoom }) {
  const frameRef = useRef(null)
  const [width, setWidth] = useState(0)
  const [room, setRoom] = useState(null)

  useEffect(() => {
    const frame = frameRef.current
    const measure = () => setWidth(frame.clientWidth)
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(frame)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const photo = new window.Image()
    photo.onload = () => setRoom(recolorRoom(photo, scene, walls, rug, cushions))
    photo.src = scene.photo
    return () => { photo.onload = null }
  }, [scene, walls, rug, cushions])

  return (
    <div
      className='room-preview'
      ref={frameRef}
      style={{ aspectRatio: scene.width / scene.height }}
      role='img'
      aria-label={`Room preview with ${walls} walls, a ${rug} rug, and ${cushions} cushions`}
    >
      {room && width > 0 ? (
        <Stage width={width} height={width * scene.height / scene.width} listening={false}>
          <Layer>
            <CanvasImage image={room} width={width} height={width * scene.height / scene.width} />
          </Layer>
        </Stage>
      ) : <img src={scene.photo} alt='' loading='lazy' />}
    </div>
  )
}
