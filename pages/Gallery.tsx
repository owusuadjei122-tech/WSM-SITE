import React from 'react';

const photos = [
  { src: '/assets/images/worship-singer.jpg', alt: 'A worship leader singing during service' },
  { src: '/assets/images/figma-gallery-02.jpeg', alt: 'Choir members singing together' },
  { src: '/assets/images/baptism.jpg', alt: 'A baptism service at WSM' },
  { src: '/assets/images/worship-choir.jpg', alt: 'Church members singing from hymn sheets' },
  { src: '/assets/images/figma-gallery-05.jpeg', alt: 'Congregation gathered for worship' },
  { src: '/assets/images/church-community.jpg', alt: 'Church community sharing a service' },
];

const Gallery: React.FC = () => (
  <main className="mx-auto max-w-6xl px-5 pb-16 pt-28 md:px-8 md:pt-32">
    <header className="mb-8 md:mb-10">
      <p className="text-xs font-bold uppercase tracking-[.22em] text-slate-500">Life at WSM</p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-slate-950 md:text-5xl">Recent Gallery</h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">Moments of worship, fellowship, and community at Well of Salvation Ministries.</p>
    </header>
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 md:gap-5">
      {photos.map((photo) => <img key={photo.src} src={photo.src} alt={photo.alt} loading="lazy" className="aspect-[1.45] w-full rounded-2xl object-cover" />)}
    </div>
  </main>
);

export default Gallery;
