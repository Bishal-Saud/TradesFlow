import { FaTimes } from "react-icons/fa";

const TradeForm = ({ showForm, setShowForm, formData, handleChange, handleSubmit, editingId }) => {
  if (!showForm) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
      <div className="bg-gray-900 p-6 rounded-2xl w-full max-w-md border border-gray-800 shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white">
            {editingId ? "Edit Gold Trade" : "Add New Trade"}
          </h2>
          <FaTimes 
            className="text-gray-400 cursor-pointer hover:text-white" 
            onClick={() => setShowForm(false)} 
          />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-gray-400 text-xs mb-1 block uppercase tracking-wider">Pair</label>
              <input
                name="pair"
                value={formData.pair}
                onChange={handleChange}
                className="w-full p-2.5 bg-gray-800 rounded-xl text-white outline-none border border-transparent focus:border-blue-500 transition-all"
              />
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block uppercase tracking-wider">Type</label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="w-full p-2.5 bg-gray-800 rounded-xl text-white outline-none border border-transparent focus:border-blue-500 appearance-none"
              >
                <option value="buy">BUY 📈</option>
                <option value="sell">SELL 📉</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-gray-400 text-xs mb-1 block uppercase tracking-wider">Entry Price</label>
              <input
                name="entry"
                type="number"
                step="0.01"
                value={formData.entry}
                onChange={handleChange}
                className="w-full p-2.5 bg-gray-800 rounded-xl text-white outline-none focus:border-blue-500 border border-transparent"
              />
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block uppercase tracking-wider">Stop Loss</label>
              <input
                name="stop_loss"
                type="number"
                step="0.01"
                value={formData.stop_loss}
                onChange={handleChange}
                className="w-full p-2.5 bg-gray-800 rounded-xl text-white outline-none focus:border-blue-500 border border-transparent"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-gray-400 text-xs mb-1 block uppercase tracking-wider">Lot Size</label>
              <input
                name="lot"
                type="number"
                step="0.01"
                value={formData.lot}
                onChange={handleChange}
                className="w-full p-2.5 bg-gray-800 rounded-xl text-white outline-none focus:border-blue-500 border border-transparent"
              />
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block uppercase tracking-wider">Result</label>
              <select
                name="result"
                value={formData.result}
                onChange={handleChange}
                className="w-full p-2.5 bg-gray-800 rounded-xl text-white outline-none focus:border-blue-500 border border-transparent"
              >
                <option value="win">WIN ✅</option>
                <option value="loss">LOSS ❌</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-gray-400 text-xs mb-1 block uppercase tracking-wider">Profit/Loss ($)</label>
            <input
              name="pnl"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={formData.pnl}
              onChange={handleChange}
              className="w-full p-2.5 bg-gray-800 rounded-xl text-white outline-none focus:border-blue-500 border border-transparent"
            />
          </div>

          <div className="flex gap-4 mt-6">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="flex-1 bg-gray-800 hover:bg-gray-700 text-white py-3 rounded-xl transition-all font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-xl font-bold shadow-lg shadow-blue-900/20 transition-all"
            >
              {editingId ? "Update Trade" : "Save Trade"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TradeForm;