import React from 'react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  ShieldX, 
  Terminal, 
  Fingerprint, 
  Clock, 
  Copy, 
  ExternalLink,
  Cpu,
  Globe,
  Database,
  Lock,
  MessageSquare
} from 'lucide-react';
import { motion } from 'motion/react';

interface AnalysisResultProps {
  data: {
    hash: string;
    filename: string;
    riskScore: number;
    status: 'clean' | 'suspicious' | 'malicious' | 'critical';
    timestamp: string;
    behaviors: string[];
    iocs: { type: string; value: string }[];
    executionTimeline: { time: string; event: string; status: 'info' | 'warn' | 'error' }[];
  }
}

export default function AnalysisView({ data }: AnalysisResultProps) {
  const getRiskColor = (status: string) => {
    switch (status) {
      case 'clean': return 'bg-emerald-950 text-emerald-500';
      case 'suspicious': return 'bg-amber-950 text-amber-500';
      case 'malicious': return 'bg-red-950 text-red-500';
      case 'critical': return 'bg-red-950 text-red-500';
      default: return 'bg-zinc-800 text-zinc-400';
    }
  };

  return (
    <div className="grid grid-cols-12 gap-4 flex-1">
      <div className="col-span-12 flex items-center justify-between pointer-events-auto mb-2">
        <div className="flex items-center gap-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-200">
            Active Analysis: <span className="text-zinc-500 font-normal">{data.filename}</span>
          </h2>
          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${getRiskColor(data.status)}`}>
            {data.status} Risk
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="mono-label">Integrity Status:</span>
          <span className="text-[10px] font-mono text-accent bg-emerald-500/10 px-1.5 py-0.5 rounded border border-accent/20">ATTESTED</span>
        </div>
      </div>

      <div className="col-span-8 flex flex-col gap-4">
        <div className="bg-zinc-900 border border-zinc-800 flex-1 flex flex-col overflow-hidden">
          <div className="p-3 border-b border-zinc-800 flex justify-between items-center bg-zinc-950/30">
             <div className="flex items-center gap-2">
               <Terminal className="w-3.5 h-3.5 text-accent" />
               <h3 className="text-[10px] font-bold uppercase tracking-wider text-zinc-300">Sandbox Telemetry</h3>
             </div>
             <span className="mono-label">V3.4_SECURE</span>
          </div>
          
          <div className="flex-1 grid grid-cols-2 p-4 gap-4 overflow-hidden">
            <div className="flex flex-col gap-4">
              <div className="p-3 bg-zinc-950/50 border border-zinc-800 rounded">
                <div className="mono-label mb-2">Internal Risk Matrix</div>
                <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden mb-2">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${data.riskScore}%` }}
                    className={`h-full ${data.riskScore > 75 ? 'bg-red-500' : 'bg-amber-500'}`} 
                  />
                </div>
                <div className="flex justify-between text-[9px] font-mono">
                  <span className={data.riskScore > 75 ? 'text-red-500' : 'text-amber-500'}>DETECTION: {data.riskScore / 10}</span>
                  <span className="text-zinc-500">HEURISTIC_SCORE_04</span>
                </div>
              </div>

              <div className="space-y-1.5 overflow-y-auto max-h-[250px] scrollbar-thin">
                <div className="mono-label mb-1">Identified Behaviors</div>
                {data.behaviors.map((b, i) => (
                  <div key={i} className="p-2 border-l border-zinc-700 bg-zinc-800/30 text-[11px] leading-tight text-zinc-400">
                    {b}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3 overflow-hidden">
              <div className="mono-label">Indicators of Compromise (IOC)</div>
              <div className="flex-1 bg-zinc-950 border border-zinc-800 rounded p-2 overflow-y-auto font-mono text-[10px] leading-relaxed text-zinc-500 scrollbar-thin">
                {data.iocs.map((ioc, i) => (
                  <p key={i} className={i % 2 === 0 ? 'text-accent' : i % 3 === 0 ? 'text-red-400' : ''}>
                    [{new Date().toISOString().split('T')[1].slice(0, 5)}] {ioc.type}: {ioc.value}
                  </p>
                ))}
                <p className="text-zinc-600 mt-2">-- END OF STREAM --</p>
              </div>
            </div>
          </div>
        </div>

        <div className="h-24 bg-zinc-900 border border-zinc-800 p-3 flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <div className="mono-label tracking-tight">Verifiable Cryptographic Proof</div>
            <button className="text-[9px] font-bold text-accent hover:underline uppercase tracking-widest">Verify ZK-Proof</button>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-zinc-950 border border-zinc-800 p-2 rounded flex-1 flex items-center justify-between font-mono text-[10px]">
              <span className="text-zinc-600 uppercase">SHA256:</span>
              <span className="text-zinc-400 truncate ml-2 font-mono">{data.hash}</span>
              <Copy className="w-3 h-3 text-zinc-700 hover:text-zinc-400 cursor-pointer transition-colors" />
            </div>
            <div className="bg-zinc-950 border border-zinc-800 p-2 rounded w-40 text-[10px] font-mono border-l-2 border-accent text-zinc-300">
              ATTESTATION: SIGNED
            </div>
          </div>
        </div>
      </div>

      <div className="col-span-4 flex flex-col gap-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg flex-1 flex flex-col overflow-hidden max-h-[450px]">
           <div className="px-4 py-3 border-b border-zinc-800 bg-zinc-950/30 flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            <span className="mono-label !text-zinc-300">Execution Timeline</span>
          </div>
          <div className="p-4 overflow-y-auto flex-1 space-y-4 scrollbar-thin">
            {data.executionTimeline.map((item, i) => (
              <div key={i} className="flex gap-3 relative group">
                <div className={`w-2 h-2 rounded-full mt-1 shrink-0 ${
                  item.status === 'error' ? 'bg-red-500' : item.status === 'warn' ? 'bg-amber-500' : 'bg-accent'
                }`} />
                <div className="space-y-0.5">
                  <p className="text-[9px] font-mono text-zinc-600 uppercase">{item.time}</p>
                  <p className="text-[11px] text-zinc-400 font-medium group-hover:text-zinc-200 transition-colors">{item.event}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="bg-zinc-900 border border-zinc-800 p-3 rounded-lg">
           <div className="flex items-center justify-between mb-2">
            <span className="mono-label">Confidential VM Identity</span>
            <Lock className="w-3 h-3 text-zinc-600" />
           </div>
           <div className="p-2 bg-zinc-950 rounded text-[9px] font-mono text-zinc-500 leading-tight">
             ID: INTEL_TDX_88X9<br/>
             CERT: X509_v3_SIGNED<br/>
             PCR_8: 0x8a92...b12
           </div>
        </div>
      </div>
    </div>
  );
}

const Zap = ({ className }: { className?: string }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 14.71 14.71 4" /><path d="M20 9.29 9.29 20" /><path d="m15 15-.5.5" /><path d="m9 9-.5.5" /></svg>;
