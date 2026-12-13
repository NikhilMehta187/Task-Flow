import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/auth/register`,
        formData
      );

      // Save JWT token
      localStorage.setItem("token", response.data.token);

      alert("Registration successful!");

      // Redirect directly to Dashboard
      navigate("/dashboard");

    } catch (error) {
      setError(
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full bg-[#222222] border border-gray-700 text-white p-3.5 rounded-lg outline-none focus:border-[#D4AF37] transition";

  return (
    <div className="min-h-screen flex items-center justify-center p-5 bg-[#080808] relative overflow-hidden">

      {/* Background Grid */}
      <div
        className="absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            "linear-gradient(#D4AF37 1px, transparent 1px), linear-gradient(90deg, #D4AF37 1px, transparent 1px)",
          backgroundSize: "50px 50px",
        }}
      ></div>

      {/* Golden Glow */}
      <div className="absolute w-96 h-96 bg-yellow-500/10 blur-[120px] rounded-full top-0 left-0"></div>
      <div className="absolute w-96 h-96 bg-yellow-600/10 blur-[120px] rounded-full bottom-0 right-0"></div>

      {/* Floating Cards */}
      <div className="absolute top-24 left-16 hidden lg:block border border-yellow-600/30 rounded-xl p-5 bg-[#151515]/90 rotate-[-8deg]">
        <p className="text-yellow-500 text-sm font-semibold">
          ✓ Task Completed
        </p>
        <p className="text-gray-400 text-xs mt-2">
          Project Planning
        </p>
      </div>

      <div className="absolute bottom-24 right-16 hidden lg:block border border-yellow-600/30 rounded-xl p-5 bg-[#151515]/90 rotate-[8deg]">
        <p className="text-yellow-500 text-sm font-semibold">
          ◷ In Progress
        </p>
        <p className="text-gray-400 text-xs mt-2">
          Daily Tasks
        </p>
      </div>

      {/* Register Container */}
      <div className="relative z-10 bg-[#151515] border border-yellow-600/40 p-9 rounded-2xl shadow-[0_0_50px_rgba(212,175,55,0.15)] w-full max-w-md">

        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-[#D4AF37] tracking-[4px]">
            TASKFLOW
          </h1>

          <div className="w-16 h-1 bg-[#D4AF37] mx-auto mt-3 rounded-full"></div>

          <h2 className="text-2xl font-semibold text-white mt-6">
            Create Account
          </h2>

          <p className="text-gray-400 text-sm mt-2">
            Start organizing your work today
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <p className="text-red-400 text-sm mb-4 text-center">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Name */}
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleChange}
            required
            className={inputClass}
          />

          {/* Email */}
          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={handleChange}
            required
            className={inputClass}
          />

          {/* Password */}
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={8}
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

          {/* Confirm Password */}
          <div className="relative">
            <input
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              placeholder="Confirm Password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              minLength={8}
              className={inputClass}
            />

            <button
              type="button"
              onClick={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
              className="absolute right-3 top-3.5 text-sm text-yellow-500"
            >
              {showConfirmPassword ? "Hide" : "Show"}
            </button>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#D4AF37] text-black font-bold p-3.5 rounded-lg hover:bg-yellow-500 transition disabled:opacity-50"
          >
            {loading ? "Creating Account..." : "Register"}
          </button>

        </form>

        <p className="text-gray-400 text-sm text-center mt-6">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-[#D4AF37] font-semibold hover:underline"
          >
            Login
          </Link>
        </p>

      </div>
    </div>
  );
}

export default Register;