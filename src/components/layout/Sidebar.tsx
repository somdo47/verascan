import React from 'react';
import { 
  Shield, 
  LayoutDashboard, 
  Upload, 
  History, 
  Settings, 
  FileSearch,
  AlertTriangle,
  Zap,
  LogOut,
  User
} from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../../lib/AuthContext';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const { user, signOut } = useAuth();
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'analyze', label: 'Analyze File', icon: Upload },
    { id: 'history', label: 'History', icon: History },
    { id: 'insights', label: 'Threat Insights', icon: Zap },
  ];

  return (
    <div className="w-56 bg-zinc-900 border-r border-zinc-800 flex flex-col h-screen fixed left-0 top-0 z-50">
      <div className="p-4 flex items-center gap-2 mb-8">
        <div className="w-6 h-6 bg-accent rounded-sm flex items-center justify-center font-bold text-black text-xs">
          VM
        </div>
        <span className="text-sm font-bold uppercase tracking-widest text-zinc-200">
          Verifiable.AI
        </span>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        <div className="mono-label mb-2 ml-2">Operations</div>
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded transition-all duration-200 text-sm ${
              activeTab === item.id 
                ? 'bg-zinc-800 text-accent font-bold' 
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
            }`}
          >
            <item.icon className="w-4 h-4" />
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 mt-auto">
        <div className="bg-zinc-950 border border-zinc-800 rounded p-3 mb-4 overflow-hidden">
           <div className="flex items-center gap-2 mb-2">
             {user?.photoURL ? (
               <img src={user.photoURL} className="w-6 h-6 rounded-full border border-zinc-700" alt="Avatar" referrerPolicy="no-referrer" />
             ) : (
               <div className="w-6 h-6 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center"><User className="w-3 h-3 text-zinc-500" /></div>
             )}
             <div className="min-w-0">
               <p className="text-[10px] text-zinc-100 font-bold truncate tracking-tight">{user?.displayName}</p>
               <p className="text-[9px] text-zinc-500 truncate font-mono uppercase tracking-tighter">SEC_LVL_4</p>
             </div>
           </div>
          <div className="mono-label mb-1 uppercase text-[8px]">Integrity Node</div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
            <span className="text-[9px] font-mono text-zinc-500">v0.8.12-secure</span>
          </div>
        </div>

        <button 
          onClick={signOut}
          className="w-full flex items-center gap-3 px-3 py-2 rounded text-zinc-500 hover:text-red-400 hover:bg-red-400/5 transition-colors text-xs font-bold uppercase tracking-tight"
        >
          <LogOut className="w-4 h-4" />
          <span>Terminate Link</span>
        </button>
      </div>
    </div>
  );
}
