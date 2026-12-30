import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent } from 'react';
import { StaggerGroup, StaggerItem } from './motion/Stagger';
import { clinicGallery } from '../data/clinicGallery';

export function ClinicGallery() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const activeIndexRef = useRef(activeIndex);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const isOpen = activeIndex !== null;

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setActiveIndex(null);
        return;
      }

      const currentIndex = activeIndexRef.current;
      if (currentIndex === null) return;

      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        const direction = event.key === 'ArrowRight' ? 1 : -1;
        setActiveIndex(
          (currentIndex + direction + clinicGallery.length) % clinicGallery.length,
        );
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      openerRef.current?.focus();
    };
  }, [isOpen]);

  const openImage = (index: number, event: MouseEvent<HTMLButtonElement>) => {
    openerRef.current = event.currentTarget;
    setActiveIndex(index);
  };

  const showAdjacentImage = (direction: -1 | 1) => {
    setActiveIndex((currentIndex) => {
      if (currentIndex === null) return currentIndex;
      return (currentIndex + direction + clinicGallery.length) % clinicGallery.length;
    });
  };

  const handleBackdropKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') setActiveIndex(null);
  };

  return (
    <section className="home-gallery-section" aria-labelledby="home-gallery-title">
      <div className="container home-gallery">
        <div className="home-gallery-heading">
          <p className="eyebrow"><span className="eyebrow-dot" /> A CLOSER LOOK</p>
          <h2 id="home-gallery-title">A clinic designed around your comfort.</h2>
          <p>
            Explore the spaces, thoughtful details and personal care that shape
            a visit to DentalCare Pro.
          </p>
        </div>

        <StaggerGroup className="home-gallery-grid" amount={0.12}>
          {clinicGallery.map((image, index) => (
            <StaggerItem
              className={`home-gallery-item home-gallery-item--${index + 1}`}
              key={image.title}
            >
              <button
                className="home-gallery-trigger"
                type="button"
                onClick={(event) => openImage(index, event)}
                aria-label={`View ${image.category.toLowerCase()} photo: ${image.title}`}
              >
                <img src={image.imageUrl} alt={image.imageAlt} loading="lazy" />
                <span className="home-gallery-overlay" aria-hidden="true">
                  <span className="home-gallery-copy">
                    <span>{image.category}</span>
                    <strong>{image.title}</strong>
                  </span>
                  <span className="home-gallery-expand"><ArrowRight size={17} /></span>
                </span>
              </button>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>

      <AnimatePresence>
        {activeIndex !== null && (
          <motion.div
            className="home-gallery-lightbox-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setActiveIndex(null);
            }}
            onKeyDown={handleBackdropKeyDown}
          >
            <motion.div
              className="home-gallery-lightbox"
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="home-gallery-lightbox-title"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.22 }}
            >
              <div className="home-gallery-lightbox-toolbar">
                <div>
                  <span>{clinicGallery[activeIndex].category}</span>
                  <h3 id="home-gallery-lightbox-title">{clinicGallery[activeIndex].title}</h3>
                </div>
                <button
                  className="home-gallery-control home-gallery-close"
                  type="button"
                  ref={closeButtonRef}
                  onClick={() => setActiveIndex(null)}
                  aria-label="Close image viewer"
                >
                  <X size={20} aria-hidden="true" />
                </button>
              </div>
              <div className="home-gallery-lightbox-stage">
                <button
                  className="home-gallery-control home-gallery-previous"
                  type="button"
                  onClick={() => showAdjacentImage(-1)}
                  aria-label="View previous image"
                >
                  <ArrowLeft size={20} aria-hidden="true" />
                </button>
                <img
                  src={clinicGallery[activeIndex].imageUrl}
                  alt={clinicGallery[activeIndex].imageAlt}
                />
                <button
                  className="home-gallery-control home-gallery-next"
                  type="button"
                  onClick={() => showAdjacentImage(1)}
                  aria-label="View next image"
                >
                  <ArrowRight size={20} aria-hidden="true" />
                </button>
              </div>
              <p className="home-gallery-lightbox-caption">
                {clinicGallery[activeIndex].description}
                <span>{activeIndex + 1} / {clinicGallery.length}</span>
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
