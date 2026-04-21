import React from 'react';
import { Bell, Search, User, ChevronDown } from 'lucide-react';

export default function Header() {
  return (
    <header className="h-14 border-b border-zinc-800 bg-zinc-900 flex items-center justify-between px-6 sticky top-0 z-40">
      <div className="flex items-center gap-4 text-[10px] font-mono">
        <span className="text-zinc-500 uppercase tracking-wider">Network: <span className="text-zinc-200">Sentinel-4</span></span>
        <span className="text-zinc-500 uppercase tracking-wider">Uptime: <span className="text-accent underline decoration-accent/20">99.98%</span></span>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
          <input 
            type="text"
            placeholder="Search hash, URL..."
            className="bg-zinc-950 border border-zinc-800 rounded-full px-8 py-1.5 text-xs w-64 focus:outline-none focus:border-accent text-zinc-300 placeholder:text-zinc-600 font-mono transition-all"
          />
        </div>
        <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center">
          <User className="w-4 h-4 text-zinc-500" />
        </div>
      </div>
    </header>
  );
}
