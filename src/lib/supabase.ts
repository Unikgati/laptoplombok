/**
 * Supabase client wrapper.
 * Exports a getSupabaseClient function to avoid creating a client at module eval time in some environments.
 * Requires VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in environment.
 */
import { createClient, SupabaseClient } from '@supabase/supabase-js'

let client: SupabaseClient | null = null

export function getSupabaseClient(): SupabaseClient {
  if (client) return client
  const url = import.meta.env.VITE_SUPABASE_URL
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY
  if (!url || !anonKey) {
    throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY')
  }
  client = createClient(url, anonKey)
  return client
}

export default getSupabaseClient

// --- Types ---
export type SupabaseBlogPost = any;
export type SupabaseLaptop = any;

// --- Blog Posts ---
export async function fetchBlogPosts(): Promise<SupabaseBlogPost[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.from('blog_posts').select('*');
  if (error) throw error;
  const mapRow = (row: any) => ({
    ...row,
    imageUrl: row.imageurl ?? row.imageUrl ?? '',
    created_at: row.created_at ?? row.createdAt ?? null,
  });
  return (data || []).map(mapRow);
}

export async function upsertBlogPost(post: any): Promise<any> {
  const isBrowser = typeof window !== 'undefined';
  if (isBrowser) {
    try {
      const supabase = getSupabaseClient();
      let sessionToken = '';
      try { const { data } = await supabase.auth.getSession(); sessionToken = data?.session?.access_token || ''; } catch (e) { sessionToken = ''; }
      if (!sessionToken) throw new Error('Missing session token. Please login as admin and refresh the page before saving.');

      const resp = await fetch('/api/upsert-blog-post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${sessionToken}` },
        body: JSON.stringify(post),
      });
      if (!resp.ok) {
        const text = await resp.text().catch(() => null);
        throw new Error(`[UPsertBlog] server endpoint failed ${resp.status} ${text || ''}`);
      }
      const json = await resp.json();
      const row = json?.data ?? null;
      if (row) {
        return {
          ...row,
          imageUrl: row.imageurl ?? row.imageUrl ?? '',
          imagePublicId: row.image_public_id ?? row.imagepublicid ?? null,
          created_at: row.created_at ?? row.createdAt ?? null,
        };
      }
    } catch (err) {
      console.warn('[UPsertBlog] server endpoint call failed, falling back to client upsert', err);
    }
  }

  const supabase = getSupabaseClient();
  const payload: any = {};
  const idToUse = (post && post.id && post.id !== 0) ? post.id : Date.now();
  Object.keys(post).forEach(k => {
    if (k === 'imagePublicId') {
      payload['image_public_id'] = (post as any)[k];
    } else {
      const newKey = k === 'id' ? 'id' : k.toLowerCase();
      payload[newKey] = (post as any)[k];
    }
  });
  payload.id = idToUse;
  if (!payload.date || payload.date === '') payload.date = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  if (!payload.slug || payload.slug === '') {
    const slugify = (input: string) => {
      if (!input) return String(idToUse);
      return input.toString().toLowerCase()
        .normalize('NFKD')
        .replace(/\p{Diacritic}/gu, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .replace(/-{2,}/g, '-')
        .slice(0, 80);
    };
    payload.slug = `${idToUse}-${slugify(post.title || String(idToUse))}`;
  }
  const { data, error } = await supabase.from('blog_posts').upsert(payload, { onConflict: 'id' }).select();
  if (error) throw error;
  const row = data?.[0] ?? null;
  if (!row) return null;
  return {
    ...row,
    imageUrl: row.imageurl ?? row.imageUrl ?? '',
    imagePublicId: row.image_public_id ?? row.imagepublicid ?? null,
    created_at: row.created_at ?? row.createdAt ?? null,
  };
}

export async function deleteBlogPost(id: number): Promise<void> {
  const isBrowser = typeof window !== 'undefined';
  if (isBrowser) {
    try {
      const supabase = getSupabaseClient();
      let sessionToken = '';
      try { const { data } = await supabase.auth.getSession(); sessionToken = data?.session?.access_token || ''; } catch (e) { sessionToken = ''; }
      if (!sessionToken) throw new Error('Missing session token. Please login as admin and refresh the page before deleting.');

      const resp = await fetch('/api/delete-blog-post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${sessionToken}` },
        body: JSON.stringify({ id })
      });
      if (!resp.ok) {
        const txt = await resp.text().catch(() => null);
        throw new Error(`[Delete] server endpoint failed ${resp.status} ${txt || ''}`);
      }
      return;
    } catch (err) {
      console.warn('[DELETE] server endpoint call failed, falling back to client delete', err);
    }
  }

  const supabase = getSupabaseClient();
  const { error } = await supabase.from('blog_posts').delete().eq('id', id);
  if (error) throw error;
}

// --- Laptops ---
export async function fetchLaptops(opts?: { includeOutOfStock?: boolean }): Promise<SupabaseLaptop[]> {
  const supabase = getSupabaseClient();
  const query = supabase.from('laptops').select('*');
  const finalQuery = opts && opts.includeOutOfStock ? query : query.eq('in_stock', true);
  const { data, error } = await finalQuery;
  if (error) throw error;
  const mapRow = (row: any) => ({
    ...row,
    imageUrl: row.imageurl ?? row.imageUrl ?? '',
    galleryImages: row.galleryimages ?? row.galleryImages ?? row.gallery_images ?? null,
    imagePublicId: row.image_public_id ?? row.imagepublicid ?? null,
    galleryPublicIds: row.gallery_public_ids ?? row.gallerypublicids ?? row.gallery_publicids ?? null,
    ram: row.ram ?? null,
    storage: row.storage ?? null,
    cpu: row.cpu ?? null,
    displayInch: row.display_inch ?? row.displayInch ?? row.displayinch ?? null,
    condition: row.condition ?? null,
    inStock: row.in_stock ?? row.inStock ?? null,
    grade: row.grade ?? null,
    features: row.features ?? null,
    accessories: row.accessories ?? null,
    created_at: row.created_at ?? row.createdAt ?? null,
  });
  return (data || []).map(mapRow);
}

// --- Paginated Laptops (Production-Ready) ---
export interface PaginatedResult<T> {
  data: T[];
  hasMore: boolean;
  total: number;
  page: number;
}

const mapLaptopRow = (row: any) => ({
  ...row,
  imageUrl: row.imageurl ?? row.imageUrl ?? '',
  galleryImages: row.galleryimages ?? row.galleryImages ?? row.gallery_images ?? null,
  imagePublicId: row.image_public_id ?? row.imagepublicid ?? null,
  galleryPublicIds: row.gallery_public_ids ?? row.gallerypublicids ?? row.gallery_publicids ?? null,
  ram: row.ram ?? null,
  storage: row.storage ?? null,
  cpu: row.cpu ?? null,
  displayInch: row.display_inch ?? row.displayInch ?? row.displayinch ?? null,
  condition: row.condition ?? null,
  inStock: row.in_stock ?? row.inStock ?? null,
  grade: row.grade ?? null,
  features: row.features ?? null,
  accessories: row.accessories ?? null,
  created_at: row.created_at ?? row.createdAt ?? null,
});

export async function fetchLaptopsPaginated(
  page: number = 1,
  limit: number = 12,
  options?: {
    category?: string;
    search?: string;
    includeOutOfStock?: boolean;
  }
): Promise<PaginatedResult<SupabaseLaptop>> {
  const supabase = getSupabaseClient();
  const offset = (page - 1) * limit;

  let query = supabase
    .from('laptops')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  // Filter by stock status
  if (!options?.includeOutOfStock) {
    query = query.eq('in_stock', true);
  }

  // Server-side search
  if (options?.search && options.search.trim()) {
    const searchTerm = options.search.trim().toLowerCase();
    query = query.or(`name.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%,brand.ilike.%${searchTerm}%`);
  }

  // Category filter
  if (options?.category && options.category !== 'Semua') {
    query = query.contains('categories', [options.category]);
  }

  const { data, error, count } = await query;
  if (error) throw error;

  const total = count || 0;
  const hasMore = offset + limit < total;

  return {
    data: (data || []).map(mapLaptopRow),
    hasMore,
    total,
    page,
  };
}

export async function upsertLaptop(laptop: any): Promise<any> {
  const isBrowser = typeof window !== 'undefined';
  if (isBrowser) {
    try {
      const supabase = getSupabaseClient();
      let sessionToken = '';
      try { const { data } = await supabase.auth.getSession(); sessionToken = data?.session?.access_token || ''; } catch (e) { sessionToken = ''; }
      if (!sessionToken) throw new Error('Missing session token. Please login as admin and refresh the page before saving.');

      const resp = await fetch('/api/upsert-laptop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${sessionToken}` },
        body: JSON.stringify(laptop),
      });
      if (!resp.ok) {
        const text = await resp.text().catch(() => null);
        throw new Error(`[UPsertLaptop] server endpoint failed ${resp.status} ${text || ''}`);
      }
      const json = await resp.json();
      const row = json?.data ?? null;
      if (row) {
        return {
          ...row,
          imageUrl: row.imageurl ?? row.imageUrl ?? '',
          galleryImages: row.galleryimages ?? row.galleryImages ?? row.gallery_images ?? null,
          imagePublicId: row.image_public_id ?? row.imagepublicid ?? null,
          galleryPublicIds: row.gallery_public_ids ?? row.gallerypublicids ?? row.gallery_publicids ?? null,
          created_at: row.created_at ?? row.createdAt ?? null,
        };
      }
    } catch (err) {
      console.warn('[UPsertLaptop] server endpoint call failed, falling back to client upsert', err);
    }
  }

  const supabase = getSupabaseClient();
  const payload: any = {};
  const idToUse = (laptop && laptop.id && laptop.id !== 0) ? laptop.id : Date.now();

  // Helper: convert camelCase to snake_case
  const toSnakeCase = (str: string) => str.replace(/([A-Z])/g, '_$1').toLowerCase();

  // Explicit key mappings (client fallback)
  const keyMap: Record<string, string> = {
    imagePublicId: 'image_public_id',
    galleryPublicIds: 'gallery_public_ids',
    inStock: 'in_stock',
    displayInch: 'display_inch',
    imageUrl: 'imageurl',
    galleryImages: 'galleryimages',
  };

  Object.keys(laptop).forEach(k => {
    if (keyMap[k]) {
      payload[keyMap[k]] = (laptop as any)[k];
    } else if (k === 'id') {
      payload['id'] = (laptop as any)[k];
    } else {
      // fallback: convert to snake_case
      payload[toSnakeCase(k)] = (laptop as any)[k];
    }
  });
  payload.id = idToUse;
  if (!payload.slug || payload.slug === '') {
    const slugify = (input: string) => {
      if (!input) return String(idToUse);
      return input.toString().toLowerCase()
        .normalize('NFKD')
        .replace(/\p{Diacritic}/gu, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .replace(/-{2,}/g, '-')
        .slice(0, 80);
    };
    payload.slug = `${idToUse}-${slugify(laptop.name || laptop.title || String(idToUse))}`;
  }
  const { data, error } = await supabase.from('laptops').upsert(payload, { onConflict: 'id' }).select();
  if (error) throw error;
  const row = data?.[0] ?? null;
  if (!row) return null;
  return {
    ...row,
    imageUrl: row.imageurl ?? row.imageUrl ?? '',
    galleryImages: row.galleryimages ?? row.galleryImages ?? row.gallery_images ?? null,
    imagePublicId: row.image_public_id ?? row.imagepublicid ?? null,
    galleryPublicIds: row.gallery_public_ids ?? row.gallerypublicids ?? row.gallery_publicids ?? null,
    ram: row.ram ?? null,
    storage: row.storage ?? null,
    cpu: row.cpu ?? null,
    displayInch: row.display_inch ?? row.displayInch ?? row.displayinch ?? null,
    condition: row.condition ?? null,
    grade: row.grade ?? null,
    features: row.features ?? null,
    accessories: row.accessories ?? null,
    created_at: row.created_at ?? row.createdAt ?? null,
  };
}

export async function deleteLaptop(id: number): Promise<void> {
  const isBrowser = typeof window !== 'undefined';
  if (isBrowser) {
    try {
      const supabase = getSupabaseClient();
      let sessionToken = '';
      try { const { data } = await supabase.auth.getSession(); sessionToken = data?.session?.access_token || ''; } catch (e) { sessionToken = ''; }
      if (!sessionToken) throw new Error('Missing session token. Please login as admin and refresh the page before deleting.');

      const resp = await fetch('/api/delete-laptop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${sessionToken}` },
        body: JSON.stringify({ id })
      });
      if (!resp.ok) {
        const txt = await resp.text().catch(() => null);
        throw new Error(`[DeleteLaptop] server endpoint failed ${resp.status} ${txt || ''}`);
      }
      return;
    } catch (err) {
      console.warn('[DeleteLaptop] server endpoint call failed, falling back to client delete', err);
    }
  }

  const supabase = getSupabaseClient();
  const { error } = await supabase.from('laptops').delete().eq('id', id);
  if (error) throw error;
}

// --- App Settings ---
export async function fetchAppSettings(): Promise<any | null> {
  const supabase = getSupabaseClient();
  try {
    const { data: publicData, error: publicErr } = await supabase.from('app_settings_public').select('*').limit(1).single();
    if (!publicErr && publicData) {
      const row = publicData as any;
      return {
        theme: row.theme ?? 'light',
        accentColor: row.accentcolor ?? '#0066FF',
        brandName: row.brandname ?? 'Saba Computer',
        tagline: row.tagline ?? '',
        logoLightUrl: row.logolighturl ?? '',
        logoDarkUrl: row.logodarkurl ?? '',
        favicon16Url: row.favicon16url ?? '',
        favicon192Url: row.favicon192url ?? '',
        favicon512Url: row.favicon512url ?? '',
        email: row.email ?? '',
        address: row.address ?? '',
        whatsappNumber: row.whatsappnumber ?? '',
        facebookUrl: row.facebookurl ?? '',
        instagramUrl: row.instagramurl ?? '',
        twitterUrl: row.twitterurl ?? '',
        bankName: row.bankname ?? '',
        bankAccountNumber: row.bankaccountnumber ?? '',
        bankAccountHolder: row.bankaccountholder ?? '',
        heroSlides: row.heroslides ?? [],
      };
    }
  } catch (e) {
    // fallback to direct app_settings lookup
  }

  const { data, error } = await supabase.from('app_settings').select('*').eq('id', 1).limit(1).single();
  if (error) {
    console.warn('[SUPABASE] fetchAppSettings error', error.message || error);
    return null;
  }
  const row = data as any;
  if (!row) return null;
  return {
    theme: row.theme ?? 'light',
    accentColor: row.accentcolor ?? '#0066FF',
    brandName: row.brandname ?? 'Saba Computer',
    tagline: row.tagline ?? '',
    logoLightUrl: row.logolighturl ?? '',
    logoDarkUrl: row.logodarkurl ?? '',
    favicon16Url: row.favicon16url ?? '',
    favicon192Url: row.favicon192url ?? '',
    favicon512Url: row.favicon512url ?? '',
    email: row.email ?? '',
    address: row.address ?? '',
    whatsappNumber: row.whatsappnumber ?? '',
    facebookUrl: row.facebookurl ?? '',
    instagramUrl: row.instagramurl ?? '',
    twitterUrl: row.twitterurl ?? '',
    bankName: row.bankname ?? '',
    bankAccountNumber: row.bankaccountnumber ?? '',
    bankAccountHolder: row.bankaccountholder ?? '',
    heroSlides: row.heroslides ?? [],
  };
}

export async function upsertAppSettings(settings: any): Promise<any | null> {
  const isBrowser = typeof window !== 'undefined';
  if (isBrowser) {
    try {
      const supabase = getSupabaseClient();
      let sessionToken = '';
      try { const { data } = await supabase.auth.getSession(); sessionToken = data?.session?.access_token || ''; } catch (e) { sessionToken = ''; }
      if (!sessionToken) throw new Error('Missing session token. Please login as admin and refresh the page before saving.');

      const resp = await fetch('/api/upsert-app-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${sessionToken}` },
        body: JSON.stringify(settings),
      });
      if (!resp.ok) {
        const text = await resp.text().catch(() => null);
        throw new Error(`[upsertAppSettings] server endpoint failed ${resp.status} ${text || ''}`);
      }
      const json = await resp.json();
      const row = json?.data ?? null;
      if (row) {
        return {
          theme: row.theme ?? 'light',
          accentColor: row.accentcolor ?? '#0066FF',
          brandName: row.brandname ?? 'Saba Computer',
          tagline: row.tagline ?? '',
          logoLightUrl: row.logolighturl ?? '',
          logoDarkUrl: row.logodarkurl ?? '',
          favicon16Url: row.favicon16url ?? '',
          favicon192Url: row.favicon192url ?? '',
          favicon512Url: row.favicon512url ?? '',
          email: row.email ?? '',
          address: row.address ?? '',
          whatsappNumber: row.whatsappnumber ?? '',
          facebookUrl: row.facebookurl ?? '',
          instagramUrl: row.instagramurl ?? '',
          twitterUrl: row.twitterurl ?? '',
          bankName: row.bankname ?? '',
          bankAccountNumber: row.bankaccountnumber ?? '',
          bankAccountHolder: row.bankaccountholder ?? '',
          heroSlides: row.heroslides ?? [],
        };
      }
    } catch (err) {
      console.warn('[upsertAppSettings] server endpoint call failed, falling back to client upsert', err);
    }
  }

  const supabase = getSupabaseClient();
  const payload = {
    id: 1,
    theme: settings.theme,
    accentcolor: settings.accentColor,
    brandname: settings.brandName,
    tagline: settings.tagline,
    logolighturl: settings.logoLightUrl,
    logodarkurl: settings.logoDarkUrl,
    favicon16url: settings.favicon16Url,
    favicon192url: settings.favicon192Url,
    favicon512url: settings.favicon512Url,
    email: settings.email,
    address: settings.address,
    whatsappnumber: settings.whatsappNumber,
    facebookurl: settings.facebookUrl,
    instagramurl: settings.instagramUrl,
    twitterurl: settings.twitterUrl,
    bankname: settings.bankName,
    bankaccountnumber: settings.bankAccountNumber,
    bankaccountholder: settings.bankAccountHolder,
    heroslides: settings.heroSlides ?? [],
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase.from('app_settings').upsert(payload, { onConflict: 'id' }).select();
  if (error) {
    console.warn('[SUPABASE] upsertAppSettings error', error.message || error);
    throw error;
  }
  const row = data?.[0] ?? null;
  if (!row) return null;
  return {
    theme: row.theme ?? 'light',
    accentColor: row.accentcolor ?? '#0066FF',
    brandName: row.brandname ?? 'Saba Computer',
    tagline: row.tagline ?? '',
    logoLightUrl: row.logolighturl ?? '',
    logoDarkUrl: row.logodarkurl ?? '',
    favicon16Url: row.favicon16url ?? '',
    favicon192Url: row.favicon192url ?? '',
    favicon512Url: row.favicon512url ?? '',
    email: row.email ?? '',
    address: row.address ?? '',
    whatsappNumber: row.whatsappnumber ?? '',
    facebookUrl: row.facebookurl ?? '',
    instagramUrl: row.instagramurl ?? '',
    twitterUrl: row.twitterurl ?? '',
    bankName: row.bankname ?? '',
    bankAccountNumber: row.bankaccountnumber ?? '',
    bankAccountHolder: row.bankaccountholder ?? '',
    heroSlides: row.heroslides ?? [],
  };
}
