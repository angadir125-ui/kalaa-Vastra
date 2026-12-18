import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowRight, MapPin } from 'lucide-react';
import { usePhotos } from '../context/PhotosContext';
import { KALAA_VASTRA_LOCATION } from '../data/location';
import { ResilientImage } from './ResilientImage';

export function HeroSection() {
  const containerRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { photos } = usePhotos();

  // Keep the homepage Hero focused strictly on authentic Kids Wear photography
  const kidsPhotos = photos.filter((p) => p.category === 'Kids Wear');
  const [selectedKidIndex, setSelectedKidIndex] = useState(0);

  const activeKidPhoto =
    kidsPhotos[selectedKidIndex] ||
    kidsPhotos[0] || {
      id: 'kv-kids-emerald-gold-pavadai',
      title: 'Emerald Lotus & Antique Gold Brocade Pavadai',
      image_url: '/assets/aistudio/WhatsApp_Image_2026-12-17_at_10.54.49_PM__2__e7f3f37d.jpeg',
    };

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '10%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);

  return (
    <section
      id="home"
      ref={containerRef}
      className="indian-jaali-dark relative flex min-h-[100svh] items-center overflow-hidden bg-gradient-to-br from-[#260F30] via-[#3A0E24] to-[#1E0B26] pt-28 pb-16 sm:pt-32 sm:pb-20"
    >
      {/* Subtle Parallax Background Glow behind Hero Stage */}
      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { y: bgY }}
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_78%_38%,rgba(217,173,91,0.18),transparent_55%),radial-gradient(ellipse_at_22%_72%,rgba(110,22,43,0.32),transparent_60%)] will-change-transform"
      />

      {/* Foreground Content */}
      <motion.div
        style={prefersReducedMotion ? undefined : { opacity: contentOpacity }}
        className="relative z-10 mx-auto w-full max-w-7xl px-6 lg:px-10"
      >
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Welcome */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 1, y: 0 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 flex flex-wrap items-center gap-2.5 text-xs font-medium tracking-[0.22em] text-[#E5C585] uppercase"
            >
              <span>{KALAA_VASTRA_LOCATION.name}</span>
              <span aria-hidden="true">·</span>
              <span>
                {KALAA_VASTRA_LOCATION.locality}, {KALAA_VASTRA_LOCATION.city}
              </span>
            </motion.div>

            <h1 className="font-display text-[clamp(2.25rem,3.8vw,3.9rem)] font-semibold leading-[1.1] tracking-tight text-[#FAF6EF] [text-wrap:balance]">
              Where Tradition Meets{' '}
              <span className="italic font-medium text-[#E5C585]">Modern Elegance</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#F1EADF] sm:text-xl">
              Discover Beautifully Crafted Indian Fashion — starting with our signature Little Stars kids designer ensembles tailored in rich silks and heritage brocades.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#kids-wear"
                className="group inline-flex min-h-[48px] items-center gap-2.5 rounded-lg bg-[#D9AD5B] px-7 py-3.5 text-sm font-semibold text-[#24141D] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E5C585] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF6EF]"
              >
                <span>Explore Collection</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </a>

              <a
                href="#contact"
                className="inline-flex min-h-[48px] items-center gap-2.5 rounded-lg border border-[#E5C585]/45 bg-[#260F30]/60 px-7 py-3.5 text-sm font-semibold text-[#FAF6EF] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E5C585] hover:bg-[#4A0E1C]/70 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9AD5B]"
              >
                <span>Contact Us</span>
              </a>
            </div>
          </div>

          {/* Right Stage: Kids Photo Only Showcase */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="mx-auto max-w-lg rounded-2xl border border-[#E5C585]/40 bg-[#FAF6EF] p-3 shadow-2xl">
              <div className="relative flex aspect-[4/4] w-full items-center justify-center overflow-hidden rounded-xl bg-[#F3ECE0] p-2">
                <ResilientImage
                  src={activeKidPhoto.image_url}
                  alt={activeKidPhoto.title}
                  loading="eager"
                  fallbackTitle={activeKidPhoto.title}
                  className="h-full w-full rounded-lg object-contain"
                />
              </div>

              <div className="mt-3 flex flex-col justify-between gap-3 px-2 pb-1 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold tracking-[0.16em] text-[#6E162B] uppercase">
                    Little Stars · Kids Designer Wear
                  </p>
                  <p className="truncate font-display text-xl font-semibold text-[#24141D]">
                    {activeKidPhoto.title}
                  </p>
                </div>

                {/* Switch between real Kids photos only */}
                {kidsPhotos.length > 1 && (
                  <div className="flex shrink-0 items-center gap-2">
                    {kidsPhotos.map((kid, idx) => (
                      <button
                        key={kid.id}
                        type="button"
                        onClick={() => setSelectedKidIndex(idx)}
                        aria-label={`View kids outfit: ${kid.title}`}
                        className={`h-11 w-11 overflow-hidden rounded-lg border-2 bg-[#F3ECE0] p-0.5 transition-all ${
                          idx === selectedKidIndex
                            ? 'border-[#6E162B] scale-105 shadow-sm'
                            : 'border-[#B8862D]/30 opacity-75 hover:opacity-100'
                        }`}
                      >
                        <ResilientImage
                          src={kid.image_url}
                          alt={kid.title}
                          fallbackTitle={kid.title}
                          className="h-full w-full rounded object-contain"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom Studio Provenance Strip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.75, delay: 0.55 }}
          className="mt-12 hidden items-center justify-between border-t border-[#E5C585]/20 pt-6 text-xs text-[#DFCBB0] sm:flex"
        >
          <a
            href="#location"
            className="inline-flex items-center gap-2 transition-colors hover:text-[#E5C585]"
          >
            <MapPin className="h-3.5 w-3.5 text-[#D9AD5B]" aria-hidden="true" />
            <span>{KALAA_VASTRA_LOCATION.formattedAddress}</span>
          </a>
          <a
            href="#kids-wear"
            className="inline-flex items-center gap-2 text-[#FAF6EF] transition-colors hover:text-[#E5C585]"
          >
            <span>Explore Little Stars Kids Collection</span>
            <ArrowDown className="h-3.5 w-3.5 text-[#D9AD5B]" aria-hidden="true" />
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
}
