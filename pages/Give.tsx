
import React, { useState } from 'react';
/* Added missing Link import */
import { Link } from 'react-router-dom';
import { rawChurchData } from '../data';

const Give: React.FC = () => {
  const [amount, setAmount] = useState('50');
  const [method, setMethod] = useState<'momo' | 'card'>('momo');
  const givingOptions = rawChurchData?.givingOptions || [];
  const givingClosing = rawChurchData?.givingClosing || { message: '', scripture: '' };

  return (
    <div className="bg-background-light dark:bg-background-dark">
      {/* Hero */}
      <section className="relative h-[320px] sm:h-[400px] flex items-center justify-center text-center text-white">
        <div className="absolute inset-0 bg-black/60 z-10" />
        <img 
          src="/assets/images/give.jpg" 
          className="absolute inset-0 w-full h-full object-cover object-[center_22%] md:object-[center_18%]" 
          alt="Church giving" 
        />
        <div className="relative z-20 max-w-3xl px-6 space-y-6">
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-black italic font-serif">The Blessing of Giving</h1>
          <p className="text-base sm:text-xl italic font-medium">"God loves a cheerful giver." — 2 Corinthians 9:7</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 py-16 grid lg:grid-cols-5 gap-12">
        {/* Donation Form */}
        <div className="lg:col-span-3">
          <div className="bg-white dark:bg-[#1a212e] rounded-3xl shadow-xl overflow-hidden border border-[#dbdee6] dark:border-white/5">
            <div className="p-8 border-b border-[#dbdee6] dark:border-white/5 flex justify-between items-center bg-gray-50/50 dark:bg-slate-800/50">
              <h3 className="text-xl font-bold">Secure Donation</h3>
              <div className="flex items-center gap-2 text-green-500">
                <span className="material-symbols-outlined text-sm">lock</span>
                <span className="text-[10px] font-black uppercase tracking-widest">SSL Encrypted</span>
              </div>
            </div>

            <div className="p-8 space-y-8">
              {/* Amount Selection */}
              <div className="space-y-4">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-500">Select Amount</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {['50', '100', '200', '500'].map(val => (
                    <button
                      key={val}
                      onClick={() => setAmount(val)}
                      className={`h-12 rounded-xl border-2 font-bold transition-all ${
                        amount === val 
                          ? 'border-primary bg-primary/10 text-primary' 
                          : 'border-transparent bg-gray-100 dark:bg-slate-800 hover:bg-gray-200'
                      }`}
                    >
                      GH₵ {val}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-gray-400">GH₵</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full h-14 pl-14 rounded-xl border-[#dbdee6] dark:border-white/10 dark:bg-slate-900 focus:ring-primary focus:border-primary font-bold text-lg"
                    placeholder="Other Amount"
                  />
                </div>
              </div>

              {/* Designation */}
              <div className="space-y-4">
                <label className="text-xs font-bold uppercase tracking-widest text-gray-500 block">Where should this gift go?</label>
                <select className="w-full h-14 rounded-xl border-[#dbdee6] dark:border-white/10 dark:bg-slate-900 focus:ring-primary focus:border-primary">
                  <option>General Tithe</option>
                  <option>Sunday Offering</option>
                  <option>Missions & Outreach</option>
                  <option>Building Project</option>
                </select>
              </div>

              {/* Payment Method */}
              <div className="space-y-4">
                <label className="text-xs font-bold uppercase tracking-widest text-gray-500 block">Payment Method</label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => setMethod('momo')}
                    className={`flex items-center justify-center gap-3 p-4 rounded-xl border-2 transition-all ${
                      method === 'momo' ? 'border-primary bg-primary/5' : 'border-transparent bg-gray-100 dark:bg-slate-800'
                    }`}
                  >
                    <span className="material-symbols-outlined text-primary">phone_android</span>
                    <div className="text-left">
                      <p className="font-bold text-sm">Mobile Money</p>
                      <p className="text-[10px] uppercase text-gray-500">MTN, Telecel, AT</p>
                    </div>
                  </button>
                  <button
                    onClick={() => setMethod('card')}
                    className={`flex items-center justify-center gap-3 p-4 rounded-xl border-2 transition-all ${
                      method === 'card' ? 'border-primary bg-primary/5' : 'border-transparent bg-gray-100 dark:bg-slate-800'
                    }`}
                  >
                    <span className="material-symbols-outlined text-gray-500">credit_card</span>
                    <div className="text-left">
                      <p className="font-bold text-sm">Card</p>
                      <p className="text-[10px] uppercase text-gray-500">Visa, Mastercard</p>
                    </div>
                  </button>
                </div>
              </div>

              {method === 'momo' && (
                <div className="space-y-4 animate-fadeIn">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-500 block">Mobile Money Number</label>
                  <div className="flex gap-2">
                    <div className="w-20 flex items-center justify-center bg-gray-100 dark:bg-slate-800 rounded-xl font-bold border border-[#dbdee6] dark:border-white/10">+233</div>
                    <input className="flex-1 h-14 rounded-xl border-[#dbdee6] dark:border-white/10 dark:bg-slate-900 focus:ring-primary focus:border-primary" placeholder="24 123 4567" type="tel" />
                  </div>
                </div>
              )}

              <button className="w-full bg-primary hover:bg-primary/90 text-white font-bold h-16 rounded-xl text-xl shadow-lg shadow-primary/20 transition-all flex items-center justify-center gap-3">
                <span className="material-symbols-outlined">favorite</span>
                Give GH₵ {amount || '0'} Now
              </button>

              <p className="text-center text-xs text-gray-500 leading-relaxed">
                By clicking "Give Now", you agree to our Terms of Service. Your donation is processed securely through SSL encryption and verified Ghanaian payment gateways.
              </p>
            </div>
          </div>
        </div>

        {/* Info Column */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-primary text-white p-10 rounded-3xl shadow-lg relative overflow-hidden">
            <div className="absolute right-0 bottom-0 opacity-10 translate-x-1/4 translate-y-1/4">
              <span className="material-symbols-outlined text-[200px]">volunteer_activism</span>
            </div>
            <h4 className="text-2xl font-bold mb-4 relative z-10">God's Promise</h4>
            <p className="text-white/90 leading-relaxed mb-6 relative z-10 italic text-lg font-serif">
              "{givingClosing.message}"
            </p>
            <p className="text-sm font-bold relative z-10">— {givingClosing.scripture}</p>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 px-2">Biblical Wisdom</h4>
            {[
              { text: 'Bring the whole tithe into the storehouse, that there may be food in my house. Test me in this... and see if I will not throw open the floodgates of heaven.', ref: 'Malachi 3:10' },
              { text: 'Honor the Lord with your wealth, with the firstfruits of all your crops.', ref: 'Proverbs 3:9' }
            ].map((quote, idx) => (
              <div key={idx} className="bg-white dark:bg-[#1a212e] p-6 rounded-2xl border border-[#dbdee6] dark:border-white/5 shadow-sm">
                <span className="material-symbols-outlined text-primary mb-3">format_quote</span>
                <p className="italic text-gray-700 dark:text-gray-300 mb-3">{quote.text}</p>
                <p className="text-sm font-bold text-primary">{quote.ref}</p>
              </div>
            ))}
          </div>

          <div className="p-8 bg-gray-100 dark:bg-slate-900/50 rounded-2xl border-2 border-dashed border-gray-300 dark:border-slate-700 text-center">
            <p className="text-sm font-medium mb-3">Having trouble with your donation?</p>
            <Link to="/contact" className="text-primary font-bold hover:underline">Contact Church Office</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Give;
