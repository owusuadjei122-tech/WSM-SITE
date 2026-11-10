import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { rawChurchData } from '../data';

type VisitFormState = {
  name: string;
  phoneOrWhatsApp: string;
  firstTime: 'Yes' | 'No';
  preferredService: string;
  questions: string;
};

const initialForm: VisitFormState = {
  name: '',
  phoneOrWhatsApp: '',
  firstTime: 'Yes',
  preferredService: '',
  questions: '',
};

const PlanYourVisit: React.FC = () => {
  const [form, setForm] = useState<VisitFormState>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const serviceTimes = useMemo(
    () => ({
      sunday: rawChurchData.serviceTimes?.primary || 'Sunday, 9:00 AM & 10:30 AM',
      midweek:
        rawChurchData.serviceTimes?.alternateWednesday ||
        rawChurchData.serviceTimes?.alternateSchedule ||
        'Wednesday, 7:00 PM',
      location: rawChurchData.contact?.address || 'Abesim, Sunyani – Bono Region, Ghana',
    }),
    []
  );

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccess(false);

    await new Promise((resolve) => setTimeout(resolve, 700));

    setSuccess(true);
    setSubmitting(false);
    setForm(initialForm);
  };

  return (
    <div className="pb-20">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#1b4fd1] via-[#2b68ee] to-[#4b73d9] text-white pt-36 pb-24 px-6">
        {/* Soft depth layers */}
        <div className="absolute inset-0 pointer-events-none opacity-30 bg-[radial-gradient(circle_at_15%_20%,rgba(255,255,255,0.35),transparent_45%)]" />
        <div className="absolute inset-0 pointer-events-none opacity-35 bg-[radial-gradient(circle_at_78%_82%,rgba(10,27,80,0.45),transparent_52%)]" />
        <div className="absolute inset-0 pointer-events-none opacity-[0.07] mix-blend-soft-light bg-[url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22140%22 height=%22140%22 viewBox=%220 0 140 140%22%3E%3Cfilter id=%22n%22 x=%220%22 y=%220%22%3E%3CfeTurbulence baseFrequency=%220.82%22 numOctaves=%222%22 seed=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22140%22 height=%22140%22 filter=%22url(%23n)%22 opacity=%220.35%22/%3E%3C/svg%3E')]" />

        {/* Symbolic watermark (subtle cross/church cue) */}
        <div
          className="absolute -right-12 -bottom-16 pointer-events-none select-none"
          aria-hidden="true"
          style={{ opacity: 0.06 }}
        >
          <span className="material-symbols-outlined text-[24rem] leading-none text-white">church</span>
        </div>

        {/* Gentle vignette for premium depth */}
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/15 via-transparent to-transparent" />

        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 items-center relative z-10">
          <div className="space-y-5">
            <h1 className="text-5xl md:text-6xl font-black leading-tight">Plan Your Visit</h1>
            <p className="text-xl text-white/90 font-medium">
              We can’t wait to welcome you to Well of Salvation Ministries.
            </p>
            <p className="text-white/85 leading-relaxed">
              Whether it’s your first time or your first time in a while, we want you to feel at home from the moment you arrive.
            </p>
            <a href="#plan-visit-form" className="inline-flex px-7 py-3 bg-white text-primary rounded-xl font-bold hover:scale-105 transition-transform">
              Plan My Visit
            </a>
          </div>
          <div className="rounded-3xl overflow-hidden shadow-2xl border border-white/20">
            <img src="/landing%20page.jpg" alt="Church worship gathering" className="w-full h-full object-cover" />
          </div>
        </div>
      </section>

      {/* What to Expect */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-black mb-3">What Should I Expect?</h2>
          <p className="text-gray-500 max-w-3xl mx-auto">Everything here is designed to help you feel comfortable, welcomed, and spiritually refreshed.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: 'handshake',
              title: 'A Warm Welcome',
              text: 'Friendly greeters and a loving atmosphere.',
            },
            {
              icon: 'music_note',
              title: 'Spirit-Led Worship',
              text: 'Uplifting worship and biblical teaching.',
            },
            {
              icon: 'groups',
              title: 'A Place for Everyone',
              text: 'Youth, adults, families, and first-time guests.',
            },
            {
              icon: 'favorite',
              title: 'Come as You Are',
              text: 'No dress code — just come with an open heart.',
            },
          ].map((item) => (
            <article key={item.title} className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm">
              <div className="size-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                <span className="material-symbols-outlined">{item.icon}</span>
              </div>
              <h3 className="font-black text-lg mb-2">{item.title}</h3>
              <p className="text-sm text-gray-500">{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Service Times and Location */}
      <section className="bg-gray-100 dark:bg-slate-900/40 py-20 px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-10 items-start">
          <div className="space-y-6">
            <h2 className="text-4xl font-black">Service Times &amp; Location</h2>
            <div className="space-y-4">
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
                <p className="text-xs uppercase tracking-widest font-bold text-primary mb-2">Sunday Service</p>
                <p className="text-xl font-black">{serviceTimes.sunday}</p>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
                <p className="text-xs uppercase tracking-widest font-bold text-primary mb-2">Midweek Service</p>
                <p className="text-xl font-black">{serviceTimes.midweek}</p>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
                <p className="text-xs uppercase tracking-widest font-bold text-primary mb-2">Location</p>
                <p className="text-lg font-semibold">{serviceTimes.location}</p>
              </div>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Abesim+Sunyani+Bono+Region+Ghana"
                target="_blank"
                rel="noreferrer"
                className="inline-flex bg-primary text-white px-6 py-3 rounded-xl font-bold hover:-translate-y-0.5 transition-transform"
              >
                Get Directions
              </a>
            </div>
          </div>
          <div className="rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-900 p-2">
            <iframe
              title="Well of Salvation Ministries map"
              src="https://www.google.com/maps?q=Abesim,Sunyani,Ghana&z=14&output=embed"
              className="w-full h-[420px] rounded-2xl"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>

      {/* Kids */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-10 border border-slate-100 dark:border-slate-800 shadow-sm">
          <h2 className="text-3xl font-black mb-4">Bringing Your Children?</h2>
          <p className="text-gray-600 dark:text-gray-300 max-w-3xl leading-relaxed">
            We love children and provide a safe, welcoming environment where they can grow spiritually.
            Children are welcome to worship with their families as they learn and experience God’s presence.
          </p>
        </div>
      </section>

      {/* Form */}
      <section id="plan-visit-form" className="bg-gray-100 dark:bg-slate-900/40 py-20 px-6 scroll-mt-24">
        <div className="max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-3xl p-8 md:p-12 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h2 className="text-4xl font-black mb-2">Let Us Know You’re Coming</h2>
          <p className="text-gray-500 mb-8">We’re excited to welcome you and help you feel at home from your very first step.</p>

          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="grid md:grid-cols-2 gap-4">
              <input
                required
                placeholder="Name"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full rounded-xl border-slate-300"
              />
              <input
                required
                placeholder="Phone / WhatsApp"
                value={form.phoneOrWhatsApp}
                onChange={(e) => setForm((p) => ({ ...p, phoneOrWhatsApp: e.target.value }))}
                className="w-full rounded-xl border-slate-300"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <select
                value={form.firstTime}
                onChange={(e) => setForm((p) => ({ ...p, firstTime: e.target.value as 'Yes' | 'No' }))}
                className="w-full rounded-xl border-slate-300"
              >
                <option value="Yes">First time visiting? Yes</option>
                <option value="No">First time visiting? No</option>
              </select>
              <input
                placeholder="Preferred service (optional)"
                value={form.preferredService}
                onChange={(e) => setForm((p) => ({ ...p, preferredService: e.target.value }))}
                className="w-full rounded-xl border-slate-300"
              />
            </div>

            <textarea
              placeholder="Any questions?"
              value={form.questions}
              onChange={(e) => setForm((p) => ({ ...p, questions: e.target.value }))}
              className="w-full rounded-xl border-slate-300 min-h-28"
            />

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-primary text-white py-3 font-bold disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'I’m Planning My Visit'}
            </button>

            {success && (
              <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                Thank you! We look forward to welcoming you.
              </p>
            )}
          </form>
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-6xl mx-auto px-6 pt-14">
        <div className="bg-primary text-white rounded-3xl p-10 md:p-14 text-center space-y-6">
          <h2 className="text-4xl font-black">You’re Always Welcome</h2>
          <div className="flex flex-wrap justify-center gap-4">
            <a href="#plan-visit-form" className="bg-white text-primary px-7 py-3 rounded-xl font-bold hover:scale-105 transition-transform">
              Plan My Visit
            </a>
            <Link to="/contact" className="border border-white/40 text-white px-7 py-3 rounded-xl font-bold hover:bg-white/10 transition-colors">
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PlanYourVisit;
