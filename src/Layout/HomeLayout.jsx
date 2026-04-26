import React, { useState, useEffect } from 'react';
import Navbar from "../Components/Navbar";
import { Link, useNavigate } from "react-router-dom";
import { IoLogOutOutline, IoClose } from "react-icons/io5"; // Icons
import { supabase } from "../supabase/supabase";

function HomeLayout({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [session, setSession] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setIsOpen(false); // Close sidebar on logout
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen bg-[#1a1a1a] text-white overflow-x-hidden">
      
      {/* 🌑 OVERLAY (Click outside to close) */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[40] transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* 🚀 SIDEBAR */}
      <aside
        className={`fixed top-0 left-0 h-full bg-[#1e1e1e] border-r border-gray-800 transition-all duration-300 ease-in-out flex flex-col justify-between py-4 shadow-2xl z-[50]
        ${isOpen ? "w-[280px] translate-x-0" : "w-[280px] -translate-x-full"}
        `}
      >
        {/* CLOSE BUTTON */}
        <button 
          onClick={() => setIsOpen(false)}
          className="absolute top-5 right-5 p-2 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white transition-all"
        >
          <IoClose size={28} />
        </button>

        <div className="flex flex-col h-full">
          {/* LOGO / BRANDING SECTION */}
          <div className="px-6 pt-6 mb-10">
            <h2 className="text-2xl font-black italic tracking-tighter text-blue-500">XAU TRADER</h2>
            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Master Your Psychology</p>
          </div>

          {/* NAV LINKS */}
          <ul className="px-4 flex flex-col gap-2 whitespace-nowrap overflow-y-auto">
            <SidebarLink to="/" label="Dashboard" onClick={() => setIsOpen(false)} />
            <SidebarLink to="/motivation" label="Motivation" onClick={() => setIsOpen(false)} />
            
            {session && (
              <>
                <div className="h-[1px] bg-gray-800 my-2 mx-2" />
                <SidebarLink to="/trades-journal" label="Trades Journal" onClick={() => setIsOpen(false)} />
                <SidebarLink to="/profile" label="Profile" onClick={() => setIsOpen(false)} />
                <SidebarLink to="/settings" label="Settings" onClick={() => setIsOpen(false)} />
              </>
            )}
          </ul>
        </div>

        {/* AUTH SECTION */}
        <div className="px-4 mt-auto">
          {session ? (
            <button
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 w-full bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white py-3 rounded-xl transition-all font-bold group"
            >
              <IoLogOutOutline size={20} className="group-hover:translate-x-1 transition-transform" />
              Logout
            </button>
          ) : (
            <div className="flex flex-col gap-3">
              <Link to="/login" onClick={() => setIsOpen(false)} className="block text-center bg-blue-600 hover:bg-blue-500 py-3 rounded-xl font-bold transition-all">
                LogIn
              </Link>
              <Link to="/signup" onClick={() => setIsOpen(false)} className="block text-center border border-gray-700 hover:bg-gray-800 py-3 rounded-xl font-bold transition-all text-gray-300">
                SignUp
              </Link>
            </div>
          )}
        </div>
      </aside>

      {/* 🟢 MAIN CONTENT */}
      <div className={`flex-1 flex flex-col transition-all duration-300`}>
        <Navbar toggle={() => setIsOpen(!isOpen)} session={session} />
        <main className="p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

// Helper Component for Links to keep code clean
function SidebarLink({ to, label, onClick }) {
  return (
    <li>
      <Link 
        to={to} 
        onClick={onClick}
        className="block px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 transition-all font-medium"
      >
        {label}
      </Link>
    </li>
  );
}

export default HomeLayout;