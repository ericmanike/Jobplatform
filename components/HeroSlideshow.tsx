"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Image, { type StaticImageData } from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import work1 from "@/public/images/work1.jpg";
import work2 from "@/public/images/work2.jpg";
import work3 from "@/public/images/work3.jpg";
import work4 from "@/public/images/work4.jpg";

type Slide = {
  src: StaticImageData;
  alt: string;
  /** object-position on wide screens (photo on the right). */
  position: string;
  /** object-position on narrow screens (photo on top). */
  mobilePosition: string;
};

const SLIDES: Slide[] = [
  {
    src: work1,
    alt: "Illustration of a laptop, phone and paperwork on a desk",
    position: "50% 50%",
    mobilePosition: "50% 45%",
  },
  {
    src: work2,
    alt: "A candidate and an interviewer shaking hands across a desk",
    position: "50% 50%",
    mobilePosition: "50% 45%",
  },
  {
    src: work3,
    alt: "Illustrated young man holding a large question mark",
    position: "50% 20%",
    mobilePosition: "50% 15%",
  },
  {
    src: work4,
    alt: "A student working on a laptop",
    position: "45% 30%",
    mobilePosition: "45% 25%",
  },
];

/** Each photo stays for 5 seconds, then crossfades to the next, forever. */
const INTERVAL_MS = 5_000;

/** Crossfading hero photos that loop continuously. */
export function HeroSlideshow() {
  const [index, setIndex] = useState(0);
  // Reduced-motion users still get the crossfade, just without the slow zoom.
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const timer = setInterval(() => setIndex((current) => (current + 1) % SLIDES.length), INTERVAL_MS);
    return () => clearInterval(timer);
  }, []);

  const slide = SLIDES[index]!;
  const next = SLIDES[(index + 1) % SLIDES.length]!;

  return (
    <motion.div
      className="hero-media"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1 }}
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={index}
          className="hero-slide"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
        >
          <motion.div
            className="hero-slide-zoom"
            initial={{ scale: reduceMotion ? 1 : 1.06 }}
            animate={{ scale: 1 }}
            transition={{ duration: INTERVAL_MS / 1000 + 1.2, ease: "linear" }}
          >
            <Image
              src={slide.src}
              alt={slide.alt}
              fill
              placeholder="blur"
              loading={index === 0 ? "eager" : "lazy"}
              fetchPriority={index === 0 ? "high" : "auto"}
              sizes="(max-width: 1100px) 100vw, 54vw"
              style={{ "--pos": slide.position, "--pos-mobile": slide.mobilePosition } as CSSProperties}
            />
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* Load the next photo (same optimised size) ahead of time so the crossfade never shows a blank frame. */}
      <div className="hero-slide-preload" aria-hidden="true">
        <Image src={next.src} alt="" fill loading="eager" sizes="(max-width: 1100px) 100vw, 54vw" />
      </div>
    </motion.div>
  );
}
