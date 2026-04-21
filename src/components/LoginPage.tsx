import React from 'react';
import { useAuth } from '../lib/AuthContext';
import { ShieldCheck, Lock, LogIn } from 'lucide-react';
import { motion } from 'motion/react';

export default function LoginPage() {
  const { login } = useAuth();

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500 blur-[120px] rounded-full" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-zinc-900 border border-zinc-800 p-8 relative z-10"
      >
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="w-12 h-12 bg-zinc-950 border border-zinc-800 rounded flex items-center justify-center mb-4">
            <ShieldCheck className="w-6 h-6 text-accent" />
          </div>
          <h1 className="text-2xl font-black text-white uppercase tracking-tighter font-mono">
            VeraScan <span className="text-accent underline underline-offset-4 decoration-accent/20">Access</span>
          </h1>
          <p className="text-zinc-500 font-mono text-[11px] mt-2 uppercase tracking-wider">
            Deterministic Identity Verification Required
          </p>
        </div>

        <div className="space-y-6">
          <div className="p-4 bg-zinc-950 border border-zinc-800 rounded text-[10px] font-mono text-zinc-500 leading-relaxed uppercase">
            <div className="flex items-start gap-3">
              <Lock className="w-3.5 h-3.5 text-zinc-700 mt-0.5 shrink-0" />
              <p>
                By proceeding, you attest that you are an authorized analyst. 
                Full-spectrum activity logs are active on this node.
              </p>
            </div>
          </div>

          <button 
            onClick={login}
            className="w-full flex items-center justify-center gap-3 bg-accent text-black py-3 px-4 font-bold uppercase tracking-tight text-xs hover:bg-emerald-400 transition-all active:scale-95 shadow-[0_0_20px_rgba(16,185,129,0.2)]"
          >
            <LogIn className="w-4 h-4" />
            Establish Google Link
          </button>

          <div className="flex items-center gap-2 justify-center py-4">
            <div className="h-px flex-1 bg-zinc-800" />
            <span className="text-[10px] font-mono text-zinc-700 uppercase">Secure_OAuth_2.0</span>
            <div className="h-px flex-1 bg-zinc-800" />
          </div>

          <div className="text-center">
            <p className="text-[9px] font-mono text-zinc-600 uppercase tracking-widest">
              Standard encryption protocols enabled
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
