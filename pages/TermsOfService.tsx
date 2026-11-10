import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { rawChurchData } from '../data';

const LAST_UPDATED = 'February 22, 2026';

const sections = [
  {
    id: 'acceptance',
    title: 'Introduction & Acceptance of Terms',
    content: (
      <p>
        By accessing and using this website, you agree to these Terms of Service. They are intended to provide
        clarity, protect our ministry community, and guide respectful use of the site.
      </p>
    )
  },
  {
    id: 'use-of-site',
    title: 'Use of Website & Content',
    content: (
      <p>
        This website is provided to share ministry resources, service information, and community updates. You may
        view, share, and reference content for personal, non-commercial purposes in ways that respect the mission
        and message of Well of Salvation Ministries.
      </p>
    )
  },
  {
    id: 'donations',
    title: 'Donations & Giving',
    content: (
      <>
        <p>
          Donations made through this website support ministry operations, outreach, and charitable initiatives.
        </p>
        <p>
          Unless required by applicable law, gifts and donations are generally non-refundable once submitted.
        </p>
      </>
    )
  },
  {
    id: 'intellectual-property',
    title: 'Intellectual Property',
    content: (
      <p>
        Sermons, graphics, written materials, logos, and media on this site are owned by or used with permission by
        Well of Salvation Ministries, unless otherwise stated. Please request permission for republication or
        commercial use.
      </p>
    )
  },
  {
    id: 'user-conduct',
    title: 'User Conduct',
    content: (
      <ul className="list-disc pl-6 space-y-2">
        <li>Use the site in lawful and respectful ways.</li>
        <li>Do not attempt to disrupt website functionality or security.</li>
        <li>Do not post or submit harmful, abusive, or misleading content.</li>
      </ul>
    )
  },
  {
    id: 'external-links',
    title: 'External Links',
    content: (
      <p>
        Our website may include links to external platforms (such as YouTube or giving processors). We are not
        responsible for the content, terms, or privacy practices of third-party websites.
      </p>
    )
  },
  {
    id: 'liability',
    title: 'Limitation of Liability',
    content: (
      <p>
        We strive to provide accurate and helpful information, but we do not guarantee uninterrupted or error-free
        website operation at all times. Use of this website is at your own discretion.
      </p>
    )
  },
  {
    id: 'changes',
    title: 'Changes to Terms',
    content: (
      <p>
        We may revise these Terms from time to time to reflect ministry, legal, or technical updates. Any revisions
        will be posted on this page with an updated date.
      </p>
    )
  },
  {
    id: 'governing-principles',
    title: 'Governing Principles',
    content: (
      <p>
        These Terms are guided by principles of faith, integrity, and fair use. Where legal interpretation is
        required, applicable local laws and good-faith ministry practice will apply.
      </p>
    )
  },
  {
    id: 'contact',
    title: 'Contact Information',
    content: (
      <div className="space-y-2">
        <p><strong>{rawChurchData.church?.name || 'Well of Salvation Ministries'}</strong></p>
        <p>Email: {rawChurchData.contact?.email || rawChurchData.location?.email || 'wellofsalvation@gmail.com'}</p>
      </div>
    )
  }
];

const TermsOfService: React.FC = () => {
  const sectionIds = useMemo(() => sections.map((section) => section.id), []);
  const [activeSection, setActiveSection] = useState(sectionIds[0]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: [0.1, 0.25, 0.5] }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [sectionIds]);

  const scrollToSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setActiveSection(sectionId);
  };

  return (
    <div className="bg-slate-50 text-slate-700 scroll-smooth">
      <style>{`
        html { scroll-behavior: smooth; }
        @keyframes termsFadeUp {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .terms-reveal {
          animation: termsFadeUp .55s ease-out both;
        }
      `}</style>

      <header className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-br from-slate-900 via-slate-800 to-primary text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,255,255,.20),transparent_40%)]" />
        <div className="relative max-w-6xl mx-auto px-6 py-20 md:py-24">
          <p className="text-xs font-semibold tracking-[0.22em] uppercase text-white/80 mb-4">Legal</p>
          <h1 className="text-4xl md:text-5xl font-black leading-tight">Terms of Service</h1>
          <p className="mt-4 text-sm md:text-base text-white/85">Last updated: {LAST_UPDATED}</p>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-10 md:py-14 grid lg:grid-cols-[260px,1fr] gap-8 lg:gap-12">
        <aside className="lg:sticky lg:top-28 h-fit rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-bold uppercase tracking-[0.15em] text-slate-500 mb-3 hidden lg:block">On this page</h2>

          <div className="lg:hidden mb-2">
            <label htmlFor="terms-toc" className="text-xs font-semibold uppercase tracking-[0.15em] text-slate-500">On this page</label>
            <select
              id="terms-toc"
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              value={activeSection}
              onChange={(event) => scrollToSection(event.target.value)}
            >
              {sections.map((section) => (
                <option key={section.id} value={section.id}>{section.title}</option>
              ))}
            </select>
          </div>

          <nav className="hidden lg:block">
            <ul className="space-y-2">
              {sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    onClick={(event) => {
                      event.preventDefault();
                      scrollToSection(section.id);
                    }}
                    className={`text-sm transition-colors ${activeSection === section.id ? 'text-primary font-semibold' : 'text-slate-600 hover:text-primary'}`}
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <article className="rounded-3xl border border-slate-200 bg-white p-6 md:p-10 space-y-10 md:space-y-12 leading-relaxed">
          <section className="terms-reveal" style={{ animationDelay: '40ms' }}>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 mb-4">Welcome and Thank You for Visiting</h2>
            <p>
              These Terms help maintain a respectful and safe digital space for everyone engaging with our ministry.
              Please read them carefully before using this website.
            </p>
          </section>

          {sections.map((section, index) => (
            <section key={section.id} id={section.id} className="terms-reveal scroll-mt-28 border-t border-slate-200 pt-8" style={{ animationDelay: `${80 + index * 45}ms` }}>
              <h3 className="text-xl md:text-2xl font-bold text-slate-900 mb-3">{section.title}</h3>
              <div className="space-y-3 text-slate-700">{section.content}</div>
            </section>
          ))}

          <div className="border-t border-slate-200 pt-8 flex flex-wrap gap-3">
            <Link to="/" className="inline-flex items-center rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors">
              Back to Home
            </Link>
            <Link to="/contact" className="inline-flex items-center rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90 transition-colors">
              Contact Us
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
};

export default TermsOfService;