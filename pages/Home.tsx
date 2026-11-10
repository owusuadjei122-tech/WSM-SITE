
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SERMONS } from '../constants';
import { rawChurchData } from '../data';
import { ProgramRow } from '../types';
import { fetchHomepageFeaturedUpcomingPrograms, formatEventBadge, formatProgramTime, PROGRAM_IMAGE_PLACEHOLDER } from '../lib/events';
import { isSupabaseConfigured } from '../lib/supabase';

const Home: React.FC = () => {
  const [upcomingEvents, setUpcomingEvents] = useState<ProgramRow[]>([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [serviceCardsVisible, setServiceCardsVisible] = useState(false);
  const serviceCardsRef = useRef<HTMLDivElement | null>(null);
  const latestSermon = SERMONS[0];

  const latestSermonUrl =
    latestSermon?.url ||
    (latestSermon?.videoId ? `https://www.youtube.com/watch?v=${latestSermon.videoId}` : '/sermons');

  const latestTranscriptUrl =
    latestSermonUrl.includes('youtu')
      ? `${latestSermonUrl}${latestSermonUrl.includes('?') ? '&' : '?'}cc_load_policy=1`
      : latestSermonUrl;

  useEffect(() => {
    let mounted = true;

    const loadEvents = async () => {
      try {
        if (!isSupabaseConfigured) {
          if (mounted) setUpcomingEvents([]);
          return;
        }

        const data = await fetchHomepageFeaturedUpcomingPrograms(3);
        if (mounted) setUpcomingEvents(data);
      } catch {
        if (mounted) setUpcomingEvents([]);
      } finally {
        if (mounted) setEventsLoading(false);
      }
    };

    loadEvents();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setServiceCardsVisible(true);
          }
        });
      },
      { threshold: 0.2, rootMargin: '0px 0px -60px 0px' }
    );

    if (serviceCardsRef.current) observer.observe(serviceCardsRef.current);

    return () => observer.disconnect();
  }, []);

  return (
    <div className="space-y-0">
      <style>{`
        @keyframes heroZoom {
          from { transform: scale(1.03); }
          to { transform: scale(1.1); }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes heroGlassFloat {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-12px); }
          100% { transform: translateY(0px); }
        }
        .hero-zoom {
          animation: heroZoom 18s ease-out forwards;
          will-change: transform;
        }
        .hero-glass {
          animation: heroGlassFloat 5.5s ease-in-out infinite;
        }
        .fade-up-1 { animation: fadeUp .8s ease-out both; }
        .fade-up-2 { animation: fadeUp .9s ease-out .15s both; }
        .fade-up-3 { animation: fadeUp .9s ease-out .3s both; }
        .service-card {
          border: 1px solid rgba(148, 163, 184, 0.2);
          transition: transform .35s ease, box-shadow .35s ease, border-color .35s ease, opacity .55s ease;
        }
        .service-card:hover {
          transform: translateY(-5px);
          border-color: rgba(59, 130, 246, 0.28);
          box-shadow: 0 18px 34px rgba(15, 23, 42, 0.10);
        }
        .service-card-hidden {
          opacity: 0;
          transform: translateY(22px);
        }
        .service-card-visible {
          opacity: 1;
          transform: translateY(0);
        }
      `}</style>
      {/* Hero Section */}
      <section className="pt-20 md:pt-28 pb-0 md:pb-8">
        <div className="relative w-full md:max-w-7xl md:mx-auto min-h-screen md:min-h-[calc(100svh-9rem)] rounded-none md:rounded-[34px] overflow-hidden flex items-center justify-center text-center">
          <div className="absolute inset-0 bg-black/55 z-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/20 to-black/25 z-10" />
          <img 
            src="/landing%20page%202.jpg"
            className="hero-zoom absolute inset-0 w-full h-full object-cover object-center md:object-[center_30%]"
            alt="Congregation worshipping" 
          />
          <div className="relative z-20 max-w-5xl px-4 sm:px-6 pt-10 md:pt-12">
            <div className="hero-glass rounded-[24px] md:rounded-[30px] bg-slate-900/8 backdrop-blur-[2px] border border-white/15 shadow-[0_18px_42px_rgba(9,23,66,0.22)] px-4 sm:px-6 py-8 md:px-10 md:py-12">
              <p className="fade-up-1 text-white/85 text-sm md:text-base tracking-[0.22em] uppercase font-semibold mb-5">
                Welcome to
              </p>
              <h1 className="fade-up-2 text-white text-3xl sm:text-5xl md:text-7xl lg:text-8xl font-black mb-6 leading-[1.05] md:leading-[0.98] font-serif">
                {rawChurchData.church?.name || 'Well of Salvation Ministries'}
              </h1>
              <p className="fade-up-2 text-white/90 text-base sm:text-lg md:text-2xl font-medium mb-8 md:mb-12 max-w-3xl mx-auto leading-relaxed">
                {rawChurchData.church?.tagline || rawChurchData.church?.slogan}
              </p>
              <div className="fade-up-3 flex flex-col sm:flex-row flex-wrap justify-center gap-3 sm:gap-4">
                <Link to="/visit" className="w-full sm:w-auto bg-gradient-to-r from-primary to-indigo-500 text-white px-8 py-4 rounded-2xl font-bold shadow-xl shadow-primary/30 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(43,104,238,0.45)] transition-all duration-300">
                  Join Us This Sunday
                </Link>
                <Link to="/sermons" className="w-full sm:w-auto bg-white/10 backdrop-blur-md border border-white/30 text-white px-8 py-4 rounded-2xl font-semibold hover:-translate-y-0.5 hover:bg-white/20 transition-all duration-300">
                  Watch Sermons
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Service Times */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div ref={serviceCardsRef} className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { label: 'Primary Service', time: 'SUNDAY 8 AM', icon: 'schedule', color: 'border-primary' },
            { label: 'Mid-week', time: 'Tuesday, 7PM', icon: 'bolt', color: 'border-accent-gold' },
            { label: 'Prophetic service', time: 'Friday 5pm', icon: 'auto_awesome', color: 'border-primary' }
          ].map((item, idx) => (
            <div
              key={idx}
              className={`service-card bg-white/90 dark:bg-slate-900/90 p-6 md:p-7 rounded-3xl shadow-sm ${serviceCardsVisible ? 'service-card-visible' : 'service-card-hidden'}`}
              style={{ transitionDelay: `${idx * 110}ms` }}
            >
              <div className="mb-4 inline-flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <span className="material-symbols-outlined">{item.icon}</span>
              </div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500 mb-2">{item.label}</p>
              <p className="text-2xl font-black leading-tight">{item.time}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Our Vision */}
      <section className="bg-white dark:bg-slate-900/50 py-20">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row gap-16 items-center">
          <div className="flex-1 space-y-6">
            <span className="bg-primary/10 text-primary px-3 py-1 rounded text-xs font-bold uppercase tracking-widest">Our Vision</span>
            <h2 className="text-4xl font-black leading-tight">
              Empowering lives through the <span className="text-primary">uncompromising Word</span> of God.
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-lg">
              At Well of Salvation, we believe in the transformative power of faith. Our mission is to bring healing to the brokenhearted, hope to the hopeless, and salvation to the lost.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4">
              {[
                { title: 'Faith', desc: 'Grounded in scriptural truth.', icon: 'church' },
                { title: 'Community', desc: 'A family for every season.', icon: 'groups' },
                { title: 'Service', desc: 'Making a tangible impact.', icon: 'volunteer_activism' }
              ].map((pill, idx) => (
                <div key={idx} className="space-y-2 group">
                  <div className="size-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                    <span className="material-symbols-outlined">{pill.icon}</span>
                  </div>
                  <h4 className="font-bold">{pill.title}</h4>
                  <p className="text-xs text-gray-500">{pill.desc}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="flex-1">
            <img 
              src="/assets/images/year%20theme.jpg"
              className="rounded-3xl shadow-2xl border-8 border-white dark:border-slate-800" 
              alt="Year theme image" 
            />
          </div>
        </div>
      </section>

      {/* Latest Sermon Preview */}
      <section className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-black">Latest Sermon</h2>
          <Link to="/sermons" className="text-primary font-bold flex items-center gap-2 hover:underline">
            Browse Archive <span className="material-symbols-outlined">arrow_forward</span>
          </Link>
        </div>
        <div className="grid lg:grid-cols-2 gap-8 items-center bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-sm">
          <div className="relative group aspect-video bg-black overflow-hidden">
            {latestSermon?.videoId ? (
              <iframe title={latestSermon.title} src={`https://www.youtube.com/embed/${latestSermon.videoId}`} className="w-full h-full" frameBorder={0} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
            ) : (
              <img 
                src={latestSermon?.image || '/assets/images/services.jpg'} 
                className="w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform" 
                alt="Sermon thumbnail" 
              />
            )}
          </div>
          <div className="p-10 space-y-4">
            <span className="text-accent-gold text-xs font-bold uppercase tracking-widest">Series: {latestSermon?.series || 'Latest Uploads'}</span>
            <h3 className="text-3xl font-bold">{latestSermon?.title || 'Latest message coming soon'}</h3>
            <p className="text-gray-500 line-clamp-3">
              Join us as we explore the profound depths of spiritual favor and how grace transforms our daily walk with God.
            </p>
            <div className="flex items-center gap-4">
              <div className="size-12 rounded-full bg-slate-200" style={{ backgroundImage: `url(https://picsum.photos/seed/pastor/100)`, backgroundSize: 'cover' }} />
              <div>
                <p className="font-bold">{latestSermon?.speaker || 'Well of Salvation Ministries'}</p>
                <p className="text-xs text-gray-400">Lead Pastor</p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-4">
              <a
                href={latestSermonUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 bg-primary text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:-translate-y-0.5 transition-transform"
              >
                <span className="material-symbols-outlined">headphones</span> Listen
              </a>
              <a
                href={latestTranscriptUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 border border-primary text-primary font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-primary/5 transition-colors"
              >
                <span className="material-symbols-outlined">description</span> Transcript
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Events Quick Grid */}
      <section className="bg-gray-100 dark:bg-slate-900/50 py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-black mb-4">Upcoming Events</h2>
            <p className="text-gray-500 max-w-2xl mx-auto">Mark your calendars for these special moments of fellowship and spiritual growth across Ghana.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {eventsLoading && Array.from({ length: 3 }).map((_, idx) => (
              <div key={`event-skeleton-${idx}`} className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm border border-slate-100 dark:border-slate-800 animate-pulse">
                <div className="h-48 bg-slate-200 dark:bg-slate-800" />
                <div className="p-6 space-y-4">
                  <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded" />
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-4/5" />
                  <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-xl" />
                </div>
              </div>
            ))}

            {!eventsLoading && upcomingEvents.length === 0 && (
              <div className="md:col-span-3 bg-white dark:bg-slate-900 rounded-2xl p-10 text-center border border-slate-100 dark:border-slate-800">
                <h3 className="text-2xl font-black mb-2">No Upcoming Events Yet</h3>
                <p className="text-gray-500">Featured + published programs with a today/future date will appear here automatically.</p>
              </div>
            )}

            {!eventsLoading && upcomingEvents.map(event => {
              const badge = formatEventBadge(event.date);
              return (
                <div key={event.id} className={`bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all border ${event.is_featured ? 'border-accent-gold ring-1 ring-accent-gold/40' : 'border-slate-100 dark:border-slate-800'}`}>
                  <div className="h-48 relative overflow-hidden">
                    {event.flyer_image_url ? (
                      <img src={event.flyer_image_url} className="w-full h-full object-cover" alt={event.title} loading="lazy" />
                    ) : (
                      <img src={PROGRAM_IMAGE_PLACEHOLDER} className="w-full h-full object-cover" alt="Program placeholder" loading="lazy" />
                    )}
                    <div className="absolute top-4 left-4 bg-white dark:bg-slate-900 p-2 rounded-xl text-center min-w-[50px] shadow-lg">
                      <p className="text-[10px] font-bold text-gray-500 uppercase">{badge.month}</p>
                      <p className="text-xl font-black text-primary leading-none">{badge.day}</p>
                    </div>
                    {event.is_featured && (
                      <div className="absolute top-4 right-4 bg-accent-gold text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">
                        Featured
                      </div>
                    )}
                  </div>
                  <div className="p-6 space-y-4">
                    <h3 className="text-xl font-bold">{event.title}</h3>
                    <p className="text-xs font-bold uppercase text-primary/80 tracking-wider">{event.program_type.replace('_', ' ')}</p>
                    <div className="flex items-center gap-2 text-gray-500 text-sm">
                      <span className="material-symbols-outlined text-sm">location_on</span>
                      {event.location || 'Location TBA'}
                    </div>
                    <div className="flex items-center gap-2 text-gray-500 text-sm">
                      <span className="material-symbols-outlined text-sm">schedule</span>
                      {formatProgramTime(event.start_time, event.end_time)}
                    </div>
                    <Link
                      to={`/services?program=${event.id}`}
                      className="block w-full text-center py-2 text-primary font-bold border border-primary/20 rounded-xl hover:bg-primary hover:text-white transition-all"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-6 pb-20">
        <div className="bg-primary rounded-[32px] p-12 md:p-20 text-center text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-accent-gold opacity-10 pointer-events-none" />
          <div className="relative z-10">
            <h2 className="text-4xl md:text-5xl font-black mb-6">Be Part of Our Story</h2>
            <p className="text-xl text-white/80 max-w-2xl mx-auto mb-10">
              Whether you're looking for a spiritual home or just passing through, there's a place for you at Well of Salvation Ministries.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/plan-your-visit" className="bg-white text-primary px-10 py-4 rounded-xl font-bold hover:scale-105 transition-transform">
                Plan Your Visit
              </Link>
              <Link to="/contact" className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-10 py-4 rounded-xl font-bold hover:bg-white/20 transition-all">
                Get in Touch
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
