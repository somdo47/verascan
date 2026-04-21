import React, { useEffect, useState } from 'react';
import { FileText, ChevronRight, AlertCircle, ShieldAlert, ShieldCheck, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { db, handleFirestoreError } from '../../lib/firebase';
import { collection, query, where, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { useAuth } from '../../lib/AuthContext';

export default function HistoryList() {
  const { user } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'analyses'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(20)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setItems(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, 'list', 'analyses');
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  const getRiskIcon = (risk: string) => {
    switch (risk) {
      case 'clean': return <ShieldCheck className="text-emerald-500 w-3.5 h-3.5" />;
      case 'suspicious': return <AlertCircle className="text-amber-500 w-3.5 h-3.5" />;
      case 'malicious': return <ShieldAlert className="text-red-500 w-3.5 h-3.5" />;
      case 'critical': return <ShieldAlert className="text-red-500 w-3.5 h-3.5" />;
      default: return <FileText className="text-zinc-500 w-3.5 h-3.5" />;
    }
  };

  if (loading) {
    return (
      <div className="p-10 flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-zinc-700 animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-zinc-900 border border-zinc-800 flex flex-col group overflow-hidden">
      <div className="px-3 py-2 border-b border-zinc-800 bg-zinc-950/30 flex items-center justify-between">
        <h3 className="text-[10px] font-bold uppercase tracking-wider text-zinc-300">Historical Telemetry</h3>
        <button className="text-[9px] font-bold text-accent hover:underline uppercase">Export .CSV</button>
      </div>
      <div className="divide-y divide-zinc-800">
        {items.length === 0 && (
          <div className="p-8 text-center">
             <p className="text-[10px] font-mono text-zinc-600 uppercase tracking-widest leading-relaxed">
               No telemetry gathered for this node.<br/>Initiate analysis to begin ingestion.
             </p>
          </div>
        )}
        {items.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: index * 0.05 }}
            className="hover:bg-zinc-800/50 transition-all cursor-pointer flex items-center gap-3 px-3 py-2 group/item"
          >
            <div className="shrink-0">
              {getRiskIcon(item.status)}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-zinc-300 font-mono text-[11px] truncate">{item.filename}</span>
                <span className="text-[9px] text-zinc-500 font-mono uppercase italic">
                  {item.filename.split('.').pop() || 'UNKNOWN'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-mono text-zinc-600 truncate max-w-[120px]">{item.hash}</span>
                <div className="w-1 h-1 rounded-full bg-zinc-800" />
                <span className="text-[9px] font-mono text-zinc-600">
                  {item.createdAt?.toDate().toLocaleString() || 'PROCESSING...'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4 shrink-0">
               <div className="text-right">
                <span className={`text-[11px] font-bold font-mono ${item.riskScore > 70 ? 'text-red-500' : item.riskScore > 40 ? 'text-amber-500' : 'text-emerald-500'}`}>
                  {item.riskScore}%
                </span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-zinc-800 group-hover/item:text-accent group-hover/item:translate-x-0.5 transition-all" />
            </div>
          </motion.div>
        ))}
      </div>
      {items.length > 0 && (
        <div className="p-2 border-t border-zinc-800 bg-zinc-950/30 text-center">
          <button className="text-zinc-600 hover:text-zinc-400 transition-colors text-[9px] font-bold uppercase tracking-widest">
            Load Archive Full Index ({items.length})
          </button>
        </div>
      )}
    </div>
  );
}
