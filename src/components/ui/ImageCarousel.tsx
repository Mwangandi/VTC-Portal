import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import './ImageCarousel.css'

interface ImageCarouselProps {
  images: string[]
  alt?: string
}

const variants = {
  enter: (direction: number) => ({
    x: direction > 0 ? '100%' : '-100%',
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction < 0 ? '100%' : '-100%',
    opacity: 0,
  }),
}

export default function ImageCarousel({ images, alt = 'Attachment' }: ImageCarouselProps) {
  const [current, setCurrent] = useState(0)
  const [direction, setDirection] = useState(0)

  if (images.length === 0) return null

  const prev = () => {
    setDirection(-1)
    setCurrent((c) => (c - 1 + images.length) % images.length)
  }

  const next = () => {
    setDirection(1)
    setCurrent((c) => (c + 1) % images.length)
  }

  const selectImage = (index: number) => {
    setDirection(index > current ? 1 : -1)
    setCurrent(index)
  }

  return (
    <div className="img-carousel">
      {/* Main image */}
      <div className="img-carousel__stage" style={{ position: 'relative', overflow: 'hidden' }}>
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={current}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { type: 'spring', stiffness: 300, damping: 30 },
              opacity: { duration: 0.25 }
            }}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%'
            }}
          >
            <a href={images[current]} target="_blank" rel="noopener noreferrer" style={{ display: 'block', width: '100%', height: '100%' }}>
              <img
                src={images[current]}
                alt={`${alt} ${current + 1}`}
                className="img-carousel__img"
              />
            </a>
          </motion.div>
        </AnimatePresence>

        {images.length > 1 && (
          <>
            <button
              className="img-carousel__btn img-carousel__btn--prev"
              onClick={prev}
              aria-label="Previous image"
            >
              ‹
            </button>
            <button
              className="img-carousel__btn img-carousel__btn--next"
              onClick={next}
              aria-label="Next image"
            >
              ›
            </button>

            {/* Dot indicators */}
            <div className="img-carousel__dots">
              {images.map((_, i) => (
                <button
                  key={i}
                  className={`img-carousel__dot${i === current ? ' img-carousel__dot--active' : ''}`}
                  onClick={() => selectImage(i)}
                  aria-label={`Go to image ${i + 1}`}
                />
              ))}
            </div>

            {/* Counter */}
            <span className="img-carousel__counter">{current + 1} / {images.length}</span>
          </>
        )}
      </div>

      {/* Thumbnail strip (only when > 1 image) */}
      {images.length > 1 && (
        <div className="img-carousel__thumbs">
          {images.map((url, i) => (
            <button
              key={i}
              className={`img-carousel__thumb${i === current ? ' img-carousel__thumb--active' : ''}`}
              onClick={() => selectImage(i)}
              aria-label={`View image ${i + 1}`}
            >
              <img src={url} alt={`${alt} ${i + 1}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

