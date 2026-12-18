/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { CollectionsSection } from './components/CollectionsSection';
import { ContactSection } from './components/ContactSection';
import { CraftsmanshipSection } from './components/CraftsmanshipSection';
import { CustomBlouseSection } from './components/CustomBlouseSection';
import { Footer } from './components/Footer';
import { GallerySection } from './components/GallerySection';
import { HeroSection } from './components/HeroSection';
import { KidsWearSection } from './components/KidsWearSection';
import { LoadingCurtain } from './components/LoadingCurtain';
import { LocationSection } from './components/LocationSection';
import { Navbar } from './components/Navbar';
import { ProductLightboxModal } from './components/ProductLightboxModal';
import { PhotosProvider } from './context/PhotosContext';
import { COLLECTION_CATEGORIES, type CollectionCategory, type RealPhoto } from './data/location';

export default function App() {
  const [selectedCollection, setSelectedCollection] = useState<CollectionCategory>(
    COLLECTION_CATEGORIES[0]
  );
  const [lightboxState, setLightboxState] = useState<{
    item: RealPhoto | null;
    items: RealPhoto[];
  }>({ item: null, items: [] });

  const [contactPrefill, setContactPrefill] = useState<{
    interest?: string;
    note?: string;
  }>({});

  const handleOpenLightbox = (item: RealPhoto, items: RealPhoto[]) => {
    setLightboxState({ item, items });
  };

  const handleRequestCustomDesign = (subject?: string) => {
    setContactPrefill({
      interest: 'Custom Blouse Design',
      note: subject ? `Interested in bespoke styling for: ${subject}` : undefined,
    });
    const el = document.getElementById('contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <PhotosProvider>
        <div className="min-h-screen bg-[#FAF6EF] text-[#24141D]">
          <LoadingCurtain />
          <Navbar />
          <main>
            <HeroSection />
            <KidsWearSection onSelectPhoto={handleOpenLightbox} />
            <CustomBlouseSection
              onSelectPhoto={handleOpenLightbox}
              onContactCustomDesign={handleRequestCustomDesign}
            />
            <CollectionsSection
              activeCategory={selectedCollection}
              onSelectCategory={setSelectedCollection}
              onSelectPhoto={handleOpenLightbox}
            />
            <CraftsmanshipSection onSelectPhoto={handleOpenLightbox} />
            <GallerySection onSelectPhoto={handleOpenLightbox} />
            <LocationSection />
            <ContactSection
              preselectedInterest={contactPrefill.interest}
              preselectedNote={contactPrefill.note}
            />
          </main>
          <Footer onSelectCollection={setSelectedCollection} />

          <ProductLightboxModal
            item={lightboxState.item}
            items={lightboxState.items}
            onSelect={(item) => setLightboxState((prev) => ({ ...prev, item }))}
            onClose={() => setLightboxState({ item: null, items: [] })}
            onRequestCustomDesign={handleRequestCustomDesign}
          />
        </div>
      </PhotosProvider>
    </MotionConfig>
  );
}
