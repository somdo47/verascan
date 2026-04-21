import React, { useState } from 'react';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import MetricsGrid from './components/dashboard/MetricsGrid';
import FileSubmission from './components/analysis/FileSubmission';
import AnalysisView from './components/analysis/AnalysisView';
import ChatAssistant from './components/insights/ChatAssistant';
import HistoryList from './components/history/HistoryList';
import LoginPage from './components/LoginPage';
import { motion, AnimatePresence } from 'motion/react';
import { LayoutDashboard, ShieldCheck, History as HistoryIcon, Zap, Loader2 } from 'lucide-react';
import { useAuth } from './lib/AuthContext';
import { analyzeSample, AnalysisResult } from './services/analysisEngine';

type Tab = 'dashboard' | 'analyze' | 'history' | 'insights';

export default function App() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [isLoading, setIsLoading] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [currentAnalysis, setCurrentAnalysis] = useState<AnalysisResult | null>(null);

  const handleStartAnalysis = async (file: File | string) => {
    if (!user) return;
    setIsLoading(true);
    
    try {
      const name = typeof file === 'string' ? 'Remote.URL' : file.name;
      const type = typeof file === 'string' ? 'network/url' : file.type;
      
      const result = await analyzeSample(user.uid, name, type);
      
      setCurrentAnalysis(result);
      setIsLoading(false);
      setShowResult(true);
      setActiveTab('analyze');
    } catch (error) {
      console.error("Critical Analysis Engine Failure:", error);
      setIsLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-8 h-8 text-accent animate-spin" />
        <p className="text-[10px] font-mono text-zinc-600 uppercase tracking-widest">Hydrating Sentinel Node...</p>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-400 font-sans selection:bg-accent/30 selection:text-white overflow-hidden">
      <Sidebar activeTab={activeTab} setActiveTab={(tab) => {
        setActiveTab(tab as Tab);
        if (tab !== 'analyze') setShowResult(false);
      }} />
      
      <div className="pl-56 flex flex-col min-h-screen no-scroll">
        <Header />
        
        <main className="flex-1 p-4 overflow-hidden flex flex-col">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-12 gap-4 h-full"
              >
                <div className="col-span-12">
                   <MetricsGrid />
                </div>

                <div className="col-span-8 flex flex-col gap-4">
                  <div className="bg-zinc-900 border border-zinc-800 flex-1 flex flex-col">
                    <div className="p-3 border-b border-zinc-800 flex justify-between items-center bg-zinc-950/30">
                      <h3 className="text-[10px] font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
                        <HistoryIcon className="w-3.5 h-3.5 text-accent" />
                        Historical Operational Logs
                      </h3>
                      <button className="text-[9px] text-zinc-500 hover:text-zinc-300 transition-colors uppercase font-mono">Filter: All_Nodes</button>
                    </div>
                    <div className="flex-1 overflow-y-auto scrollbar-thin">
                      <HistoryList />
                    </div>
                  </div>
                </div>

                <div className="col-span-4 flex flex-col gap-4">
                   <ChatAssistant />
                   <div className="mt-auto">
                     <FileSubmission onAnalyze={handleStartAnalysis} isLoading={isLoading} />
                   </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'analyze' && (
              <motion.div
                key="analyze"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col"
              >
                {!showResult ? (
                  <div className="flex-1 flex flex-col items-center justify-center space-y-8">
                     <div className="text-center space-y-2">
                      <h1 className="text-3xl font-black text-white uppercase tracking-tighter font-mono">
                        Security <span className="text-accent underline underline-offset-4 decoration-accent/20">Detonator</span>
                      </h1>
                      <p className="text-zinc-500 max-w-lg mx-auto font-mono text-[11px] leading-relaxed">
                        Deterministic ZK-STARK sandbox execution. System ready for ingestion.
                      </p>
                    </div>
                    <div className="w-full max-w-xl">
                      <FileSubmission onAnalyze={handleStartAnalysis} isLoading={isLoading} />
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col space-y-4">
                    <div className="flex items-center justify-between">
                       <button 
                        onClick={() => setShowResult(false)}
                        className="bg-zinc-900 border border-zinc-800 text-zinc-500 px-4 py-1.5 rounded text-[10px] font-bold uppercase tracking-widest hover:text-zinc-200 hover:bg-zinc-800 transition-all"
                      >
                        ← Eject Result
                      </button>
                    </div>
                    {currentAnalysis && <AnalysisView data={currentAnalysis} />}
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'history' && (
              <motion.div
                key="history"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4 h-full flex flex-col"
              >
                <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                  <h1 className="text-xl font-bold text-white uppercase tracking-tighter font-mono flex items-center gap-2">
                    Repository <span className="text-accent">Archive</span>
                  </h1>
                </div>
                <div className="flex-1 overflow-y-auto scrollbar-thin rounded-lg border border-zinc-800 bg-zinc-900">
                  <HistoryList />
                </div>
              </motion.div>
            )}

            {activeTab === 'insights' && (
              <motion.div
                key="insights"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full max-w-4xl mx-auto w-full flex flex-col py-10"
              >
                <div className="text-center space-y-2 mb-10">
                   <h1 className="text-4xl font-black text-white uppercase tracking-tighter font-mono">
                    Neural <span className="text-accent">Core</span>
                  </h1>
                  <p className="text-zinc-500 font-mono text-[11px] max-w-md mx-auto uppercase tracking-wider">
                    Distributed LLM intelligence for pattern recognition & threat attribution.
                  </p>
                </div>
                <ChatAssistant />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <footer className="h-10 border-t border-zinc-800 flex items-center justify-between px-6 bg-zinc-900/50 backdrop-blur-sm">
          <p className="text-[9px] font-mono text-zinc-600 uppercase tracking-widest leading-none">© 2024 VeraScan Systems | v0.8.12-secure-stable</p>
          <div className="flex gap-4 text-[9px] font-mono text-zinc-600 uppercase tracking-[0.1em] leading-none">
            <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse"/> NODE: sentinel-4</span>
            <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 bg-blue-500 rounded-full"/> AUTH: verified_client</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
