import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ProgramRow } from '../types';
import { fetchPublishedPrograms, formatEventBadge, formatProgramTime, PROGRAM_IMAGE_PLACEHOLDER } from '../lib/events';
import { isSupabaseConfigured } from '../lib/supabase';

const Services: React.FC = () => {
  const [programs, setPrograms] = useState<ProgramRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'sunday' | 'midweek' | 'featured'>('all');
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    let mounted = true;

    const loadServices = async () => {
      try {
        if (!isSupabaseConfigured) {
          if (mounted) setPrograms([]);
          return;
        }

        const data = await fetchPublishedPrograms();
        if (mounted) setPrograms(data);
      } catch {
        if (mounted) setPrograms([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadServices();
    return () => {
      mounted = false;
    };
  }, []);

  const filteredServices = useMemo(() => {
    if (filter === 'all') return programs;
    if (filter === 'sunday') return programs.filter((item) => item.program_type === 'service' && item.service_day === 'Sunday');
    if (filter === 'midweek') {
      return programs.filter((item) => item.program_type === 'service' && item.service_day && item.service_day !== 'Sunday');
    }
    return programs.filter((item) => item.is_featured);
  }, [filter, programs]);

  const selectedProgramId = searchParams.get('program');
  const selectedProgram = useMemo(
    () => (selectedProgramId ? programs.find((item) => item.id === selectedProgramId) || null : null),
    [programs, selectedProgramId]
  );

  const openProgramDetails = (id: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('program', id);
      return next;
    });
  };

  const closeProgramDetails = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('program');
      return next;
    });
  };

  return (
    <div className="pb-20 space-y-12">
      {/* Hero */}
      <section className="px-4 sm:px-6 py-6 md:py-10">
        <div className="max-w-7xl mx-auto rounded-[24px] md:rounded-[40px] p-6 sm:p-10 md:p-20 text-center text-white relative overflow-hidden bg-slate-900">
          <img
            src="/assets/images/services.jpg"
            alt="Services and ministries"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/45" />
          <div className="relative z-10 space-y-6 max-w-3xl mx-auto">
            <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest">Our Community</span>
            <h1 className="text-3xl sm:text-5xl md:text-7xl font-black font-serif italic">Services & Ministries</h1>
            <p className="text-base sm:text-xl text-white/90 leading-relaxed">
              Experience spiritual growth and fellowship. Join us in worship, prayer, and community service in the heart of Ghana.
            </p>
            <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-3 sm:gap-4">
              <a href="#weekly-schedule" className="w-full sm:w-auto bg-white text-primary px-8 py-3.5 rounded-xl font-bold shadow-xl hover:scale-105 transition-all">View Full Schedule</a>
              <Link to="/plan-your-visit" className="w-full sm:w-auto bg-transparent border border-white/50 text-white px-8 py-3.5 rounded-xl font-bold hover:bg-white/10 transition-all">Newcomer Guide</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="max-w-7xl mx-auto px-6">
        <div className="flex flex-wrap justify-center gap-4 border-b border-[#dbdee6] dark:border-white/10 pb-4">
          {[
            { label: 'All Programs', value: 'all' as const },
            { label: 'Sunday Services', value: 'sunday' as const },
            { label: 'Midweek Services', value: 'midweek' as const },
            { label: 'Featured Programs', value: 'featured' as const },
          ].map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => setFilter(cat.value)}
              className={`px-4 py-2 font-bold text-sm transition-all ${filter === cat.value ? 'text-primary border-b-2 border-primary' : 'text-gray-500'}`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      {/* Services Grid */}
      <section id="weekly-schedule" className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 scroll-mt-28">
        {loading && Array.from({ length: 6 }).map((_, idx) => (
          <div key={`service-skeleton-${idx}`} className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-sm border border-[#f0f1f4] dark:border-white/5 animate-pulse">
            <div className="aspect-video bg-slate-200 dark:bg-slate-800" />
            <div className="p-8 space-y-4">
              <div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="h-7 w-3/4 bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded" />
            </div>
          </div>
        ))}

        {!loading && filteredServices.length === 0 && (
          <div className="md:col-span-2 lg:col-span-3 bg-white dark:bg-slate-900 rounded-3xl p-10 text-center border border-[#f0f1f4] dark:border-white/5">
            <h3 className="text-2xl font-black mb-2">No published programs yet</h3>
            <p className="text-gray-500">Programs created and published in the Admin dashboard will appear here automatically.</p>
          </div>
        )}

        {!loading && filteredServices.map((svc) => {
          const badge = formatEventBadge(svc.date);
          return (
            <div key={svc.id} className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-[#f0f1f4] dark:border-white/5">
              <div className="aspect-video relative overflow-hidden">
                {svc.flyer_image_url ? (
                  <img src={svc.flyer_image_url} alt={svc.title} className="w-full h-full object-cover" loading="lazy" />
                ) : (
                  <img src={PROGRAM_IMAGE_PLACEHOLDER} alt="Program placeholder" className="w-full h-full object-cover" loading="lazy" />
                )}
                <div className="absolute top-4 left-4 bg-white text-primary text-[10px] font-black uppercase px-2 py-1 rounded-lg shadow-lg">
                  {svc.program_type === 'service' ? svc.service_day || 'Service' : svc.program_type.replace('_', ' ')}
                </div>
                <div className="absolute top-4 right-4 bg-primary text-white text-xs font-black px-2 py-1 rounded-lg shadow-lg">
                  {badge.month} {badge.day}
                </div>
              </div>
              <div className="p-8 space-y-4">
                <h3 className="text-2xl font-black">{svc.title}</h3>
                <p className="text-gray-500 text-sm">{svc.description || 'Join us for worship, prayer, and spiritual growth.'}</p>
                <div className="space-y-2 pt-2">
                  <div className="flex items-center gap-2 text-gray-500">
                    <span className="material-symbols-outlined text-primary">schedule</span>
                    <span className="text-sm font-bold">{formatProgramTime(svc.start_time, svc.end_time)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-500">
                    <span className="material-symbols-outlined text-primary">location_on</span>
                    <span className="text-sm">{svc.location || 'Location TBA'}</span>
                  </div>
                </div>
                <button type="button" onClick={() => openProgramDetails(svc.id)} className="block w-full text-center py-3 bg-primary/5 text-primary border border-primary/20 rounded-xl font-bold hover:bg-primary hover:text-white transition-all">
                  View Details
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {selectedProgram && (
        <div className="fixed inset-0 z-[70] bg-black/55 backdrop-blur-sm flex items-center justify-center p-4" onClick={closeProgramDetails}>
          <div className="w-full max-w-3xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-700 overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="relative h-64 bg-slate-100 dark:bg-slate-800">
              <img
                src={selectedProgram.flyer_image_url || PROGRAM_IMAGE_PLACEHOLDER}
                alt={selectedProgram.title}
                className="w-full h-full object-cover"
              />
              <button type="button" onClick={closeProgramDetails} className="absolute top-4 right-4 bg-white/90 text-slate-800 rounded-full px-3 py-1 text-sm font-bold">Close</button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-primary">{selectedProgram.program_type.replace('_', ' ')}</p>
              <h3 className="text-3xl font-black">{selectedProgram.title}</h3>
              <p className="text-gray-600 dark:text-gray-300">{selectedProgram.description}</p>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div><span className="font-black">Date:</span> {selectedProgram.date}</div>
                <div><span className="font-black">Time:</span> {formatProgramTime(selectedProgram.start_time, selectedProgram.end_time)}</div>
                <div><span className="font-black">Location:</span> {selectedProgram.location || 'Location TBA'}</div>
                <div><span className="font-black">Type:</span> {selectedProgram.program_type.replace('_', ' ')}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-6 text-center space-y-6">
        <h2 className="text-4xl font-black">Ready to Join Us?</h2>
        <p className="text-gray-500 max-w-3xl mx-auto text-lg">
          Whether you're a first-time visitor or returning member, we'd love to see you at one of our services. Join us as we grow in faith and fellowship.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <a href="https://www.google.com/maps/search/?api=1&query=Abesim+Sunyani+Bono+Region+Ghana" target="_blank" rel="noreferrer" className="bg-primary text-white px-10 py-4 rounded-xl font-bold shadow-lg hover:scale-105 transition-all">
            Get Directions
          </a>
          <Link to="/contact" className="border border-primary/30 px-10 py-4 rounded-xl font-bold hover:bg-primary/5 transition-all">
            Contact Us
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Services;
