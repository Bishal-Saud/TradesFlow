import React, { useState, useEffect } from 'react';
import HomeLayout from '../Layout/HomeLayout';
import { supabase } from '../supabase/supabase';
import toast from 'react-hot-toast';
import { User, Lock, LogOut, Camera, Save, ShieldCheck, Key } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

function Settings() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  // Profile States
  const [displayName, setDisplayName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  
  // Password States
  const [passwordData, setPasswordData] = useState({
    newPassword: "",
    confirmPassword: ""
  });

  useEffect(() => {
    getUserData();
  }, []);

  const getUserData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      setUser(user);
      setDisplayName(user.user_metadata?.full_name || "");
      setAvatarUrl(user.user_metadata?.avatar_url || "");
    }
  };

  // 🟢 1. Update Profile (Name)
  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.updateUser({
      data: { full_name: displayName }
    });

    if (error) toast.error(error.message);
    else toast.success("Profile name updated!");
    setLoading(false);
  };

  // 🟢 2. Update Avatar (Image)
  const uploadAvatar = async (event) => {
    try {
      setUploading(true);
      if (!event.target.files || event.target.files.length === 0) return;

      const file = event.target.files[0];
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Math.random()}.${fileExt}`;
      const filePath = `avatars/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(filePath);

      const { error: updateError } = await supabase.auth.updateUser({
        data: { avatar_url: publicUrl }
      });

      if (updateError) throw updateError;

      setAvatarUrl(publicUrl);
      toast.success("Avatar updated!");
    } catch (error) {
      toast.error("Upload failed: " + error.message);
    } finally {
      setUploading(false);
    }
  };

  // 🟢 3. Update Password
  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      return toast.error("Passwords do not match");
    }
    
    const loadToast = toast.loading("Updating security...");
    const { error } = await supabase.auth.updateUser({
      password: passwordData.newPassword
    });

    if (error) {
      toast.error(error.message, { id: loadToast });
    } else {
      toast.success("Password changed successfully!", { id: loadToast });
      setPasswordData({ newPassword: "", confirmPassword: "" });
    }
  };

  return (
    <HomeLayout>
      <div className="max-w-5xl mx-auto pb-20">
        <header className="mb-10 text-center md:text-left">
          <h1 className="text-4xl font-bold text-white tracking-tight">Account Settings</h1>
          <p className="text-gray-500 mt-2">Manage your XAU Trader identity and security.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Sidebar: Avatar & Quick Info */}
          <div className="space-y-6">
            <div className="bg-gray-900 border border-gray-800 p-8 rounded-[2rem] text-center shadow-2xl">
              <div className="relative w-32 h-32 mx-auto mb-6 group">
                <img 
  // Add ?t= + Date.now() to the end of the URL
  src={`${avatarUrl}?t=${Date.now()}` || `https://ui-avatars.com/api/?name=${displayName || 'User'}`} 
  className="w-full h-full rounded-full object-cover"
  alt="Profile"
/>
                <label className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-full opacity-0 group-hover:opacity-100 cursor-pointer transition-all border-2 border-blue-500 border-dashed">
                  <Camera className="text-white" size={28} />
                  <input type="file" className="hidden" onChange={uploadAvatar} disabled={uploading} accept="image/*" />
                </label>
                {uploading && (
                  <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center">
                    <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent animate-spin rounded-full"></div>
                  </div>
                )}
              </div>
              <h3 className="text-xl font-bold text-white truncate">{displayName || "Trader"}</h3>
              <p className="text-gray-500 text-sm mb-6">{user?.email}</p>
              
              <div className="pt-6 border-t border-gray-800">
                <button 
                  onClick={async () => { await supabase.auth.signOut(); navigate('/login'); }}
                  className="w-full py-3 bg-red-500/10 text-red-500 rounded-2xl border border-red-500/20 font-bold hover:bg-red-500 hover:text-white transition-all flex items-center justify-center gap-2"
                >
                  <LogOut size={18} /> Sign Out
                </button>
              </div>
            </div>
          </div>

          {/* Main Content: Forms */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Personal Details Form */}
            <section className="bg-gray-900 border border-gray-800 rounded-[2rem] p-8 shadow-xl">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-2 bg-blue-600/20 rounded-lg text-blue-500"><User size={20} /></div>
                <h2 className="text-xl font-bold text-white">Personal Details</h2>
              </div>
              
              <form onSubmit={handleProfileUpdate} className="space-y-6">
                <div className="grid grid-cols-1 gap-4">
                  <label className="text-sm font-medium text-gray-400">Display Name</label>
                  <input 
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 text-white rounded-2xl p-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    placeholder="e.g. Bishal Saud"
                  />
                </div>
                <button 
                  type="submit" 
                  disabled={loading}
                  className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3.5 rounded-2xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-blue-900/20 active:scale-95"
                >
                  <Save size={18} /> {loading ? "Saving..." : "Update Name"}
                </button>
              </form>
            </section>

            {/* Security/Password Form */}
            <section className="bg-gray-900 border border-gray-800 rounded-[2rem] p-8 shadow-xl">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-2 bg-yellow-600/20 rounded-lg text-yellow-500"><Key size={20} /></div>
                <h2 className="text-xl font-bold text-white">Security & Password</h2>
              </div>

              <form onSubmit={handlePasswordUpdate} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-400">New Password</label>
                    <input 
                      type="password"
                      required
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                      className="w-full bg-gray-800 border border-gray-700 text-white rounded-2xl p-4 focus:ring-2 focus:ring-yellow-500 outline-none transition-all"
                      placeholder="••••••••"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-400">Confirm Password</label>
                    <input 
                      type="password"
                      required
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                      className="w-full bg-gray-800 border border-gray-700 text-white rounded-2xl p-4 focus:ring-2 focus:ring-yellow-500 outline-none transition-all"
                      placeholder="••••••••"
                    />
                  </div>
                </div>
                <button 
                  type="submit"
                  className="bg-gray-800 hover:bg-gray-700 text-white px-8 py-3.5 rounded-2xl font-bold border border-gray-700 transition-all active:scale-95"
                >
                  Update Password
                </button>
              </form>
            </section>

          </div>
        </div>
      </div>
    </HomeLayout>
  );
}

export default Settings;