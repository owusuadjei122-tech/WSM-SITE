import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { rawChurchData } from '../data';

const LAST_UPDATED = 'February 22, 2026';

const sections = [
  {
    id: 'introduction',
    title: 'Introduction',
    content: (
      <p>
        At Well of Salvation Ministries, your trust matters to us. This Privacy Policy explains in clear language
        what information we collect, how we use it, and how we protect it when you use our website.
      </p>
    )
  },
  {
    id: 'information-we-collect',
    title: 'Information We Collect',
    content: (
      <>
        <p>We may collect:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li>Information you provide directly (such as name, email, and message through contact forms).</li>
          <li>Basic technical information (such as browser type and pages visited) for website performance.</li>
          <li>Giving-related details required to process donations securely through third-party providers.</li>
        </ul>
      </>
    )
  },
  {
    id: 'how-we-use',
    title: 'How We Use Your Information',
    content: (
      <ul className="list-disc pl-6 space-y-2">
        <li>To respond to your inquiries and prayer requests.</li>
        <li>To share updates about services, events, and ministry activities.</li>
        <li>To improve the quality, usability, and security of our website.</li>
        <li>To process and document gifts and donations appropriately.</li>
      </ul>
    )
  },
  {
    id: 'cookies-analytics',
    title: 'Cookies & Analytics',
    content: (
      <p>
        We may use cookies and lightweight analytics tools to understand how visitors use our site. This helps us
        improve content and user experience. You can control cookies through your browser settings at any time.
      </p>
    )
  },
  {
    id: 'security',
    title: 'Data Protection & Security',
    content: (
      <p>
        We take practical and reasonable steps to protect your information from unauthorized access, loss, or
        misuse. While no internet transmission is 100% secure, we are committed to maintaining safe systems and
        trusted service providers.
      </p>
    )
  },
  {
    id: 'third-party',
    title: 'Third-Party Services',
    content: (
      <p>
        Some parts of our website may rely on third-party services such as YouTube embeds or donation platforms.
        These services may collect data according to their own privacy policies. We recommend reviewing those
        policies when using third-party tools.
      </p>
    )
  },
  {
    id: 'children',
    title: 'Children’s Privacy',
    content: (
      <p>
        Our website is intended for a general audience and is not directed specifically at children. We do not
        knowingly collect personal information from children without appropriate consent.
      </p>
    )
  },
  {
    id: 'your-rights',
    title: 'Your Rights',
    content: (
      <p>
        You may request to review, update, or remove personal information you have shared with us, where
        applicable. To make a request, please contact us using the details below.
      </p>
    )
  },
  {
    id: 'changes',
    title: 'Changes to This Policy',
    content: (
      <p>
        We may update this Privacy Policy from time to time to reflect ministry, legal, or technical changes.
        Updates will be posted on this page with a revised “Last Updated” date.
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

const PrivacyPolicy: React.FC = () => {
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
        @keyframes legalFadeUp {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .legal-reveal {
          animation: legalFadeUp .55s ease-out both;
        }
      `}</style>

      <header className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-br from-slate-900 via-primary to-slate-800 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,.22),transparent_40%)]" />
        <div className="relative max-w-6xl mx-auto px-6 py-20 md:py-24">
          <p className="text-xs font-semibold tracking-[0.22em] uppercase text-white/80 mb-4">Legal</p>
          <h1 className="text-4xl md:text-5xl font-black leading-tight">Privacy Policy</h1>
          <p className="mt-4 text-sm md:text-base text-white/85">Last updated: {LAST_UPDATED}</p>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-10 md:py-14 grid lg:grid-cols-[260px,1fr] gap-8 lg:gap-12">
        <aside className="lg:sticky lg:top-28 h-fit rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-bold uppercase tracking-[0.15em] text-slate-500 mb-3 hidden lg:block">On this page</h2>

          <div className="lg:hidden mb-2">
            <label htmlFor="privacy-toc" className="text-xs font-semibold uppercase tracking-[0.15em] text-slate-500">On this page</label>
            <select
              id="privacy-toc"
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
          <section className="legal-reveal" style={{ animationDelay: '40ms' }}>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 mb-4">Our Commitment to Privacy</h2>
            <p>
              We are committed to handling your information with care, integrity, and respect. This page explains
              how we collect and use information in a way that supports ministry and protects your privacy.
            </p>
          </section>

          {sections.map((section, index) => (
            <section key={section.id} id={section.id} className="legal-reveal scroll-mt-28 border-t border-slate-200 pt-8" style={{ animationDelay: `${80 + index * 45}ms` }}>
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

export default PrivacyPolicy;