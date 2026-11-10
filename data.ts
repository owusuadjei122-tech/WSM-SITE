// Load the canonical CHURCH_DATA.json and adapt it to the app's expected shape.
import raw from './CHURCH_DATA.json';

// Helper: build a thumbnail URL for YouTube videos
const ytThumb = (videoId: string) => `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

// Map sermons from JSON into the app's Sermon shape (best-effort mapping)
const sermons = (raw as any).sermons.map((s: any) => ({
  id: String(s.id),
  title: s.title,
  videoId: s.videoId,
  url: s.url,
  speaker: ((raw as any).leadership && (raw as any).leadership[0]?.name) || 'Bishop Collins Nyarko',
  date: s.date || '',
  duration: s.duration || '',
  series: s.series || '',
  image: s.videoId ? ytThumb(s.videoId) : '/placeholder-sermon.jpg',
  tags: s.tags || []
}));

// Map leadership
const leadership = (raw as any).leadership.map((l: any, idx: number) => ({
  id: `l${idx + 1}`,
  name: l.name,
  role: l.title || l.role || '',
  bio: l.biography || l.bio || '',
  image: (raw as any).assets?.images?.[4] || '/ourPstpic.jpeg',
  quote: ''
}));

export const churchData = {
  church: (raw as any).church,
  sermons,
  leadership,
  socialMedia: (raw as any).socialMedia || [],
  location: (raw as any).location || {}
};

// Export the raw JSON as well so other parts of the app can access navigation, giving options, etc.
export const rawChurchData = raw as any;

export default churchData;
