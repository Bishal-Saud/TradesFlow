import { useState, useEffect } from "react";
import HomeLayout from "../Layout/HomeLayout";
import { supabase } from "../supabase/supabase";

//  Component Imports
import StatsCard from "../Home/StatsCard";
import TradeItem from "../Home/TradeItem";
import TradeForm from "../Home/TradeForm";
import BalanceModal from "../Home/BalanceModal";
import toast from "react-hot-toast";
import TradingCalendar from "../Components/TradingCalender";
import { AlertCircle } from "lucide-react";

function HomePage() {
  // --- STATE MANAGEMENT ---
  const [trades, setTrades] = useState([]);
  const [balance, setBalance] = useState(0);
  const [tempBalance, setTempBalance] = useState(0);
  const [stats, setStats] = useState({ profit: 0, loss: 0 });

  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showBalanceModal, setShowBalanceModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [user, setUser] = useState(null);

  const [showOvertradingWarning, setShowOvertradingWarning] = useState(false);

  const [formData, setFormData] = useState({
    pair: "XAUUSD",
    type: "buy",
    entry: "",
    stop_loss: "",
    lot: "",
    result: "win",
    pnl: "",
  });

  // --- DATA FETCHING ---
const fetchData = async () => {
  // 1. Get user from Supabase
  const { data: { user: activeUser }, error } = await supabase.auth.getUser();

  // 2. Update the state immediately so the button changes
  setUser(activeUser);

  // 3. If no one is logged in, stop here
  if (!activeUser) return;

  // 4. Use 'activeUser.id' for your queries (NOT 'user.id' because state takes time to update)
  
  // Fetch Trades
  const { data: tradesData, error: tradeError } = await supabase
    .from("tradingData")
    .select("*")
    .eq("user_id", activeUser.id) // 🟢 Use activeUser.id
    .order("created_at", { ascending: false });

  if (!tradeError && tradesData) {
    setTrades(tradesData);
    const totalProfit = tradesData.filter((t) => t.pnl > 0).reduce((acc, t) => acc + t.pnl, 0);
    const totalLoss = tradesData.filter((t) => t.pnl < 0).reduce((acc, t) => acc + Math.abs(t.pnl), 0);
    setStats({ profit: totalProfit, loss: totalLoss });
  }

  // Fetch Balance
  const { data: settings } = await supabase
    .from("user_settings")
    .select("starting_balance")
    .eq("user_id", activeUser.id) // 🟢 Use activeUser.id
    .maybeSingle();

  if (settings) {
    setBalance(settings.starting_balance);
    setTempBalance(settings.starting_balance);
  }
};

  useEffect(() => {
    fetchData();
  }, []);

  // --- HANDLERS ---
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleUpdateBalance = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setLoading(true);
    const loadingToast = toast.loading("Saving balance...");

    const { error } = await supabase
      .from("user_settings")
      .upsert(
        { user_id: user.id, starting_balance: parseFloat(tempBalance) },
        { onConflict: "user_id" },
      );

    if (error) {
      console.error("UPSERT ERROR:", error);
      toast.error(`Error: ${error.message}`, { id: loadingToast });
    } else {
      setBalance(parseFloat(tempBalance));
      setShowBalanceModal(false);
      toast.success("Balance updated!", { id: loadingToast });
      fetchData(); // 🟢 Refresh to update the Stats Cards
    }
    setLoading(false);
  };
  const handleDelete = async (id) => {
    // 🟢 Pro Tip: Use a "Loading Toast" while the DB works
    const loadingToast = toast.loading("Deleting trade...");

    try {
      const { error } = await supabase
        .from("tradingData")
        .delete()
        .eq("id", id);

      if (error) throw error;

      // 🟢 Success!
      toast.success("Trade deleted successfully", { id: loadingToast });
      fetchData(); // Refresh your list
    } catch (error) {
      // 🔴 Error
      toast.error("Failed to delete: " + error.message, { id: loadingToast });
    }
  };

  const handleEdit = (trade) => {
    setFormData({
      pair: trade.pair,
      type: trade.type,
      entry: trade.entry,
      stop_loss: trade.stop_loss,
      lot: trade.lot,
      result: trade.result,
      pnl: Math.abs(trade.pnl),
    });
    setEditingId(trade.id);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const pnlValue =
      formData.result === "win"
        ? parseFloat(formData.pnl)
        : -Math.abs(parseFloat(formData.pnl));

    const tradeData = {
      user_id: user.id,
      pair: formData.pair,
      type: formData.type,
      entry: parseFloat(formData.entry),
      stop_loss: parseFloat(formData.stop_loss),
      lot: parseFloat(formData.lot),
      result: formData.result,
      pnl: pnlValue,
    };

    const { error } = editingId
      ? await supabase.from("tradingData").update(tradeData).eq("id", editingId)
      : await supabase.from("tradingData").insert([tradeData]);

    if (!error) {
      setShowForm(false);
      setEditingId(null);
      setFormData({
        pair: "XAUUSD",
        type: "buy",
        entry: "",
        stop_loss: "",
        lot: "",
        result: "win",
        pnl: "",
      });
      fetchData();
    }
  };

  // 2. Toggle one trade
  const handleToggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  // 3. Select All / Deselect All
  const handleSelectAll = () => {
    if (selectedIds.length === trades.length) {
      setSelectedIds([]); // Deselect all
    } else {
      setSelectedIds(trades.map((t) => t.id)); // Select all
    }
  };

  // 4. BULK DELETE FUNCTION
  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;

    const loadingToast = toast.loading(
      `Deleting ${selectedIds.length} trades...`,
    );

    try {
      const { error } = await supabase
        .from("tradingData")
        .delete()
        .in("id", selectedIds);

      if (error) throw error;

      toast.success(`${selectedIds.length} trades removed`, {
        id: loadingToast,
      });
      setSelectedIds([]); // Clear the checkboxes
      fetchData();
    } catch (error) {
      toast.error("Bulk delete failed", { id: loadingToast });
      console.error(error);
    }
  };

  // 2. Helper to get today's trade count
const getTodayTradeCount = () => {
  const today = new Date().toISOString().split('T')[0];
  return trades.filter(trade => 
    new Date(trade.created_at).toISOString().split('T')[0] === today
  ).length;
};


const handleNewPositionClick = () => {
  const todayCount = getTodayTradeCount();
  
  if (todayCount >= 3) {
    setShowOvertradingWarning(true);
    toast.error("Daily Limit Reached: Stop Overtrading!");
    
    // Auto-hide the warning after 5 seconds
    setTimeout(() => {
      setShowOvertradingWarning(false);
    }, 10000);
  } else {
    setEditingId(null);
    setShowForm(true);
  }
};


  return (
    <HomeLayout>
      {/* 🟢 Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4 mt-5">
        <div>
          <h1 className="text-3xl font-bold text-white">
            XAU Trader Dashboard
          </h1>
          <p className="text-gray-500 text-sm">
            Welcome back, discipline is key.
          </p>
        </div>
        {/* 🔒 Logic: If User exists, show 'New Position'. If not, show 'Join/Login' */}
       {user ? (
  <button
    onClick={handleNewPositionClick} // 🟢 Updated Handler
    className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2.5 rounded-2xl font-bold transition-all shadow-lg active:scale-95"
  >
    + New Position
  </button>
) : (
  <a href="/login" className="bg-green-600 hover:bg-green-500 text-white px-6 py-2.5 rounded-2xl font-bold transition-all shadow-lg active:scale-95">
    Join as a User
  </a>
)}
      </div>

      {/* 🟢 Stats Cards Section */}
    <div className="flex flex-col md:flex-row gap-6 mb-10">
  <div className="w-full md:w-1/3">
    <StatsCard
      title="Net Equity"
      value={`$${(balance + stats.profit - stats.loss).toLocaleString()}`}
      onEdit={() => setShowBalanceModal(true)}
    />
  </div>

  <div className="w-full md:w-1/3">
    <StatsCard
      title="Total Profit"
      value={`+$${stats.profit.toLocaleString()}`}
      colorClass="text-green-400"
    />
  </div>

  <div className="w-full md:w-1/3">
    <StatsCard
      title="Total Loss"
      value={`-$${stats.loss.toLocaleString()}`}
      colorClass="text-red-400"
    />
  </div>
</div>

      {/* 🟢 Recent Trades Section */}
      <div className="mb-6">
           
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">Live Trade History</h2>
          
          <span className="text-gray-500 text-xs uppercase tracking-widest">
            Auto-Syncing
          </span>
        </div>
        <TradingCalendar trades={trades} />

        {/* 🟢 BULK ACTION BAR */}
        {selectedIds.length > 0 && (
          <div className="bg-blue-600/10 border border-blue-500/50 p-3 rounded-xl mb-4 flex justify-between items-center animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center gap-3">
              <button
                onClick={handleSelectAll}
                className="text-xs bg-gray-800 px-2 py-1 rounded border border-gray-600 hover:bg-gray-700"
              >
                {selectedIds.length === trades.length
                  ? "Deselect All"
                  : "Select All"}
              </button>
              <span className="text-sm font-medium text-blue-400">
                {selectedIds.length} Trades Selected
              </span>
            </div>

            <button
              onClick={handleBulkDelete}
              className="bg-red-500 hover:bg-red-600 text-white text-xs font-bold px-4 py-2 rounded-lg transition-all"
            >
              DELETE SELECTED
            </button>
          </div>
        )}


        {/* Your Trades List mapping... */}

        <div className="space-y-4 h-[400px] overflow-y-auto pr-2 custom-scrollbar snap-y snap-mandatory">
       
          {trades.length > 0 ? (
            trades.map((trade) => (
              <TradeItem
                key={trade.id}
                trade={trade}
                onEdit={handleEdit}
                onDelete={handleDelete}
                isSelected={selectedIds.includes(trade.id)} // 🟢 Pass selection state
                onToggleSelect={handleToggleSelect} // 🟢 Pass toggle function
              />
            ))
          ) : (
            <div className="h-full flex items-center justify-center border-2 border-dashed border-gray-800 rounded-3xl">
              <p className="text-gray-600 italic">
                No trades found. Start your session!
              </p>
            </div>
          )}
        </div>
  

        
      </div>

      {/* 🟢 Modals */}
      <TradeForm
        showForm={showForm}
        setShowForm={setShowForm}
        formData={formData}
        handleChange={handleChange}
        handleSubmit={handleSubmit}
        editingId={editingId}
      />

      <BalanceModal
        showBalanceModal={showBalanceModal}
        setShowBalanceModal={setShowBalanceModal}
        tempBalance={tempBalance}
        setTempBalance={setTempBalance}
        handleUpdateBalance={handleUpdateBalance}
        loading={loading}
      />

      <div className="mt-10 text-center text-gray-600 text-sm italic">
        {"Psychology > Strategy. Trust the process."}
      </div>

      {/* 🚫 OVERTRADING FULL-SCREEN WARNING */}
{showOvertradingWarning && (
  <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/90 backdrop-blur-xl animate-in fade-in duration-500">
    <div className="text-center p-10 border-2 border-red-500/30 rounded-[3rem] bg-red-500/5 shadow-[0_0_100px_rgba(239,68,68,0.2)] max-w-lg mx-4">
      <div className="mb-6 inline-block p-4 bg-red-600 rounded-full animate-bounce">
        <AlertCircle size={48} className="text-white" />
      </div>
      <h2 className="text-5xl font-black text-white mb-4 italic tracking-tighter">STOP TRADING!</h2>
      <p className="text-red-400 font-bold text-xl mb-6 uppercase tracking-widest">
        Daily Limit Reached (3/3)
      </p>
      <div className="space-y-4 text-gray-300 italic text-lg leading-relaxed">
        <p>"The market will be here tomorrow. Your capital might not be."</p>
        <p className="text-sm text-gray-500 uppercase font-black tracking-widest mt-4">
          Overtrading is the #1 account killer.
        </p>
      </div>
      <div className="mt-10 h-1 bg-gray-800 rounded-full overflow-hidden">
        <div className="h-full bg-red-600 animate-[shrink_5s_linear_forwards]"></div>
      </div>
    </div>
  </div>
)}
    </HomeLayout>
  );
}

export default HomePage;
