import 'dotenv/config';
import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';
import { createServer as createViteServer } from 'vite';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const SUPABASE_URL = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
const SUPABASE_SERVICE_ROLE_KEY = (
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_SECRET_KEY ||
  ''
).trim();
const SUPABASE_BUCKET = (process.env.SUPABASE_STORAGE_BUCKET || 'kalaa-vastra-photos').trim();

const VALID_CATEGORIES = [
  'Kids Wear',
  'Designer Blouses',
  'Bridal Wear',
  'Lehenga Collection',
  'Gowns & Party Wear',
  'Traditional Ethnic Wear',
  'Embroidery & Handwork',
] as const;
type PhotoCategory = (typeof VALID_CATEGORIES)[number];

interface RealPhotoRecord {
  id: string;
  title: string;
  category: PhotoCategory;
  caption: string;
  image_url: string;
  source: 'owner_upload' | 'google_maps';
  is_hero: boolean;
  created_at: string;
}

interface VisitInquiryRecord {
  id: string;
  full_name: string;
  contact: string;
  interest: string;
  preferred_date: string | null;
  message: string;
  created_at: string;
}

interface LocalStoreData {
  photos: RealPhotoRecord[];
  inquiries: VisitInquiryRecord[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_FILE = path.join(DATA_DIR, 'store.json');

let supabase: SupabaseClient | null = null;
if (SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
  supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

let bucketChecked = false;
async function ensureSupabaseBucket(client: SupabaseClient): Promise<void> {
  if (bucketChecked) return;
  try {
    const { data: buckets } = await client.storage.listBuckets();
    const exists = Array.isArray(buckets) && buckets.some((b) => b.name === SUPABASE_BUCKET);
    if (!exists) {
      await client.storage.createBucket(SUPABASE_BUCKET, { public: true });
    }
    bucketChecked = true;
  } catch {
    // Non-fatal if bucket already exists or restricted
  }
}

async function readLocalStore(): Promise<LocalStoreData> {
  try {
    const raw = await fs.readFile(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<LocalStoreData>;
    return {
      photos: Array.isArray(parsed.photos) ? parsed.photos : [],
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
    };
  } catch {
    return { photos: [], inquiries: [] };
  }
}

async function writeLocalStore(data: LocalStoreData): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(STORE_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function isAllowedImageUrl(input: string): boolean {
  if (input.startsWith('data:image/')) {
    // Allow standard raster image data URIs up to ~6MB
    return /^data:image\/(jpeg|jpg|png|webp|avif);base64,[A-Za-z0-9+/=]+$/.test(input) && input.length <= 8_000_000;
  }
  try {
    const parsed = new URL(input);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

async function uploadDataUriToSupabaseStorage(
  client: SupabaseClient,
  dataUri: string,
  title: string
): Promise<string | null> {
  const match = dataUri.match(/^data:image\/(jpeg|jpg|png|webp|avif);base64,(.+)$/);
  if (!match) return null;

  await ensureSupabaseBucket(client);

  const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
  const buffer = Buffer.from(match[2], 'base64');
  const safeSlug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 40) || 'photo';
  const filePath = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${safeSlug}.${ext}`;

  const { error: uploadError } = await client.storage
    .from(SUPABASE_BUCKET)
    .upload(filePath, buffer, {
      contentType: `image/${match[1]}`,
      upsert: false,
    });

  if (uploadError) {
    return null;
  }

  const { data } = client.storage.from(SUPABASE_BUCKET).getPublicUrl(filePath);
  return data?.publicUrl || null;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  // Health & backend mode indicator (non-sensitive)
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      backend: supabase ? 'supabase' : 'local',
      supabaseConfigured: Boolean(supabase),
    });
  });

  // Real-time Supabase verification endpoint for footer sync widget
  app.get('/api/supabase-status', async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const checkedAt = new Date().toISOString();

    if (!supabase) {
      const store = await readLocalStore();
      return res.json({
        connected: false,
        provider: 'local',
        tablesReady: false,
        photosCount: store.photos.length,
        inquiriesCount: store.inquiries.length,
        latencyMs: null,
        checkedAt,
        detail: 'Add SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY in Secrets to enable live cloud sync.',
      });
    }

    const startMs = Date.now();
    try {
      const [photosRes, inquiriesRes] = await Promise.all([
        supabase.from('real_photos').select('id', { count: 'exact', head: true }),
        supabase.from('visit_inquiries').select('id', { count: 'exact', head: true }),
      ]);
      const latencyMs = Date.now() - startMs;

      if (photosRes.error || inquiriesRes.error) {
        const errMsg = photosRes.error?.message || inquiriesRes.error?.message || 'Schema not initialized';
        const missingTable =
          errMsg.includes('does not exist') ||
          errMsg.includes('Could not find the table') ||
          photosRes.error?.code === '42P01' ||
          inquiriesRes.error?.code === '42P01';

        return res.json({
          connected: true,
          provider: 'supabase',
          tablesReady: false,
          photosCount: photosRes.count ?? 0,
          inquiriesCount: inquiriesRes.count ?? 0,
          latencyMs,
          checkedAt,
          detail: missingTable
            ? 'Connected to Supabase — run supabase/schema.sql in SQL Editor.'
            : errMsg,
        });
      }

      return res.json({
        connected: true,
        provider: 'supabase',
        tablesReady: true,
        photosCount: photosRes.count ?? 0,
        inquiriesCount: inquiriesRes.count ?? 0,
        latencyMs,
        checkedAt,
        detail: 'Live PostgreSQL & Storage sync active',
      });
    } catch (err) {
      return res.status(502).json({
        connected: false,
        provider: 'supabase',
        tablesReady: false,
        photosCount: 0,
        inquiriesCount: 0,
        latencyMs: Date.now() - startMs,
        checkedAt,
        detail: err instanceof Error ? err.message : 'Unable to reach Supabase right now.',
      });
    }
  });

  // GET /api/photos — list all real photos
  app.get('/api/photos', async (_req, res) => {
    try {
      if (supabase) {
        const { data, error } = await supabase
          .from('real_photos')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(60);

        if (error) {
          throw error;
        }
        return res.json({ photos: data || [], provider: 'supabase' });
      }

      const store = await readLocalStore();
      return res.json({ photos: store.photos, provider: 'local' });
    } catch (err) {
      console.error('Failed to fetch photos:', err);
      return res.status(500).json({ error: 'Unable to load photos right now.' });
    }
  });

  // POST /api/photos — save a real photo (file data URI or verified HTTPS URL)
  app.post('/api/photos', async (req, res) => {
    try {
      const body = (req.body || {}) as Record<string, unknown>;
      const title = typeof body.title === 'string' ? body.title.trim() : '';
      const categoryRaw = typeof body.category === 'string' ? body.category.trim() : 'Designer Blouses';
      const caption = typeof body.caption === 'string' ? body.caption.trim() : '';
      const imageUrlRaw = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '';
      const isHero = Boolean(body.isHero);

      if (title.length < 1 || title.length > 120) {
        return res.status(400).json({ error: 'Photo title must be between 1 and 120 characters.' });
      }

      const category = VALID_CATEGORIES.includes(categoryRaw as PhotoCategory)
        ? (categoryRaw as PhotoCategory)
        : 'Designer Blouses';

      if (caption.length > 300) {
        return res.status(400).json({ error: 'Caption must be 300 characters or fewer.' });
      }

      if (!isAllowedImageUrl(imageUrlRaw)) {
        return res.status(400).json({
          error: 'Please provide a valid photo file (JPEG, PNG, WebP) or HTTPS image URL.',
        });
      }

      if (supabase) {
        let finalUrl = imageUrlRaw;
        if (imageUrlRaw.startsWith('data:image/')) {
          const uploadedUrl = await uploadDataUriToSupabaseStorage(supabase, imageUrlRaw, title);
          if (uploadedUrl) {
            finalUrl = uploadedUrl;
          }
        }

        if (isHero) {
          await supabase.from('real_photos').update({ is_hero: false }).eq('is_hero', true);
        }

        const { data, error } = await supabase
          .from('real_photos')
          .insert({
            title,
            category,
            caption,
            image_url: finalUrl,
            source: 'owner_upload',
            is_hero: isHero,
          })
          .select()
          .single();

        if (error) {
          throw error;
        }
        return res.status(201).json({ photo: data, provider: 'supabase' });
      }

      const store = await readLocalStore();
      if (isHero) {
        store.photos = store.photos.map((p) => ({ ...p, is_hero: false }));
      }
      const newPhoto: RealPhotoRecord = {
        id: crypto.randomUUID(),
        title,
        category,
        caption,
        image_url: imageUrlRaw,
        source: 'owner_upload',
        is_hero: isHero,
        created_at: new Date().toISOString(),
      };
      store.photos.unshift(newPhoto);
      await writeLocalStore(store);

      return res.status(201).json({ photo: newPhoto, provider: 'local' });
    } catch (err) {
      console.error('Failed to save photo:', err);
      return res.status(500).json({ error: 'Unable to save photo right now.' });
    }
  });

  // PATCH /api/photos/:id — toggle hero cover photo
  app.patch('/api/photos/:id', async (req, res) => {
    try {
      const id = String(req.params.id || '').trim();
      if (!id) return res.status(400).json({ error: 'Missing photo id.' });

      if (supabase) {
        await supabase.from('real_photos').update({ is_hero: false }).eq('is_hero', true);
        const { data, error } = await supabase
          .from('real_photos')
          .update({ is_hero: true })
          .eq('id', id)
          .select()
          .single();
        if (error) throw error;
        return res.json({ photo: data });
      }

      const store = await readLocalStore();
      const exists = store.photos.some((p) => p.id === id);
      if (!exists) return res.status(404).json({ error: 'Photo not found.' });

      store.photos = store.photos.map((p) => ({
        ...p,
        is_hero: p.id === id,
      }));
      await writeLocalStore(store);
      const updated = store.photos.find((p) => p.id === id);
      return res.json({ photo: updated });
    } catch (err) {
      console.error('Failed to update hero photo:', err);
      return res.status(500).json({ error: 'Unable to update photo right now.' });
    }
  });

  // DELETE /api/photos/:id — remove a photo
  app.delete('/api/photos/:id', async (req, res) => {
    try {
      const id = String(req.params.id || '').trim();
      if (!id) return res.status(400).json({ error: 'Missing photo id.' });

      if (supabase) {
        const { error } = await supabase.from('real_photos').delete().eq('id', id);
        if (error) throw error;
        return res.json({ deleted: true });
      }

      const store = await readLocalStore();
      store.photos = store.photos.filter((p) => p.id !== id);
      await writeLocalStore(store);
      return res.json({ deleted: true });
    } catch (err) {
      console.error('Failed to delete photo:', err);
      return res.status(500).json({ error: 'Unable to delete photo right now.' });
    }
  });

  // POST /api/inquiries — store visit / consultation inquiry
  app.post('/api/inquiries', async (req, res) => {
    try {
      const body = (req.body || {}) as Record<string, unknown>;
      const fullName = typeof body.name === 'string' ? body.name.trim() : '';
      const contact = typeof body.contact === 'string' ? body.contact.trim() : '';
      const interest = typeof body.interest === 'string' ? body.interest.trim() : '';
      const preferredDate =
        typeof body.preferredDate === 'string' && body.preferredDate.trim()
          ? body.preferredDate.trim()
          : null;
      const message = typeof body.message === 'string' ? body.message.trim() : '';

      if (fullName.length < 2 || fullName.length > 120) {
        return res.status(400).json({ error: 'Please provide your full name.' });
      }

      const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
      const digitsOnly = contact.replace(/\D/g, '');
      const looksLikePhone = digitsOnly.length >= 10 && digitsOnly.length <= 15;
      if (!looksLikeEmail && !looksLikePhone) {
        return res
          .status(400)
          .json({ error: 'Please provide a valid email address or 10-digit phone number.' });
      }

      if (interest.length < 2 || interest.length > 120) {
        return res.status(400).json({ error: 'Please select a collection interest.' });
      }

      if (message.length > 1000) {
        return res.status(400).json({ error: 'Message must be 1000 characters or fewer.' });
      }

      if (supabase) {
        const { data, error } = await supabase
          .from('visit_inquiries')
          .insert({
            full_name: fullName,
            contact,
            interest,
            preferred_date: preferredDate,
            message,
          })
          .select()
          .single();

        if (error) throw error;
        return res.status(201).json({ inquiry: data, provider: 'supabase' });
      }

      const store = await readLocalStore();
      const inquiry: VisitInquiryRecord = {
        id: crypto.randomUUID(),
        full_name: fullName,
        contact,
        interest,
        preferred_date: preferredDate,
        message,
        created_at: new Date().toISOString(),
      };
      store.inquiries.unshift(inquiry);
      await writeLocalStore(store);

      return res.status(201).json({ inquiry, provider: 'local' });
    } catch (err) {
      console.error('Failed to save inquiry:', err);
      return res.status(500).json({ error: 'Unable to submit inquiry right now.' });
    }
  });

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
