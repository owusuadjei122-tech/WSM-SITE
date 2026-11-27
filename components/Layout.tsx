
import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { rawChurchData, churchData } from '../data';

const Navbar: React.FC = () => {
  const location = useLocation();
  const isHomePage = location.pathname === '/';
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
  const homeLinks = [
    { label: 'Home', path: '/' },
    { label: 'About', path: '/about' },
    { label: 'Give', path: '/give' },
    { label: 'Sermon', path: '/sermons' },
    { label: 'Services', path: '/services' },
    { label: 'Contact', path: '/contact' },
    { label: 'Leadership', path: '/leadership' },
  ];
  requiredLinks.forEach((required) => {
    if (!links.some((link) => link.path === required.path)) {
      links.push(required);
    }
  });
  const headerLinks = location.pathname === '/' ? homeLinks : links;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 pointer-events-none">
      <div className="relative max-w-7xl mx-auto px-6 lg:px-10">
        {/* The navigation and call-to-action use separate glass pills, as in the design. */}
        <div className={`pointer-events-auto mx-auto flex w-fit max-w-full items-center justify-center gap-3 ${isHomePage ? 'mt-4 md:mt-4 xl:mt-8 xl:translate-x-[8px] xl:gap-8' : 'mt-4'}`}>
          <nav className={`hidden md:flex items-center gap-1 rounded-full border px-3 py-2 shadow-[0_10px_28px_rgba(15,23,42,0.22)] backdrop-blur-xl transition-all duration-500 lg:gap-2 ${isHomePage ? 'xl:h-[52px] xl:w-[700px] xl:justify-between xl:rounded-[18px] xl:px-3 xl:py-1.5' : ''} ${
            scrolled ? 'border-slate-200/70 bg-white/80' : 'border-white/20 bg-slate-950/35'
          }`}>
            {headerLinks.map((link: any) => (
              <Link
                key={link.path}
                to={link.path}
                className={`group relative px-2 py-2 rounded-md text-sm font-medium transition-all duration-300 ${isHomePage ? 'xl:px-1.5 xl:text-[15px]' : ''} ${
                  link.highlight
                    ? 'text-primary hover:text-indigo-600'
                    : isActive(link.path)
                      ? (scrolled ? 'text-slate-900' : 'text-white')
                      : (scrolled ? 'text-slate-600 hover:text-slate-900' : 'text-white/90 hover:text-white')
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

          <Link to="/connect" className={`hidden md:inline-flex h-10 items-center justify-center rounded-full border px-6 text-sm font-bold shadow-[0_10px_28px_rgba(15,23,42,0.16)] backdrop-blur-xl transition-all duration-300 ${isHomePage ? 'xl:h-10 xl:w-[112px] xl:rounded-[18px] xl:px-3 xl:text-[15px] xl:font-medium' : ''} ${scrolled ? 'border-slate-200/70 bg-white/80 text-slate-900' : 'border-white/20 bg-slate-950/35 text-white hover:bg-white/20'}`}>
            Join Us
          </Link>
          <button
            type="button"
            className={`md:hidden inline-flex items-center justify-center size-11 rounded-full border shadow-lg backdrop-blur-xl transition-colors ${scrolled ? 'border-slate-200 bg-white/80 text-slate-700' : 'border-white/30 bg-slate-950/35 text-white'}`}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            <span className="material-symbols-outlined">{mobileMenuOpen ? 'close' : 'menu'}</span>
          </button>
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
            {headerLinks.map((link: any) => (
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
    <footer className="bg-[#f0f0f0] py-12 px-6 lg:px-10">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-[1.4fr_.8fr_1.2fr] gap-10">
        <div className="flex flex-col gap-4">
          <img src="/assets/images/logo.jpg" alt="Well of Salvation Ministries" className="h-12 w-12 rounded-full object-contain" />
          <h2 className="text-[#111318] text-xl font-extrabold">About WSM</h2>
          <p className="text-gray-600 text-xs leading-relaxed max-w-xs">Spreading hope, healing, and salvation throughout Ghana and the world. Join our family today and experience spiritual growth and authentic worship.</p>
          <div className="flex gap-3">
            {(churchData.socialMedia || []).map((s: any) => (
              <a key={s.platform} href={s.url} target="_blank" rel="noreferrer" className="w-7 h-7 rounded-full bg-slate-950 flex items-center justify-center text-white hover:bg-primary transition-all" aria-label={s.displayText || s.platform}>
                {renderSocialIcon(s.platform)}
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-extrabold text-base text-slate-900 mb-3">Quick links</h4>
          <ul className="flex flex-col gap-2">
            <li><Link to="/" className="text-gray-700 text-xs hover:text-primary transition-colors">Home</Link></li>
            <li><Link to="/about" className="text-gray-700 text-xs hover:text-primary transition-colors">About</Link></li>
            <li><Link to="/events" className="text-gray-700 text-xs hover:text-primary transition-colors">Events</Link></li>
            <li><Link to="/give" className="text-gray-700 text-xs hover:text-primary transition-colors">Give</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-extrabold text-base text-slate-900 mb-3">Reach Out</h4>
          <ul className="mb-4 list-disc pl-4 text-xs leading-relaxed text-gray-700">
            <li>{rawChurchData.contact?.phone || rawChurchData.location?.phone || '0542068078'}</li>
            <li>{rawChurchData.contact?.email || rawChurchData.location?.email || 'wellofsalvation@gmail.com'}</li>
            <li>{rawChurchData.contact?.address || rawChurchData.location?.address || 'Abesim, Sunyani, Ghana'}</li>
          </ul>
          <form className="flex max-w-sm" onSubmit={(event) => event.preventDefault()}>
            <label className="sr-only" htmlFor="footer-email">Email address</label>
            <input id="footer-email" type="email" placeholder="Email Address" className="min-w-0 flex-1 border-0 bg-white px-3 py-3 text-xs outline-none" />
            <button type="submit" aria-label="Subscribe" className="bg-slate-900 px-4 text-white transition hover:bg-primary"><span className="material-symbols-outlined text-sm">arrow_forward</span></button>
          </form>
          <div className="sr-only">
            <span>{rawChurchData.contact?.phone || rawChurchData.location?.phone}</span>
            <span>{rawChurchData.contact?.email || rawChurchData.location?.email}</span>
          </div>
        </div>
      </div>
      
        <div className="max-w-7xl mx-auto mt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] text-gray-600">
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
