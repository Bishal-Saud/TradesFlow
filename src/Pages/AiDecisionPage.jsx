import React, { useState } from 'react';
import { Upload, ShieldCheck, AlertTriangle, ChevronRight, Image as ImageIcon } from 'lucide-react';
import HomeLayout from '../Layout/HomeLayout';
import { supabase } from '../supabase/supabase';

const TradeEntryForm = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [formData, setFormData] = useState({
    userTrend: 'Bullish',
    userEntry: 'Limit Order',
    userConfirmation: 'CHoCH',
  });

  // State for 3 timeframes
  const [images, setImages] = useState({
    tf15m: null,
    tf1h: null,
    tf4h: null
  });

  const handleImageChange = (e, tf) => {
    const file = e.target.files[0];
    if (file) {
      setImages(prev => ({ ...prev, [tf]: URL.createObjectURL(file) }));
    }
  };

const analyzeTrade = async () => {
  setLoading(true);
  
  try {
    const { data: { user } } = await supabase.auth.getUser();

    // 1. Check limit: Get count of today's audits
    const { count } = await supabase
      .from('ai_trade_audits')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id);

    if (count >= 10) {
      alert("Daily Discipline Limit Reached: 10/10 Audits completed. Review your mistakes instead of over-trading.");
      setLoading(false);
      return;
    }

    // 2. Upload Images to Supabase Storage (Simplified for example)
    // You would use supabase.storage.from('charts').upload(...) here

    // 3. Call AI Edge Function (The 'Brain')
    const { data, error } = await supabase.functions.invoke('analyze-chart', {
      body: { 
        images: [images.tf4h, images.tf1h, images.tf15m],
        userInput: formData 
      }
    });

    if (error) throw error;

    // 4. Save result to DB
    await supabase.from('ai_trade_audits').insert([{
      user_id: user.id,
      ...formData,
      ai_decision: data.decision,
      ai_reason: data.reason,
      is_match: data.match
    }]);

    setResult(data);
  } catch (err) {
    console.error("AI Audit Failed:", err);
  } finally {
    setLoading(false);
  }
};
  return (
    <HomeLayout>

   
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-8 bg-[#1a1a1a] min-h-screen text-white">
      {/* Header */}
      <div className="border-b border-gray-800 pb-6">
        <h1 className="text-3xl font-black italic tracking-tighter text-blue-500">AI TRADE VALIDATOR</h1>
        <p className="text-gray-500 text-xs uppercase tracking-widest font-bold">Strict Discipline Protocol</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Image Uploads */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-sm font-bold text-gray-400 uppercase">1. Upload Timeframes</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ImageUploadBox label="4H (Trend)" id="tf4h" img={images.tf4h} onChange={handleImageChange} />
            <ImageUploadBox label="1H (Zones)" id="tf1h" img={images.tf1h} onChange={handleImageChange} />
            <ImageUploadBox label="15M (Entry)" id="tf15m" img={images.tf15m} onChange={handleImageChange} />
          </div>
        </div>

        {/* Right: Inputs */}
        <div className="bg-gray-900/50 border border-gray-800 p-6 rounded-2xl space-y-6">
          <h3 className="text-sm font-bold text-gray-400 uppercase">2. Trader Bias</h3>
          
          <div className="space-y-4">
            <InputField label="Your Trend" value={formData.userTrend} 
              onChange={(v) => setFormData({...formData, userTrend: v})} 
              options={['Bullish', 'Bearish', 'Sideways']} />
            
            <InputField label="Entry Type" value={formData.userEntry} 
              onChange={(v) => setFormData({...formData, userEntry: v})} 
              options={['Market', 'Limit', 'Stop']} />

            <button 
              onClick={analyzeTrade}
              disabled={loading || !images.tf15m}
              className={`w-full py-4 rounded-xl font-black uppercase tracking-widest transition-all ${
                loading ? 'bg-gray-700' : 'bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-900/20'
              }`}
            >
              {loading ? 'Analyzing Charts...' : 'Run AI Audit'}
            </button>
          </div>
        </div>
      </div>

      {/* Result Display */}
      {result && (
        <div className={`mt-8 p-6 rounded-3xl border-2 animate-in fade-in slide-in-from-bottom-4 duration-500 ${
          result.decision === 'ENTER' ? 'bg-green-500/10 border-green-500/50' : 'bg-red-500/10 border-red-500/50'
        }`}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {result.decision === 'ENTER' ? <ShieldCheck className="text-green-500" /> : <AlertTriangle className="text-red-500" />}
                <h2 className="text-2xl font-black italic uppercase">Final Decision: {result.decision}</h2>
              </div>
              <p className="text-gray-300 text-sm leading-relaxed"><b className="text-white">Reason:</b> {result.reason}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <ResultStat label="AI Trend" value={result.aiTrend} color="text-blue-400" />
              <ResultStat label="Match" value={result.match ? "YES" : "NO"} color={result.match ? "text-green-400" : "text-red-400"} />
              <ResultStat label="Confidence" value={`${result.confidence}%`} color="text-yellow-400" />
            </div>
          </div>
        </div>
      )}
    </div>
     </HomeLayout>
  );
};

// Helper Components
const ImageUploadBox = ({ label, id, img, onChange }) => (
  <div className="relative group cursor-pointer h-48 bg-gray-900 border-2 border-dashed border-gray-800 rounded-2xl flex flex-col items-center justify-center overflow-hidden hover:border-blue-500 transition-all">
    {img ? (
      <img src={img} alt={label} className="w-full h-full object-cover" />
    ) : (
      <>
        <Upload className="text-gray-600 group-hover:text-blue-500 mb-2" size={24} />
        <span className="text-[10px] font-black uppercase text-gray-500">{label}</span>
      </>
    )}
    <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => onChange(e, id)} />
  </div>
);

const InputField = ({ label, value, options, onChange }) => (
  <div>
    <label className="text-[10px] font-black text-gray-500 uppercase block mb-2">{label}</label>
    <select 
      className="w-full bg-gray-800 border border-gray-700 rounded-xl p-3 text-sm outline-none focus:border-blue-500"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
    </select>
  </div>
);

const ResultStat = ({ label, value, color }) => (
  <div className="bg-black/40 p-3 rounded-xl border border-white/5">
    <p className="text-[9px] text-gray-500 uppercase font-black">{label}</p>
    <p className={`text-lg font-black italic ${color}`}>{value}</p>
  </div>
);

export default TradeEntryForm;