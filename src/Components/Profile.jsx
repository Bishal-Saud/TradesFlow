import React, { useState, useEffect } from 'react';
import HomeLayout from '../Layout/HomeLayout';
import { supabase } from '../supabase/supabase';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';
import { TrendingUp, Award, Clock, Target, Download, Calendar } from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

function Profile() {
  const [tradeData, setTradeData] = useState([]);
  const [stats, setStats] = useState({
    totalTrades: 0,
    winRate: 0,
    topPair: "N/A",
    recentProfit: 0
  });

  const [dateFilter, setDateFilter] = useState({ start: '', end: '' });

  const downloadPDF = () => {
    const doc = new jsPDF();
    const themeColor = [17, 24, 39]; 

    doc.setFillColor(...themeColor);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text("XAU TRADER - PERFORMANCE REPORT", 14, 25);
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 33);

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.text("Account Summary", 14, 50);
    
    autoTable(doc, {
      startY: 55,
      head: [['Metric', 'Value']],
      body: [
        ["Total Trades", stats.totalTrades],
        ["Win Rate", `${stats.winRate}%`],
        ["Top Traded Pair", stats.topPair],
        ["24h Profit/Loss", `$${stats.recentProfit.toFixed(2)}`]
      ],
      theme: 'striped',
      headStyles: { fillColor: [37, 99, 235] }
    });

    doc.text("Detailed Trade Log", 14, doc.lastAutoTable.finalY + 15);

    const tableRows = tradeData.map(t => [
      new Date(t.created_at).toLocaleDateString(),
      t.pair.toUpperCase(),
      t.type.toUpperCase(),
      t.lot.toFixed(2),
      `$${t.entry}`,
      t.result.toUpperCase(),
      `$${t.pnl}`
    ]);

    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 20,
      head: [['Date', 'Pair', 'Type', 'Lot', 'Entry', 'Result', 'PnL']],
      body: tableRows,
      headStyles: { fillColor: themeColor },
    });

    doc.save(`XAU_Trader_Report.pdf`);
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: trades } = await supabase
      .from('tradingData')
      .select('*')
      .eq('user_id', user.id);

    if (trades) {
      setTradeData(trades);
      calculateStats(trades);
    }
  };

  const calculateStats = (trades) => {
    const total = trades.length;
    const wins = trades.filter(t => t.result === 'win').length;
    const winRate = total > 0 ? ((wins / total) * 100).toFixed(1) : 0;
    
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentProfit = trades
      .filter(t => new Date(t.created_at) > oneDayAgo)
      .reduce((acc, t) => acc + t.pnl, 0);

    const pairCounts = trades.reduce((acc, t) => {
      acc[t.pair] = (acc[t.pair] || 0) + 1;
      return acc;
    }, {});
    const topPair = Object.keys(pairCounts).length > 0 
      ? Object.keys(pairCounts).reduce((a, b) => pairCounts[a] > pairCounts[b] ? a : b) 
      : "N/A";

    setStats({ totalTrades: total, winRate, topPair, recentProfit });
  };

  const chartData = Object.values(tradeData.reduce((acc, t) => {
    if (!acc[t.pair]) acc[t.pair] = { name: t.pair, profit: 0, loss: 0 };
    if (t.pnl > 0) acc[t.pair].profit += t.pnl;
    else acc[t.pair].loss += Math.abs(t.pnl);
    return acc;
  }, {}));

  return (
    <HomeLayout>
      <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8 pb-10 px-2 sm:px-4">
        
        {/* Header - Stack on mobile */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-black text-white italic tracking-tighter">PERFORMANCE</h1>
            <p className="text-gray-500 text-sm uppercase tracking-widest font-bold">Analysis of {stats.totalTrades} executions</p>
          </div>
          <div className="w-full md:w-auto bg-gray-900 border border-gray-800 p-4 rounded-2xl flex items-center gap-4 shadow-xl">
             <div className="h-10 w-10 sm:h-12 sm:w-12 bg-blue-600/20 rounded-full flex items-center justify-center text-blue-500 shrink-0">
                <Target size={20} />
             </div>
             <div>
               <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Top Pair</p>
               <p className="text-lg sm:text-xl font-bold text-white leading-tight">{stats.topPair}</p>
             </div>
          </div>
        </div>

        {/* 4 Quick Stats - 2x2 on mobile */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard icon={<TrendingUp size={18} className="text-green-400"/>} label="Win Rate" value={`${stats.winRate}%`} />
          <StatCard icon={<Award size={18} className="text-yellow-400"/>} label="Total Trades" value={stats.totalTrades} />
          <StatCard icon={<Clock size={18} className="text-blue-400"/>} label="24h PnL" value={`$${stats.recentProfit.toFixed(0)}`} />
          <StatCard icon={<Target size={18} className="text-purple-400"/>} label="Bias" value="Scalper" />
        </div>

        {/* 🟢 Date Filter & Export Bar - Fully Responsive */}
        <div className="bg-gray-900 border border-gray-800 p-4 rounded-[2rem] flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4 shadow-2xl">
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full xl:w-auto">
            <div className="flex items-center gap-2 bg-gray-800 border border-gray-700 p-2 rounded-xl w-full sm:w-auto">
              <Calendar size={16} className="text-gray-500 ml-1" />
              <input 
                type="date" 
                className="bg-transparent text-white text-xs font-bold outline-none uppercase w-full"
                onChange={(e) => setDateFilter({...dateFilter, start: e.target.value})}
              />
            </div>
            <span className="text-gray-600 font-black text-xs hidden sm:block">TO</span>
            <div className="flex items-center gap-2 bg-gray-800 border border-gray-700 p-2 rounded-xl w-full sm:w-auto">
              <Calendar size={16} className="text-gray-500 ml-1" />
              <input 
                type="date" 
                className="bg-transparent text-white text-xs font-bold outline-none uppercase w-full"
                onChange={(e) => setDateFilter({...dateFilter, end: e.target.value})}
              />
            </div>
          </div>

          <button 
            onClick={downloadPDF}
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all active:scale-95 shadow-lg shadow-blue-900/20"
          >
            <Download size={18} />
            Export Statement
          </button>
        </div>

        {/* Graphs Grid - Stack on small screens */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-900 border border-gray-800 p-4 sm:p-6 rounded-[2rem] h-[350px] sm:h-[400px]">
            <h3 className="text-xs font-black text-gray-500 uppercase tracking-[0.2em] mb-6">Pair Performance ($)</h3>
            <ResponsiveContainer width="100%" height="85%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" stroke="#4b5563" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#4b5563" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{fill: 'rgba(255,255,255,0.05)'}}
                  contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '16px' }}
                />
                <Bar dataKey="profit" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="loss" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-gray-900 border border-gray-800 p-4 sm:p-6 rounded-[2rem] h-[350px] sm:h-[400px]">
            <h3 className="text-xs font-black text-gray-500 uppercase tracking-[0.2em] mb-6">Outcome Ratio</h3>
            <ResponsiveContainer width="100%" height="85%">
              <PieChart>
                <Pie
                  data={[
                    { name: 'Wins', value: tradeData.filter(t => t.result === 'win').length },
                    { name: 'Losses', value: tradeData.filter(t => t.result === 'loss').length }
                  ]}
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={8}
                  dataKey="value"
                >
                  <Cell fill="#10b981" stroke="none" />
                  <Cell fill="#ef4444" stroke="none" />
                </Pie>
                <Tooltip />
                <Legend iconType="circle" verticalAlign="bottom" wrapperStyle={{ paddingTop: '20px', fontSize: '10px', textTransform: 'uppercase', fontWeight: 'bold' }}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="text-center py-6">
           <p className="text-gray-600 text-[10px] sm:text-xs italic max-w-md mx-auto">
             "The market is a device for transferring money from the impatient to the patient."
           </p>
        </div>
      </div>
    </HomeLayout>
  );
}

const StatCard = ({ icon, label, value }) => (
  <div className="bg-gray-900 border border-gray-800 p-4 sm:p-5 rounded-2xl flex flex-col justify-center shadow-lg">
    <div className="flex items-center gap-2 mb-2">
      <div className="shrink-0">{icon}</div>
      <span className="text-gray-500 text-[9px] sm:text-[10px] font-black uppercase tracking-widest truncate">{label}</span>
    </div>
    <p className="text-lg sm:text-2xl font-black text-white italic tracking-tighter">{value}</p>
  </div>
);

export default Profile;