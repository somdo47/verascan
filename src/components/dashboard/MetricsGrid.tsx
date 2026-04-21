import React, { useEffect, useState } from 'react';
import { Shield, Bug, AlertTriangle, Activity } from 'lucide-react';
import { motion } from 'motion/react';
import { db } from '../../lib/firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { useAuth } from '../../lib/AuthContext';

export default function MetricsGrid() {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState({
    total: 0,
    threats: 0,
    avgScore: 0
  });

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'analyses'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => doc.data());
      const total = docs.length;
      const threats = docs.filter((d: any) => d.status === 'malicious' || d.status === 'critical').length;
      const avgScore = total > 0 ? Math.round(docs.reduce((acc: number, curr: any) => acc + curr.riskScore, 0) / total) : 0;
      
      setMetrics({ total, threats, avgScore });
    });

    return unsubscribe;
  }, [user]);

  const stats = [
    { label: 'Analyses Count', value: metrics.total.toString(), icon: Activity, color: 'text-blue-500' },
    { label: 'Threats Blocked', value: metrics.threats.toString(), icon: Bug, color: 'text-red-500' },
    { label: 'Avg Risk Index', value: `${metrics.avgScore}/100`, icon: AlertTriangle, color: 'text-amber-500' },
    { label: 'System Uptime', value: '99.98%', icon: Shield, color: 'text-green-500' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.05 }}
          className="bg-zinc-900 border border-zinc-800 p-3 h-20 flex flex-col justify-between hover:border-zinc-700 transition-all group"
        >
          <span className="mono-label">{stat.label}</span>
          <div className="flex items-baseline justify-between">
            <span className={`text-2xl font-bold font-mono ${stat.color}`}>
              {stat.value}
            </span>
            <stat.icon className={`w-3.5 h-3.5 ${stat.color} opacity-30 group-hover:opacity-100 transition-opacity`} />
          </div>
        </motion.div>
      ))}
    </div>
  );
}
