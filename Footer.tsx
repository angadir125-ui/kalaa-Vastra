import { ExternalLink, Instagram, MapPin, MessageCircle } from 'lucide-react';
import {
  buildWhatsAppEnquiryUrl,
  COLLECTION_CATEGORIES,
  KALAA_VASTRA_LOCATION,
  type CollectionCategory,
} from '../data/location';
import { SupabaseStatusWidget } from './SupabaseStatusWidget';

interface FooterProps {
  onSelectCollection: (cat: CollectionCategory) => void;
}

const QUICK_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Little Stars Kids Wear', href: '#kids-wear' },
  { label: 'Custom Blouses', href: '#custom-blouses' },
  { label: 'Our Craftsmanship', href: '#craftsmanship' },
  { label: 'Photo Gallery', href: '#gallery' },
  { label: 'Location & Directions', href: '#location' },
  { label: 'Contact Us', href: '#contact' },
];

export function Footer({ onSelectCollection }: FooterProps) {
  return (
    <footer className="border-t border-[#D9AD5B]/30 bg-[#1E0B26] py-16 text-sm text-[#D8CCC0]">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-4">
            <a
              href="#home"
              className="font-display text-3xl font-semibold tracking-[0.06em] text-[#FAF6EF] uppercase"
            >
              {KALAA_VASTRA_LOCATION.name}
            </a>
            <p className="mt-2 text-xs font-medium tracking-[0.16em] text-[#E5C585] uppercase">
              {KALAA_VASTRA_LOCATION.studioSubtitle}
            </p>
            <p className="mt-4 max-w-sm leading-relaxed text-[#E7DDD0]">
              Where Tradition Meets Modern Elegance. Bespoke bridal blouses, Little Stars kids ethnic outfits, heritage lehengas, and intricate hand embroidery.
            </p>

            <div className="mt-5 flex items-start gap-2.5 text-xs text-[#DFCBB0]">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D9AD5B]" aria-hidden="true" />
              <span>{KALAA_VASTRA_LOCATION.formattedAddress}</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#E5C585] uppercase">
              Quick Navigation
            </p>
            <ul className="mt-4 space-y-2.5">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-sm text-[#E7DDD0] transition-colors hover:text-[#D9AD5B]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* 7 Designer Collections */}
          <div className="md:col-span-3">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#E5C585] uppercase">
              Collections
            </p>
            <ul className="mt-4 space-y-2.5">
              {COLLECTION_CATEGORIES.map((category) => (
                <li key={category}>
                  <a
                    href="#collections"
                    onClick={() => onSelectCollection(category)}
                    className="text-sm text-[#E7DDD0] transition-colors hover:text-[#D9AD5B]"
                  >
                    {category}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Connect */}
          <div className="md:col-span-2">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#E5C585] uppercase">
              Connect
            </p>
            <div className="mt-4 flex flex-col gap-3">
              <a
                href={buildWhatsAppEnquiryUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-[#FAF6EF] transition-colors hover:text-[#D9AD5B]"
              >
                <MessageCircle className="h-4 w-4 text-[#D9AD5B]" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>

              <a
                href="https://www.instagram.com/explore/tags/kalaavastra/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-[#FAF6EF] transition-colors hover:text-[#D9AD5B]"
              >
                <Instagram className="h-4 w-4 text-[#D9AD5B]" aria-hidden="true" />
                <span>Instagram Showcase</span>
              </a>

              <a
                href={KALAA_VASTRA_LOCATION.shortUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-[#FAF6EF] transition-colors hover:text-[#D9AD5B]"
              >
                <ExternalLink className="h-4 w-4 text-[#D9AD5B]" aria-hidden="true" />
                <span>Google Maps</span>
              </a>
            </div>
          </div>
        </div>

        {/* Dedicated Real-Time Supabase Status Widget */}
        <div className="mt-12">
          <SupabaseStatusWidget />
        </div>

        <div className="mt-8 flex flex-col justify-between gap-4 border-t border-[#E5C585]/20 pt-8 text-xs text-[#C8B9AA] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {KALAA_VASTRA_LOCATION.name} ·{' '}
            {KALAA_VASTRA_LOCATION.locality}, {KALAA_VASTRA_LOCATION.city}
          </p>
          <p className="font-mono-tabular">
            {KALAA_VASTRA_LOCATION.coordinates.lat}° N, {KALAA_VASTRA_LOCATION.coordinates.lng}° E
          </p>
        </div>
      </div>
    </footer>
  );
}
