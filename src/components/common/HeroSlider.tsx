'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Image from 'next/image';

interface Slide {
  id: number;
  image: string;
  badge: string;
  headline: string;
  subheadline: string;
  cta: string;
  accentColor: string;
  overlayFrom: string;
  overlayTo: string;
}

const slides: Slide[] = [
  {
    id: 1,
    image: '/hero-everyday.jpg',
    badge: 'New Arrivals',
    headline: 'Everyday Elegance',
    subheadline: 'Jewelry designed to complement your grace, every single day.',
    cta: 'Explore Collection',
    accentColor: '#B83E58',
    overlayFrom: 'rgba(43,20,25,0.45)',
    overlayTo: 'rgba(43,20,25,0.05)',
  },
  {
    id: 2,
    image: '/hero-gold.jpg',
    badge: 'Gold Collection',
    headline: 'Golden Moments',
    subheadline: 'Timeless designs that shine through every occasion.',
    cta: 'Shop Gold Collection',
    accentColor: '#C9963A',
    overlayFrom: 'rgba(40,28,8,0.50)',
    overlayTo: 'rgba(40,28,8,0.04)',
  },
  {
    id: 3,
    image: '/hero-silver.jpg',
    badge: 'Silver Collection',
    headline: 'Modern Silver',
    subheadline: 'Clean, versatile pieces for effortless styling.',
    cta: 'Discover Silver Collection',
    accentColor: '#6B8BA4',
    overlayFrom: 'rgba(20,28,38,0.50)',
    overlayTo: 'rgba(20,28,38,0.04)',
  },
  {
    id: 4,
    image: '/hero-diamond.jpg',
    badge: 'Diamond Collection',
    headline: 'Sparkle With Confidence',
    subheadline: 'Graceful pieces crafted to celebrate your special moments.',
    cta: 'View Diamond Collection',
    accentColor: '#A9A9C8',
    overlayFrom: 'rgba(25,20,38,0.48)',
    overlayTo: 'rgba(25,20,38,0.04)',
  },
  {
    id: 5,
    image: '/hero-festive.jpg',
    badge: 'Festive Collection',
    headline: 'Celebrate Beautifully',
    subheadline: 'Jewelry that completes every celebration.',
    cta: 'Explore Festive Collection',
    accentColor: '#C0392B',
    overlayFrom: 'rgba(50,18,10,0.52)',
    overlayTo: 'rgba(50,18,10,0.04)',
  },
];

const AUTOPLAY_MS = 5500;

export default function HeroSlider() {
  const [current, setCurrent] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [textVisible, setTextVisible] = useState(true);
  const autoplayRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const goTo = useCallback((index: number) => {
    if (animating) return;
    setAnimating(true);
    setTextVisible(false);
    setTimeout(() => {
      setCurrent(index);
      setAnimating(false);
      setTimeout(() => setTextVisible(true), 80);
    }, 420);
  }, [animating]);

  const next = useCallback(() => {
    goTo((current + 1) % slides.length);
  }, [current, goTo]);

  const prev = useCallback(() => {
    goTo((current - 1 + slides.length) % slides.length);
  }, [current, goTo]);

  // Autoplay
  useEffect(() => {
    autoplayRef.current = setTimeout(next, AUTOPLAY_MS);
    return () => {
      if (autoplayRef.current) clearTimeout(autoplayRef.current);
    };
  }, [next, current]);

  // Touch/swipe handlers
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) {
      dx < 0 ? next() : prev();
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  const slide = slides[current];

  return (
    <section
      className="hero-slider relative w-full overflow-hidden"
      style={{ height: 'min(88vh, 680px)', minHeight: 420 }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      aria-label="Featured jewelry collection carousel"
    >
      {/* ── Slides ── */}
      {slides.map((s, i) => (
        <div
          key={s.id}
          aria-hidden={i !== current}
          className="absolute inset-0 transition-opacity duration-[420ms] ease-in-out"
          style={{ opacity: i === current ? 1 : 0, zIndex: i === current ? 1 : 0 }}
        >
          {/* Background Image */}
          <Image
            src={s.image}
            alt={s.headline}
            fill
            priority={i === 0}
            sizes="100vw"
            className="object-cover object-center"
            style={{
              transform: i === current ? 'scale(1.04)' : 'scale(1)',
              transition: 'transform 6s ease-out',
            }}
          />
          {/* Gradient Overlay */}
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(100deg, ${s.overlayFrom} 0%, ${s.overlayTo} 55%, transparent 100%)`,
            }}
          />
          {/* Bottom fade */}
          <div
            className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none"
            style={{
              background: 'linear-gradient(to top, rgba(255,246,248,0.75) 0%, transparent 100%)',
            }}
          />
        </div>
      ))}

      {/* ── Text Content ── */}
      <div
        className="absolute inset-0 flex items-center z-10 pointer-events-none"
        style={{ paddingLeft: 'max(5vw, 28px)', paddingRight: 'max(5vw, 28px)' }}
      >
        <div
          className="max-w-xl"
          style={{
            opacity: textVisible ? 1 : 0,
            transform: textVisible ? 'translateY(0)' : 'translateY(18px)',
            transition: 'opacity 0.55s ease, transform 0.55s ease',
          }}
        >
          {/* Badge */}
          <span
            className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] mb-5 px-3 py-1.5 rounded-full backdrop-blur-sm"
            style={{
              background: 'rgba(255,255,255,0.18)',
              border: '1px solid rgba(255,255,255,0.35)',
              color: '#fff',
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full animate-pulse"
              style={{ background: slide.accentColor }}
            />
            {slide.badge}
          </span>

          {/* Headline */}
          <h2
            className="font-serif text-white leading-[1.1] mb-4"
            style={{
              fontSize: 'clamp(2rem, 5vw, 3.6rem)',
              fontWeight: 600,
              textShadow: '0 2px 24px rgba(0,0,0,0.22)',
            }}
          >
            {slide.headline}
          </h2>

          {/* Subheadline */}
          <p
            className="text-white/85 leading-relaxed mb-8"
            style={{
              fontSize: 'clamp(0.9rem, 1.8vw, 1.15rem)',
              textShadow: '0 1px 12px rgba(0,0,0,0.18)',
              maxWidth: 400,
            }}
          >
            {slide.subheadline}
          </p>

          {/* CTA */}
          <button
            className="pointer-events-auto hero-cta-btn inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full font-semibold text-sm tracking-wide transition-all duration-300 cursor-pointer"
            style={{
              background: 'rgba(255,255,255,0.95)',
              color: '#2B1419',
              boxShadow: '0 6px 28px rgba(0,0,0,0.18)',
              border: '1px solid rgba(255,255,255,0.6)',
            }}
            onClick={() => {
              document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            {slide.cta}
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </button>
        </div>
      </div>

      {/* ── Prev / Next Arrows ── */}
      <button
        onClick={prev}
        aria-label="Previous slide"
        className="hero-arrow absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-11 h-11 rounded-full cursor-pointer"
        style={{
          background: 'rgba(255,255,255,0.18)',
          border: '1px solid rgba(255,255,255,0.35)',
          backdropFilter: 'blur(8px)',
          color: '#fff',
        }}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <button
        onClick={next}
        aria-label="Next slide"
        className="hero-arrow absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-11 h-11 rounded-full cursor-pointer"
        style={{
          background: 'rgba(255,255,255,0.18)',
          border: '1px solid rgba(255,255,255,0.35)',
          backdropFilter: 'blur(8px)',
          color: '#fff',
        }}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* ── Dot Pagination ── */}
      <div className="absolute bottom-7 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5">
        {slides.map((s, i) => (
          <button
            key={s.id}
            onClick={() => goTo(i)}
            aria-label={`Go to slide ${i + 1}`}
            className="cursor-pointer rounded-full transition-all duration-300"
            style={{
              width: i === current ? 28 : 8,
              height: 8,
              background: i === current ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.45)',
              border: 'none',
            }}
          />
        ))}
      </div>

      {/* ── Slide Counter ── */}
      <div
        className="absolute bottom-7 right-6 md:right-10 z-20 text-[11px] font-mono text-white/65 select-none"
      >
        {String(current + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
      </div>
    </section>
  );
}
