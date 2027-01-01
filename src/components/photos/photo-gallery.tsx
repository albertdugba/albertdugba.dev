"use client";

import Image from "next/image";
import { AnimatePresence, MotionConfig, motion, useInView, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  cloudinaryLoader,
  isCloudinary,
  isPicsum,
  picsumLoader,
  type Photo,
} from "./photos";

const EASE = [0.22, 1, 0.36, 1] as const;
/** Leaves quickly and settles softly, for the photo flying back to its tile. */
const EASE_RETURN = [0.32, 0.72, 0, 1] as const;
const TILE_RADIUS = 8;
/** Grid tile `sizes`; the lightbox reuses it to show the already-cached image instantly. */
const TILE_SIZES = "(min-width: 1024px) 22rem, 50vw";

const loaderFor = (photo: Photo) =>
  isCloudinary(photo.src) ? cloudinaryLoader : isPicsum(photo.src) ? picsumLoader : undefined;
const previewFor = (photo: Photo) =>
  photo.preview ??
  (isPicsum(photo.src) ? picsumLoader({ src: photo.src, width: 32 }) : undefined);

/** 3 columns, or 2 when the gallery is narrower than 720px. */
function useColumnCount(ref: React.RefObject<HTMLElement>) {
  const [columns, setColumns] = useState(3);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setColumns(el.clientWidth >= 720 ? 3 : 2);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  return columns;
}

/**
 * Masonry: each photo (in order, newest first) goes into whichever column is
 * currently shortest. Columns share a width, so a photo's height is just its
 * aspect ratio and no measuring is needed. Every photo keeps its full shape.
 */
function toColumns(photos: Photo[], count: number) {
  const columns = Array.from({ length: count }, () => ({
    height: 0,
    items: [] as { photo: Photo; index: number }[],
  }));
  photos.forEach((photo, index) => {
    const shortest = columns.reduce((min, column, i) =>
      column.height < columns[min].height ? i : min, 0);
    columns[shortest].items.push({ photo, index });
    columns[shortest].height += photo.height / photo.width;
  });
  return columns;
}

/**
 * Masonry gallery. Tiles rise in as they scroll into view. Opening one grows it
 * into the lightbox, and closing flies whichever photo is showing back to its
 * own tile. That tile stays hidden meanwhile, so there is only ever one copy.
 */
export function PhotoGallery({ photos }: { photos: Photo[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const tiles = useRef(new Map<number, HTMLElement>());
  const getTile = useCallback((index: number) => tiles.current.get(index) ?? null, []);
  const onClosed = useCallback(() => setOpenIndex(null), []);
  const columnCount = useColumnCount(gridRef);
  const columns = toColumns(photos, columnCount);

  return (
    <MotionConfig reducedMotion='user'>
      <div
        ref={gridRef}
        className='grid items-start gap-3 sm:gap-5'
        style={{ gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))` }}
      >
        {columns.map((column, c) => (
          <div key={c} className='flex flex-col gap-3 sm:gap-5'>
            {column.items.map(({ photo, index }, row) => (
              <PhotoTile
                key={photo.src}
                photo={photo}
                delay={c * 0.08}
                priority={row === 0}
                active={openIndex === index}
                tileRef={(el) => {
                  if (el) tiles.current.set(index, el);
                  else tiles.current.delete(index);
                }}
                onOpen={() => setOpenIndex(index)}
              />
            ))}
          </div>
        ))}
      </div>

      {openIndex !== null && (
        <Lightbox photos={photos} index={openIndex} getTile={getTile} onChange={setOpenIndex} onClosed={onClosed} />
      )}
    </MotionConfig>
  );
}

function PhotoTile({
  photo,
  delay,
  priority,
  active,
  tileRef,
  onOpen,
}: {
  photo: Photo;
  delay: number;
  priority: boolean;
  /** Showing in the lightbox, so hidden here. */
  active: boolean;
  tileRef: (el: HTMLElement | null) => void;
  onOpen: () => void;
}) {
  const [loaded, setLoaded] = useState(false);
  const preview = previewFor(photo);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inView = useInView(buttonRef, { once: true, margin: "0px 0px -8% 0px" });
  // A tile reached with ← / → may not have risen in yet. Settle it at once, so
  // the photo has a finished tile to return to.
  const [visited, setVisited] = useState(false);
  useEffect(() => {
    if (active) setVisited(true);
  }, [active]);

  return (
    <motion.button
      ref={buttonRef}
      type='button'
      onClick={onOpen}
      aria-label={`Open ${photo.alt}`}
      initial={{ opacity: 0, y: 28 }}
      animate={inView || visited ? { opacity: 1, y: 0 } : undefined}
      transition={visited ? { duration: 0 } : { duration: 0.7, ease: EASE, delay }}
      className='group relative block w-full cursor-zoom-in focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary'
      style={{ outline: active ? "none" : undefined }}
    >
      <div
        ref={tileRef}
        className='relative overflow-hidden bg-lightest-gray'
        style={{
          aspectRatio: `${photo.width} / ${photo.height}`,
          borderRadius: TILE_RADIUS,
          visibility: active ? "hidden" : undefined,
        }}
      >
        {preview && (
          <div
            aria-hidden='true'
            className='absolute inset-0 scale-110 bg-cover bg-center blur-xl transition-opacity duration-700'
            style={{ backgroundImage: `url(${preview})`, opacity: loaded ? 0 : 1 }}
          />
        )}
        <Image
          src={photo.src}
          loader={loaderFor(photo)}
          alt={photo.alt}
          fill
          priority={priority}
          sizes={TILE_SIZES}
          onLoad={() => setLoaded(true)}
          className={`object-cover transition-[opacity,transform] duration-700 ease-out group-hover:scale-[1.03] ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
      </div>
    </motion.button>
  );
}

function Lightbox({
  photos,
  index,
  getTile,
  onChange,
  onClosed,
}: {
  photos: Photo[];
  index: number;
  getTile: (index: number) => HTMLElement | null;
  onChange: (index: number) => void;
  /** Called once the photo is back in its tile. */
  onClosed: () => void;
}) {
  const photo = photos[index];
  const stageRef = useRef<HTMLDivElement>(null);
  const stage = useElementBox(stageRef);
  const fitted = fit(photo, stage);
  const reduceMotion = useReducedMotion();
  const [openedIndex] = useState(index);
  const [hasMoved, setHasMoved] = useState(false);
  const isClosing = useRef(false);

  /** Where the photo sits when it exactly covers its tile. */
  const atTile = () => {
    const box = getTile(index)?.getBoundingClientRect();
    if (reduceMotion || !box || !stage || !fitted) return { opacity: 0 };
    const scale = box.width / fitted.width;
    return {
      opacity: 1,
      x: box.left + box.width / 2 - (stage.left + stage.width / 2),
      y: box.top + box.height / 2 - (stage.top + stage.height / 2),
      scale,
      borderRadius: TILE_RADIUS / scale,
    };
  };
  const [closing, setClosing] = useState<ReturnType<typeof atTile> | null>(null);

  const onClose = () => {
    if (isClosing.current) return;
    isClosing.current = true;
    // After ← / → the tile can be off screen. Bring it back while the backdrop
    // still covers the page.
    const tile = getTile(index);
    const box = tile?.getBoundingClientRect();
    if (box && (box.bottom <= 0 || box.top >= window.innerHeight)) {
      tile?.scrollIntoView({ block: "center", behavior: "instant" });
    }
    setClosing(atTile());
  };

  const move = useCallback(
    (to: number) => {
      if (isClosing.current) return;
      setHasMoved(true);
      onChange(to);
    },
    [onChange],
  );
  const prev = useCallback(
    () => move((index - 1 + photos.length) % photos.length),
    [index, move, photos.length],
  );
  const next = useCallback(
    () => move((index + 1) % photos.length),
    [index, move, photos.length],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Lock scrolling without the page shifting where scrollbars take up space.
  useLayoutEffect(() => {
    const { style } = document.body;
    const { overflow, paddingRight } = style;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    style.overflow = "hidden";
    if (scrollbar > 0) style.paddingRight = `${scrollbar}px`;
    return () => {
      style.overflow = overflow;
      style.paddingRight = paddingRight;
    };
  }, []);

  // Counter, arrows and caption get out of the way before the photo lands.
  const controls = {
    initial: { opacity: 0 },
    animate: { opacity: closing ? 0 : 1 },
    transition: { duration: closing ? 0.12 : 0.3, ease: EASE },
  };

  const neighbours = [
    photos[(index + 1) % photos.length],
    photos[(index - 1 + photos.length) % photos.length],
  ];

  return (
    <div
      role='dialog'
      aria-modal='true'
      aria-label={photo.alt}
      onClick={onClose}
      className='fixed inset-0 z-50 flex flex-col text-white'
    >
      <motion.div
        aria-hidden='true'
        initial={{ opacity: 0 }}
        animate={{ opacity: closing ? 0 : 1 }}
        transition={{ duration: closing ? 0.3 : 0.35, ease: closing ? "easeOut" : EASE }}
        className='absolute inset-0 bg-[rgba(10,10,10,0.94)]'
      />

      <motion.div {...controls} className='relative flex items-center justify-between px-5 py-4 font-mono text-xs'>
        <span className='text-[var(--lemonAccent)]'>
          {String(index + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
        </span>
        <button
          type='button'
          onClick={onClose}
          className='rounded-full px-3 py-1.5 text-white opacity-70 transition-opacity hover:opacity-100'
        >
          Close
        </button>
      </motion.div>

      <div className='relative min-h-0 flex-1'>
        <div ref={stageRef} className='absolute inset-x-4 inset-y-0 grid place-items-center sm:inset-x-20'>
          {fitted && (
            <AnimatePresence>
              <motion.div
                key={photo.src}
                initial={index === openedIndex && !hasMoved ? atTile() : { opacity: 0, scale: 0.985 }}
                animate={closing ?? { opacity: 1, x: 0, y: 0, scale: 1, borderRadius: 6 }}
                exit={{ opacity: 0 }}
                transition={closing ? { duration: 0.36, ease: EASE_RETURN } : { duration: 0.45, ease: EASE }}
                onAnimationComplete={(finished) => {
                  // Closing mid-open also ends the opening animation, so check
                  // it's the flight back that finished.
                  if (closing && finished === closing) onClosed();
                }}
                onClick={(e) => e.stopPropagation()}
                className='relative overflow-hidden bg-lightest-gray [grid-area:1/1]'
                style={{ width: fitted.width, height: fitted.height }}
              >
                <LightboxImage photo={photo} />
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        <motion.div {...controls}>
          <LightboxArrow direction='prev' onClick={prev} />
          <LightboxArrow direction='next' onClick={next} />
        </motion.div>
      </div>

      <motion.p {...controls} className='relative px-5 py-4 text-center text-xs text-[rgba(255,255,255,0.6)]'>
        {photo.credit ? `Photo by ${photo.credit} on Unsplash` : photo.alt}
      </motion.p>

      {/* Warm the cache for the neighbours so ← / → feel instant. */}
      <div aria-hidden='true' className='pointer-events-none fixed size-px overflow-hidden opacity-0'>
        {neighbours.flatMap((neighbour) =>
          [TILE_SIZES, "90vw"].map((sizes) => (
            <Image
              key={`${neighbour.src}-${sizes}`}
              src={neighbour.src}
              loader={loaderFor(neighbour)}
              alt=''
              width={neighbour.width}
              height={neighbour.height}
              sizes={sizes}
              loading='eager'
            />
          )),
        )}
      </div>
    </div>
  );
}

/**
 * Two layers: the grid-sized image (already in the browser cache, so it's
 * there from the first frame of the open animation), then the full-size
 * image, which fades in over it once loaded. No blur layer here: animating a
 * blurred element while it scales is expensive and drops frames.
 */
function LightboxImage({ photo }: { photo: Photo }) {
  const [loaded, setLoaded] = useState(false);
  const loader = loaderFor(photo);

  return (
    <>
      <Image
        src={photo.src}
        loader={loader}
        alt=''
        aria-hidden='true'
        fill
        sizes={TILE_SIZES}
        className='object-cover'
      />
      <Image
        src={photo.src}
        loader={loader}
        alt={photo.alt}
        fill
        sizes='90vw'
        onLoad={() => setLoaded(true)}
        className={`object-cover transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`}
      />
    </>
  );
}

function LightboxArrow({
  direction,
  onClick,
}: {
  direction: "prev" | "next";
  onClick: () => void;
}) {
  return (
    <button
      type='button'
      aria-label={direction === "prev" ? "Previous photo" : "Next photo"}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`absolute top-1/2 z-10 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-[rgba(250,251,252,0.08)] text-lg text-white transition-colors hover:bg-[rgba(250,251,252,0.16)] sm:flex ${
        direction === "prev" ? "left-4" : "right-4"
      }`}
    >
      {direction === "prev" ? "←" : "→"}
    </button>
  );
}

type Size = { width: number; height: number };
type Box = Size & { left: number; top: number };

/** Measures before first paint so the open animation starts at the right size. */
function useElementBox(ref: React.RefObject<HTMLElement>) {
  const [box, setBox] = useState<Box | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const { left, top, width, height } = el.getBoundingClientRect();
      setBox({ left, top, width, height });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  return box;
}

/** Largest box with the photo's aspect ratio that fits inside the stage. */
function fit(photo: Photo, stage: Size | null): Size | null {
  if (!stage || !stage.width || !stage.height) return null;
  const scale = Math.min(stage.width / photo.width, stage.height / photo.height);
  return {
    width: Math.round(photo.width * scale),
    height: Math.round(photo.height * scale),
  };
}
