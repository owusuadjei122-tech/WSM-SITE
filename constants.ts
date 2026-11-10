import { Sermon, Leader } from './types';
import { churchData } from './data';

// Export sermons from church data
export const SERMONS: Sermon[] = churchData.sermons.map(sermon => ({
  id: sermon.id,
  title: sermon.title,
  speaker: sermon.speaker,
  date: sermon.date,
  duration: sermon.duration,
  series: sermon.series,
  image: sermon.image,
  tags: sermon.tags,
  // keep videoId on the mapped object for embedding
  ...(sermon.videoId ? { videoId: sermon.videoId } : {})
} as any));

// Export leaders from church data
export const LEADERS: Leader[] = [
  {
    id: churchData.leadership[0].id,
    name: churchData.leadership[0].name,
    role: churchData.leadership[0].role,
    bio: churchData.leadership[0].bio,
    image: churchData.leadership[0].image,
    quote: churchData.leadership[0].quote
  },
  {
    id: 'l2',
    name: 'Apostle Nyarko',
    role: 'Resident Pastor',
    bio: 'Committed to administrative excellence and spiritual vibrancy in the house of God.',
    image: '/assets/images/Apst.jpg'
  },
  {
    id: 'l3',
    name: 'Mrs Nyarko',
    role: "The Bishop's Wife",
    bio: 'Leading the congregation into the deep waters of divine adoration and praise.',
    image: '/assets/images/wife.jpg'
  }
];

// Export church data
export { churchData };
