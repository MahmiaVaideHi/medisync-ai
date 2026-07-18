import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";

import Logo from "../components/Logo";
import api from "../api/axios";
import { saveAuth } from "../utils/auth";
import { t } from "../utils/i18n";

export default function Login() {
  const nav = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setMsg("");

    try {
      setLoading(true);

      const r = await api.post("/auth/login", {
        email: email.trim().toLowerCase(),
        password,
      });

      if (!r.data?.token || !r.data?.user) {
        setMsg(r.data?.message || "Login failed.");
        return;
      }

      saveAuth(r.data.token, r.data.user);

      const role = r.data.user.role;

      if (role === "doctor") {
        nav("/doctor-dashboard");
      } else if (role === "admin") {
        nav("/admin-dashboard");
      } else {
        nav("/dashboard");
      }
    } catch (err) {
      setMsg(err.response?.data?.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 px-4 py-8">
      <div className="mx-auto max-w-md text-center">
        <Link to="/" className="inline-flex">
          <Logo />
        </Link>

        <h1 className="mt-10 text-3xl font-extrabold">
          {t("login") || "Login"}
        </h1>

        <p className="mt-3 text-slate-600">
          Welcome back to MediSync AI
        </p>
      </div>

      <form
        onSubmit={submit}
        className="card mx-auto mt-10 max-w-md rounded-2xl p-6 sm:p-8"
      >
        <label className="block font-semibold">{t("email") || "Email"}</label>

        <div className="relative mt-3">
          <Mail className="pointer-events-none absolute left-5 top-1/2 z-10 -translate-y-1/2 text-slate-500" />
          <input
            className="input with-left-icon"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
        </div>

        <label className="mt-7 block font-semibold">
          {t("password") || "Password"}
        </label>

        <div className="relative mt-3">
          <Lock className="pointer-events-none absolute left-5 top-1/2 z-10 -translate-y-1/2 text-slate-500" />

          <input
            className="input with-left-icon with-right-icon"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            type={showPassword ? "text" : "password"}
            required
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-5 top-1/2 z-20 -translate-y-1/2 text-slate-500"
          >
            {showPassword ? <EyeOff size={22} /> : <Eye size={22} />}
          </button>
        </div>

        <div className="mt-4 text-right">
          <Link to="/forgot-password" className="text-sm font-bold text-blue-600">
            Forgot Password?
          </Link>
        </div>

        {msg && (
          <p className="mt-4 rounded-xl bg-blue-50 p-3 text-sm text-blue-700">
            {msg}
          </p>
        )}

        <button disabled={loading} className="btn-primary mt-6 w-full py-4">
          {loading ? "Logging in..." : t("login") || "Login"}
        </button>

        <p className="mt-6 text-center text-slate-600">
          Don&apos;t have an account?{" "}
          <Link to="/register" className="font-bold text-blue-600">
            Register
          </Link>
        </p>
      </form>
    </main>
  );
}