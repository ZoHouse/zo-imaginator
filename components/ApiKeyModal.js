'use client';

import { useState } from 'react';

export default function ApiKeyModal({ onSave }) {
  const [key, setKey] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = key.trim();
    if (!trimmed) { setError('Please enter your API key'); return; }
    onSave(trimmed);
  };

  return (
    <div className="min-h-screen bg-[#030303] flex items-center justify-center px-4 font-inter">
      <div className="w-full max-w-sm bg-[#0a0a0a]/40 backdrop-blur-xl border border-white/10 rounded-xl p-10 shadow-2xl">
        <div className="flex flex-col items-center text-center mb-10">
          <div className="w-20 h-20 mb-6 group hover:scale-110 transition-transform">
            <img src="/zo/zo-coin.png" alt="Zo" className="w-full h-full drop-shadow-[0_0_30px_rgba(242,100,48,0.3)]" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight mb-1">
            Zo Imaginator
          </h1>
          <p className="text-[10px] font-bold text-[#F26430] uppercase tracking-[0.25em] mb-4">
            Zo World Creative Studio
          </p>
          <p className="text-white/40 text-[13px] leading-relaxed px-4">
            Bring your <a href="https://muapi.ai/access-keys" target="_blank" rel="noreferrer" className="text-[#F26430] hover:text-[#FFD2B8] transition-colors">Muapi.ai</a> key to unlock 200+ image and video models
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="block text-xs font-bold text-white/30 ml-1">
              API Access Key
            </label>
            <input
              type="password"
              value={key}
              onChange={(e) => { setKey(e.target.value); setError(''); }}
              placeholder="Paste your key here..."
              className="w-full bg-white/5 border border-white/[0.03] rounded-md px-5 py-3 text-sm text-white placeholder:text-white/10 focus:outline-none focus:ring-1 focus:ring-[#F26430]/30 focus:bg-white/[0.07] transition-all"
              suppressHydrationWarning
            />
            {error && <p className="mt-2 text-red-500/80 text-[11px] font-medium ml-1">{error}</p>}
          </div>

          <button
            type="submit"
            className="w-full bg-[#F26430] text-black font-medium py-2.5 rounded-md hover:bg-[#FFD2B8] hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-[#F26430]/5"
            suppressHydrationWarning
          >
            Get Started
          </button>

          <p className="text-center text-[12px] text-white/20 pt-2">
            Need a key?{' '}
            <a href="https://muapi.ai/access-keys" target="_blank" rel="noreferrer" className="text-white/40 hover:text-[#F26430] transition-colors font-medium">
              Get one free →
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}
