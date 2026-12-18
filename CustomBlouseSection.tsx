import { motion } from 'framer-motion';
import { Sparkles, ZoomIn } from 'lucide-react';
import { usePhotos } from '../context/PhotosContext';
import type { RealPhoto } from '../data/location';
import { ResilientImage } from './ResilientImage';
import { TiltCard } from './TiltCard';

interface CustomBlouseSectionProps {
  onSelectPhoto: (photo: RealPhoto, list: RealPhoto[]) => void;
  onContactCustomDesign: (subject?: string) => void;
}

const BLOUSE_SPECIALTIES = [
  'Designer Saree Blouses',
  'Bridal Blouse Designs',
  'Hand Embroidery',
  'Traditional Patterns',
  'Sleeve & Back-Neck Designs',
  'Stone & Thread Work',
];

export function CustomBlouseSection({
  onSelectPhoto,
  onContactCustomDesign,
}: CustomBlouseSectionProps) {
  const { photos } = usePhotos();
  const blousePhotos = photos.filter(
    (p) => p.category === 'Designer Blouses' || p.featuredIn?.includes('blouses')
  );

  return (
    <section
      id="custom-blouses"
      className="indian-jaali-dark relative border-t border-[#D9AD5B]/25 bg-gradient-to-b from-[#260F30] via-[#311031] to-[#260F30] py-24 text-[#FAF6EF] lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Header Split */}
        <div className="flex flex-col justify-between gap-8 border-b border-[#E5C585]/20 pb-10 lg:flex-row lg:items-end">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl"
          >
            <p className="text-xs font-semibold tracking-[0.22em] text-[#E5C585] uppercase">
              Exclusive Custom Blouse Designs
            </p>
            <h2 className="mt-3 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-[#FAF6EF] sm:text-5xl [text-wrap:balance]">
              Every Stitch Tells a Story
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#E7DDD0] sm:text-lg">
              Discover exclusive blouse designs, carefully crafted with beautiful embroidery, intricate detailing and personalized creativity.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-start gap-4 lg:items-end"
          >
            <button
              type="button"
              onClick={() => onContactCustomDesign('Custom Blouse Design')}
              className="inline-flex min-h-[48px] items-center gap-2.5 rounded-lg bg-[#D9AD5B] px-7 py-3.5 text-sm font-semibold text-[#24141D] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E5C585] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF6EF]"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Contact for Custom Design</span>
            </button>
          </motion.div>
        </div>

        {/* Clean Unboxed Craft Highlights Row */}
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium tracking-wide text-[#E5C585]">
          {BLOUSE_SPECIALTIES.map((item, idx) => (
            <span key={item} className="inline-flex items-center gap-4">
              <span>{item}</span>
              {idx < BLOUSE_SPECIALTIES.length - 1 && (
                <span aria-hidden="true" className="text-[#D9AD5B]/45">
                  ·
                </span>
              )}
            </span>
          ))}
        </div>

        {/* Zoomable Blouse Design Showcase Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {blousePhotos.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{
                duration: 0.5,
                delay: idx * 0.05,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="flex"
            >
              <TiltCard maxTilt={4} className="flex w-full">
                <div className="group flex w-full flex-col overflow-hidden rounded-2xl border border-[#E5C585]/25 bg-[#1B0A23]/80 transition-colors duration-200 hover:border-[#D9AD5B]/65">
                  {/* Zoomable Photograph Stage */}
                  <button
                    type="button"
                    onClick={() => onSelectPhoto(item, blousePhotos)}
                    aria-label={`Zoom in on ${item.title}`}
                    className="relative flex aspect-[4/4] w-full items-center justify-center overflow-hidden bg-[#14071A] p-3 text-left focus-visible:outline-2 focus-visible:outline-[#D9AD5B]"
                  >
                    <ResilientImage
                      src={item.image_url}
                      alt={item.title}
                      fallbackTitle={item.title}
                      className="h-full w-full rounded-lg object-contain transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                    <span className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5C585]/35 bg-[#180920]/80 text-[#FAF6EF] opacity-0 backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100">
                      <ZoomIn className="h-4 w-4 text-[#E5C585]" aria-hidden="true" />
                    </span>
                  </button>

                  {/* Editorial Info */}
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <p className="text-xs font-medium text-[#E5C585]">
                        {item.craftDetails || item.category}
                      </p>
                      <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#FAF6EF]">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#D8CCC0]">
                        {item.caption}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#E5C585]/15 pt-4 text-xs">
                      <button
                        type="button"
                        onClick={() => onSelectPhoto(item, blousePhotos)}
                        className="inline-flex items-center gap-1.5 font-semibold text-[#E5C585] transition-colors hover:text-[#FAF6EF]"
                      >
                        <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Inspect Embroidery</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onContactCustomDesign(`Custom Blouse — ${item.title}`)}
                        className="font-medium text-[#FAF6EF] underline decoration-[#D9AD5B]/60 underline-offset-4 transition-colors hover:text-[#E5C585]"
                      >
                        Customize Similar
                      </button>
                    </div>
                  </div>
                </div>
              </TiltCard>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
