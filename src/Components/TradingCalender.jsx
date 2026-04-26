import React from 'react';

const TradingCalendar = ({ trades }) => {
  // 1. Group trades by date and sum PnL
  const performanceMap = trades.reduce((acc, trade) => {
    const date = new Date(trade.created_at).toLocaleDateString('en-CA'); 
    acc[date] = (acc[date] || 0) + trade.pnl;
    return acc;
  }, {});

  // 2. Last 28 days
  const days = Array.from({ length: 28 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (27 - i)); 
    return d.toLocaleDateString('en-CA');
  });

  const getSquareColor = (date) => {
    const pnl = performanceMap[date];
    if (pnl === undefined) return "bg-gray-800/30 border-gray-800/50"; 
    if (pnl > 0) return "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.3)] border-green-400/20"; 
    if (pnl < 0) return "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.2)] border-red-400/20"; 
    return "bg-gray-600 border-gray-500"; 
  };

  return (
    <div className="bg-gray-900/50 border border-gray-800 p-3 sm:p-4 rounded-2xl mb-8 w-full sm:w-auto inline-block">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 gap-2 sm:gap-8">
        <h3 className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></div>
          Consistency
        </h3>
        
        <div className="flex gap-1 items-center self-end sm:self-auto">
            <span className="text-[8px] text-gray-600 mr-1">Loss</span>
            <div className="w-2 h-2 rounded-sm bg-red-500"></div>
            <div className="w-2 h-2 rounded-sm bg-gray-800"></div>
            <div className="w-2 h-2 rounded-sm bg-green-500"></div>
            <span className="text-[8px] text-gray-600 ml-1">Win</span>
        </div>
      </div>

      {/* 🟢 Responsive Grid Wrapper */}
      {/* max-w-[280px] prevents it from being too wide on small phones */}
      <div className="flex flex-wrap gap-1 sm:gap-1.5 max-w-[220px] sm:max-w-none justify-start">
        {days.map((date) => (
          <div key={date} className="group relative">
            <div className={`w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-[2px] sm:rounded-[3px] border transition-all duration-300 hover:scale-125 hover:z-10 cursor-crosshair ${getSquareColor(date)}`}></div>
            
            {/* Tooltip - Adjusted for mobile touch */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50 pointer-events-none">
              <div className="bg-black border border-gray-700 text-white text-[9px] py-1 px-2 rounded whitespace-nowrap shadow-2xl">
                {new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}: 
                <span className={(performanceMap[date] || 0) >= 0 ? "text-green-400" : "text-red-400"}>
                  {performanceMap[date] !== undefined ? ` $${performanceMap[date].toFixed(0)}` : " No Trades"}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TradingCalendar;