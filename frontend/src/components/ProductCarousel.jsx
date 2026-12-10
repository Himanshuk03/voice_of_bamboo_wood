import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { imageUrl } from '../utils/imageUrl';

// Page-turn effect: the old page folds away while the new one folds in
const variants = {
  enter: (dir) => ({ rotateY: dir > 0 ? 75 : -75, opacity: 0, transformOrigin: dir > 0 ? 'left center' : 'right center' }),
  center: { rotateY: 0, opacity: 1, transformOrigin: 'center center' },
  exit: (dir) => ({ rotateY: dir > 0 ? -75 : 75, opacity: 0, transformOrigin: dir > 0 ? 'right center' : 'left center' }),
};

// The 3D viewer library is loaded only when a 3D slide is really shown
function Model3D({ src, name }) {
  useEffect(() => {
    import('@google/model-viewer');
  }, []);
  return <model-viewer src={src} alt={`3D view of ${name}`} camera-controls auto-rotate touch-action="pan-y" shadow-intensity="1" />;
}

export default function ProductCarousel({ product }) {
  const photos = product.images?.length ? product.images : product.image_url ? [{ id: 'cover', url: product.image_url }] : [];
  const slides = [
    ...photos.map((p) => ({ type: 'img', url: p.url, key: `i${p.id}` })),
    ...(product.model_url ? [{ type: '3d', url: product.model_url, key: '3d' }] : []),
  ];
  const [state, setState] = useState({ index: 0, dir: 1 });

  if (slides.length === 0) return <div className="no-image">No image</div>;

  const index = Math.min(state.index, slides.length - 1);
  const slide = slides[index];
  const go = (d) => setState({ index: (index + d + slides.length) % slides.length, dir: d });
  const jump = (i) => setState({ index: i, dir: i > index ? 1 : -1 });

  return (
    <div className="carousel">
      <AnimatePresence initial={false} custom={state.dir}>
        <motion.div
          key={slide.key}
          className="slide"
          custom={state.dir}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.55, ease: 'easeInOut' }}
        >
          {slide.type === 'img' ? (
            <img src={imageUrl(slide.url)} alt={`${product.name} ${index + 1}`} draggable={false} />
          ) : (
            <Model3D src={imageUrl(slide.url)} name={product.name} />
          )}
        </motion.div>
      </AnimatePresence>

      {slide.type === '3d' && <span className="car-tag">3D View · drag to rotate</span>}

      {slides.length > 1 && (
        <>
          <button type="button" className="car-arrow car-prev" onClick={() => go(-1)} aria-label="Previous">‹</button>
          <button type="button" className="car-arrow car-next" onClick={() => go(1)} aria-label="Next">›</button>
          <div className="car-dots">
            {slides.map((s, i) => (
              <button
                type="button"
                key={s.key}
                className={i === index ? 'car-dot on' : 'car-dot'}
                onClick={() => jump(i)}
                aria-label={`Go to ${s.type === '3d' ? '3D view' : `photo ${i + 1}`}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}