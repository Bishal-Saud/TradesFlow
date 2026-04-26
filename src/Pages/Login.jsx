import { useState } from "react";
import { Link, useNavigate } from "react-router-dom"; // Added useNavigate
import HomeLayout from "../Layout/HomeLayout";
import { supabase } from "../supabase/supabase"; // Import your supabase client
import toast from "react-hot-toast";
function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  

  const handleChange = (e) => {
    // Note: e.target.name must match the keys in your 'form' state
    setForm({ ...form, [e.target.name]: e.target.value });
  };

const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.email || !form.password) {
      return setError("All fields are required");
    }

    // 🟢 Create a loading toast
    const loadingToast = toast.loading("Authenticating your account...");
    setLoading(true);

    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: form.email,
        password: form.password,
      });

      if (signInError) throw signInError;

      // 🟢 Success Toast (Replaces the loading toast)
      toast.success("Welcome back, Trader! 🚀", { id: loadingToast });
      
      console.log("Login successful:", data.user);
      
      // Redirect after a tiny delay so they can see the success message
      setTimeout(() => {
        navigate("/"); 
      }, 1000);
      
    } catch (err) {
      // 🔴 Error Toast (Replaces the loading toast)
      toast.error(err.message, { id: loadingToast });
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <HomeLayout>
      <div className="flex items-center justify-center min-h-screen bg-gray-900 px-4">
        <form
          onSubmit={handleSubmit}
          autoComplete="off"
          className="bg-gray-800 p-8 rounded-2xl w-full max-w-md shadow-lg"
        >
          <h2 className="text-white text-2xl font-bold mb-6 text-center">
            Welcome Back
          </h2>

          {error && (
            <p className="bg-red-500/10 text-red-400 border border-red-500/20 p-3 rounded text-sm mb-4 text-center">
              {error}
            </p>
          )}

          {/* Email */}
          <div className="mb-4">
            <label className="text-gray-400 text-sm mb-1 block">Email</label>
            <input
              type="email"
              name="email" // Match state key
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
              className="w-full p-3 rounded bg-gray-700 text-white outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            />
          </div>

          {/* Password */}
          <div className="mb-6">
            <label className="text-gray-400 text-sm mb-1 block">Password</label>
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                name="password" // Match state key
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                className="w-full p-3 rounded bg-gray-700 text-white outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
              <span
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-3.5 cursor-pointer text-xs font-bold text-gray-400 hover:text-white"
              >
                {showPass ? "HIDE" : "SHOW"}
              </span>
            </div>
          </div>

          {/* Button */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full p-3 rounded font-bold text-white transition-all ${
              loading ? "bg-gray-600 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-500"
            }`}
          >
            {loading ? "Authenticating..." : "Login"}
          </button>

          {/* Link */}
          <p className="text-gray-400 text-sm mt-6 text-center">
            Don't have an account?{" "}
            <Link to="/signup" className="text-blue-400 hover:underline">
              Signup
            </Link>
          </p>
        </form>
      </div>
    </HomeLayout>
  );
}

export default Login;