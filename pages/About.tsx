
import React from 'react';
import { rawChurchData } from '../data';

const About: React.FC = () => {
  const vision = rawChurchData?.vision || { title: 'Vision', content: '' };
  const mission = rawChurchData?.mission || { title: 'Mission', content: '' };

  return (
    <div className="space-y-20 pb-20">
      {/* Hero */}
      <section className="relative h-[360px] sm:h-[500px] flex items-center justify-center text-center overflow-hidden">
        <div className="absolute inset-0 bg-black/70 z-10" />
        <img 
          src="/assets/images/about.jpg" 
          className="absolute inset-0 w-full h-full object-cover" 
          alt="Church Sanctuary" 
        />
        <div className="relative z-20 max-w-4xl px-6">
          <h1 className="text-white text-3xl sm:text-5xl md:text-7xl font-black mb-6 italic font-serif italic">About Our Ministry</h1>
          <p className="text-white/90 text-base sm:text-xl font-light max-w-2xl mx-auto">
            A Beacon of Hope and Spiritual Excellence in the heart of Ghana.
          </p>
        </div>
      </section>

      {/* History */}
      <section className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-20 items-start">
        <div className="space-y-6">
          <h2 className="text-4xl font-black text-primary font-serif italic">Our Journey of Faith</h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
            From a humble prayer gathering under a mango tree to a vibrant global community, 
            God's hand has been evident in every step of our growth.
          </p>
          <img 
            src="/landing%20page.jpg" 
            className="w-full h-auto rounded-3xl shadow-xl border-8 border-white dark:border-slate-800" 
            alt="History" 
          />
        </div>
        <div className="space-y-12">
          {[
            { year: '2005', title: 'Foundation', desc: 'Founded in Accra by Pastor Emmanuel Osei with a small prayer group of seven dedicated souls.', icon: 'foundation' },
            { year: '2012', title: 'First Sanctuary', desc: 'Dedicated our first permanent home in the heart of the city, establishing a hub for spiritual growth.', icon: 'church' },
            { year: '2018', title: 'Growth & Outreach', desc: 'Expanding ministries across the Greater Accra region and launching our "Salvation Wells" clean water initiative.', icon: 'groups' },
            { year: 'Present', title: 'The Digital Era', desc: 'Inaugurating our world-class modern facility and digital ministry reaching thousands globally.', icon: 'online_prediction' }
          ].map((milestone, idx) => (
            <div key={idx} className="flex gap-6 group">
              <div className="flex flex-col items-center">
                <div className="size-12 rounded-full bg-primary/10 text-primary flex items-center justify-center border-2 border-primary group-hover:bg-primary group-hover:text-white transition-all">
                  <span className="material-symbols-outlined">{milestone.icon}</span>
                </div>
                {idx !== 3 && <div className="w-[2px] bg-primary/20 flex-1 my-2" />}
              </div>
              <div className="pb-8">
                <h4 className="text-xl font-black">{milestone.title} ({milestone.year})</h4>
                <p className="text-gray-500 dark:text-gray-400 mt-2 text-lg leading-relaxed">
                  {milestone.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Core Pillars */}
      <section className="bg-white dark:bg-slate-900/50 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black mb-4 font-serif italic">Vision & Mission</h2>
            <div className="w-20 h-1 bg-primary mx-auto" />
          </div>
          <div className="grid md:grid-cols-2 gap-12">
            <div className="bg-background-light dark:bg-background-dark p-12 rounded-3xl border border-transparent hover:border-primary/20 transition-all group">
              <div className="size-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-4xl">visibility</span>
              </div>
              <h3 className="text-2xl font-black mb-6">{vision.title}</h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-lg">
                {vision.content}
              </p>
            </div>
            <div className="bg-background-light dark:bg-background-dark p-12 rounded-3xl border border-transparent hover:border-primary/20 transition-all group">
              <div className="size-16 rounded-2xl bg-accent-gold/10 text-accent-gold flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-4xl">rocket_launch</span>
              </div>
              <h3 className="text-2xl font-black mb-6">{mission.title}</h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-lg">
                {mission.content}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Statement of Faith */}
      <section className="max-w-7xl mx-auto px-6">
        <div className="bg-primary/5 rounded-[40px] overflow-hidden flex flex-col lg:flex-row border border-primary/10 shadow-lg">
          <div className="lg:w-1/2 p-12 md:p-20 space-y-8">
            <span className="text-primary font-bold uppercase tracking-widest text-sm">Doctrine & Beliefs</span>
            <h2 className="text-5xl font-black font-serif italic">Our Statement of Faith</h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 italic">
              "For by grace are ye saved through faith; and that not of yourselves: it is the gift of God." — Ephesians 2:8
            </p>
            <div className="space-y-8 pt-4">
              {[
                { title: 'Salvation through Grace', desc: 'We believe in the redemptive work of Jesus Christ as the only means of salvation.', icon: 'auto_awesome' },
                { title: 'Holiness & Sanctification', desc: 'We advocate for a life of purity empowered by the Holy Spirit.', icon: 'verified' },
                { title: 'Biblical Authority', desc: 'The Holy Scriptures are our infallible guide in all matters.', icon: 'menu_book' }
              ].map((item, idx) => (
                <div key={idx} className="flex gap-6">
                  <span className="material-symbols-outlined text-primary text-3xl">{item.icon}</span>
                  <div>
                    <h4 className="font-bold text-xl">{item.title}</h4>
                    <p className="text-gray-500">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <button className="bg-primary text-white px-8 py-4 rounded-xl font-bold shadow-lg hover:bg-primary/90 transition-all">
              Download Full Doctrine
            </button>
          </div>
          <div className="lg:w-1/2 min-h-[280px] sm:min-h-[500px] bg-cover bg-center" style={{ backgroundImage: 'url(/assets/images/belief.jpg)' }} />
        </div>
      </section>
    </div>
  );
};

export default About;
