import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SERMONS } from '../constants';
import { rawChurchData } from '../data';
import { ProgramRow } from '../types';
import { fetchHomepageFeaturedUpcomingPrograms, formatEventBadge, formatProgramTime, PROGRAM_IMAGE_PLACEHOLDER } from '../lib/events';
import { isSupabaseConfigured } from '../lib/supabase';

const Home: React.FC = () => {
  const [upcomingEvents, setUpcomingEvents] = useState<ProgramRow[]>([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const latestSermon = SERMONS[0];
  const latestSermonUrl = latestSermon?.url || (latestSermon?.videoId ? `https://www.youtube.com/watch?v=${latestSermon.videoId}` : '/sermons');

  useEffect(() => {
    let mounted = true;
    const loadEvents = async () => {
      try {
        if (!isSupabaseConfigured) return;
        const data = await fetchHomepageFeaturedUpcomingPrograms(3);
        if (mounted) setUpcomingEvents(data);
      } catch {
        if (mounted) setUpcomingEvents([]);
      } finally {
        if (mounted) setEventsLoading(false);
      }
    };
    loadEvents();
    return () => { mounted = false; };
  }, []);

  const invitations = [
    { title: 'Attend a service', image: '/assets/images/figma-invite-attend.png', to: '/visit', cta: 'Plan your visit' },
    { title: 'Watch live', image: '/assets/images/figma-invite-live.png', to: '/sermons', cta: 'Watch now' },
    { title: 'Join a group', image: '/assets/images/figma-invite-group.png', to: '/connect', cta: 'Get connected' },
  ];

  const eventStories = upcomingEvents.slice(0, 2).map((event, index) => ({
        id: event.id,
        title: event.title,
        date: event.date,
        description: event.description || `Join us at ${event.location || 'Well of Salvation Ministries'} for a time of worship and fellowship.`,
        image: event.flyer_image_url || (index === 0 ? '/assets/images/figma-event-baptism.png' : '/assets/images/figma-event-christmas.png'),
        secondaryImage: index === 0 ? '/assets/images/figma-event-baptism-detail.png' : '/assets/images/figma-event-keyboard.png',
        to: `/services?program=${event.id}`,
      }));

  return (
    <div className="wsm-home overflow-hidden bg-white text-slate-950">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fugaz+One&family=Manrope:wght@400;500;600;700;800&family=Montserrat:wght@400;500;600;700;800&display=swap');
        .wsm-home { font-family: 'Montserrat', sans-serif; }
        .wsm-display { font-family: 'Manrope', sans-serif; }
        .wsm-fugaz { font-family: 'Fugaz One', sans-serif; }
        .wsm-hero-title { font-family: 'Fugaz One', sans-serif; }
        .wsm-hero-photo { animation: wsmHeroZoom 24s ease-out both; }
        @keyframes wsmHeroZoom { from { transform: scale(1.02) } to { transform: scale(1.1) } }
        @keyframes wsmGlobeSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes wsmPhotoScroll { from { transform: translateY(0); } to { transform: translateY(-50%); } }
        @keyframes wsmGalleryLeft { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        @keyframes wsmGalleryRight { from { transform: translateX(-50%); } to { transform: translateX(0); } }
        .wsm-globe { animation: wsmGlobeSpin 70s linear infinite; transform-origin: center; }
        .wsm-photo-scroll { animation: wsmPhotoScroll 24s linear infinite; }
        .wsm-photo-column:hover .wsm-photo-scroll { animation-play-state: paused; }
        .wsm-gallery-track { display: flex; width: max-content; animation: wsmGalleryLeft 42s linear infinite; }
        .wsm-gallery-track-reverse { animation-name: wsmGalleryRight; animation-duration: 48s; }
        .wsm-gallery-marquee:hover .wsm-gallery-track { animation-play-state: paused; }
        .wsm-invite-card { flex: 1 1 0; transition: flex .55s cubic-bezier(.2,.8,.2,1), filter .55s; }
        .wsm-invite-card:first-child { flex-grow: 1.85; }
        .wsm-invite-row:hover .wsm-invite-card { flex-grow: .78; filter: saturate(.78); }
        .wsm-invite-row .wsm-invite-card:hover { flex-grow: 1.85; filter: saturate(1.12); }
        .wsm-event-images { display: flex; min-width: 0; gap: 1rem; }
        .wsm-event-image { min-width: 0; flex: 1 1 0; transition: flex .5s cubic-bezier(.2,.8,.2,1); }
        .wsm-event-image:first-child { flex-grow: 2.4; }
        .wsm-event-images:hover .wsm-event-image { flex-grow: .78; }
        .wsm-event-images .wsm-event-image:hover { flex-grow: 2.4; }
        @media (max-width: 767px) {
          .wsm-invite-row { overflow-x: auto; scroll-snap-type: x mandatory; padding: 0 1.5rem 1rem; margin-left: -1.5rem; margin-right: -1.5rem; scrollbar-width: none; }
          .wsm-invite-row::-webkit-scrollbar, .wsm-gallery-row::-webkit-scrollbar { display: none; }
          .wsm-invite-card { flex: 0 0 78vw; scroll-snap-align: center; }
          .wsm-invite-card:first-child, .wsm-invite-row:hover .wsm-invite-card, .wsm-invite-row .wsm-invite-card:hover { flex-grow: 1; }
          .wsm-event-image:first-child, .wsm-event-images:hover .wsm-event-image, .wsm-event-images .wsm-event-image:hover { flex-grow: 1; }
          .wsm-gallery-card { width: min(70vw, 340px); }
          .wsm-photo-scroll { animation-duration: 30s; }
        }
        @media (prefers-reduced-motion: reduce) {
          .wsm-hero-photo, .wsm-globe, .wsm-photo-scroll, .wsm-gallery-track, .wsm-gallery-track-reverse { animation: none; }
          .wsm-invite-card, .wsm-event-card { transition: none; }
        }
      `}</style>

      <section className="relative min-h-[640px] h-[min(842px,100svh)] max-h-[980px] flex items-end bg-slate-950 text-white">
        <img src="/assets/images/figma-hero.png" alt="Worship service at Well of Salvation Ministries" className="wsm-hero-photo absolute inset-0 h-full w-full object-cover object-[52%_40%]" />
        <div className="absolute inset-0 bg-black/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/20 via-transparent to-transparent" />
        <div className="relative z-10 w-full px-6 pb-20 md:px-[16.9vw] md:pb-[100px]">
          <div className="max-w-[1077px]">
            <p className="mb-4 text-[11px] font-bold uppercase tracking-[.65em] text-white/90 md:text-sm">Welcome to</p>
            <h1 className="wsm-hero-title max-w-[1077px] text-[clamp(3rem,6.95vw,100px)] leading-[.98] tracking-[-.045em]">
              Well Of Salvation<br />Ministries
            </h1>
            <p className="mt-3 text-sm font-medium tracking-[.12em] text-white/90 md:mt-3 md:text-[25px] md:tracking-[.11em]">Where the stream of Jesus flows</p>
            <Link to="/about" className="mt-6 inline-flex h-[60px] min-w-[217px] items-center justify-center rounded-full border border-white/20 bg-black/25 px-7 text-base font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-slate-950 md:text-2xl">Learn more</Link>
          </div>
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-gradient-to-b from-white via-[#f5f7fa] to-[#a8bddc] py-20 md:py-24">
        <img src="/assets/images/welcome-globe.png" alt="" aria-hidden="true" className="wsm-globe pointer-events-none absolute -right-12 top-4 -z-10 w-[430px] max-w-[78vw] opacity-55 md:right-[8%] md:top-0 md:w-[500px]" />
        <div className="mx-auto max-w-5xl px-6">
          <p className="mx-auto max-w-2xl text-center text-lg font-semibold leading-snug tracking-[-.035em] md:text-2xl">Jesus said, “I have come that they may have life and that they may have it more abundantly.”</p>
          <p className="mx-auto mt-2 max-w-2xl text-center text-sm text-slate-500">John 10:10</p>
          <div className="wsm-invite-row mx-auto mt-8 flex max-w-4xl items-stretch gap-3 md:gap-4">
            {invitations.map((item, index) => (
              <Link key={item.title} to={item.to} className={`wsm-invite-card group relative isolate flex h-60 min-w-0 items-end overflow-hidden rounded-2xl bg-slate-900 shadow-lg md:h-64 ${index === 1 ? 'md:mt-0' : ''}`}>
                <img src={item.image} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                <div className="p-2 text-white md:p-5">
                  <h3 className="whitespace-nowrap text-base font-bold leading-tight md:text-lg">{item.title}</h3>
                  <span className="mt-2 inline-flex rounded-full border border-white/30 bg-black/20 px-3 py-1.5 text-xs font-semibold md:text-xs">{item.cta}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-[#dedede] bg-[url('/assets/images/figma-about-background.png')] bg-cover bg-center px-5 py-16 md:flex md:min-h-[650px] md:items-center md:px-8 md:py-24">
        <div className="absolute inset-0 -z-10 bg-white/20" />
        <div className="relative mx-auto grid w-full max-w-[1068px] gap-8 overflow-hidden rounded-2xl border border-indigo-400/70 bg-[#46577f]/95 p-6 text-white shadow-xl md:min-h-[402px] md:grid-cols-[1fr_1.05fr] md:items-center md:p-10">
          <div className="absolute inset-0 -z-0 bg-gradient-to-r from-blue-500/20 via-transparent to-transparent" />
          <div className="relative z-10 max-w-md">
            <p className="text-xs font-bold uppercase tracking-[.25em] text-white/60">Our story</p>
            <h2 className="wsm-fugaz mt-2 text-3xl tracking-tight md:text-[40px]">About us</h2>
            <p className="mt-3 text-sm leading-relaxed text-white/80 md:text-base">At Well of Salvation, we believe in the transformative power of faith. Our mission is to bring healing to the brokenhearted, hope to the hopeless, and salvation to the lost.</p>
            <Link to="/about" className="mt-5 inline-flex rounded-full bg-[#bd4d4b] px-5 py-2 text-sm font-bold text-white transition hover:bg-[#a53e3d]">Learn more</Link>
          </div>
          <div className="relative z-10 grid h-56 grid-cols-2 gap-2 overflow-hidden rounded-xl md:h-[348px]">
            {[
              [
                { src: '/assets/images/figma-about-worship-1.png', size: 'md:h-[102px]' },
                { src: '/assets/images/figma-about-worship-2.png', size: 'md:h-[214px]' },
                { src: '/assets/images/figma-about-worship-3.png', size: 'md:h-[44px]' },
              ],
              [
                { src: '/assets/images/figma-event-christmas.png', size: 'md:h-[127px]' },
                { src: '/assets/images/figma-event-keyboard.png', size: 'md:h-[213px]' },
                { src: '/assets/images/figma-invite-group.png', size: 'md:h-[44px]' },
              ],
            ].map((column, columnIndex) => (
              <div key={columnIndex} className="wsm-photo-column relative overflow-hidden rounded-xl">
                <div className={`wsm-photo-scroll flex flex-col gap-2 ${columnIndex === 1 ? '[animation-direction:reverse]' : ''}`}>
                  {[...column, ...column].map((item, imageIndex) => <img key={`${item.src}-${imageIndex}`} src={item.src} alt="Well of Salvation community" className={`h-32 w-full shrink-0 rounded-xl object-cover ${item.size}`} />)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative isolate overflow-hidden px-5 py-16 md:px-8 md:py-20">
        <div className="relative mx-auto grid max-w-[1200px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-lg md:grid-cols-2 md:items-center md:gap-10 md:p-10">
          <div className="relative z-10">
            <p className="wsm-fugaz mb-4 text-2xl md:text-[30px]">Latest Sermon</p>
            <div className="aspect-[449/301] overflow-hidden rounded-xl bg-slate-100">
              {latestSermon?.videoId ? <iframe title={latestSermon.title} src={`https://www.youtube.com/embed/${latestSermon.videoId}`} className="h-full w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen /> : <img src="/assets/images/sermon-congregation.jpg" alt="Latest sermon" className="h-full w-full object-cover" />}
            </div>
          </div>
          <div className="relative z-10 py-2 md:py-0">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-700 md:text-base">Series: Latest uploads</p>
            <h2 className="mt-3 text-2xl font-extrabold leading-[1.12] tracking-tight md:text-[2.25rem]">{latestSermon?.title || 'A message for your week'}</h2>
            <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-slate-500 md:text-lg">Join us as we explore the profound depths of spiritual favor and how grace transforms our daily walk with God.</p>
            <div className="mt-5 flex items-center gap-3">
              <img src="/assets/images/figma-logo-avatar.png" alt="" className="h-11 w-11 rounded-full object-cover" />
              <span className="text-base font-bold md:text-lg">Bishop Collins Nyarko</span>
            </div>
            <a href={latestSermonUrl} target="_blank" rel="noreferrer" className="mt-6 inline-flex rounded-full bg-[#343d91] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#242b70]">Watch now</a>
          </div>
        </div>
      </section>

      <section className="overflow-hidden py-12 md:py-16" aria-labelledby="recent-gallery-heading">
        <div className="mx-auto mb-6 max-w-5xl px-5 md:mb-8 md:px-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.22em] text-slate-500">Life at WSM</p>
              <h2 id="recent-gallery-heading" className="wsm-fugaz mt-2 text-3xl leading-tight tracking-[-.04em] text-slate-900 md:text-[40px]">Recent Gallery</h2>
            </div>
        </div>
        {[
          [
              { src: '/assets/images/worship-singer.jpg', alt: 'A worship leader singing during service' },
              { src: '/assets/images/figma-gallery-02.jpeg', alt: 'Choir members singing together' },
              { src: '/assets/images/baptism.jpg', alt: 'A baptism service at WSM' },
          ],
          [
              { src: '/assets/images/worship-choir.jpg', alt: 'Church members singing from hymn sheets' },
              { src: '/assets/images/figma-gallery-05.jpeg', alt: 'Congregation gathered for worship' },
              { src: '/assets/images/church-community.jpg', alt: 'Church community sharing a service' },
          ],
        ].map((row, rowIndex) => (
          <div key={rowIndex} className="wsm-gallery-marquee mb-4 overflow-hidden md:mb-5">
            <div className={`wsm-gallery-track gap-4 md:gap-5 ${rowIndex === 1 ? 'wsm-gallery-track-reverse' : ''}`}>
              {[...row, ...row].map((photo, photoIndex) => (
                <figure key={`${photo.src}-${photoIndex}`} className="wsm-gallery-card h-[clamp(140px,20vw,250px)] shrink-0 overflow-hidden rounded-2xl">
                  <img src={photo.src} alt={photo.alt} loading={photoIndex < 3 ? 'eager' : 'lazy'} className="h-full w-full object-cover" />
                </figure>
              ))}
            </div>
          </div>
        ))}
        <div className="mt-7 text-center"><a href="https://web.facebook.com/wellofsalvationministries" target="_blank" rel="noreferrer" className="inline-flex rounded-full border border-indigo-900 px-6 py-2.5 text-sm font-semibold text-indigo-900 transition hover:bg-indigo-900 hover:text-white">View More</a></div>
      </section>

      <section className="px-5 pb-16 pt-4 md:px-8 md:pb-20 md:pt-8">
        <div className="mx-auto max-w-5xl">
          <div className="mb-10 flex flex-col justify-between gap-4 md:mb-14 md:flex-row md:items-end">
            <h2 className="wsm-fugaz max-w-sm text-4xl leading-[.95] tracking-[-.055em] text-[#806767] md:text-[64px]">Upcoming<br />Events</h2>
            <p className="max-w-xs text-sm leading-snug text-slate-600">Mark your calendars for these special moments of fellowship and spiritual growth across Ghana.</p>
          </div>
          {eventsLoading ? (
            <div className="space-y-16"><div className="h-80 animate-pulse rounded-2xl bg-slate-100" /><div className="h-80 animate-pulse rounded-2xl bg-slate-100" /></div>
          ) : eventStories.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-10 text-center">
              <p className="text-base font-semibold text-slate-800">No upcoming events are available right now.</p>
              <p className="mt-2 text-sm text-slate-600">New events will appear here after they are published.</p>
            </div>
          ) : (
          <div className="space-y-14 md:space-y-20">
              {eventStories.map((event, index) => {
                const liveEvent = upcomingEvents[index];
                const badge = liveEvent ? formatEventBadge(liveEvent.date) : null;
                const eventDate = badge ? `${badge.month} ${badge.day}${liveEvent?.start_time ? ` · ${formatProgramTime(liveEvent.start_time, liveEvent.end_time)}` : ''}` : event.date;
                const reverse = index === 1;
                return (
                  <article key={event.id} className={`grid items-center gap-8 md:gap-10 ${reverse ? 'md:grid-cols-[.9fr_2.1fr]' : 'md:grid-cols-[2.1fr_.9fr]'}`}>
                    <div className={`wsm-event-images h-64 md:h-[360px] ${reverse ? 'md:order-2' : ''}`}>
                      <img src={event.image || PROGRAM_IMAGE_PLACEHOLDER} alt={`${event.title} at Well of Salvation Ministries`} className="wsm-event-image h-full rounded-2xl object-cover" />
                      <img src={event.secondaryImage} alt="More moments from the church community" className="wsm-event-image h-full rounded-2xl object-cover" />
                    </div>
                    <div className={`flex flex-col justify-center ${reverse ? 'md:order-1' : ''}`}>
                      {eventDate && <p className="text-xs font-semibold text-slate-500 md:text-sm">{eventDate}</p>}
                      <h3 className="mt-2 text-3xl font-semibold leading-[1.02] tracking-[-.055em] md:text-[48px]">{event.title}</h3>
                      <p className="mt-4 text-base leading-relaxed text-slate-800 md:text-lg">{event.description}</p>
                      <Link to={event.to} className={`mt-5 inline-flex w-fit rounded-full px-5 py-2.5 text-sm font-semibold transition ${reverse ? 'border border-indigo-300 text-indigo-900 hover:bg-indigo-900 hover:text-white' : 'bg-[#766ea9] text-white hover:bg-[#5f568e]'}`}>Read More</Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
          {!eventsLoading && upcomingEvents.length > 2 && <div className="mt-10 text-center"><Link to="/events" className="rounded-full border border-slate-300 px-6 py-3 text-sm font-bold transition hover:border-slate-900">See all events</Link></div>}
        </div>
      </section>

      <div className="sr-only">{rawChurchData.church?.name}</div>
    </div>
  );
};

export default Home;
