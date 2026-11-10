import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

type MembershipForm = {
  name: string;
  contact: string;
  notes: string;
};

type VolunteerForm = {
  name: string;
  contact: string;
  area: string;
};

const JoinUs: React.FC = () => {
  const [membership, setMembership] = useState<MembershipForm>({ name: '', contact: '', notes: '' });
  const [volunteer, setVolunteer] = useState<VolunteerForm>({ name: '', contact: '', area: '' });
  const [memberSuccess, setMemberSuccess] = useState(false);
  const [volunteerSuccess, setVolunteerSuccess] = useState(false);
  const [cardsVisible, setCardsVisible] = useState(false);
  const [cardsTitleVisible, setCardsTitleVisible] = useState(false);
  const cardsSectionRef = useRef<HTMLDivElement | null>(null);
  const cardsTitleRef = useRef<HTMLHeadingElement | null>(null);

  const ministries = useMemo(
    () => [
      'Prayer & Intercession',
      'Worship Team',
      'Media & Technical',
      'Ushering & Hospitality',
      'Youth Mentorship',
    ],
    []
  );

  const submitMembership = async (e: React.FormEvent) => {
    e.preventDefault();
    await new Promise((r) => setTimeout(r, 400));
    setMemberSuccess(true);
    setMembership({ name: '', contact: '', notes: '' });
  };

  const submitVolunteer = async (e: React.FormEvent) => {
    e.preventDefault();
    await new Promise((r) => setTimeout(r, 400));
    setVolunteerSuccess(true);
    setVolunteer({ name: '', contact: '', area: '' });
  };

  useEffect(() => {
    const options = { threshold: 0.2, rootMargin: '0px 0px 120px 0px' };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.target === cardsSectionRef.current && entry.isIntersecting) {
          setCardsVisible(true);
        }
        if (entry.target === cardsTitleRef.current && entry.isIntersecting) {
          setCardsTitleVisible(true);
        }
      });
    }, options);

    if (cardsSectionRef.current) observer.observe(cardsSectionRef.current);
    if (cardsTitleRef.current) observer.observe(cardsTitleRef.current);

    return () => observer.disconnect();
  }, []);

  return (
    <div className="pb-20">
      <style>{`
        @keyframes heroFloat {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
          100% { transform: translateY(0px); }
        }
        @keyframes heroFadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .involve-card {
          cursor: default;
          transform: translateY(10px);
          transition: transform .35s ease, box-shadow .35s ease, border-color .35s ease, opacity .55s ease;
        }
        .involve-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 20px 35px rgba(15, 23, 42, 0.10);
          border-color: rgba(43,104,238,0.22);
          background-image: linear-gradient(120deg, rgba(43,104,238,0.03), rgba(43,104,238,0.08));
        }
        .involve-icon {
          transition: transform .35s ease, box-shadow .35s ease;
        }
        .involve-card:hover .involve-icon {
          transform: scale(1.06);
          box-shadow: 0 10px 24px rgba(43,104,238,0.25);
        }
        .fade-up-hidden {
          opacity: 0;
          transform: translateY(22px);
        }
        .fade-up-visible {
          opacity: 1;
          transform: translateY(0);
          transition: opacity .6s ease, transform .6s ease;
        }
        .join-hero-fade {
          animation: heroFadeUp .85s ease both;
        }
        .join-hero-glass {
          animation: heroFloat 8s ease-in-out infinite;
        }
      `}</style>
      <section className="px-6 pt-28 pb-10">
        <div className="relative max-w-7xl mx-auto min-h-[clamp(430px,68vh,640px)] rounded-[34px] overflow-hidden flex items-center justify-center text-white">
          <img
            src="/assets/images/join.jpg"
            alt="Well of Salvation worship service"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#0f172a]/70 via-[#1e3a8a]/58 to-[#0b4f8a]/62" />
          <div className="absolute inset-0 pointer-events-none opacity-30 bg-[radial-gradient(circle_at_14%_22%,rgba(255,255,255,0.35),transparent_45%)]" />
          <div className="absolute inset-0 pointer-events-none opacity-25 bg-[radial-gradient(circle_at_84%_80%,rgba(12,29,84,0.55),transparent_50%)]" />
          <div className="absolute inset-0 pointer-events-none opacity-[0.07] mix-blend-soft-light bg-[url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22130%22 height=%22130%22 viewBox=%220 0 130 130%22%3E%3Cpath d=%22M0 65h130M65 0v130%22 stroke=%22white%22 stroke-opacity=%220.45%22 stroke-width=%220.7%22/%3E%3C/svg%3E')]" />

          <div className="join-hero-fade relative z-10 max-w-6xl mx-auto px-6">
            <div className="join-hero-glass mx-auto max-w-3xl text-center bg-slate-900/30 backdrop-blur-xl border border-white/25 rounded-[30px] shadow-[0_22px_55px_rgba(9,23,66,0.35)] px-6 py-10 md:px-10 md:py-12 space-y-4">
            <p className="text-[11px] tracking-[0.24em] uppercase font-bold text-white/80">Membership & Community</p>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black leading-tight">Join the Well of Salvation Family</h1>
            <p className="text-base md:text-lg text-white/90 max-w-2xl mx-auto">
              You are not meant to do life alone. Find your place to grow, serve, and belong in a Christ-centered community.
            </p>
          </div>
        </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-16">
        <h2
          ref={cardsTitleRef}
          className={`text-3xl md:text-4xl font-black mb-8 text-center ${cardsTitleVisible ? 'fade-up-visible' : 'fade-up-hidden'}`}
        >
          Ways to Get Involved
        </h2>
        <div ref={cardsSectionRef} className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              title: 'Attend a Service',
              desc: 'Take your first step and plan your first Sunday with us.',
              icon: 'church',
              helper: 'Join us this Sunday and experience worship with us.',
            },
            {
              title: 'Become a Member',
              desc: 'Find your spiritual home and walk in covenant community.',
              icon: 'badge',
              helper: 'Belong in a covenant community that supports your growth.',
            },
            {
              title: 'Join a Ministry',
              desc: 'Get connected in a ministry where your gifts can thrive.',
              icon: 'groups',
              helper: 'Discover meaningful areas where your calling can flourish.',
            },
            {
              title: 'Serve With Us',
              desc: 'Use your time and talent to impact lives for Christ.',
              icon: 'volunteer_activism',
              helper: 'Serve with love and help people encounter hope each week.',
            },
          ].map((card, idx) => (
            <article
              key={card.title}
              className={`involve-card bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm space-y-3 select-none ${cardsVisible ? 'fade-up-visible' : 'fade-up-hidden'}`}
              style={{ transitionDelay: `${idx * 90}ms` }}
              aria-label={card.title}
            >
              <div className="involve-icon size-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <span className="material-symbols-outlined">{card.icon}</span>
              </div>
              <h2 className="text-xl font-black">{card.title}</h2>
              <p className="text-sm text-gray-500">{card.desc}</p>
              <p className="text-xs font-medium text-slate-400 dark:text-slate-500">{card.helper}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="membership-form" className="max-w-7xl mx-auto px-6 py-6 scroll-mt-24">
        <div className="bg-gray-100 dark:bg-slate-900/40 rounded-3xl p-8 md:p-10 grid lg:grid-cols-2 gap-8">
          <div className="space-y-3">
            <h3 className="text-3xl font-black">Become a Member</h3>
            <p className="text-gray-600 dark:text-gray-300">
              We would love to walk with you in discipleship, accountability, and service.
            </p>
          </div>
          <form onSubmit={submitMembership} className="space-y-3">
            <input required placeholder="Name" className="w-full rounded-xl border-slate-300" value={membership.name} onChange={(e) => setMembership((p) => ({ ...p, name: e.target.value }))} />
            <input required placeholder="Phone / WhatsApp" className="w-full rounded-xl border-slate-300" value={membership.contact} onChange={(e) => setMembership((p) => ({ ...p, contact: e.target.value }))} />
            <textarea placeholder="Tell us briefly about you" className="w-full rounded-xl border-slate-300 min-h-24" value={membership.notes} onChange={(e) => setMembership((p) => ({ ...p, notes: e.target.value }))} />
            <button className="w-full py-3 rounded-xl bg-primary text-white font-bold">Submit Membership Interest</button>
            {memberSuccess && <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl p-2">Thank you! A leader will reach out to you shortly.</p>}
          </form>
        </div>
      </section>

      <section id="ministry-list" className="max-w-7xl mx-auto px-6 py-14 scroll-mt-24">
        <h3 className="text-3xl font-black mb-5">Join a Ministry</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ministries.map((ministry) => (
            <div key={ministry} className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-100 dark:border-slate-800 font-semibold">
              {ministry}
            </div>
          ))}
        </div>
      </section>

      <section id="volunteer-form" className="max-w-7xl mx-auto px-6 py-6 scroll-mt-24">
        <div className="bg-gray-100 dark:bg-slate-900/40 rounded-3xl p-8 md:p-10 grid lg:grid-cols-2 gap-8">
          <div className="space-y-3">
            <h3 className="text-3xl font-black">Serve With Us</h3>
            <p className="text-gray-600 dark:text-gray-300">
              Your availability and gifts can help us serve people better every week.
            </p>
          </div>
          <form onSubmit={submitVolunteer} className="space-y-3">
            <input required placeholder="Name" className="w-full rounded-xl border-slate-300" value={volunteer.name} onChange={(e) => setVolunteer((p) => ({ ...p, name: e.target.value }))} />
            <input required placeholder="Phone / WhatsApp" className="w-full rounded-xl border-slate-300" value={volunteer.contact} onChange={(e) => setVolunteer((p) => ({ ...p, contact: e.target.value }))} />
            <input placeholder="Area of interest (e.g. Media, Ushering)" className="w-full rounded-xl border-slate-300" value={volunteer.area} onChange={(e) => setVolunteer((p) => ({ ...p, area: e.target.value }))} />
            <button className="w-full py-3 rounded-xl bg-primary text-white font-bold">Submit Volunteer Request</button>
            {volunteerSuccess && <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl p-2">Thank you! We’re excited to serve with you.</p>}
          </form>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 pt-12">
        <div className="rounded-3xl bg-primary text-white p-8 md:p-12 text-center space-y-4">
          <h3 className="text-3xl font-black">Still Have Questions?</h3>
          <p className="text-white/85">We are here to help you take your next step with confidence.</p>
          <Link to="/contact" className="inline-flex px-6 py-3 bg-white text-primary rounded-xl font-bold">Contact Us</Link>
        </div>
      </section>
    </div>
  );
};

export default JoinUs;
