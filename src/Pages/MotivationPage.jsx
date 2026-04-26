import React, { useState, useEffect } from 'react';
import HomeLayout from '../Layout/HomeLayout';
import { 
  Brain, 
  Target, 
  ShieldAlert, 
  Zap, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp, 
  Timer 
} from 'lucide-react';
import toast from 'react-hot-toast';

function MotivationPage() {
  const [selectedMood, setSelectedMood] = useState(null);
  const [checklist, setChecklist] = useState({
    setup: false,
    risk: false,
    rr: false,
    calm: false
  });

  const moods = [
    { id: 'confident', label: '😎 Confident', status: 'Optimal', advice: 'Stay disciplined. Don\'t over-leverage just because you feel good.', color: 'text-green-400', bg: 'bg-green-500/10' },
    { id: 'revenge', label: '😤 Revenge', status: 'DANGEROUS', advice: 'STOP. You are chasing the market. Close the charts for 2 hours.', color: 'text-red-400', bg: 'bg-red-500/10' },
    { id: 'fear', label: '😰 Fearful', status: 'Hesitant', advice: 'Trust your backtesting. If the setup is there, take the risk defined.', color: 'text-orange-400', bg: 'bg-orange-500/10' },
    { id: 'greedy', label: '🤑 Greedy', status: 'High Risk', advice: 'The market doesn\'t owe you more. Secure your partials now.', color: 'text-purple-400', bg: 'bg-purple-500/10' },
  ];

  const dailyQuotes = [
    "Your job is to follow the process, not to predict the future.",
    "A missed trade is better than a forced loss.",
    "The market pays you for your patience, not your activity.",
    "Professional traders think in probabilities; amateurs think in outcomes."
  ];

  const [quote, setQuote] = useState(dailyQuotes[0]);

  useEffect(() => {
    setQuote(dailyQuotes[Math.floor(Math.random() * dailyQuotes.length)]);
  }, []);

  const allChecked = Object.values(checklist).every(val => val === true);

  return (
    <HomeLayout>
      <div className="max-w-6xl mx-auto pb-20 px-4">
        
        {/* 🚀 Header & Daily Reminder */}
        <header className="text-center mb-12">
          <div className="inline-block p-3 bg-blue-600/10 rounded-2xl mb-4 border border-blue-500/20">
            <Brain className="text-blue-500" size={32} />
          </div>
          <h1 className="text-4xl font-black text-white uppercase tracking-tighter italic">Mindset & Psychology</h1>
          <div className="mt-6 p-4 bg-gray-900 border-l-4 border-blue-600 rounded-r-xl max-w-2xl mx-auto">
            <p className="text-gray-400 italic font-medium">"{quote}"</p>
          </div>
        </header>

        {/* 🔥 1. TOP CORE TRADING TRUTHS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {[
            { title: "Follow the System", desc: "Your job is not to make money, it's to execute perfectly.", icon: <Target /> },
            { title: "Business Expense", desc: "Losses are just the cost of doing business. Don't take them personally.", icon: <ShieldAlert /> },
            { title: "Think Probabilities", icon: <TrendingUp />, desc: "One trade means nothing. 100 trades mean everything." },
            { title: "Discipline > Strategy", icon: <Zap />, desc: "A simple plan executed with discipline beats a perfect plan with emotions." }
          ].map((card, i) => (
            <div key={i} className="bg-gray-900 border border-gray-800 p-6 rounded-[2rem] hover:border-blue-500/50 transition-all group">
              <div className="text-blue-500 mb-4 group-hover:scale-110 transition-transform">{card.icon}</div>
              <h3 className="text-white font-bold mb-2">{card.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
          
          {/* 🧠 2. PSYCHOLOGY STATES */}
          <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-[2.5rem] p-8">
            <h2 className="text-2xl font-bold text-white mb-6">Current Psychological State</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
              {moods.map((mood) => (
                <button
                  key={mood.id}
                  onClick={() => setSelectedMood(mood)}
                  className={`p-4 rounded-2xl border transition-all ${selectedMood?.id === mood.id ? `${mood.bg} border-current ${mood.color}` : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500'}`}
                >
                  <span className="block text-sm font-bold">{mood.label}</span>
                </button>
              ))}
            </div>
            
            {selectedMood && (
              <div className={`p-6 rounded-2xl border animate-in fade-in slide-in-from-bottom-2 ${selectedMood.bg} border-current/20`}>
                <div className="flex justify-between items-center mb-2">
                  <span className={`text-xs uppercase font-black tracking-widest ${selectedMood.color}`}>Status: {selectedMood.status}</span>
                </div>
                <p className={`font-bold ${selectedMood.color}`}>{selectedMood.advice}</p>
              </div>
            )}
          </div>

          {/* 🧘 3. PRE-TRADE CHECKLIST */}
          <div className="bg-black border border-blue-600/30 rounded-[2.5rem] p-8 shadow-[0_0_50px_rgba(37,99,235,0.1)]">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Timer className="text-blue-500" /> Pre-Trade Gate
            </h2>
            <div className="space-y-4">
              {Object.keys(checklist).map((key) => (
                <label key={key} className="flex items-center gap-3 cursor-pointer group">
                  <input 
                    type="checkbox" 
                    checked={checklist[key]} 
                    onChange={() => setChecklist({...checklist, [key]: !checklist[key]})}
                    className="w-5 h-5 rounded border-gray-700 bg-gray-800 checked:bg-blue-600 transition-all"
                  />
                  <span className={`text-sm font-medium transition-colors ${checklist[key] ? 'text-white' : 'text-gray-500 group-hover:text-gray-300'}`}>
                    {key === 'setup' && "Is setup 100% valid?"}
                    {key === 'risk' && "Is risk amount defined?"}
                    {key === 'rr' && "Is R:R at least 1:2?"}
                    {key === 'calm' && "Am I emotionally calm?"}
                  </span>
                </label>
              ))}
            </div>

            <div className={`mt-8 p-4 rounded-xl border text-center transition-all ${allChecked ? 'bg-green-500/10 border-green-500/50 text-green-400' : 'bg-red-500/10 border-red-500/50 text-red-400'}`}>
              <p className="text-xs font-black uppercase tracking-tighter">
                {allChecked ? "✅ READY TO EXECUTE" : "🚫 ENTRY FORBIDDEN"}
              </p>
            </div>
          </div>
        </div>

        {/* 📊 4. GOLDEN RULES & REAL TALK */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-gradient-to-br from-blue-900/20 to-transparent border border-blue-900/30 p-10 rounded-[3rem]">
            <h2 className="text-3xl font-black text-white mb-6 italic tracking-tighter">GOLDEN RULES</h2>
            <ul className="space-y-4">
              {["Risk only 1–2% per trade", "Stop after 3 losses in a row", "Always trade with SL & TP", "No trade is also a trade"].map((rule, i) => (
                <li key={i} className="flex items-center gap-3 text-gray-300">
                  <CheckCircle2 className="text-blue-500" size={20} />
                  <span className="font-semibold">{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-gray-900 p-10 rounded-[3rem] border border-gray-800 flex flex-col justify-center">
            <AlertTriangle className="text-yellow-500 mb-4" size={40} />
            <h2 className="text-2xl font-bold text-white mb-4">The Brutal Truth</h2>
            <p className="text-gray-500 leading-relaxed italic text-lg">
              "Most traders don't lose because of strategy. They lose because they cannot control themselves when they are wrong."
            </p>
          </div>
        </div>

      </div>
    </HomeLayout>
  );
}

export default MotivationPage;