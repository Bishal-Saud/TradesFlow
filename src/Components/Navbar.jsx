import { FaBell } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import profileDummy from "../assets/dummy/demo.jpg";
import { useState, useEffect } from "react";
import { CiMenuKebab } from "react-icons/ci";
import { IoLogOutOutline } from "react-icons/io5";
import { supabase } from "../supabase/supabase";

const notificationSound = new Audio(
  "https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3",
);

function Navbar({ toggle, session }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [tradeNotifs, setTradeNotifs] = useState([]);
  const [userMetadata, setUserMetadata] = useState({
    name: "Trader",
    avatar: null,
  });

  useEffect(() => {
    const fetchAllData = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const meta = user.user_metadata;
      if (meta) {
        setUserMetadata({
          name: meta.full_name || "Trader",
          avatar: meta.avatar_url
            ? `${meta.avatar_url}?t=${new Date().getTime()}`
            : null,
        });
      }

      const { data: trades } = await supabase
        .from("tradingData")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(10);

      if (trades) setTradeNotifs(trades);
    };

    fetchAllData();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "USER_UPDATED" || event === "SIGNED_IN") {
        fetchAllData();
      }
    });

    const channel = supabase
      .channel("navbar-live-sync")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "tradingData",
          filter: `user_id=eq.${session?.user?.id}`,
        },
        () => {
          notificationSound.currentTime = 0;
          notificationSound.play().catch(() => {});
          fetchAllData();
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
      subscription.unsubscribe();
    };
  }, [session?.user?.id]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  return (
    <nav className="bg-gray-800 p-4 flex justify-between items-center text-white relative">
      <style>{`
        .noti-scroll::-webkit-scrollbar { width: 4px; }
        .noti-scroll::-webkit-scrollbar-thumb { background: #4b5563; border-radius: 10px; }
      `}</style>

      {/* LEFT SIDE */}
      <div className="flex items-center gap-4">
        <div
          onClick={toggle}
          className="cursor-pointer text-gray-400 hover:text-white transition-colors"
        >
          <CiMenuKebab size={26} className="rotate-90 sm:rotate-0" />
        </div>
      </div>

      {/* RIGHT SIDE */}
      <ul className="flex gap-3 sm:gap-6 items-center">
        {session ? (
          <>
            {/* 🔔 NOTIFICATIONS */}
            <li className="static sm:relative">
              <div
                className="relative cursor-pointer p-1"
                onClick={() => {
                  setNotifOpen(!notifOpen);
                  setOpen(false);
                }}
              >
                <FaBell
                  size={20}
                  className={`${notifOpen ? "text-blue-400" : "text-gray-300"} hover:text-blue-400 transition-colors`}
                />
                {tradeNotifs.length > 0 && (
                  <span className="absolute top-0 right-0 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500 border border-gray-800"></span>
                  </span>
                )}
              </div>

              {/* Responsive Notification Dropdown */}
              <div
                className={`absolute left-4 right-4 sm:left-auto sm:right-0 mt-4 bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl w-auto sm:w-80 z-[110] transition-all duration-300 transform ${
                  notifOpen
                    ? "opacity-100 visible translate-y-0"
                    : "opacity-0 invisible -translate-y-4"
                }`}
              >
                <div className="p-4 border-b border-gray-800 flex justify-between items-center">
                  <span className="font-black text-xs uppercase tracking-widest text-gray-400">
                    Activity Feed
                  </span>
                  <button
                    onClick={() => setNotifOpen(false)}
                    className="sm:hidden text-gray-500 text-xs"
                  >
                    Close
                  </button>
                </div>

                <div className="max-h-[60vh] sm:max-h-80 overflow-y-auto noti-scroll">
                  {tradeNotifs.length > 0 ? (
                    tradeNotifs.map((trade) => (
                      <div
                        key={trade.id}
                        className="p-4 border-b border-gray-800/50 hover:bg-gray-800/50 transition-colors"
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <p
                              className={`text-sm font-bold tracking-tight ${trade.pnl > 0 ? "text-green-400" : "text-red-400"}`}
                            >
                              {trade.pair} • {trade.pnl > 0 ? "PROFIT" : "LOSS"}
                            </p>
                            <p className="text-[10px] text-gray-500 font-medium">
                              {/* 🟢 FIXED LINE BELOW */}
                              {new Date(trade.created_at).toLocaleString([], {
                                month: "short",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                          <span
                            className={`text-sm font-black ${trade.pnl > 0 ? "text-green-400" : "text-red-400"}`}
                          >
                            {trade.pnl > 0 ? "+" : ""}${Math.abs(trade.pnl)}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-10 text-center text-xs text-gray-500 uppercase tracking-widest font-bold">
                      No recent activity
                    </div>
                  )}
                </div>
                <Link
                  to="/trades-journal"
                  onClick={() => setNotifOpen(false)}
                  className="block p-3 text-center bg-gray-800/50 rounded-b-2xl text-[10px] text-blue-400 font-black uppercase tracking-tighter hover:bg-gray-800 transition-all"
                >
                  View Full Journal
                </Link>
              </div>
            </li>

            {/* 👤 PROFILE */}
            <li className="relative">
              <div
                onClick={() => {
                  setOpen(!open);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 cursor-pointer group"
              >
                <div className="relative">
                  <img
                    className="rounded-full w-9 h-9 sm:w-10 sm:h-10 object-cover border-2 border-blue-600 group-hover:border-blue-400 transition-all shadow-lg shadow-blue-900/20"
                    src={userMetadata.avatar || profileDummy}
                    alt="profile"
                  />
                </div>
                {/* Hidden on mobile to save space */}
                <span className="hidden sm:block font-bold text-sm tracking-tight text-gray-200 group-hover:text-blue-400 transition-colors">
                  {userMetadata.name}
                </span>
              </div>

              {/* Profile Dropdown */}
              <div
                className={`absolute right-0 mt-3 bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-48 z-[110] transition-all duration-300 ${
                  open
                    ? "opacity-100 visible translate-y-0"
                    : "opacity-0 invisible -translate-y-2"
                }`}
              >
                <ul className="p-2 flex flex-col gap-1 text-xs font-bold uppercase tracking-widest text-gray-400">
                  <li className="hover:bg-gray-800 hover:text-white rounded-lg transition-all">
                    <Link
                      to="/profile"
                      className="block px-4 py-3"
                      onClick={() => setOpen(false)}
                    >
                      Profile
                    </Link>
                  </li>
                  <li className="hover:bg-gray-800 hover:text-white rounded-lg transition-all">
                    <Link
                      to="/settings"
                      className="block px-4 py-3"
                      onClick={() => setOpen(false)}
                    >
                      Settings
                    </Link>
                  </li>
                  <div className="h-[1px] bg-gray-800 my-1 mx-2" />
                  <li
                    onClick={handleLogout}
                    className="px-4 py-3 rounded-lg flex items-center justify-between text-red-500 hover:bg-red-500/10 transition-all cursor-pointer"
                  >
                    Logout <IoLogOutOutline size={18} />
                  </li>
                </ul>
              </div>
            </li>
          </>
        ) : (
          <li>
            <Link
              to="/login"
              className="text-xs bg-blue-600 hover:bg-blue-500 px-5 py-2.5 rounded-xl font-black uppercase tracking-widest transition-all shadow-lg shadow-blue-900/20"
            >
              Login
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
}

export default Navbar;
