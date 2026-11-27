"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";

const slides = [
  {
    image: "https://images.unsplash.com/photo-1685103124885-e8b666f4260f?auto=format&fit=crop&w=2000&q=80",
    alt: "Islamabad Capital Avenue and Margalla Hills",
    headline: "Find Your",
    highlight: "Dream Home",
    sub: "Discover luxury properties exclusively in Islamabad's prime sectors — F-6, F-7, F-8, F-10, and F-11. Let Imperial Home Real Estate guide you home.",
  },
  {
    image: "https://images.unsplash.com/photo-1470756544705-1848092fbe5f?auto=format&fit=crop&w=2000&q=80",
    alt: "Faisal Mosque and Margalla Hills Sunset in Islamabad",
    headline: "Invest in",
    highlight: "Your Future",
    sub: "Secure your financial future with high-yield real estate investments. We specialize exclusively in Islamabad prime sectors: F-6, F-7, F-8, F-10, and F-11.",
  },
  {
    image: "https://images.unsplash.com/photo-1705609312569-614e3ddf2770?auto=format&fit=crop&w=2000&q=80",
    alt: "Islamabad Capital City Skyline at Night",
    headline: "Premium",
    highlight: "Real Estate",
    sub: "From executive villas to modern commercial spaces in F-6, F-7, F-8, F-10, and F-11 — Imperial Home Real Estate delivers transparency, prestige, and proven results.",
  },
];

export function HeroSlider({ children }: { children: React.ReactNode }) {
  const [current, setCurrent] = useState(0);
  const [animating, setAnimating] = useState(false);

  const goTo = useCallback((index: number) => {
    if (animating) return;
    setAnimating(true);
    setTimeout(() => {
      setCurrent(index);
      setAnimating(false);
    }, 400);
  }, [animating]);

  const next = useCallback(() => goTo((current + 1) % slides.length), [current, goTo]);

  // Auto-play every 5 seconds
  useEffect(() => {
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [next]);

  const slide = slides[current];

  return (
    <section className="relative min-h-[580px] sm:min-h-[680px] lg:min-h-[720px] flex items-center justify-center">

      {/* Background Layer (clipping bounds for images/orb) */}
      <div className="absolute inset-0 overflow-hidden z-0">
        {/* Background Images */}
        {slides.map((s, i) => (
          <div
            key={i}
            className="absolute inset-0 z-0 transition-opacity duration-700"
            style={{ opacity: i === current ? 1 : 0, pointerEvents: i === current ? "auto" : "none" }}
          >
            <Image
              src={s.image}
              alt={s.alt}
              fill
              className="object-cover object-center scale-105"
              sizes="100vw"
              priority={i === 0}
            />
            <div className="absolute inset-0 bg-gradient-to-br from-primary-950/95 via-primary-900/80 to-primary-800/70" />
            <div className="absolute inset-0 bg-gradient-to-t from-primary-950 via-transparent to-transparent" />
          </div>
        ))}

        {/* Glowing accent orb */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] sm:w-[700px] h-[400px] sm:h-[700px] bg-white/5 rounded-full blur-[140px] pointer-events-none z-[1]" />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28 flex flex-col items-center text-center">

        {/* Headline */}
        <h1
          className="text-4xl sm:text-6xl lg:text-7xl xl:text-8xl font-black text-white tracking-tight leading-[0.95] mb-4 sm:mb-6 transition-all duration-500"
          style={{ opacity: animating ? 0 : 1, transform: animating ? "translateY(12px)" : "translateY(0)" }}
        >
          {slide.headline}<br />
          <span className="text-white">{slide.highlight}</span>
        </h1>

        {/* Subheadline */}
        <p
          className="mt-2 sm:mt-4 text-sm sm:text-lg lg:text-xl text-white leading-relaxed max-w-xs sm:max-w-2xl font-medium transition-all duration-500"
          style={{ opacity: animating ? 0 : 1, transform: animating ? "translateY(8px)" : "translateY(0)", transitionDelay: "60ms" }}
        >
          {slide.sub}
        </p>

        {/* Search Bar (static) */}
        <div className="mt-8 sm:mt-12 w-full max-w-4xl mx-auto">
          {children}
        </div>

        {/* Slide Dots */}
        <div className="mt-6 sm:mt-10 flex items-center gap-2 sm:gap-3">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              className="transition-all duration-300 rounded-full"
              style={{
                width: i === current ? 24 : 7,
                height: 7,
                background: i === current ? "#ffffff" : "rgba(255,255,255,0.3)",
              }}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
