const TradeItem = ({ trade, onEdit, onDelete, isSelected, onToggleSelect }) => (
  <div className={`snap-start bg-gray-900 p-4 rounded-2xl flex justify-between items-center border transition-all shrink-0 ${isSelected ? 'border-blue-500 bg-gray-800' : 'border-gray-800 hover:border-gray-700'}`}>
    <div className="flex items-center gap-4">
      {/* 🟢 CHECKBOX */}
      <input 
        type="checkbox" 
        checked={isSelected}
        onChange={() => onToggleSelect(trade.id)}
        className="w-4 h-4 cursor-pointer accent-blue-500"
      />
      
      <div>
        <p className="font-semibold text-white uppercase tracking-wide">
          {trade.pair} <span className={trade.type === 'buy' ? 'text-blue-400' : 'text-orange-400'}>{trade.type}</span>
        </p>
        <p className="text-gray-400 text-sm">Lot: {trade.lot} | Entry: {trade.entry}</p>
      </div>
    </div>

    <div className="text-right">
      <p className={`font-bold text-lg ${trade.pnl > 0 ? "text-green-400" : "text-red-400"}`}>
        {trade.pnl > 0 ? "+" : ""}${trade.pnl}
      </p>
      <div className="flex gap-4 justify-end mt-1 text-xs">
        <button onClick={() => onEdit(trade)} className="text-blue-400 cursor-pointer hover:underline">EDIT</button>
        <button onClick={() => onDelete(trade.id)} className="text-red-500 cursor-pointer hover:underline">DELETE</button>
      </div>
    </div>
  </div>
);

export default TradeItem;