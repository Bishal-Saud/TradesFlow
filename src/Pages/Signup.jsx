import { useRef, useState } from "react";
import HomeLayout from "../Layout/HomeLayout";
import { supabase } from "../supabase/supabase"; // Ensure you have this file set up

function Signup() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  
  const fileRef = useRef();
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false); // New: Loading state

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImageClick = () => {
    fileRef.current.click();
  };

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Basic Validation
    if (!form.name || !form.email || !form.password || !form.confirmPassword) {
      return setError("All fields are required");
    }
    if (form.password !== form.confirmPassword) {
      return setError("Passwords do not match");
    }
    if (!image) {
      return setError("Profile image is required");
    }

    setLoading(true);
try {
  // 1. Auth Signup
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: form.email,
    password: form.password,
  });
  if (authError) throw authError;

  const user = authData.user;

  // 2. Prepare Image
  const fileExt = image.name.split('.').pop();
  const fileName = `${user.id}-${Date.now()}.${fileExt}`; // Simple filename, no folders

  // 3. Upload to Storage
  const { error: uploadError } = await supabase.storage
    .from("avatars") // Must match your bucket name exactly
    .upload(fileName, image);

  if (uploadError) throw uploadError;

  // 4. Get Public URL
  const { data: publicUrlData } = supabase.storage
    .from("avatars")
    .getPublicUrl(fileName);

  // 5. Insert into Profiles
  const { error: profileError } = await supabase
    .from("profiles")
    .insert([{ 
      id: user.id, 
      name: form.name, 
      avatar_url: publicUrlData.publicUrl 
    }]);

  if (profileError) throw profileError;

  alert("Signup Successful!");
} catch (err) {
  console.error("FULL ERROR OBJECT:", err); // 🟢 This will tell us the exact reason
  alert(err.message);
}finally {
      setLoading(false);
    }
  };

  return (
    <HomeLayout>
      <div className="flex items-center justify-center min-h-screen py-10">
        <form
          onSubmit={handleSubmit}
          autoComplete="off"
          className="bg-gray-800 p-8 rounded-2xl shadow-lg w-full max-w-md"
        >
          <h2 className="text-white text-2xl font-bold mb-6 text-center">Create Account</h2>

          {error && <p className="bg-red-500/20 text-red-400 p-2 rounded text-sm mb-4 text-center">{error}</p>}

          {/* 📸 Image Upload */}
          <div onClick={handleImageClick} className="flex flex-col items-center mb-6 cursor-pointer group">
            <div className="relative">
              {preview ? (
                <img src={preview} alt="preview" className="w-24 h-24 rounded-full object-cover border-2 border-blue-500" />
              ) : (
                <div className="w-24 h-24 bg-gray-700 rounded-full flex items-center justify-center text-gray-400 border-2 border-dashed border-gray-500 group-hover:border-blue-400">
                  Upload
                </div>
              )}
            </div>
            <input type="file" accept="image/*" ref={fileRef} onChange={handleImage} className="hidden" />
          </div>

          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={form.name}
            onChange={handleChange}
            className="w-full p-3 mb-4 rounded bg-gray-700 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          />

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={form.email}
            onChange={handleChange}
            className="w-full p-3 mb-4 rounded bg-gray-700 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          />

          <div className="relative mb-4">
            <input
              type={showPass ? "text" : "password"}
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              className="w-full p-3 rounded bg-gray-700 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3 top-3 text-sm text-gray-400 hover:text-white"
            >
              {showPass ? "Hide" : "Show"}
            </button>
          </div>

          <div className="relative mb-6">
            <input
              type={showConfirm ? "text" : "password"}
              name="confirmPassword"
              placeholder="Confirm Password"
              value={form.confirmPassword}
              onChange={handleChange}
              className="w-full p-3 rounded bg-gray-700 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-3 text-sm text-gray-400 hover:text-white"
            >
              {showConfirm ? "Hide" : "Show"}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full p-3 rounded font-bold text-white transition-all ${
              loading ? "bg-gray-600 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-500"
            }`}
          >
            {loading ? "Creating Account..." : "Sign Up"}
          </button>

          <p className="text-gray-400 text-sm mt-6 text-center">
            Already have an account? <a href="/login" className="text-blue-400 hover:underline">Login</a>
          </p>
        </form>
      </div>
    </HomeLayout>
  );
}

export default Signup;