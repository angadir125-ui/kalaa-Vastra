import { motion } from 'framer-motion';
import { ZoomIn } from 'lucide-react';
import { usePhotos } from '../context/PhotosContext';
import { CRAFTSMANSHIP_PILLARS, type RealPhoto } from '../data/location';
import { ResilientImage } from './ResilientImage';
import { TiltCard } from './TiltCard';

interface CraftsmanshipSectionProps {
  onSelectPhoto: (photo: RealPhoto, list: RealPhoto[]) => void;
}

export function CraftsmanshipSection({ onSelectPhoto }: CraftsmanshipSectionProps) {
  const { photos } = usePhotos();
  const craftPhotos = photos.filter((p) => p.category === 'Embroidery & Handwork');

  return (
    <section
      id="craftsmanship"
      className="indian-jaali-bg relative border-t border-[#B8862D]/20 bg-[#FAF6EF] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Top Narrative + Lead Macro Feature */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <p className="text-xs font-semibold tracking-[0.2em] text-[#6E162B] uppercase">
              Our Craftsmanship
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-[1.1] tracking-tight text-[#24141D] sm:text-5xl [text-wrap:balance]">
              Artisanal Handwork Rooted in Personalized Creativity
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[#4A3742] sm:text-lg">
              Every outfit crafted at KALAA VASTRA begins with listening to your occasion, saree drape, and comfort. Our studio artisans unite traditional Indian needlework with contemporary tailoring so no two custom creations feel ordinary.
            </p>

            {/* 4 Craftsmanship Pillars */}
            <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2">
              {CRAFTSMANSHIP_PILLARS.map((pillar) => (
                <div
                  key={pillar.index}
                  className="rounded-xl border border-[#B8862D]/30 bg-white p-5 transition-colors hover:border-[#6E162B]/40"
                >
                  <div className="flex items-center justify-between border-b border-[#24141D]/10 pb-2.5 text-xs">
                    <span className="font-mono-tabular font-semibold text-[#6E162B]">
                      {pillar.index}.
                    </span>
                    <span className="font-medium text-[#8C611A]">{pillar.meta}</span>
                  </div>
                  <h3 className="mt-3 font-display text-xl font-semibold text-[#24141D]">
                    {pillar.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5D4752]">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Close-Up Embroidery Visual Collage */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-2 gap-4 lg:col-span-6"
          >
            {craftPhotos.slice(0, 4).map((photo) => (
              <TiltCard key={photo.id} maxTilt={4} className="w-full">
                <button
                  type="button"
                  onClick={() => onSelectPhoto(photo, craftPhotos)}
                  aria-label={`Inspect embroidery close-up: ${photo.title}`}
                  className="group relative flex w-full flex-col overflow-hidden rounded-2xl border border-[#B8862D]/30 bg-white p-2 text-left shadow-sm transition-all duration-200 hover:border-[#6E162B]/50 hover:shadow-md focus-visible:outline-2 focus-visible:outline-[#6E162B]"
                >
                  <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-[#F5EFE4]">
                    <ResilientImage
                      src={photo.image_url}
                      alt={photo.title}
                      fallbackTitle={photo.title}
                      className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                    <span className="absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#24141D]/15 bg-[#FAF6EF]/90 text-[#6E162B] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                      <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="px-1.5 pb-1.5 pt-2.5">
                    <p className="line-clamp-1 font-display text-lg font-semibold text-[#24141D]">
                      {photo.title}
                    </p>
                    <p className="line-clamp-1 text-[11px] text-[#6E162B]">
                      {photo.craftDetails}
                    </p>
                  </div>
                </button>
              </TiltCard>
            ))}
          </motion.div>
        </div>

        {/* Additional Macro Strip if more than 4 embroidery photos */}
        {craftPhotos.length > 4 && (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {craftPhotos.slice(4).map((photo) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => onSelectPhoto(photo, craftPhotos)}
                className="group flex items-center gap-5 overflow-hidden rounded-2xl border border-[#B8862D]/30 bg-white p-4 text-left transition-all hover:border-[#6E162B]/45 hover:shadow-md"
              >
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#F5EFE4] p-1">
                  <ResilientImage
                    src={photo.image_url}
                    alt={photo.title}
                    fallbackTitle={photo.title}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-[#8C611A]">{photo.category}</p>
                  <h3 className="mt-1 truncate font-display text-xl font-semibold text-[#24141D] group-hover:text-[#6E162B]">
                    {photo.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-[#5D4752]">{photo.caption}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
