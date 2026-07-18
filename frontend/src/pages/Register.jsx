import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Phone,
  Lock,
  ShieldCheck,
  Eye,
  EyeOff,
} from "lucide-react";
import Logo from "../components/Logo";
import api from "../api/axios";
import { saveAuth } from "../utils/auth";
import { t } from "../utils/i18n";

export default function Register() {
  const nav = useNavigate();

  const [role, setRole] = useState("patient");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [msg, setMsg] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [registering, setRegistering] = useState(false);

  function validEmail() {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail.includes("@")) {
      setMsg("Email must contain @.");
      return false;
    }

    if (role === "doctor" && !cleanEmail.endsWith("@s.amity.edu")) {
      setMsg("Doctor signup email must end with @s.amity.edu");
      return false;
    }

    return true;
  }

  async function sendOtp() {
    setMsg("");

    if (!validEmail()) return;

    if (!phone.trim()) {
      setMsg("Enter phone number first.");
      return;
    }

    try {
      setSendingOtp(true);

      await api.post("/auth/send-otp", {
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        role,
      });

      setMsg("OTP sent successfully.");
    } catch (err) {
      setMsg(err.response?.data?.message || "Unable to send OTP.");
    } finally {
      setSendingOtp(false);
    }
  }

  async function submit(e) {
    e.preventDefault();
    setMsg("");

    if (!validEmail()) return;

    if (!otp.trim()) {
      setMsg("Please enter OTP.");
      return;
    }

    try {
      setRegistering(true);

      const r = await api.post("/auth/signup", {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
        role,
        otp: otp.trim(),
      });

      if (r.data?.token && r.data?.user) {
        saveAuth(r.data.token, r.data.user);
        nav(role === "doctor" ? "/doctor-setup" : "/dashboard");
      } else {
        setMsg(r.data?.message || "Registration successful. Please login.");
        setTimeout(() => nav("/login"), 800);
      }
    } catch (err) {
      setMsg(err.response?.data?.message || "Registration failed.");
    } finally {
      setRegistering(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 px-4 py-8">
      <div className="mx-auto max-w-md text-center">
        <Link to="/" className="inline-flex">
          <Logo />
        </Link>

        <h1 className="mt-10 text-3xl font-extrabold">
          {t("createAccount")}
        </h1>

        <p className="mt-3 text-slate-600">{t("joinUsers")}</p>
      </div>

      <form
        onSubmit={submit}
        className="card mx-auto mt-10 max-w-md rounded-2xl p-6 sm:p-8"
      >
        <label className="font-semibold">I am a:</label>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRole("patient")}
            className={
              role === "patient"
                ? "rounded-2xl border-2 border-blue-600 bg-blue-50 py-4 font-bold text-blue-600"
                : "rounded-2xl border py-4 font-bold"
            }
          >
            {t("patient")}
          </button>

          <button
            type="button"
            onClick={() => setRole("doctor")}
            className={
              role === "doctor"
                ? "rounded-2xl border-2 border-blue-600 bg-blue-50 py-4 font-bold text-blue-600"
                : "rounded-2xl border py-4 font-bold"
            }
          >
            {t("doctor")}
          </button>
        </div>

        <label className="mt-7 block font-semibold">{t("fullName")}</label>

        <div className="relative mt-3">
          <User className="pointer-events-none absolute left-5 top-1/2 z-10 -translate-y-1/2 text-slate-500" />
          <input
            className="input with-left-icon"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="John Doe"
            required
          />
        </div>

        <label className="mt-7 block font-semibold">{t("email")}</label>

        <div className="relative mt-3">
          <Mail className="pointer-events-none absolute left-5 top-1/2 z-10 -translate-y-1/2 text-slate-500" />
          <input
            className="input with-left-icon"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={
              role === "doctor" ? "name@s.amity.edu" : "you@example.com"
            }
            type="email"
            required
          />
        </div>

        <p className="mt-2 text-xs text-slate-500">
          {role === "doctor"
            ? "Doctor email must end with @s.amity.edu"
            : "Patient email can be any valid email address."}
        </p>

        <label className="mt-7 block font-semibold">{t("phoneNumber")}</label>

        <div className="relative mt-3">
          <Phone className="pointer-events-none absolute left-5 top-1/2 z-10 -translate-y-1/2 text-slate-500" />
          <input
            className="input with-left-icon"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="9876543210"
            required
          />
        </div>

        <label className="mt-7 block font-semibold">
          {t("otpVerification")}
        </label>

        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_140px]">
          <div className="relative">
            <ShieldCheck className="pointer-events-none absolute left-5 top-1/2 z-10 -translate-y-1/2 text-slate-500" />
            <input
              className="input with-left-icon"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="Enter OTP"
              required
            />
          </div>

          <button
            type="button"
            onClick={sendOtp}
            disabled={sendingOtp}
            className="btn-outline px-4 py-3"
          >
            {sendingOtp ? "Sending..." : t("sendOtp")}
          </button>
        </div>

        <label className="mt-7 block font-semibold">{t("password")}</label>

        <div className="relative mt-3">
          <Lock className="pointer-events-none absolute left-5 top-1/2 z-10 -translate-y-1/2 text-slate-500" />

          <input
            className="input with-left-icon with-right-icon"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create password"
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

        {msg && (
          <p className="mt-4 rounded-xl bg-blue-50 p-3 text-sm text-blue-700">
            {msg}
          </p>
        )}

        <button disabled={registering} className="btn-primary mt-6 w-full py-4">
          {registering ? "Creating..." : t("register")}
        </button>

        <p className="mt-6 text-center text-slate-600">
          {t("alreadyAccount")}{" "}
          <Link to="/login" className="font-bold text-blue-600">
            {t("login")}
          </Link>
        </p>
      </form>
    </main>
  );
}