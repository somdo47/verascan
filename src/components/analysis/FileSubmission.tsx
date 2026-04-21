import React, { useState, useRef } from 'react';
import { Upload, Link as LinkIcon, File, X, Sparkles, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface FileSubmissionProps {
  onAnalyze: (file: File | string) => void;
  isLoading: boolean;
}

export default function FileSubmission({ onAnalyze, isLoading }: FileSubmissionProps) {
  const [method, setMethod] = useState<'file' | 'url'>('file');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [url, setUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const triggerAnalysis = () => {
    if (method === 'file' && selectedFile) {
      onAnalyze(selectedFile);
    } else if (method === 'url' && url) {
      onAnalyze(url);
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 p-4 h-auto flex flex-col justify-between group">
      <div className="flex items-center justify-between mb-4">
        <span className="mono-label">Malware sample entry</span>
        <div className="flex gap-2">
          <button 
            onClick={() => setMethod('file')}
            className={`text-[10px] font-bold uppercase tracking-tight px-2 py-1 transition-all ${method === 'file' ? 'text-accent border-b border-accent' : 'text-zinc-600'}`}
          >
            File
          </button>
          <button 
            onClick={() => setMethod('url')}
            className={`text-[10px] font-bold uppercase tracking-tight px-2 py-1 transition-all ${method === 'url' ? 'text-accent border-b border-accent' : 'text-zinc-600'}`}
          >
            URL
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {method === 'file' ? (
          <motion.div
            key="file-tab"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`border-2 border-dashed border-zinc-800 rounded-lg h-24 flex flex-col items-center justify-center gap-1 cursor-pointer hover:border-zinc-700 transition-colors ${selectedFile ? 'bg-accent/5 border-accent/20' : ''}`}
            onClick={() => fileInputRef.current?.click()}
          >
            <input ref={fileInputRef} type="file" className="hidden" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} />
            <Upload className={`w-5 h-5 ${selectedFile ? 'text-accent' : 'text-zinc-700'}`} />
            <span className="text-[10px] text-zinc-500 font-mono truncate max-w-[200px]">
              {selectedFile ? selectedFile.name : 'Drop file or click to upload'}
            </span>
          </motion.div>
        ) : (
          <motion.div
            key="url-tab"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="h-24 flex items-center justify-center bg-zinc-950 border border-zinc-800 rounded-lg p-3"
          >
            <div className="relative w-full">
              <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-600" />
              <input 
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://remote.url/malware"
                className="w-full bg-transparent border-none text-[10px] font-mono text-zinc-300 pl-8 focus:ring-0 placeholder:text-zinc-700"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-4 flex gap-2">
         {selectedFile && (
           <button 
            onClick={() => setSelectedFile(null)}
            className="bg-zinc-800 text-zinc-500 px-3 py-1.5 rounded text-[10px] font-bold uppercase tracking-tight hover:text-red-400"
           >
             Clear
           </button>
         )}
         <button
          onClick={triggerAnalysis}
          disabled={isLoading || (!selectedFile && !url)}
          className={`flex-1 bg-accent text-black px-3 py-1.5 rounded text-[10px] font-bold uppercase tracking-tight transition-all disabled:opacity-50 disabled:grayscale`}
        >
          {isLoading ? 'Decrypting...' : 'Initiate Analysis'}
        </button>
      </div>
    </div>
  );
}
