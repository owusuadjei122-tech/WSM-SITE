
import React, { useMemo, useState } from 'react';
import { SERMONS } from '../constants';
import { Sermon } from '../types';

const extractVideoId = (sermon: Sermon): string => {
  if (sermon.videoId) return sermon.videoId;
  if (!sermon.url) return '';

  const patterns = [
    /[?&]v=([^&]+)/,
    /youtu\.be\/([^?&/]+)/,
    /embed\/([^?&/]+)/,
  ];

  for (const pattern of patterns) {
    const match = sermon.url.match(pattern);
    if (match?.[1]) return match[1];
  }

  return '';
};

const Sermons: React.FC = () => {
  const allSermons = useMemo(
    () => SERMONS.map((s) => ({ ...s, videoId: extractVideoId(s) })),
    []
  );

  const latestSermon = allSermons[0];

  const [searchTerm, setSearchTerm] = useState('');
  const [topicFilter, setTopicFilter] = useState('all');
  const [speakerFilter, setSpeakerFilter] = useState('all');
  const [seriesFilter, setSeriesFilter] = useState('all');
  const [visibleCount, setVisibleCount] = useState(8);
  const [selectedVideoId, setSelectedVideoId] = useState(latestSermon?.videoId || '');

  const selectedSermon =
    allSermons.find((s) => s.videoId === selectedVideoId) || latestSermon;

  const topics = useMemo(
    () => Array.from(new Set(allSermons.flatMap((s) => s.tags || []).filter(Boolean))),
    [allSermons]
  );

  const speakers = useMemo(
    () => Array.from(new Set(allSermons.map((s) => s.speaker).filter(Boolean))),
    [allSermons]
  );

  const seriesOptions = useMemo(
    () => Array.from(new Set(allSermons.map((s) => s.series || 'Latest Uploads').filter(Boolean))),
    [allSermons]
  );

  const filteredSermons = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return allSermons.filter((sermon) => {
      const matchesQuery =
        !query ||
        sermon.title.toLowerCase().includes(query) ||
        sermon.speaker.toLowerCase().includes(query) ||
        (sermon.series || '').toLowerCase().includes(query) ||
        (sermon.tags || []).some((tag) => tag.toLowerCase().includes(query));

      const matchesTopic =
        topicFilter === 'all' || (sermon.tags || []).some((tag) => tag === topicFilter);

      const matchesSpeaker = speakerFilter === 'all' || sermon.speaker === speakerFilter;

      const sermonSeries = sermon.series || 'Latest Uploads';
      const matchesSeries = seriesFilter === 'all' || sermonSeries === seriesFilter;

      return matchesQuery && matchesTopic && matchesSpeaker && matchesSeries;
    });
  }, [allSermons, searchTerm, topicFilter, speakerFilter, seriesFilter]);

  const visibleSermons = filteredSermons.slice(0, visibleCount);
  const hasMore = filteredSermons.length > visibleCount;

  const currentSeriesName = selectedSermon?.series || latestSermon?.series || 'Latest Uploads';
  const currentSeriesCount = allSermons.filter(
    (s) => (s.series || 'Latest Uploads') === currentSeriesName
  ).length;

  return (
    <div className="space-y-12 pb-20">
      {/* Hero / Player */}
      <section className="px-6 pt-6 md:pt-10">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-stretch gap-6 lg:h-[550px]">
          <div className="flex-1 relative group overflow-hidden rounded-[24px] md:rounded-[32px] bg-black shadow-2xl min-h-[420px] sm:min-h-[500px] lg:min-h-0">
            {selectedVideoId ? (
              <iframe
                key={selectedVideoId}
                title={selectedSermon?.title || 'Sermon video'}
                src={`https://www.youtube.com/embed/${selectedVideoId}?rel=0&modestbranding=1`}
                className="w-full h-full"
                frameBorder={0}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div
                className="absolute inset-0 bg-cover bg-center opacity-60 transition-transform duration-1000 group-hover:scale-105"
                style={{ backgroundImage: `url(${latestSermon?.image})` }}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent z-10 pointer-events-none" />
            <div className="absolute inset-0 flex flex-col items-start justify-end p-5 sm:p-8 md:p-12 z-20 pointer-events-none">
              <span className="bg-primary text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full mb-4">Latest Message</span>
              <h1 className="text-white text-2xl sm:text-3xl md:text-5xl font-black mb-4 leading-tight max-w-2xl font-serif italic">
                {selectedSermon?.title || latestSermon?.title}
              </h1>
              <div className="flex flex-wrap items-center gap-6 mb-8 text-white/80 text-sm">
                <span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">person</span> {selectedSermon?.speaker}</span>
                <span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">calendar_today</span> {selectedSermon?.date || 'Recent'}</span>
                <span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">schedule</span> {selectedSermon?.duration || 'Full Length'}</span>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pointer-events-auto w-full sm:w-auto">
                <a href={selectedSermon?.url || `https://www.youtube.com/watch?v=${selectedVideoId || latestSermon?.videoId || ''}`} target="_blank" rel="noreferrer" className="w-full sm:w-auto bg-white text-black px-6 sm:px-8 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:scale-105 transition-transform shadow-xl">
                  <span className="material-symbols-outlined fill-icon">play_arrow</span> Watch Now
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedVideoId(latestSermon?.videoId || '')}
                  className="w-full sm:w-auto bg-white/20 backdrop-blur-md text-white border border-white/20 px-6 sm:px-8 py-3 rounded-xl font-bold hover:bg-white/30 transition-all"
                >
                  Play Latest
                </button>
              </div>
            </div>
          </div>

          <div className="lg:w-80 flex flex-col gap-6">
            <div className="bg-white dark:bg-slate-900 p-8 rounded-[32px] border border-[#f0f1f4] dark:border-white/5 flex-1 shadow-sm">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">auto_stories</span>
                Current Series
              </h3>
              <h4 className="font-black text-primary mb-2">{currentSeriesName}</h4>
              <p className="text-sm text-gray-500 leading-relaxed mb-6">
                {currentSeriesCount} message{currentSeriesCount === 1 ? '' : 's'} in this series.
              </p>
              <div className="w-full text-sm font-bold text-primary py-3 border border-primary/20 rounded-xl bg-primary/5 text-center">
                Synced with latest YouTube sermon data
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter */}
      <section className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-[#f0f1f4] dark:border-white/5 shadow-sm">
          <div className="flex-1 max-w-md w-full relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-gray-400">search</span>
            <input 
              className="w-full h-12 pl-12 rounded-xl bg-gray-100 dark:bg-slate-800 border-none focus:ring-2 focus:ring-primary/50" 
              placeholder="Search messages..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <select value={topicFilter} onChange={(e) => { setTopicFilter(e.target.value); setVisibleCount(8); }} className="bg-gray-100 dark:bg-slate-800 px-4 py-2 rounded-xl text-sm font-bold">
              <option value="all">Topic</option>
              {topics.map((topic) => (
                <option key={topic} value={topic}>{topic}</option>
              ))}
            </select>
            <select value={speakerFilter} onChange={(e) => { setSpeakerFilter(e.target.value); setVisibleCount(8); }} className="bg-gray-100 dark:bg-slate-800 px-4 py-2 rounded-xl text-sm font-bold">
              <option value="all">Speaker</option>
              {speakers.map((speaker) => (
                <option key={speaker} value={speaker}>{speaker}</option>
              ))}
            </select>
            <select value={seriesFilter} onChange={(e) => { setSeriesFilter(e.target.value); setVisibleCount(8); }} className="bg-gray-100 dark:bg-slate-800 px-4 py-2 rounded-xl text-sm font-bold">
              <option value="all">Series</option>
              {seriesOptions.map((series) => (
                <option key={series} value={series}>{series}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Grid */}
      <section className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {visibleSermons.map(sermon => (
            <button
              type="button"
              key={sermon.id}
              className="group space-y-4 cursor-pointer text-left"
              onClick={() => setSelectedVideoId(sermon.videoId || '')}
            >
              <div className="relative aspect-video rounded-2xl overflow-hidden">
                <img src={sermon.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt={sermon.title} />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                  <div className="size-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 transform scale-90 group-hover:scale-100 transition-all">
                    <span className="material-symbols-outlined text-white">play_arrow</span>
                  </div>
                </div>
                <span className="absolute bottom-2 right-2 bg-black/70 text-white text-[10px] font-bold px-2 py-1 rounded">{sermon.duration || 'Video'}</span>
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors">{sermon.title}</h3>
                <p className="text-xs text-gray-500">{sermon.speaker} • {sermon.date}</p>
                <div className="flex gap-2 pt-2">
                  {sermon.tags.map(tag => (
                    <span key={tag} className="bg-gray-100 dark:bg-slate-800 text-[10px] font-black uppercase text-gray-400 px-2 py-1 rounded-lg">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </button>
          ))}

          {hasMore && (
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 8)}
              className="flex flex-col items-center justify-center gap-4 bg-primary/5 border-2 border-dashed border-primary/20 rounded-2xl p-8 hover:bg-primary/10 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-primary text-4xl">video_library</span>
              <span className="font-black text-primary uppercase text-sm">Load More</span>
            </button>
          )}
        </div>

        {!filteredSermons.length && (
          <div className="mt-8 text-center text-gray-500 font-medium">
            No sermons matched your search/filter selection.
          </div>
        )}
      </section>
    </div>
  );
};

export default Sermons;
