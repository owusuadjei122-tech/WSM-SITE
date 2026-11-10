import { ProgramRow, ProgramStatus, ProgramType, ProgramUpsertInput } from '../types';
import { getSupabaseClient } from './supabase';

export const EVENT_IMAGE_MAX_SIZE = 5 * 1024 * 1024;
export const ALLOWED_EVENT_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
export const PROGRAM_FLYERS_BUCKET = 'program-flyers';
export const LEGACY_PROGRAM_FLYERS_BUCKET = 'programs';
export const PROGRAM_IMAGE_PLACEHOLDER = '/assets/images/logo.jpg';

const isBucketMissingError = (error: any) => { 
  const message = String(error?.message || '').toLowerCase();
  return (
    message.includes('bucket not found') ||
    message.includes('the resource was not found') ||
    message.includes('not found')
  ); 
}; 

const todayIso = () => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const sanitizeFileName = (name: string) => name.replace(/\s+/g, '-').replace(/[^a-zA-Z0-9._-]/g, '');

const buildIsoDateTime = (date?: string | null, time?: string | null) => {
  if (!date) return null;
  const safeTime = time || '00:00:00';
  const normalizedTime = safeTime.length === 5 ? `${safeTime}:00` : safeTime;
  return `${date}T${normalizedTime}`;
};

const extractTime = (iso?: string | null) => {
  if (!iso) return null;
  const match = String(iso).match(/T(\d{2}:\d{2})/);
  return match?.[1] || null;
};

const isProgramsTableMissingError = (error: any) => {
  const message = String(error?.message || '').toLowerCase();
  return (
    error?.code === 'PGRST205' ||
    message.includes("could not find the table 'public.programs'") ||
    message.includes('relation "programs" does not exist')
  );
};

const programsTableMissingMessage =
  'Programs table not found in Supabase. Run `supabase/events_setup.sql` in Supabase SQL Editor, then refresh this page.';

const isFlyerImageUrlMissingColumnError = (error: any) => {
  const message = String(error?.message || '').toLowerCase();
  return message.includes("could not find the 'flyer_image_url' column") || message.includes('column "flyer_image_url" does not exist');
}; 

const isMissingColumnError = (error: any, column: string) => {
  const message = String(error?.message || '').toLowerCase();
  const col = column.toLowerCase();
  return (
    message.includes(`could not find the '${col}' column`) ||
    message.includes(`column "${col}" does not exist`) ||
    message.includes(`column programs.${col} does not exist`) ||
    message.includes(`programs.${col}`)
  );
};

const isRlsDeniedError = (error: any) => {
  const message = String(error?.message || '').toLowerCase();
  return (
    error?.code === '42501' ||
    message.includes('row-level security policy') ||
    message.includes('new row violates row-level security policy')
  );
};

const rlsDeniedMessage =
  'Write blocked by Supabase RLS. Ensure your signed-in user has admin role in JWT app_metadata (role=admin) or add your email to the admin allowlist in `supabase/events_setup.sql`, then re-run that SQL.';

const storageRlsDeniedMessage =
  'Image upload blocked by Supabase Storage RLS. Sign in with an allowed admin account and ensure `supabase/events_setup.sql` has been run so the `Admin manage program images` policy includes your email/role.';

const normalizeProgramRow = (row: any): ProgramRow => ({
  ...row,
  type: row?.type ?? row?.program_type ?? 'event',
  start_datetime: row?.start_datetime ?? buildIsoDateTime(row?.date, row?.start_time) ?? new Date().toISOString(),
  end_datetime: row?.end_datetime ?? buildIsoDateTime(row?.date, row?.end_time),
  date: row?.date ?? String(row?.start_datetime || '').slice(0, 10),
  start_time: row?.start_time ?? extractTime(row?.start_datetime),
  end_time: row?.end_time ?? extractTime(row?.end_datetime),
  program_type: row?.program_type ?? row?.type ?? 'event',
  flyer_image_url: row?.flyer_image_url ?? row?.flyer_image ?? null,
});

export const fetchUpcomingPrograms = async (
  limit?: number,
  options?: { featuredOnly?: boolean }
): Promise<ProgramRow[]> => {
  const supabase = getSupabaseClient();
  const nowIso = new Date().toISOString();
  const featuredOnly = Boolean(options?.featuredOnly);

  let query: any = supabase
    .from('programs')
    .select('*')
    .eq('status', 'published')
    .gte('start_datetime', nowIso)
    .order('is_featured', { ascending: false })
    .order('start_datetime', { ascending: true });

  if (featuredOnly) {
    query = query.eq('is_featured', true);
  }

  if (typeof limit === 'number') {
    query = query.limit(limit);
  }

  let { data, error } = await query;

  if (error && isMissingColumnError(error, 'start_datetime')) {
    let legacyQuery: any = supabase
      .from('programs')
      .select('*')
      .eq('status', 'published')
      .gte('date', todayIso())
      .order('is_featured', { ascending: false })
      .order('date', { ascending: true })
      .order('start_time', { ascending: true, nullsFirst: false });

    if (featuredOnly) legacyQuery = legacyQuery.eq('is_featured', true);

    if (typeof limit === 'number') legacyQuery = legacyQuery.limit(limit);
    const retry = await legacyQuery;
    data = retry.data;
    error = retry.error;
  } 

  if (error) {
    if (isProgramsTableMissingError(error)) return [];
    throw error;
  }
  return (data || []).map(normalizeProgramRow) as ProgramRow[];
};  

export const fetchPublishedServices = async (): Promise<ProgramRow[]> => {
  const allPublished = await fetchPublishedPrograms();
  return allPublished.filter((item) => (item.type || item.program_type) === 'service');
};

export const fetchPublishedPrograms = async (): Promise<ProgramRow[]> => {
  const supabase = getSupabaseClient();

  let { data, error } = await supabase 
    .from('programs')  
    .select('*')
    .eq('status', 'published')
    .order('start_datetime', { ascending: true });

  if (error && isMissingColumnError(error, 'start_datetime')) {
    const retry = await supabase
      .from('programs')
      .select('*')
      .eq('status', 'published')
      .order('date', { ascending: true })
      .order('start_time', { ascending: true, nullsFirst: false });
    data = retry.data;
    error = retry.error;
  }
  if (error) {
    if (isProgramsTableMissingError(error)) return [];
    throw error;
  }
  return (data || []).map(normalizeProgramRow) as ProgramRow[];
};

export const fetchHomepageFeaturedUpcomingPrograms = async (limit = 3): Promise<ProgramRow[]> => {
  const supabase = getSupabaseClient();
  const nowIso = new Date().toISOString();

  let query: any = supabase
    .from('programs')
    .select('*')
    .eq('status', 'published')
    .eq('is_featured', true)
    .gte('start_datetime', nowIso)
    .order('start_datetime', { ascending: true })
    .limit(limit);

  let { data, error } = await query;

  if (error && isMissingColumnError(error, 'start_datetime')) {
    const retry = await supabase
      .from('programs')
      .select('*')
      .eq('status', 'published')
      .eq('is_featured', true)
      .gte('date', todayIso())
      .order('date', { ascending: true })
      .order('start_time', { ascending: true, nullsFirst: false })
      .limit(limit);
    data = retry.data;
    error = retry.error;
  }

  if (error) {
    if (isProgramsTableMissingError(error)) return [];
    throw error;
  }

  return (data || []).map(normalizeProgramRow) as ProgramRow[];
};

export const fetchAllPrograms = async (): Promise<ProgramRow[]> => {
  const supabase = getSupabaseClient();

  let { data, error } = await supabase
    .from('programs')
    .select('*')
    .order('start_datetime', { ascending: true });

  if (error && isMissingColumnError(error, 'start_datetime')) {
    const retry = await supabase
      .from('programs')
      .select('*')
      .order('date', { ascending: true })
      .order('start_time', { ascending: true, nullsFirst: false });
    data = retry.data;
    error = retry.error;
  }

  if (error) {
    if (isProgramsTableMissingError(error)) return [];
    throw error;
  }
  return (data || []).map(normalizeProgramRow) as ProgramRow[];
};

export const createProgram = async (payload: ProgramUpsertInput): Promise<ProgramRow> => {
  const supabase = getSupabaseClient();
  const normalizedPayload: any = {
    ...payload,
    type: payload.type,
    start_datetime: payload.start_datetime,
    end_datetime: payload.end_datetime || null,
    flyer_image_url: payload.flyer_image_url || null,
  };

  let { data, error } = await supabase
    .from('programs')
    .insert(normalizedPayload)
    .select('*')
    .single();

  if (
    error &&
    (isMissingColumnError(error, 'type') ||
      isMissingColumnError(error, 'start_datetime') ||
      isMissingColumnError(error, 'end_datetime'))
  ) {
    const legacyPayload = {
      ...normalizedPayload,
      program_type: normalizedPayload.
      type || normalizedPayload.program_type,
      date: normalizedPayload.date,
      start_time: normalizedPayload.start_time,
      end_time: normalizedPayload.end_time,
    } as any;
    delete legacyPayload.type;
    delete legacyPayload.start_datetime;
    delete legacyPayload.end_datetime;

    const retry = await supabase
      .from('programs')
      .insert(legacyPayload)
      .select('*')
      .single();
    data = retry.data;
    error = retry.error;
  }

  if (error && isFlyerImageUrlMissingColumnError(error)) {
    const legacyPayload = {
      ...normalizedPayload,
      flyer_image: normalizedPayload.flyer_image_url,
    };
    delete legacyPayload.flyer_image_url;

    const retry = await supabase
      .from('programs')
      .insert(legacyPayload)
      .select('*')
      .single();
    data = retry.data;
    error = retry.error;
  }

  if (error) {
    if (isProgramsTableMissingError(error)) {
      throw new Error(programsTableMissingMessage);
    }
    if (isRlsDeniedError(error)) {
      throw new Error(rlsDeniedMessage);
    }
    throw error;
  }
  return normalizeProgramRow(data) as ProgramRow;
};

export const updateProgram = async (id: string, payload: Partial<ProgramUpsertInput>): Promise<ProgramRow> => {
  const supabase = getSupabaseClient();
  const normalizedPayload: any = {
    ...payload,
    ...(Object.prototype.hasOwnProperty.call(payload, 'type') ? { type: payload.type } : {}),
    ...(Object.prototype.hasOwnProperty.call(payload, 'start_datetime') ? { start_datetime: payload.start_datetime } : {}),
    ...(Object.prototype.hasOwnProperty.call(payload, 'end_datetime') ? { end_datetime: payload.end_datetime || null } : {}),
    ...(Object.prototype.hasOwnProperty.call(payload, 'flyer_image_url')
      ? { flyer_image_url: payload.flyer_image_url || null }
      : {}),
  };

  let { data, error } = await supabase
    .from('programs')
    .update(normalizedPayload)
    .eq('id', id)
    .select('*')
    .single();

  if (
    error &&
    (isMissingColumnError(error, 'type') ||
      isMissingColumnError(error, 'start_datetime') ||
      isMissingColumnError(error, 'end_datetime'))
  ) {
    const legacyPayload = {
      ...normalizedPayload,
      ...(Object.prototype.hasOwnProperty.call(normalizedPayload, 'type')
        ? { program_type: normalizedPayload.type }
        : {}),
      ...(Object.prototype.hasOwnProperty.call(normalizedPayload, 'start_datetime')
        ? { date: String(normalizedPayload.start_datetime).slice(0, 10) }
        : {}),
      ...(Object.prototype.hasOwnProperty.call(normalizedPayload, 'start_datetime')
        ? { start_time: extractTime(normalizedPayload.start_datetime) }
        : {}),
      ...(Object.prototype.hasOwnProperty.call(normalizedPayload, 'end_datetime')
        ? { end_time: extractTime(normalizedPayload.end_datetime) }
        : {}),
    } as any;
    delete legacyPayload.type;
    delete legacyPayload.start_datetime;
    delete legacyPayload.end_datetime;

    const retry = await supabase
      .from('programs')
      .update(legacyPayload)
      .eq('id', id)
      .select('*')
      .single();
    data = retry.data;
    error = retry.error;
  }

  if (error && isFlyerImageUrlMissingColumnError(error)) {
    const legacyPayload = {
      ...normalizedPayload,
      ...(Object.prototype.hasOwnProperty.call(normalizedPayload, 'flyer_image_url')
        ? { flyer_image: normalizedPayload.flyer_image_url }
        : {}),
    };
    delete legacyPayload.flyer_image_url;

    const retry = await supabase
      .from('programs')
      .update(legacyPayload)
      .eq('id', id)
      .select('*')
      .single();
    data = retry.data;
    error = retry.error;
  }

  if (error) {
    if (isProgramsTableMissingError(error)) {
      throw new Error(programsTableMissingMessage);
    }
    if (isRlsDeniedError(error)) {
      throw new Error(rlsDeniedMessage);
    }
    throw error;
  }
  return normalizeProgramRow(data) as ProgramRow;
};

export const deleteProgram = async (id: string): Promise<void> => {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from('programs').delete().eq('id', id);
  if (error) {
    if (isProgramsTableMissingError(error)) {
      throw new Error(programsTableMissingMessage);
    }
    if (isRlsDeniedError(error)) {
      throw new Error(rlsDeniedMessage);
    }
    throw error;
  }
};

export const toggleProgramFeatured = async (id: string, isFeatured: boolean): Promise<ProgramRow> => {
  return updateProgram(id, { is_featured: isFeatured });
};

export const uploadProgramImage = async (file: File): Promise<string> => {
  if (!ALLOWED_EVENT_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Invalid image type. Allowed: JPG, PNG, WebP.');
  }

  if (file.size > EVENT_IMAGE_MAX_SIZE) {
    throw new Error('Image too large. Max size is 5MB.');
  }

  const supabase = getSupabaseClient();
  const baseName = sanitizeFileName(file.name.replace(/\.[^/.]+$/, ''));
  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const fileName = `${Date.now()}-${baseName}-${Math.random().toString(36).slice(2, 8)}.${extension}`;
  const filePath = `programs/${fileName}`;

  let lastError: any = null;
  for (const bucketName of [PROGRAM_FLYERS_BUCKET, LEGACY_PROGRAM_FLYERS_BUCKET]) {
    const { error } = await supabase.storage.from(bucketName).upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

    if (!error) {
      const { data } = supabase.storage.from(bucketName).getPublicUrl(filePath);
      return data.publicUrl;
    }

    lastError = error;
    if (isRlsDeniedError(error)) {
      throw new Error(storageRlsDeniedMessage);
    }
    if (!isBucketMissingError(error)) {
      throw error;
    }
  }

  throw new Error(
    'Storage bucket not found (`program-flyers` or `programs`). Create one of them in Supabase Storage and make it public, then retry upload.'
  );
};

export const formatEventBadge = (programDate: string) => {
  const date = new Date(programDate);
  if (Number.isNaN(date.getTime())) return { month: 'TBA', day: '--' };

  return {
    month: date.toLocaleString('en-US', { month: 'short' }).toUpperCase(),
    day: String(date.getDate()).padStart(2, '0'),
  };
};

export const formatProgramTime = (startTime: string | null, endTime?: string | null) => {
  if (!startTime) return 'Time TBA';

  const toLabel = (value: string) => {
    const [h, m] = value.split(':');
    const date = new Date();
    date.setHours(Number(h), Number(m || 0), 0, 0);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const start = toLabel(startTime);
  if (!endTime) return start;

  return `${start} - ${toLabel(endTime)}`;
};

export const formatEventTime = (eventTime: string | null) => {
  if (!eventTime) return 'Time TBA';
  const [h, m] = eventTime.split(':');
  const date = new Date();
  date.setHours(Number(h), Number(m || 0), 0, 0);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

export const createSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

export const PROGRAM_TYPES: ProgramType[] = ['service', 'event', 'special_program'];
export const PROGRAM_STATUSES: ProgramStatus[] = ['published', 'draft'];
