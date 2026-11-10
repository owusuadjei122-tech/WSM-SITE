
import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { rawChurchData, churchData } from '../data';

const Navbar: React.FC = () => {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isActive = (path: string) => location.pathname === path;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const baseLinks = (rawChurchData?.navigation?.menuItems || [
    { name: 'Home', href: '/' }
  ]).map((m: any) => ({ label: m.name, path: m.href }));

  const requiredLinks = [
    { label: 'Services', path: '/services' },
    { label: 'Leadership', path: '/leadership' },
  ];

  const links = [...baseLinks];
  requiredLinks.forEach((required) => {
    if (!links.some((link) => link.path === required.path)) {
      links.push(required);
    }
  });

  return (
    <header className="fixed top-0 left-0 right-0 z-50 pointer-events-none">
      <div className="relative max-w-7xl mx-auto px-6 lg:px-10">
        {/* Pill navbar (pointer-events-auto so only the pill is interactive) */}
        <div className={`pointer-events-auto mx-auto mt-4 max-w-[1200px] rounded-full border flex items-center justify-between px-6 py-3 transition-all duration-500 ${
          scrolled
            ? 'bg-white/70 border-slate-200/70 shadow-[0_14px_34px_rgba(15,23,42,0.18)] backdrop-blur-xl'
            : 'bg-white border-slate-200 shadow-[0_10px_28px_rgba(15,23,42,0.12)]'
        }`}>
          {/* Left: brand */}
          <Link to="/" className="flex items-center gap-3 group">
            <img
              src="/assets/images/logo.jpg"
              alt="Well of Salvation logo"
              className="w-10 h-10 rounded-full object-cover shadow-lg shadow-primary/40 transition-transform duration-300 group-hover:scale-105"
            />
            <span className="hidden lg:inline text-sm font-semibold tracking-wide text-slate-900">Well of Salvation</span>
          </Link>

          {/* Center: links */}
          <nav className="hidden md:flex items-center gap-6 flex-1 justify-center">
            {links.map((link: any) => (
              <Link
                key={link.path}
                to={link.path}
                className={`group relative px-2 py-2 rounded-md text-sm font-medium transition-all duration-300 ${
                  link.highlight
                    ? 'text-primary hover:text-indigo-600'
                    : isActive(link.path)
                      ? 'text-slate-900'
                      : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {link.label}
                <span
                  className={`absolute left-1/2 -translate-x-1/2 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-primary to-accent-gold transition-all duration-300 ${
                    isActive(link.path) ? 'w-8 opacity-100' : 'w-0 opacity-0 group-hover:w-8 group-hover:opacity-100'
                  }`}
                />
              </Link>
            ))}
          </nav>

          {/* Right: CTA */}
          <div className="flex items-center gap-3">
            <Link to="/connect" className="hidden lg:inline-flex items-center justify-center rounded-2xl h-10 px-5 bg-gradient-to-r from-primary via-indigo-500 to-purple-500 text-white text-sm font-bold shadow-lg shadow-primary/30 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(43,104,238,0.45)]">
              Join Us
            </Link>
            <button
              type="button"
              className="md:hidden inline-flex items-center justify-center size-10 rounded-xl border border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-50 transition-colors"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              <span className="material-symbols-outlined">{mobileMenuOpen ? 'close' : 'menu'}</span>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <button
            type="button"
            aria-label="Close mobile menu"
            className="pointer-events-auto md:hidden fixed inset-0 bg-black/30 z-40 cursor-default touch-manipulation"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        {/* Mobile menu - hidden and non-interactive when closed to prevent accidental taps */}
        <div
          className={`md:hidden mx-auto mt-3 max-w-[1200px] rounded-3xl border border-slate-200 bg-white/95 backdrop-blur-lg shadow-[0_18px_38px_rgba(15,23,42,0.14)] overflow-hidden transition-all duration-300 relative z-50 ${
            mobileMenuOpen ? 'opacity-100 translate-y-0 pointer-events-auto visible' : 'opacity-0 -translate-y-2 pointer-events-none invisible'
          }`}
        >
          <nav className="p-3 flex flex-col">
            {links.map((link: any) => (
              <Link
                key={`mobile-${link.path}`}
                to={link.path}
                className={`px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  isActive(link.path) ? 'bg-primary/10 text-primary' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Link
              to="/connect"
              className="mt-2 px-4 py-3 rounded-xl bg-gradient-to-r from-primary via-indigo-500 to-purple-500 text-white text-sm font-bold text-center"
            >
              Join Us
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
};

const Footer: React.FC = () => {
  const renderSocialIcon = (platform?: string) => {
    const value = (platform || '').toLowerCase();

    if (value.includes('youtube')) {
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
          <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8ZM9.5 15.5v-7l6 3.5-6 3.5Z" />
        </svg>
      );
    }

    if (value.includes('facebook')) {
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
          <path d="M13.7 22v-8.2h2.8l.4-3.2h-3.2V8.6c0-.9.3-1.6 1.6-1.6H17V4.1c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.6v2H7v3.2h3v8.2h3.7Z" />
        </svg>
      );
    }

    if (value.includes('instagram')) {
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
          <path d="M7.8 2h8.4A5.8 5.8 0 0 1 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8A5.8 5.8 0 0 1 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2Zm0 1.9A3.9 3.9 0 0 0 3.9 7.8v8.4a3.9 3.9 0 0 0 3.9 3.9h8.4a3.9 3.9 0 0 0 3.9-3.9V7.8a3.9 3.9 0 0 0-3.9-3.9H7.8Zm8.9 1.5a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.9a3.1 3.1 0 1 0 0 6.2 3.1 3.1 0 0 0 0-6.2Z" />
        </svg>
      );
    }

    return <span className="material-symbols-outlined">public</span>;
  };

  return (
    <footer className="bg-white dark:bg-background-dark border-t border-gray-100 dark:border-white/5 py-16 px-6 lg:px-10">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="col-span-1 md:col-span-2 flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="size-8 bg-primary text-white flex items-center justify-center rounded-lg">
              <span className="material-symbols-outlined text-xl">church</span>
            </div>
            <h2 className="text-[#111318] dark:text-white text-lg font-bold">Well of Salvation Ministries</h2>
          </div>
          <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed max-w-md">
            Spreading hope, healing, and salvation throughout Ghana and the world. 
            Join our family today and experience spiritual growth and authentic worship.
          </p>
          <div className="flex gap-4">
            {(churchData.socialMedia || []).map((s: any) => (
              <a key={s.platform} href={s.url} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all" aria-label={s.displayText || s.platform}>
                {renderSocialIcon(s.platform)}
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-bold text-sm uppercase tracking-wider text-accent-gold mb-6">Quick Links</h4>
          <ul className="flex flex-col gap-3">
            <li><Link to="/services" className="text-gray-600 dark:text-gray-400 text-sm hover:text-primary transition-colors">Service Times</Link></li>
            <li><Link to="/sermons" className="text-gray-600 dark:text-gray-400 text-sm hover:text-primary transition-colors">Latest Sermons</Link></li>
            <li><Link to="/services" className="text-gray-600 dark:text-gray-400 text-sm hover:text-primary transition-colors">Programs & Services</Link></li>
            <li><Link to="/give" className="text-gray-600 dark:text-gray-400 text-sm hover:text-primary transition-colors">Ways to Give</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-sm uppercase tracking-wider text-accent-gold mb-6">Contact Us</h4>
          <div className="flex flex-col gap-4 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex gap-3">
              <span className="material-symbols-outlined text-primary">location_on</span>
              <span>{rawChurchData.contact?.address || '—'}</span>
            </div>
            <div className="flex gap-3">
              <span className="material-symbols-outlined text-primary">phone</span>
              <span>{rawChurchData.contact?.phone || rawChurchData.location?.phone || '—'}</span>
            </div>
            <div className="flex gap-3">
              <span className="material-symbols-outlined text-primary">mail</span>
              <span>{rawChurchData.contact?.email || rawChurchData.location?.email || '—'}</span>
            </div>
          </div>
        </div>
      </div>
      
        <div className="max-w-7xl mx-auto border-t border-gray-100 dark:border-white/5 mt-16 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-500">
        <p>© {new Date().getFullYear()} {rawChurchData.church?.name || 'Well of Salvation Ministries'}. All rights reserved.</p>
        <div className="flex gap-6">
          <Link to="/privacy-policy" className="text-gray-500 hover:text-primary transition-colors">Privacy Policy</Link>
          <Link to="/terms-of-service" className="text-gray-500 hover:text-primary transition-colors">Terms of Service</Link>
        </div>
      </div>
    </footer>
  );
};

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const isHomePage = location.pathname === '/';

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className={`flex-1 ${isHomePage ? '' : 'pt-24 md:pt-28'}`}>
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
