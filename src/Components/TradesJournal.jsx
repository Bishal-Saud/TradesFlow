import React, { useState, useEffect } from 'react';
import HomeLayout from '../Layout/HomeLayout';
import { supabase } from '../supabase/supabase';
import { Camera, Save, CheckCircle2, XCircle, Trash2, Edit3, X } from 'lucide-react';
import toast from 'react-hot-toast';

function TradesJournal() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editId, setEditId] = useState(null); // Tracks if we are editing
  
  const [form, setForm] = useState({
    pair: 'XAU/USD',
    pnl: '',
    reason_entry: '',
    reason_exit: '',
    mistakes: '',
    is_valid: true,
    chart_url: ''
  });

  useEffect(() => {
    fetchJournal();
  }, []);

  const fetchJournal = async () => {
    const { data } = await supabase
      .from('journal_entries')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setEntries(data);
  };

  const handleImageUpload = async (e) => {
    try {
      setUploading(true);
      const file = e.target.files[0];
      const { data: { user } } = await supabase.auth.getUser();
      const fileExt = file.name.split('.').pop();
      const filePath = `${user.id}/${Math.random()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('journal_charts')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage.from('journal_charts').getPublicUrl(filePath);
      setForm({ ...form, chart_url: publicUrl });
      toast.success("Chart uploaded!");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();

    const payload = { ...form, user_id: user.id, pnl: parseFloat(form.pnl) };

    let error;
    if (editId) {
      // UPDATE EXISTING
      const { error: updateError } = await supabase
        .from('journal_entries')
        .update(payload)
        .eq('id', editId);
      error = updateError;
    } else {
      // INSERT NEW
      const { error: insertError } = await supabase.from('journal_entries').insert([payload]);
      error = insertError;
    }

    if (error) toast.error(error.message);
    else {
      toast.success(editId ? "Entry Updated" : "Entry Saved");
      resetForm();
      fetchJournal();
    }
    setLoading(false);
  };

 const handleDelete = async (id, imageUrl) => {
  // We'll use a toast ID to update the same toast from 'loading' to 'success'
  const toastId = toast.loading("Deleting entry...");

  try {
    // 1. Delete from Database
    const { error } = await supabase
      .from('journal_entries')
      .delete()
      .eq('id', id);

    if (error) throw error;

    // 2. Delete image from Storage (if it exists)
    if (imageUrl) {
      const path = imageUrl.split('journal_charts/')[1];
      if (path) {
        await supabase.storage.from('journal_charts').remove([path]);
      }
    }

    // 3. Update UI and Toast
    toast.success("Entry permanently removed", { id: toastId });
    fetchJournal();
  } catch (error) {
    toast.error("Delete failed: " + error.message, { id: toastId });
  }
};

const confirmDelete = (id, imageUrl) => {
  toast((t) => (
    <div className="flex flex-col gap-3">
      <span className="text-sm font-medium text-gray-900">
        Delete this journal entry?
      </span>
      <div className="flex gap-2">
        <button
          onClick={() => {
            handleDelete(id, imageUrl);
            toast.dismiss(t.id);
          }}
          className="bg-red-500 text-white px-3 py-1 rounded-lg text-xs font-bold"
        >
          Yes, Delete
        </button>
        <button
          onClick={() => toast.dismiss(t.id)}
          className="bg-gray-200 text-gray-800 px-3 py-1 rounded-lg text-xs font-bold"
        >
          Cancel
        </button>
      </div>
    </div>
  ), {
    duration: 5000,
    position: 'top-center',
    style: { borderRadius: '1rem', background: '#fff' }
  });
};

  const startEdit = (entry) => {
    setEditId(entry.id);
    setForm({
      pair: entry.pair,
      pnl: entry.pnl,
      reason_entry: entry.reason_entry,
      reason_exit: entry.reason_exit,
      mistakes: entry.mistakes,
      is_valid: entry.is_valid,
      chart_url: entry.chart_url
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setEditId(null);
    setForm({ pair: 'XAU/USD', pnl: '', reason_entry: '', reason_exit: '', mistakes: '', is_valid: true, chart_url: '' });
  };

  return (
    <HomeLayout>
      <div className="max-w-6xl mx-auto pb-20 px-4">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-black text-white tracking-tighter italic">TRADE JOURNAL</h1>
          {editId && (
            <button onClick={resetForm} className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
              <X size={18} /> Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* 📝 FORM (Handles both Add & Edit) */}
          <div className="lg:col-span-1">
            <form onSubmit={handleSubmit} className={`bg-gray-900 border p-6 rounded-[2rem] sticky top-24 space-y-4 transition-all ${editId ? 'border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.1)]' : 'border-gray-800'}`}>
              <p className="text-[10px] font-black uppercase tracking-widest text-blue-500">
                {editId ? "Editing Mode" : "New Entry"}
              </p>
              
              <div className="relative h-48 w-full bg-gray-800 rounded-2xl border-2 border-dashed border-gray-700 flex flex-col items-center justify-center overflow-hidden group">
                {form.chart_url ? (
                  <>
                    <img src={form.chart_url} className="w-full h-full object-cover" alt="Chart" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                       <Camera className="text-white" />
                    </div>
                  </>
                ) : (
                  <div className="text-center">
                    <Camera className="mx-auto text-gray-500 mb-2" />
                    <p className="text-xs text-gray-500 font-bold uppercase">Upload Chart</p>
                  </div>
                )}
                <input type="file" onChange={handleImageUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="Pair" value={form.pair} onChange={e => setForm({...form, pair: e.target.value})} className="bg-gray-800 p-3 rounded-xl text-white text-sm border border-transparent focus:border-blue-500 outline-none" />
                <input type="number" placeholder="PnL ($)" value={form.pnl} onChange={e => setForm({...form, pnl: e.target.value})} className="bg-gray-800 p-3 rounded-xl text-white text-sm border border-transparent focus:border-blue-500 outline-none" />
              </div>

              <textarea placeholder="Entry Reason..." value={form.reason_entry} onChange={e => setForm({...form, reason_entry: e.target.value})} className="w-full bg-gray-800 p-3 rounded-xl text-white text-sm h-20 outline-none" />
              <textarea placeholder="Mistakes..." value={form.mistakes} onChange={e => setForm({...form, mistakes: e.target.value})} className="w-full bg-gray-800 p-3 rounded-xl text-white text-sm h-20 outline-none" />

              <div className="flex gap-4">
                <button type="button" onClick={() => setForm({...form, is_valid: true})} className={`flex-1 p-2 rounded-xl text-xs font-bold border transition-all ${form.is_valid ? 'bg-green-500/20 border-green-500 text-green-400' : 'bg-gray-800 border-transparent text-gray-500'}`}>VALID</button>
                <button type="button" onClick={() => setForm({...form, is_valid: false})} className={`flex-1 p-2 rounded-xl text-xs font-bold border transition-all ${!form.is_valid ? 'bg-red-500/20 border-red-500 text-red-400' : 'bg-gray-800 border-transparent text-gray-500'}`}>INVALID</button>
              </div>

              <button disabled={loading || uploading} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95 shadow-xl shadow-blue-900/20">
                <Save size={20} /> {editId ? "UPDATE LOG" : "SAVE LOG"}
              </button>
            </form>
          </div>

          {/* 🖼️ JOURNAL FEED (With Edit/Delete buttons) */}
          <div className="lg:col-span-2 space-y-6">
            {entries.length === 0 && <p className="text-gray-600 italic text-center py-20">Your journal is empty. Log your first trade above.</p>}
            
            {entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900 border border-gray-800 rounded-[2rem] overflow-hidden flex flex-col md:flex-row shadow-2xl group">
                <div className="md:w-1/3 h-48 md:h-auto bg-black relative">
                  {entry.chart_url ? (
                    <img src={entry.chart_url} className="w-full h-full object-cover opacity-80" alt="Chart" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-700 text-[10px] font-bold uppercase">No Chart</div>
                  )}
                </div>
                
                <div className="p-6 md:w-2/3 relative">
                  {/* Action Floating Buttons */}
                  <div className="absolute top-4 right-4 flex gap-2">
                    <button onClick={() => startEdit(entry)} className="p-2 bg-gray-800 hover:bg-blue-600 text-gray-400 hover:text-white rounded-lg transition-all shadow-lg">
                      <Edit3 size={16} />
                    </button>
                   <button 
  onClick={() => confirmDelete(entry.id, entry.chart_url)} 
  className="p-2 bg-gray-800 hover:bg-red-600 text-gray-400 hover:text-white rounded-lg transition-all shadow-lg"
>
  <Trash2 size={16} />
</button>
                  </div>

                  <div className="mb-4">
                    <h3 className="text-white font-black text-xl italic">{entry.pair}</h3>
                    <p className={`text-sm font-bold ${entry.pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {entry.pnl >= 0 ? '+' : ''}${entry.pnl}
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <p className="text-[9px] uppercase font-black text-blue-500 tracking-[0.2em] mb-1">Logic</p>
                      <p className="text-gray-400 text-xs italic leading-relaxed">{entry.reason_entry || "No notes provided."}</p>
                    </div>
                    <div>
                      <p className="text-[9px] uppercase font-black text-red-500 tracking-[0.2em] mb-1">Lessons</p>
                      <p className="text-gray-400 text-xs italic leading-relaxed">{entry.mistakes || "No lessons recorded."}</p>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-800 flex items-center justify-between">
                     <span className="text-[10px] text-gray-600 font-bold">{new Date(entry.created_at).toLocaleDateString()}</span>
                     {entry.is_valid ? 
                       <span className="flex items-center gap-1 text-[10px] font-black text-green-500 uppercase"><CheckCircle2 size={12}/> Valid Setup</span> : 
                       <span className="flex items-center gap-1 text-[10px] font-black text-red-500 uppercase"><XCircle size={12}/> Rule Violated</span>
                     }
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </HomeLayout>
  );
}

export default TradesJournal;