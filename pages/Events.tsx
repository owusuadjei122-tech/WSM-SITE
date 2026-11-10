
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchUpcomingPrograms, formatEventBadge, formatProgramTime, PROGRAM_IMAGE_PLACEHOLDER } from '../lib/events';
import { isSupabaseConfigured } from '../lib/supabase';
import { ProgramRow, ProgramType } from '../types';

const Events: React.FC = () => {
  const [events, setEvents] = useState<ProgramRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | ProgramType>('all');

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        if (!isSupabaseConfigured) {
          if (mounted) setEvents([]);
          return;
        }

        const data = await fetchUpcomingPrograms();
        if (mounted) setEvents(data);
      } catch {
        if (mounted) setEvents([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, []);

  const filteredEvents =
    filter === 'all' ? events : events.filter((event) => event.program_type === filter);

  return (
    <div className="pb-20 space-y-12">
      {/* Hero */}
      <section className="relative h-[450px] flex items-center justify-center text-center overflow-hidden">
        <div className="absolute inset-0 bg-black/60 z-10" />
        <img 
          src="https://picsum.photos/seed/eventshero/1200/600" 
          className="absolute inset-0 w-full h-full object-cover" 
          alt="Large congregation" 
        />
        <div className="relative z-20 max-w-4xl px-6 space-y-6">
          <h1 className="text-white text-5xl md:text-7xl font-black uppercase tracking-tight font-serif italic leading-none">
            Experience Divine Revival
          </h1>
          <p className="text-white/90 text-lg md:text-xl font-medium max-w-2xl mx-auto">
            Join our upcoming crusades and conferences across Ghana. Your miracle awaits in the presence of God.
          </p>
          <div className="flex justify-center gap-4">
            <button type="button" className="bg-primary text-white px-10 py-4 rounded-xl font-bold hover:scale-105 transition-all">
              View Calendar
            </button>
            <button type="button" className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-10 py-4 rounded-xl font-bold hover:bg-white/20 transition-all">
              Watch Promos
            </button>
          </div>
        </div>
      </section>

      {/* Filter / View Toggle */}
      <section className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-[#f0f1f4] dark:border-white/5">
          <div className="flex gap-3 flex-wrap">
            {[
              { label: 'All Programs', value: 'all' as const },
              { label: 'Services', value: 'service' as const },
              { label: 'Events', value: 'event' as const },
              { label: 'Special Programs', value: 'special_program' as const },
            ].map((cat) => (
              <button
                key={cat.value}
                onClick={() => setFilter(cat.value)}
                className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${
                  filter === cat.value ? 'bg-primary text-white' : 'bg-gray-100 dark:bg-slate-800 hover:bg-primary/10'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
          <div className="flex bg-gray-100 dark:bg-slate-800 p-1 rounded-xl">
            <button type="button" className="px-6 py-2 bg-white dark:bg-slate-700 rounded-lg shadow-sm text-primary text-sm font-bold flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">list</span> List
            </button>
            <button type="button" className="px-6 py-2 text-gray-400 text-sm font-bold flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">calendar_month</span> Calendar
            </button>
          </div>
        </div>
      </section>

      {/* Grid */}
      <section className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {loading && Array.from({ length: 6 }).map((_, idx) => (
          <div key={`event-skeleton-${idx}`} className="bg-white dark:bg-slate-900 rounded-[32px] overflow-hidden shadow-sm border border-slate-100 dark:border-slate-800 animate-pulse">
            <div className="h-56 bg-slate-200 dark:bg-slate-800" />
            <div className="p-8 space-y-4">
              <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="h-7 w-3/4 bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="h-10 w-full bg-slate-200 dark:bg-slate-800 rounded-xl" />
            </div>
          </div>
        ))}

        {!loading && filteredEvents.length === 0 && (
          <div className="md:col-span-2 lg:col-span-3 bg-white dark:bg-slate-900 rounded-[32px] p-10 text-center border border-slate-100 dark:border-slate-800">
            <h3 className="text-2xl font-black mb-2">No Events Available</h3>
            <p className="text-gray-500">Published upcoming programs will automatically appear here.</p>
          </div>
        )}

        {!loading && filteredEvents.map(event => {
          const badge = formatEventBadge(event.date);
          return (
            <div key={event.id} className="bg-white dark:bg-slate-900 rounded-[32px] overflow-hidden shadow-sm group border border-transparent hover:border-primary/30 transition-all">
              <div className="h-56 relative overflow-hidden">
                {event.flyer_image_url ? (
                  <img src={event.flyer_image_url} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={event.title} loading="lazy" />
                ) : (
                  <img src={PROGRAM_IMAGE_PLACEHOLDER} className="w-full h-full object-cover" alt="Program placeholder" loading="lazy" />
                )}
                <div className="absolute top-6 left-6 bg-primary text-white px-4 py-2 rounded-2xl text-center shadow-2xl">
                  <p className="text-[10px] font-black uppercase tracking-widest">{badge.month}</p>
                  <p className="text-2xl font-black">{badge.day}</p>
                </div>
              </div>
              <div className="p-8 space-y-4">
                <div className="flex items-center gap-2 text-primary text-xs font-black uppercase tracking-[0.2em]">
                  <span className="material-symbols-outlined text-lg">campaign</span>
                  {event.is_featured ? 'Featured' : event.program_type.replace('_', ' ')}
                </div>
                <h3 className="text-2xl font-black group-hover:text-primary transition-colors">{event.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-3 leading-relaxed">
                  {event.description || 'Join us for a transformative gathering of faith and fellowship.'}
                </p>
                <div className="space-y-2 pt-2">
                  <div className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
                    <span className="material-symbols-outlined text-primary">location_on</span>
                    {event.location || 'Location TBA'}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
                    <span className="material-symbols-outlined text-primary">schedule</span>
                    {formatProgramTime(event.start_time, event.end_time)}
                  </div>
                </div>
                <div className="flex gap-4 pt-4">
                  <Link
                    to={`/services?program=${event.id}`}
                    className="flex-1 bg-primary text-white py-3 rounded-xl font-bold shadow-lg hover:bg-primary/90 transition-all text-center"
                  >
                    Open
                  </Link>
                  <Link
                    to={`/services?program=${event.id}`}
                    className="px-6 py-3 border border-[#dbdee6] dark:border-white/10 rounded-xl font-bold hover:bg-gray-50 dark:hover:bg-white/5 transition-all"
                  >
                    Details
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Pagination */}
      <section className="flex justify-center items-center gap-4 py-10">
        <button type="button" className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-[#dbdee6] dark:border-white/10 text-gray-400 hover:text-primary transition-all">
          <span className="material-symbols-outlined">chevron_left</span>
        </button>
        <button type="button" className="size-12 rounded-xl bg-primary text-white font-black shadow-lg">1</button>
        <button type="button" className="size-12 rounded-xl bg-white dark:bg-slate-900 border border-[#dbdee6] dark:border-white/10 font-bold hover:bg-gray-50 dark:hover:bg-slate-800">2</button>
        <button type="button" className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-[#dbdee6] dark:border-white/10 text-gray-400 hover:text-primary transition-all">
          <span className="material-symbols-outlined">chevron_right</span>
        </button>
      </section>
    </div>
  );
};

export default Events;
