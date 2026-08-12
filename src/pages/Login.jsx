import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiCode, FiEye, FiEyeOff, FiLock, FiMail } from "react-icons/fi";
import API from "../api/axios";
import { saveAuthSession } from "../utils/helpers";
import { toastError, toastSuccess } from "../utils/toast";

function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.post("/auth/login", form);
      saveAuthSession(res.data.data);
      toastSuccess(res.data.message || "Login successful");
      navigate("/dashboard");
    } catch (err) {
      toastError(err, "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page grid-noise relative flex h-full min-h-0 items-center justify-center overflow-y-auto">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(34,211,166,0.12),transparent_40%)]" />
      <form
        onSubmit={handleSubmit}
        className="auth-card glass-panel relative rounded-2xl p-5 sm:p-7"
        data-aos="zoom-in"
      >
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-[rgba(34,211,166,0.15)] text-[var(--color-accent)]">
            <FiCode size={22} />
          </div>
          <h1 className="text-3xl font-semibold text-white">CodeVault</h1>
          <p className="mt-2 text-sm text-[var(--color-muted)]">
            Sign in to your developer context vault
          </p>
        </div>

        <div className="relative mb-3">
          <FiMail
            className="pointer-events-none absolute left-3.5 top-1/2 z-[1] -translate-y-1/2 text-[var(--color-muted)]"
            size={14}
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            className="input-field input-with-icon"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
        </div>
        <div className="relative mb-4">
          <FiLock
            className="pointer-events-none absolute left-3.5 top-1/2 z-[1] -translate-y-1/2 text-[var(--color-muted)]"
            size={14}
          />
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Password"
            className="input-field input-with-icons"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-3 top-1/2 z-[1] -translate-y-1/2 text-[var(--color-muted)] transition hover:text-white"
            title={showPassword ? "Hide password" : "Show password"}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
          </button>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full rounded-xl py-3">
          {loading ? "Signing in..." : "Login"}
        </button>

        <p className="mt-4 text-center text-sm text-[var(--color-muted)]">
          New here?{" "}
          <Link to="/register" className="text-[var(--color-accent-2)] hover:text-white">
            Create account
          </Link>
        </p>
      </form>
    </div>
  );
}

export default Login;
