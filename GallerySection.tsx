import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Expand, ImagePlus, Star, Trash2, Upload, X } from 'lucide-react';
import { usePhotos } from '../context/PhotosContext';
import {
  COLLECTION_CATEGORIES,
  type CollectionCategory,
  type RealPhoto,
} from '../data/location';
import { ResilientImage } from './ResilientImage';

interface GallerySectionProps {
  onSelectPhoto: (photo: RealPhoto, list: RealPhoto[]) => void;
}

const FILTER_TABS: Array<'All' | CollectionCategory> = ['All', ...COLLECTION_CATEGORIES];

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Selected file is not a valid image.'));
      img.onload = () => {
        const maxDim = 1600;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Unable to process image in browser.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.88));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function GallerySection({ onSelectPhoto }: GallerySectionProps) {
  const { photos, error, addRealPhoto, setHeroPhoto, deletePhoto } = usePhotos();

  const [activeCategory, setActiveCategory] = useState<'All' | CollectionCategory>('All');
  const [showUploadPanel, setShowUploadPanel] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CollectionCategory>('Designer Blouses');
  const [caption, setCaption] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isHero, setIsHero] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const filteredItems =
    activeCategory === 'All'
      ? photos
      : photos.filter((item) => item.category === activeCategory);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError(null);
    try {
      const dataUri = await compressImageFile(file);
      setImageUrl(dataUri);
      if (!title.trim()) {
        const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
        setTitle(cleanName.slice(0, 80));
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to read photo file.');
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (title.trim().length < 2) {
      setFormError('Please enter a short title for this garment photograph.');
      return;
    }
    if (!imageUrl.trim()) {
      setFormError('Please select a photo file from your device or paste an image URL.');
      return;
    }

    setSubmitting(true);
    try {
      await addRealPhoto({
        title: title.trim(),
        category,
        caption: caption.trim(),
        imageUrl: imageUrl.trim(),
        isHero,
      });
      setTitle('');
      setCaption('');
      setImageUrl('');
      setIsHero(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setShowUploadPanel(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save photo.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="gallery"
      className="relative border-t border-[#B8862D]/20 bg-[#F3ECE0] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Header + Upload Button */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#B8862D]/25 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#6E162B] uppercase">
              Studio Lookbook
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-[1.1] tracking-tight text-[#24141D] sm:text-5xl [text-wrap:balance]">
              Complete Boutique Photo Gallery
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4A3742]">
              Browse every real KALAA VASTRA photograph in its natural, unstretched proportions. Click any outfit or embroidery detail to zoom in.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowUploadPanel((prev) => !prev)}
            className="inline-flex min-h-[44px] w-fit items-center gap-2 rounded-lg border border-[#6E162B]/35 bg-[#FAF6EF] px-5 py-2.5 text-xs font-semibold text-[#6E162B] transition-colors hover:bg-[#6E162B] hover:text-[#FAF6EF] whitespace-nowrap shrink-0"
          >
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            <span>{showUploadPanel ? 'Close Uploader' : 'Add Boutique Photo'}</span>
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter gallery photos by collection"
          className="mt-8 flex flex-wrap items-center gap-2"
        >
          {FILTER_TABS.map((tab) => {
            const active = activeCategory === tab;
            const count =
              tab === 'All'
                ? photos.length
                : photos.filter((p) => p.category === tab).length;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(tab)}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#6E162B] ${
                  active
                    ? 'border-[#260F30] bg-[#260F30] text-[#FAF6EF]'
                    : 'border-[#B8862D]/30 bg-[#FAF6EF] text-[#3D2A35] hover:border-[#6E162B]/45 hover:text-[#6E162B]'
                }`}
              >
                <span>{tab}</span>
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

        {/* Optional Owner Upload Drawer */}
        <AnimatePresence>
          {showUploadPanel && (
            <motion.form
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onSubmit={handleUploadSubmit}
              className="mt-8 rounded-2xl border border-[#B8862D]/40 bg-[#FAF6EF] p-6 shadow-sm sm:p-8"
            >
              <div className="flex flex-col justify-between gap-2 border-b border-[#24141D]/10 pb-4 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-display text-2xl font-semibold text-[#24141D]">
                    Add New Boutique Photograph
                  </h3>
                  <p className="mt-0.5 text-xs text-[#5D4752]">
                    Upload new creations directly from your device to showcase alongside the studio archive.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowUploadPanel(false)}
                  aria-label="Close photo uploader"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#24141D]/15 text-[#5D4752] hover:text-[#24141D]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <input
                    ref={fileInputRef}
                    id="real-photo-file"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                  <label
                    htmlFor="real-photo-file"
                    className="flex aspect-[4/3] w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-[#6E162B]/35 bg-white text-center transition-colors hover:border-[#6E162B]"
                  >
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt="Selected preview"
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <div className="p-6">
                        <Upload className="mx-auto h-7 w-7 text-[#6E162B]" aria-hidden="true" />
                        <p className="mt-3 text-sm font-semibold text-[#24141D]">
                          Choose Photo from Device
                        </p>
                        <p className="mt-1 text-xs text-[#5D4752]">
                          JPEG, PNG, or WebP · Original aspect preserved
                        </p>
                      </div>
                    )}
                  </label>
                </div>

                <div className="space-y-4 lg:col-span-7">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="photo-title"
                        className="block text-xs font-semibold tracking-wider text-[#3D2A35] uppercase"
                      >
                        Creation Name
                      </label>
                      <input
                        id="photo-title"
                        type="text"
                        required
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Bridal Zardosi Blouse"
                        className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#24141D]/20 bg-white px-3.5 py-2 text-sm text-[#24141D] placeholder:text-[#8A7580] focus:border-[#6E162B] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="photo-category"
                        className="block text-xs font-semibold tracking-wider text-[#3D2A35] uppercase"
                      >
                        Collection Category
                      </label>
                      <select
                        id="photo-category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value as CollectionCategory)}
                        className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#24141D]/20 bg-white px-3.5 py-2 text-sm text-[#24141D] focus:border-[#6E162B] focus:outline-none"
                      >
                        {COLLECTION_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="photo-url"
                      className="block text-xs font-semibold tracking-wider text-[#3D2A35] uppercase"
                    >
                      Or Direct Image URL (Optional)
                    </label>
                    <input
                      id="photo-url"
                      type="url"
                      value={imageUrl.startsWith('data:') ? '' : imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://..."
                      className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#24141D]/20 bg-white px-3.5 py-2 text-sm text-[#24141D] placeholder:text-[#8A7580] focus:border-[#6E162B] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="photo-caption"
                      className="block text-xs font-semibold tracking-wider text-[#3D2A35] uppercase"
                    >
                      Design Notes
                    </label>
                    <input
                      id="photo-caption"
                      type="text"
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      placeholder="Silk fabric with delicate katdana & pearl border"
                      className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#24141D]/20 bg-white px-3.5 py-2 text-sm text-[#24141D] placeholder:text-[#8A7580] focus:border-[#6E162B] focus:outline-none"
                    />
                  </div>

                  <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-xs text-[#3D2A35]">
                    <input
                      type="checkbox"
                      checked={isHero}
                      onChange={(e) => setIsHero(e.target.checked)}
                      className="h-4 w-4 rounded border-[#24141D]/30 accent-[#6E162B]"
                    />
                    <span>Set as homepage Hero cover photograph</span>
                  </label>

                  {formError && (
                    <p role="alert" className="text-xs font-medium text-[#6E162B]">
                      {formError}
                    </p>
                  )}

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#6E162B] px-6 py-2.5 text-sm font-semibold text-[#FAF6EF] transition-colors hover:bg-[#520F1F] disabled:opacity-50"
                    >
                      <Upload className="h-4 w-4" aria-hidden="true" />
                      <span>{submitting ? 'Saving Photo...' : 'Save Photo'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {error && (
          <p className="mt-6 rounded-xl border border-[#6E162B]/25 bg-white px-4 py-3 text-xs text-[#6E162B]">
            {error}
          </p>
        )}

        {/* True Masonry Photo Grid (Natural Unstretched Proportions) */}
        <div className="mt-10 columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3 xl:columns-4">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="break-inside-avoid overflow-hidden rounded-2xl border border-[#B8862D]/30 bg-white shadow-sm transition-all duration-200 hover:border-[#6E162B]/50 hover:shadow-md"
            >
              <button
                type="button"
                onClick={() => onSelectPhoto(item, filteredItems)}
                aria-label={`Open full view of ${item.title}`}
                className="group relative block w-full overflow-hidden bg-[#FAF6EF] text-left focus-visible:outline-2 focus-visible:outline-[#6E162B]"
              >
                <ResilientImage
                  src={item.image_url}
                  alt={item.title}
                  fallbackTitle={item.title}
                  className="block h-auto w-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <span className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#24141D]/15 bg-[#FAF6EF]/90 text-[#6E162B] opacity-0 shadow-sm backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100">
                  <Expand className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>

              <div className="p-4">
                <p className="text-[11px] font-semibold tracking-wider text-[#8C611A] uppercase">
                  {item.category}
                </p>
                <h3 className="mt-1 font-display text-xl font-semibold leading-snug text-[#24141D]">
                  {item.title}
                </h3>

                {item.source === 'owner_upload' && (
                  <div className="mt-3 flex items-center justify-between border-t border-[#24141D]/10 pt-3 text-xs">
                    <button
                      type="button"
                      onClick={() => void setHeroPhoto(item.id)}
                      disabled={item.is_hero}
                      className="inline-flex items-center gap-1 font-medium text-[#4A3742] hover:text-[#6E162B] disabled:text-[#8C611A]"
                    >
                      <Star
                        className={`h-3.5 w-3.5 ${item.is_hero ? 'fill-[#8C611A]' : ''}`}
                        aria-hidden="true"
                      />
                      <span>{item.is_hero ? 'Hero Cover' : 'Set Hero'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void deletePhoto(item.id)}
                      aria-label={`Remove ${item.title}`}
                      className="inline-flex items-center gap-1 text-[#6E5965] hover:text-[#6E162B]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
