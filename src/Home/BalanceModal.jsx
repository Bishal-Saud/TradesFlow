const BalanceModal = ({ showBalanceModal, setShowBalanceModal, tempBalance, setTempBalance, handleUpdateBalance, loading }) => {
  if (!showBalanceModal) return null;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[60] px-4">
      <div className="bg-gray-900 p-6 rounded-2xl w-full max-w-xs border border-gray-800 shadow-2xl">
        <h2 className="text-xl font-bold mb-2 text-white">Account Size</h2>
        <p className="text-gray-400 text-xs mb-4">Set your starting capital for accurate PnL tracking.</p>
        
        <div className="relative mb-6">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
          <input
            type="number"
            value={tempBalance}
            onChange={(e) => setTempBalance(e.target.value)}
            className="w-full p-3 pl-7 bg-gray-800 rounded-xl text-white outline-none ring-2 ring-transparent focus:ring-blue-500 transition-all text-lg font-semibold"
            placeholder="5000"
          />
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setShowBalanceModal(false)}
            className="flex-1 py-2.5 bg-gray-800 text-gray-300 rounded-xl hover:bg-gray-700 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleUpdateBalance}
            disabled={loading}
            className={`flex-1 py-2.5 bg-blue-600 text-white font-bold rounded-xl transition-all ${
              loading ? "opacity-50 cursor-not-allowed" : "hover:bg-blue-500"
            }`}
          >
            {loading ? "Saving..." : "Update"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BalanceModal;