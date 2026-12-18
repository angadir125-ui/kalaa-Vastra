import { AnimatePresence, motion } from 'framer-motion';
import { Expand, MessageCircle } from 'lucide-react';
import { usePhotos } from '../context/PhotosContext';
import {
  buildWhatsAppEnquiryUrl,
  COLLECTION_CATEGORIES,
  type CollectionCategory,
  type RealPhoto,
} from '../data/location';
import { ResilientImage } from './ResilientImage';

interface CollectionsSectionProps {
  activeCategory: CollectionCategory;
  onSelectCategory: (cat: CollectionCategory) => void;
  onSelectPhoto: (photo: RealPhoto, list: RealPhoto[]) => void;
}

const CATEGORY_BLURBS: Record<CollectionCategory, string> = {
  'Kids Wear':
    'Custom-fitted silk pattu pavadais, dhoti-kurta pairs, and embroidered cholis created with soft linings for festive comfort.',
  'Designer Blouses':
    'Signature scalloped temple-arch backs, puff sleeves, kundan teardrops, and katdana handwork bespoke-tailored to your saree.',
  'Bridal Wear':
    'Showstopping bridal lehenga ensembles, heirloom sarees, and curated AD & ruby bridal haram suites for wedding festivities.',
  'Lehenga Collection':
    'Hand-embroidered raw silk lehengas, ivory sequin skirts, and floral resham peplum sets tailored for effortless twirl and poise.',
  'Gowns & Party Wear':
    'Pleated shimmer net silhouettes, cold-shoulder organza drapes, and crystal-vine cape gowns designed for receptions and galas.',
  'Traditional Ethnic Wear':
    'Zari-striped silk sarees, double-border cerulean ethnic gowns, and haldi-draped festive suits honoring Indian heritage.',
  'Embroidery & Handwork':
    'Studio macro studies of netted diamond pearl jaal, peacock kundan plumage, raised zardosi kasab leaves, and scalloped borders.',
};

export function CollectionsSection({
  activeCategory,
  onSelectCategory,
  onSelectPhoto,
}: CollectionsSectionProps) {
  const { photos } = usePhotos();

  const itemsInCategory = photos.filter((p) => p.category === activeCategory);

  return (
    <section
      id="collections"
      className="relative border-t border-[#B8862D]/20 bg-[#F3ECE0] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#B8862D]/25 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#6E162B] uppercase">
              Curated Wardrobe
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-[1.1] tracking-tight text-[#24141D] sm:text-5xl [text-wrap:balance]">
              Designer Collections
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#4A3742]">
            {CATEGORY_BLURBS[activeCategory]}
          </p>
        </div>

        {/* 7 Collection Selector Tabs */}
        <div
          role="tablist"
          aria-label="Browse designer collections"
          className="mt-8 flex flex-wrap items-center gap-2"
        >
          {COLLECTION_CATEGORIES.map((category) => {
            const count = photos.filter((p) => p.category === category).length;
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectCategory(category)}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#6E162B] ${
                  active
                    ? 'border-[#6E162B] bg-[#6E162B] text-[#FAF6EF] shadow-sm'
                    : 'border-[#B8862D]/30 bg-[#FAF6EF] text-[#3D2A35] hover:border-[#6E162B]/50 hover:text-[#6E162B]'
                }`}
              >
                <span>{category}</span>
                <span
                  className={`font-mono-tabular text-[11px] ${
                    active ? 'text-[#E5C585]' : 'text-[#8C611A]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Collection Display */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3"
          >
            {itemsInCategory.map((item) => (
              <article
                key={item.id}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#B8862D]/25 bg-[#FAF6EF] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#6E162B]/40 hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => onSelectPhoto(item, itemsInCategory)}
                  className="relative flex aspect-[4/4] w-full items-center justify-center overflow-hidden bg-white p-3 text-left focus-visible:outline-2 focus-visible:outline-[#6E162B]"
                >
                  <ResilientImage
                    src={item.image_url}
                    alt={item.title}
                    fallbackTitle={item.title}
                    className="h-full w-full rounded-lg object-contain transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  <span className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#24141D]/15 bg-[#FAF6EF]/90 text-[#24141D] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    <Expand className="h-4 w-4 text-[#6E162B]" aria-hidden="true" />
                  </span>
                </button>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <p className="text-xs font-medium text-[#8C611A]">
                      {item.occasion || item.category}
                    </p>
                    <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#24141D]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#5D4752]">
                      {item.caption}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#24141D]/10 pt-4 text-xs">
                    <button
                      type="button"
                      onClick={() => onSelectPhoto(item, itemsInCategory)}
                      className="font-semibold text-[#6E162B] transition-colors hover:text-[#260F30]"
                    >
                      View Details
                    </button>

                    <a
                      href={buildWhatsAppEnquiryUrl(item.title)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-[#260F30] transition-colors hover:text-[#6E162B]"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-[#8C611A]" aria-hidden="true" />
                      <span>Enquire</span>
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
