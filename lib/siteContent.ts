import { getSupabaseClient } from './supabase';

export type HomepageInvitation = {
  title: string;
  imageUrl: string;
  to: string;
  cta: string;
};

export type HomepageGalleryImage = {
  id: string;
  imageUrl: string;
  alt: string;
};

export type HomepageContent = {
  hero: { imageUrl: string; videoUrl: string; headline: string; tagline: string };
  aboutImages: string[];
  invitations: HomepageInvitation[];
  gallery: HomepageGalleryImage[];
};

export const DEFAULT_HOMEPAGE_CONTENT: HomepageContent = {
  hero: {
    imageUrl: '/assets/images/figma-hero.png',
    videoUrl: '',
    headline: 'Well Of Salvation\\nMinistries',
    tagline: 'Where the stream of Jesus flows',
  },
  aboutImages: [
    '/assets/images/figma-about-worship-1.png',
    '/assets/images/figma-about-worship-2.png',
    '/assets/images/figma-about-worship-3.png',
    '/assets/images/figma-event-christmas.png',
    '/assets/images/figma-event-keyboard.png',
    '/assets/images/figma-invite-group.png',
  ],
  invitations: [
    { title: 'Attend a service', imageUrl: '/assets/images/figma-invite-attend.png', to: '/visit', cta: 'Plan your visit' },
    { title: 'Watch live', imageUrl: '/assets/images/figma-invite-live.png', to: '/sermons', cta: 'Watch now' },
    { title: 'Join a group', imageUrl: '/assets/images/figma-invite-group.png', to: '/connect', cta: 'Get connected' },
  ],
  gallery: [
    { id: 'default-1', imageUrl: '/assets/images/worship-singer.jpg', alt: 'A worship leader singing during service' },
    { id: 'default-2', imageUrl: '/assets/images/figma-gallery-02.jpeg', alt: 'Choir members singing together' },
    { id: 'default-3', imageUrl: '/assets/images/baptism.jpg', alt: 'A baptism service at WSM' },
    { id: 'default-4', imageUrl: '/assets/images/worship-choir.jpg', alt: 'Church members singing from hymn sheets' },
    { id: 'default-5', imageUrl: '/assets/images/figma-gallery-05.jpeg', alt: 'Congregation gathered for worship' },
    { id: 'default-6', imageUrl: '/assets/images/church-community.jpg', alt: 'Church community sharing a service' },
  ],
};

const mergeContent = (value?: Partial<HomepageContent> | null): HomepageContent => ({
  ...DEFAULT_HOMEPAGE_CONTENT,
  ...value,
  hero: { ...DEFAULT_HOMEPAGE_CONTENT.hero, ...value?.hero },
  aboutImages: Array.isArray(value?.aboutImages) ? value.aboutImages : DEFAULT_HOMEPAGE_CONTENT.aboutImages,
  invitations: value?.invitations?.length === 3 ? value.invitations : DEFAULT_HOMEPAGE_CONTENT.invitations,
  gallery: Array.isArray(value?.gallery) ? value.gallery : DEFAULT_HOMEPAGE_CONTENT.gallery,
});

export const fetchHomepageContent = async (): Promise<HomepageContent> => {
  const { data, error } = await getSupabaseClient()
    .from('site_content')
    .select('content')
    .eq('key', 'homepage')
    .maybeSingle();
  if (error) return DEFAULT_HOMEPAGE_CONTENT;
  return mergeContent(data?.content as Partial<HomepageContent> | undefined);
};

export const saveHomepageContent = async (content: HomepageContent): Promise<void> => {
  const { error } = await getSupabaseClient().from('site_content').upsert({
    key: 'homepage',
    content,
    updated_at: new Date().toISOString(),
  }, { onConflict: 'key' });
  if (error) {
    if (error.code === '42P01' || error.code === 'PGRST205') {
      throw new Error('Homepage content storage is not set up yet. Run supabase/homepage_cms_setup.sql in the Supabase SQL Editor, then try again.');
    }
    throw error;
  }
};

const mediaMaxSize = 50 * 1024 * 1024;
const allowedMediaTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/webm', 'video/quicktime'];

export const uploadHomepageMedia = async (file: File): Promise<string> => {
  if (!allowedMediaTypes.includes(file.type)) throw new Error('Choose a JPG, PNG, WebP, AVIF, MP4, or WebM file.');
  if (file.size > mediaMaxSize) throw new Error('Media files must be 50 MB or smaller.');
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
  const path = `homepage/${Date.now()}-${crypto.randomUUID()}-${safeName}`;
  const supabase = getSupabaseClient();
  const { error } = await supabase.storage.from('program-flyers').upload(path, file, { cacheControl: '3600', upsert: false });
  if (error) throw error;
  return supabase.storage.from('program-flyers').getPublicUrl(path).data.publicUrl;
};
