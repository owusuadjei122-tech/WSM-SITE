
import React, { useState } from 'react';
import { rawChurchData } from '../data';

const Contact: React.FC = () => {
  const [form, setForm] = useState({ name: '', email: '', subject: 'Prayer Request', message: '' });
  const [errors, setErrors] = useState<Record<string,string>>({});
  const [status, setStatus] = useState<'idle'|'submitting'|'success'|'error'>('idle');

  const whatsappNumber = (rawChurchData.contact?.phone || rawChurchData.location?.phone || '')
    .replace(/\D/g, '');
  const whatsappLink = whatsappNumber ? `https://wa.me/${whatsappNumber}` : 'https://wa.me/';

  const renderSocialIcon = (platform?: string) => {
    const value = (platform || '').toLowerCase();

    if (value.includes('youtube')) return 'play_circle';
    if (value.includes('facebook')) return 'thumb_up';
    if (value.includes('instagram')) return 'photo_camera';
    if (value.includes('whatsapp')) return 'chat';

    return 'public';
  };

  const validate = () => {
    const e: Record<string,string> = {};
    if (!form.name.trim()) e.name = 'Please enter your name';
    if (!form.email.match(/^[^@\s]+@[^@\s]+\.[^@\s]+$/)) e.email = 'Please enter a valid email';
    if (!form.message.trim()) e.message = 'Please enter a message';
    return e;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setErrors({});
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setStatus('submitting');
    try {
      // Mock persistence: save to localStorage (replace with real API in production)
      const submissions = JSON.parse(localStorage.getItem('contact_submissions') || '[]');
      submissions.unshift({ ...form, createdAt: new Date().toISOString() });
      localStorage.setItem('contact_submissions', JSON.stringify(submissions));
      setStatus('success');
      setForm({ name: '', email: '', subject: 'Prayer Request', message: '' });
    } catch (err) {
      setStatus('error');
    }
  };

  return (
    <div className="pb-20">
      {/* Hero */}
      <section className="px-4 sm:px-6 py-6 md:py-10">
        <div className="max-w-7xl mx-auto h-[320px] sm:h-[400px] rounded-[24px] md:rounded-[40px] bg-black overflow-hidden relative group">
          <img 
            src="/assets/images/contact.jpg" 
            className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-[2s]" 
            alt="Contact" 
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 sm:p-6 space-y-3 sm:space-y-4">
            <h1 className="text-white text-3xl sm:text-5xl md:text-7xl font-black font-serif italic uppercase">Get in Touch</h1>
            <p className="text-white/90 text-base sm:text-xl italic font-medium">"Call to me and I will answer you." - Jeremiah 33:3</p>
          </div>
        </div>
      </section>

      {/* Content Grid */}
      <section className="max-w-7xl mx-auto px-6 grid lg:grid-cols-5 gap-12">
        {/* Form */}
        <div className="lg:col-span-3 bg-white dark:bg-slate-900 p-10 rounded-[40px] shadow-sm border border-[#f0f1f4] dark:border-white/5">
          <h2 className="text-3xl font-black mb-8">Send Us a Message</h2>
          <form className="space-y-6" onSubmit={handleSubmit} noValidate>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Full Name</label>
                <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full h-14 rounded-2xl border-[#dbdee6] dark:border-white/10 dark:bg-slate-800 focus:ring-primary focus:border-primary" placeholder="John Doe" aria-invalid={!!errors.name} aria-describedby="err-name" />
                {errors.name && <p id="err-name" className="text-xs text-red-600">{errors.name}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Email Address</label>
                <input value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full h-14 rounded-2xl border-[#dbdee6] dark:border-white/10 dark:bg-slate-800 focus:ring-primary focus:border-primary" placeholder="john@example.com" type="email" aria-invalid={!!errors.email} aria-describedby="err-email" />
                {errors.email && <p id="err-email" className="text-xs text-red-600">{errors.email}</p>}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Subject</label>
              <select value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} className="w-full h-14 rounded-2xl border-[#dbdee6] dark:border-white/10 dark:bg-slate-800 focus:ring-primary" aria-label="Subject">
                <option>Prayer Request</option>
                <option>General Inquiry</option>
                <option>Testimony</option>
                <option>Counseling Session</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Your Message</label>
              <textarea value={form.message} onChange={e => setForm({...form, message: e.target.value})} className="w-full min-h-[150px] rounded-2xl border-[#dbdee6] dark:border-white/10 dark:bg-slate-800 focus:ring-primary" placeholder="How can we help you?" aria-invalid={!!errors.message} aria-describedby="err-message" />
              {errors.message && <p id="err-message" className="text-xs text-red-600">{errors.message}</p>}
            </div>
            <button disabled={status==='submitting'} className="w-full h-16 bg-primary text-white font-black rounded-2xl shadow-lg hover:bg-primary/90 transition-all flex items-center justify-center gap-3">
              <span className="material-symbols-outlined">send</span>
              {status==='submitting' ? 'Sending...' : 'Send Message'}
            </button>
            {status==='success' && <p className="text-sm text-green-600 font-bold">Message sent — thank you! We'll respond shortly.</p>}
            {status==='error' && <p className="text-sm text-red-600 font-bold">An error occurred. Please try again later.</p>}
          </form>
        </div>

        {/* Sidebar Info */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-primary/5 dark:bg-slate-900 p-10 rounded-[40px] border border-primary/10 space-y-8 shadow-sm">
            <h3 className="text-2xl font-black">Contact Information</h3>
            <div className="space-y-6">
              {[
                { title: 'Main Church', desc: rawChurchData.location?.address || rawChurchData.contact?.address || 'Abesim, Sunyani, Ghana', icon: 'location_on' },
                { title: 'Phone', desc: '+233 24 123 4567 / +233 30 765 4321', icon: 'call' },
                { title: 'Email', desc: 'info@wellofsalvation.gh', icon: 'mail' }
              ].map((item, idx) => (
                <div key={idx} className="flex items-start gap-4 group">
                  <div className="bg-primary text-white p-3 rounded-2xl group-hover:scale-110 transition-transform">
                    <span className="material-symbols-outlined">{item.icon}</span>
                  </div>
                  <div>
                    <p className="font-black text-lg">{item.title}</p>
                    <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <a
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="w-full h-14 bg-[#25D366] text-white font-black rounded-2xl shadow-lg flex items-center justify-center gap-3 hover:scale-[1.02] transition-transform"
            >
              <span className="material-symbols-outlined">chat</span>
              Chat on WhatsApp
            </a>
          </div>

          <div className="p-10 rounded-[40px] bg-white dark:bg-slate-900 border border-[#f0f1f4] dark:border-white/5 space-y-6">
            <h3 className="text-xl font-black">Follow Our Ministry</h3>
            <div className="flex gap-4">
              {(rawChurchData.socialMedia || []).map((social: any) => (
                <a
                  key={social.platform}
                  href={social.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.displayText || social.platform}
                  className="size-12 rounded-2xl bg-gray-100 dark:bg-slate-800 text-gray-500 flex items-center justify-center hover:bg-primary hover:text-white transition-all"
                >
                  <span className="material-symbols-outlined">{renderSocialIcon(social.platform)}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 md:pt-20">
        <div className="h-[380px] sm:h-[500px] rounded-[24px] md:rounded-[40px] overflow-hidden relative shadow-2xl border-4 md:border-8 border-white dark:border-slate-800">
          <img 
            src="https://picsum.photos/seed/map/1200/500" 
            className="w-full h-full object-cover grayscale opacity-80" 
            alt="Map" 
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="bg-primary text-white p-6 rounded-full shadow-[0_0_50px_#2b68ee] animate-bounce">
              <span className="material-symbols-outlined text-4xl">location_on</span>
            </div>
          </div>
          <div className="absolute bottom-4 right-4 md:bottom-10 md:right-10">
            <a
              href="https://www.google.com/maps/search/?api=1&query=Abesim+Sunyani+Bono+Region+Ghana"
              target="_blank"
              rel="noreferrer"
              className="bg-white dark:bg-slate-900 text-primary px-5 md:px-8 py-3 md:py-4 rounded-xl md:rounded-2xl shadow-2xl font-black flex items-center gap-2 md:gap-3 hover:bg-primary hover:text-white transition-all"
            >
              Get Directions
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
