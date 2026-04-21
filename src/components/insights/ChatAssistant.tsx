import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { MessageSquare, Send, Sparkles, Bot, User, Loader2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function ChatAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Analyzer active. System at TRL-9. How can I assist with this sample?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{ role: 'user', parts: [{ text: userMessage }] }],
        config: {
          systemInstruction: "You are a professional malware analyst AI. Provide dense, technical, and actionable threat intelligence insights based on provided telemetry. Use bullet points and precise terminology (TTPs, MITRE frameworks)."
        }
      });
      const text = response.text || "No intelligence gathered.";
      setMessages(prev => [...prev, { role: 'assistant', content: text }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: "[CRITICAL] Connection to intelligence core severed." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 flex-1 flex flex-col h-[400px] overflow-hidden group">
      <div className="px-3 py-2 border-b border-zinc-800 bg-zinc-950/30 flex items-center gap-2">
        <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
          <Bot className="w-3 h-3 text-white" />
        </div>
        <h3 className="text-[10px] font-bold uppercase tracking-wider text-zinc-300">Gemini Threat Insight</h3>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin bg-zinc-950/20">
        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <span className="mono-label mb-1 !text-zinc-600 font-bold">{msg.role === 'user' ? 'STATION_01' : 'GEMINI_CORE'}</span>
            <div className={`max-w-[90%] p-2 rounded text-[11px] leading-relaxed ${
              msg.role === 'user' 
                ? 'bg-zinc-800 text-zinc-300 border border-zinc-700' 
                : 'bg-zinc-950/50 text-zinc-400 italic border border-zinc-800'
            }`}>
              {msg.content}
            </div>
          </motion.div>
        ))}
        {isLoading && (
          <div className="flex items-center gap-2 animate-pulse">
            <span className="mono-label !text-accent">PROCESS_QUERY...</span>
          </div>
        )}
      </div>

      <div className="p-3 bg-zinc-950/50 border-t border-zinc-800">
        <div className="relative flex items-center bg-zinc-900 border border-zinc-700 rounded px-2 focus-within:border-accent group transition-all">
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Query telemetry..."
            className="flex-1 bg-transparent border-none focus:ring-0 text-[11px] text-zinc-300 py-2 placeholder:text-zinc-600 font-mono"
          />
          <button 
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="text-zinc-600 hover:text-accent transition-colors disabled:opacity-30"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
