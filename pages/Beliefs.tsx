import React from 'react';
import { rawChurchData } from '../data';

const Beliefs: React.FC = () => {
  const beliefs = rawChurchData?.beliefs || { title: 'Declaration of faith', doctrines: [] };

  return (
    <div className="space-y-12 pb-20">
      {/* Hero */}
      <section className="px-6 py-10">
        <div className="max-w-7xl mx-auto h-[400px] rounded-[40px] bg-gradient-to-br from-primary to-primary/70 overflow-hidden relative flex items-center justify-center">
          <div className="text-center p-6 space-y-4 z-10">
            <h1 className="text-white text-5xl md:text-7xl font-black font-serif italic">{beliefs.title}</h1>
            <p className="text-white/90 text-xl italic font-medium max-w-2xl mx-auto">
              The doctrinal foundation of Well of Salvation Ministries
            </p>
          </div>
        </div>
      </section>

      {/* Doctrines Grid */}
      <section className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {beliefs.doctrines?.map((doctrine: any) => (
            <div key={doctrine.number} className="bg-white dark:bg-slate-900 p-8 rounded-[32px] border border-[#f0f1f4] dark:border-white/5 shadow-sm hover:shadow-lg transition-all">
              <div className="flex items-start gap-6">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-primary text-white font-black">
                    {doctrine.number}
                  </div>
                </div>
                <div className="flex-1 space-y-4">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    {doctrine.title}
                  </h3>
                  
                  {doctrine.content && (
                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                      {doctrine.content}
                    </p>
                  )}

                  {doctrine.parts && (
                    <div className="space-y-3 pl-4 border-l-2 border-primary/20">
                      {doctrine.parts.map((part: any, idx: number) => (
                        <div key={idx}>
                          <p className="text-sm font-bold text-primary mb-1">
                            {part.label}.
                          </p>
                          <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                            {part.content}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-6 pb-10">
        <div className="bg-primary rounded-[32px] p-12 md:p-20 text-center text-white relative overflow-hidden">
          <h2 className="text-4xl md:text-5xl font-black mb-6">Share Our Faith</h2>
          <p className="text-xl text-white/80 max-w-2xl mx-auto mb-10">
            If these doctrines resonate with your heart, join us in our spiritual journey and community.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a href="/contact" className="bg-white text-primary px-10 py-4 rounded-xl font-bold hover:scale-105 transition-transform">
              Connect With Us
            </a>
            <a href="/sermons" className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-10 py-4 rounded-xl font-bold hover:bg-white/20 transition-all">
              Explore Our Messages
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Beliefs;
