
import React from 'react';
import { LEADERS } from '../constants';
import { Link } from 'react-router-dom';
import { rawChurchData } from '../data';

const Leadership: React.FC = () => {
  const seniorPastor = LEADERS[0];
  const leadership = rawChurchData?.leadership || [];

  return (
    <div className="pb-20 space-y-20">
      {/* Featured Senior Pastor */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-20">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="relative group">
            <div className="aspect-[4/5] bg-center bg-cover rounded-[40px] shadow-2xl border-[12px] border-white dark:border-slate-800 overflow-hidden" 
                 style={{ backgroundImage: 'url(/Bishop%20pic.jpg)' }}>
            </div>
            <div className="absolute -bottom-6 -right-6 bg-accent-gold p-6 rounded-2xl shadow-xl">
              <span className="material-symbols-outlined text-white text-5xl">format_quote</span>
            </div>
          </div>
          <div className="space-y-8">
            <div className="space-y-2">
              <span className="text-accent-gold font-black uppercase tracking-[0.2em] text-xs">Founder & Bishop</span>
              <h1 className="text-5xl lg:text-7xl font-black leading-tight font-serif italic">
                Bishop Collins <br/>Nyarko
              </h1>
              <div className="w-24 h-1 bg-accent-gold mt-6" />
            </div>
            <p className="text-xl text-gray-600 dark:text-gray-400 leading-relaxed font-light italic">
              "{seniorPastor.quote}"
            </p>
            <p className="text-lg text-gray-500 leading-relaxed">
              {seniorPastor.bio} Apostle Doe has dedicated his life to digging deep into the wells of God’s Word 
              and raising a generation that manifests the character of Christ in every sphere of society.
            </p>
            <div className="flex gap-4">
              <button className="bg-primary text-white px-10 py-4 rounded-xl font-bold shadow-lg hover:bg-primary/90 transition-all">
                Book Counseling
              </button>
              <button className="border border-[#dbdee6] dark:border-white/10 px-10 py-4 rounded-xl font-bold hover:bg-gray-50 dark:hover:bg-white/5 transition-all">
                Read Biography
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* The Presbytery */}
      <section className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-4xl font-black font-serif italic">The Presbytery</h2>
          <p className="text-gray-500 max-w-2xl mx-auto">
            Guided by the Holy Spirit, our team of ministers works tirelessly to shepherd the flock and manifest the Kingdom of God.
          </p>
          <div className="w-16 h-1 bg-accent-gold mx-auto" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          {LEADERS.slice(1).map(leader => (
            <div key={leader.id} className="group bg-white dark:bg-slate-900 rounded-[32px] overflow-hidden shadow-sm hover:shadow-2xl transition-all border border-[#f0f1f4] dark:border-white/5">
              <div className="aspect-[3/4] bg-center bg-cover transition-transform duration-700 group-hover:scale-105 grayscale group-hover:grayscale-0" 
                   style={{ backgroundImage: `url(${leader.image})` }} />
              <div className="p-8">
                <span className="text-primary font-bold text-xs uppercase tracking-widest">{leader.role}</span>
                <h4 className="text-2xl font-black mt-1">{leader.name}</h4>
                <p className="text-gray-500 text-sm mt-3 leading-relaxed italic">
                  "{leader.bio}"
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-6">
        <div className="bg-primary rounded-[40px] p-12 md:p-20 text-center text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary to-accent-gold opacity-10" />
          <h2 className="text-4xl md:text-5xl font-black mb-6">Have Questions for Our Leadership?</h2>
          <p className="text-xl text-white/80 max-w-3xl mx-auto mb-10">
            Our ministerial team is here to support your spiritual journey through prayer, counseling, and biblical guidance.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/contact" className="bg-white text-primary px-10 py-4 rounded-xl font-bold hover:scale-105 transition-all flex items-center gap-2">
              <span className="material-symbols-outlined">mail</span> Contact Us
            </Link>
            <button className="bg-accent-gold text-white px-10 py-4 rounded-xl font-bold hover:bg-accent-gold/90 transition-all flex items-center gap-2 shadow-xl">
              <span className="material-symbols-outlined">event</span> Book Appointment
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Leadership;
