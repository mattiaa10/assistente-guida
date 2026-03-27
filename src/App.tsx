import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, MapPin, Calendar, Phone, Menu, X, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { geminiService } from './services/geminiService';

interface Message {
  role: 'user' | 'model';
  text: string;
}

const QUICK_ACTIONS = [
  { label: "Federician Castle", query: "Tell me about the Federician Castle and its esoteric symbols." },
  { label: "Historical Center", query: "What can I see in the historical center (Borgo)?" },
  { label: "Local Food", query: "What are the typical products and where can I eat?" },
  { label: "How to get around", query: "How do I get around Roseto? Parking, buses, etc." },
];

const EXTRA_SECTIONS = [
  {
    title: "Points of Interest",
    icon: <MapPin className="w-5 h-5" />,
    items: ["Federician Castle", "Mushroom Rock", "Vinella Alley", "San Vitale Fountain"]
  },
  {
    title: "Itineraries",
    icon: <Calendar className="w-5 h-5" />,
    items: ["1 Day: The Essentials", "Weekend: Sea & Borgo", "Esoteric Tour"]
  },
  {
    title: "Useful Numbers",
    icon: <Phone className="w-5 h-5" />,
    items: ["Tourist Info", "Pharmacy", "Emergency", "Taxi/NCC"]
  }
];

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: "Welcome to Roseto Capo Spulico! 🌹 I am your official digital assistant. How can I help you discover the beauty and history of our town today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (text: string = input) => {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', text };
    const currentMessages = [...messages, userMessage];
    
    setMessages(currentMessages);
    setInput('');
    setIsLoading(true);

    try {
      // Trasformiamo i messaggi per l'SDK
      const history = currentMessages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      // FIX PROTEZIONE: Gemini vuole che la storia inizi con 'user'
      const firstUserIndex = history.findIndex(m => m.role === 'user');
      const cleanHistory = firstUserIndex !== -1 ? history.slice(firstUserIndex) : [];

      // Rimuoviamo l'ultimo messaggio dalla history perché viene inviato come parametro 'message'
      const historyToSubmit = cleanHistory.slice(0, -1);

      const response = await geminiService.sendMessage(text, historyToSubmit);
      setMessages(prev => [...prev, { role: 'model', text: response || "I'm sorry, I couldn't process that." }]);
    } catch (error) {
      console.error("Error sending message:", error);
      setMessages(prev => [...prev, { role: 'model', text: "I'm having a bit of trouble connecting right now. Please try again in a moment!" }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-bg text-accent overflow-hidden font-sans">
      {/* Sidebar */}
      <AnimatePresence>
        {(isSidebarOpen || (typeof window !== 'undefined' && window.innerWidth >= 1024)) && (
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            className={`fixed lg:relative z-50 w-72 h-full bg-surface border-r border-border p-6 flex flex-col gap-8 shadow-2xl lg:shadow-none ${!isSidebarOpen && 'hidden lg:flex'}`}
          >
            <div className="flex justify-between items-center lg:hidden">
              <span className="font-bold text-xl text-primary">Menu</span>
              <button onClick={() => setIsSidebarOpen(false)} className="text-white/50 hover:text-white"><X /></button>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center led-glow">
                  <Sparkles className="text-white w-7 h-7" />
                </div>
                <div>
                  <h1 className="font-bold leading-tight text-white">Roseto</h1>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-primary font-bold">Official Assistant</p>
                </div>
              </div>
            </div>

            <nav className="flex flex-col gap-8 overflow-y-auto pr-2">
              {EXTRA_SECTIONS.map((section, idx) => (
                <div key={idx} className="flex flex-col gap-4">
                  <div className="flex items-center gap-2 text-white/40 font-bold text-[10px] uppercase tracking-[0.3em]">
                    {section.icon}
                    <span>{section.title}</span>
                  </div>
                  <ul className="flex flex-col gap-3">
                    {section.items.map((item, i) => (
                      <li 
                        key={i} 
                        className="text-sm text-white/60 hover:text-primary cursor-pointer flex items-center gap-2 transition-all group"
                        onClick={() => handleSend(`Tell me more about ${item}`)}
                      >
                        <div className="w-1 h-1 bg-white/20 rounded-full group-hover:bg-primary group-hover:led-glow transition-all"></div>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>

            <div className="mt-auto pt-6 border-t border-border text-[9px] uppercase tracking-widest text-white/30">
              Official Digital Concierge
              <br />
              Roseto Capo Spulico
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col relative bg-bg">
        {/* Header */}
        <header className="h-20 border-b border-border flex items-center justify-between px-8 bg-bg/50 backdrop-blur-xl sticky top-0 z-10">
          <button className="lg:hidden p-2 -ml-2 text-white" onClick={() => setIsSidebarOpen(true)}>
            <Menu className="w-6 h-6" />
          </button>
          
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-white/10">
              <div className="w-2 h-2 bg-primary rounded-full led-glow animate-pulse"></div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-white/80">System Active</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
             <span className="text-sm font-medium text-primary/80 italic tracking-wide">"Your Rosetan Assistant"</span>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-12 space-y-8">
          <div className="max-w-4xl mx-auto space-y-8">
            {messages.map((msg, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[80%] p-6 rounded-3xl ${
                    msg.role === 'user'
                      ? 'bg-primary text-white led-glow-strong rounded-tr-none'
                      : 'bg-surface border border-border text-white/90 rounded-tl-none'
                  }`}
                >
                  {/* FIX TS: Div contenitore per prose invece di passarlo a ReactMarkdown */}
                  <div className="prose prose-invert prose-sm sm:prose-base max-w-none leading-relaxed">
                    <ReactMarkdown>{msg.text}</ReactMarkdown>
                  </div>
                </div>
              </motion.div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-surface border border-border p-5 rounded-2xl rounded-tl-none flex gap-2">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce led-glow"></div>
                  <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:0.2s] led-glow"></div>
                  <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:0.4s] led-glow"></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="p-6 sm:p-10 bg-bg/80 backdrop-blur-xl border-t border-border">
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Quick Actions */}
            {messages.length < 5 && (
              <div className="flex flex-wrap gap-3">
                {QUICK_ACTIONS.map((action, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(action.query)}
                    className="text-[11px] font-bold uppercase tracking-widest px-5 py-2.5 rounded-full border border-border text-white/60 hover:border-primary hover:text-primary hover:led-glow transition-all"
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            )}

            <form
              onSubmit={(e) => { e.preventDefault(); handleSend(); }}
              className="relative flex items-center gap-3 group"
            >
              <div className="flex-1 relative">
                <div className="absolute inset-0 bg-primary/5 blur-xl rounded-full opacity-0 group-focus-within:opacity-100 transition-opacity"></div>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Message the Assistant..."
                  className="w-full pl-8 pr-12 py-4 bg-surface border border-border rounded-full focus:border-primary/50 transition-all outline-none text-white placeholder:text-white/20 relative z-10"
                />
              </div>
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="p-4 bg-primary text-white rounded-full hover:led-glow-strong disabled:opacity-20 disabled:cursor-not-allowed transition-all z-20 flex items-center justify-center shadow-lg shadow-primary/20"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
            <div className="flex justify-center items-center gap-4 text-[9px] uppercase tracking-[0.4em] text-white/20">
              <div className="h-[1px] w-12 bg-white/10"></div>
              Official Protocol
              <div className="h-[1px] w-12 bg-white/10"></div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
