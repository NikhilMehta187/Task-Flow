import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

   try {
  console.log(import.meta.env.VITE_API_URL);

  const response = await axios.post(
    `${import.meta.env.VITE_API_URL}/api/auth/login`,
    formData
  );

      localStorage.setItem("token", response.data.token);

      alert("Login successful!");
      navigate("/dashboard");

    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full bg-[#222222] border border-gray-700 text-white p-3.5 rounded-lg outline-none focus:border-[#D4AF37] transition";

  return (
    <div className="min-h-screen flex items-center justify-center p-5 bg-[#080808]">

      <div className="bg-[#151515] border border-yellow-600/40 p-9 rounded-2xl shadow-[0_0_50px_rgba(212,175,55,0.15)] w-full max-w-md">

        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-[#D4AF37] tracking-[4px]">
            TASKFLOW
          </h1>

          <div className="w-16 h-1 bg-[#D4AF37] mx-auto mt-3 rounded-full"></div>

          <h2 className="text-2xl font-semibold text-white mt-6">
            Welcome Back
          </h2>

          <p className="text-gray-400 text-sm mt-2">
            Login to manage your tasks
          </p>
        </div>

        {error && (
          <p className="text-red-400 text-sm mb-4 text-center">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={handleChange}
            required
            className={inputClass}
          />

          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
              className={inputClass}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-3.5 text-sm text-yellow-500"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#D4AF37] text-black font-bold p-3.5 rounded-lg hover:bg-yellow-500 transition disabled:opacity-50"
          >
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        <p className="text-gray-400 text-sm text-center mt-6">
          Don't have an account?{" "}
          <Link
            to="/"
            className="text-[#D4AF37] font-semibold hover:underline"
          >
            Register
          </Link>
        </p>

      </div>
    </div>
  );
}

export default Login;