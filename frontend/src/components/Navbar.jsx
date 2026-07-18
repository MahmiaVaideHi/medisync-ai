import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, Bell, LogOut } from "lucide-react";

import Logo from "./Logo";
import { getLang, setLang, t } from "../utils/i18n";
import { getUser, logout } from "../utils/auth";

function initials(name = "User") {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((x) => x[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U"
  );
}

export default function Navbar() {
  const [lang, setLanguage] = useState(getLang());
  const [open, setOpen] = useState(false);

  const user = getUser();

  useEffect(() => {
    const fn = () => setLanguage(getLang());
    window.addEventListener("languageChanged", fn);
    return () => window.removeEventListener("languageChanged", fn);
  }, []);

  function changeLang(e) {
    setLanguage(e.target.value);
    setLang(e.target.value);
  }

  function closeMenu() {
    setOpen(false);
  }

  function handleLogout() {
    logout();
    window.location.href = "/";
  }

  return (
    <header className="sticky top-0 z-50 border-b bg-white/95 backdrop-blur">
      <div className="mx-auto flex min-h-16 max-w-[1216px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          to={user ? "/dashboard" : "/"}
          onClick={closeMenu}
          className="flex items-center"
        >
          <Logo />
        </Link>

        <nav className="hidden items-center gap-6 text-slate-600 md:flex">
          {user ? (
            <>
              <Link to="/dashboard">Home</Link>
              <Link to="/doctors">Doctors</Link>
              <Link to="/appointments">Appointments</Link>
              <Link to="/records">Medical Records</Link>
              <Link to="/emergency" className="text-red-500">
                Emergency
              </Link>

              <button type="button" className="relative">
                <Bell size={22} />
                <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-red-500" />
              </button>

              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 font-bold text-white">
                  {initials(user?.name)}
                </span>

                <div>
                  <b className="text-slate-900">{user?.name || "User"}</b>
                  <p className="text-sm text-slate-500">
                    {user?.role === "doctor" ? "Doctor" : "Patient"}
                  </p>
                </div>
              </div>

              <button type="button" onClick={handleLogout}>
                <LogOut />
              </button>
            </>
          ) : (
            <>
              <Link to="/doctors">{t("findDoctors")}</Link>
              <Link to="/symptom-checker">{t("symptomChecker")}</Link>
              <Link to="/emergency" className="text-red-500">
                {t("emergency")}
              </Link>

              <select
                value={lang}
                onChange={changeLang}
                className="rounded-xl border bg-white px-3 py-2"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
              </select>

              <Link to="/login">{t("login")}</Link>
              <Link to="/register" className="btn-primary px-5 py-3">
                {t("getStarted")}
              </Link>
            </>
          )}
        </nav>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="rounded-xl border p-2 md:hidden"
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="border-t bg-white px-4 pb-4 md:hidden">
          <div className="grid gap-3 pt-4 text-center text-slate-700">
            {user ? (
              <>
                <Link onClick={closeMenu} to="/dashboard">
                  Home
                </Link>
                <Link onClick={closeMenu} to="/doctors">
                  Doctors
                </Link>
                <Link onClick={closeMenu} to="/appointments">
                  Appointments
                </Link>
                <Link onClick={closeMenu} to="/records">
                  Medical Records
                </Link>
                <Link onClick={closeMenu} to="/emergency" className="text-red-500">
                  Emergency
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="mx-auto flex items-center justify-center gap-2 rounded-xl border px-4 py-3"
                >
                  <LogOut size={18} /> Logout
                </button>
              </>
            ) : (
              <>
                <Link onClick={closeMenu} to="/doctors">
                  {t("findDoctors")}
                </Link>

                <Link onClick={closeMenu} to="/symptom-checker">
                  {t("symptomChecker")}
                </Link>

                <Link
                  onClick={closeMenu}
                  to="/emergency"
                  className="text-red-500"
                >
                  {t("emergency")}
                </Link>

                <select
                  value={lang}
                  onChange={changeLang}
                  className="mx-auto w-full max-w-[220px] rounded-xl border bg-white px-3 py-3 text-center"
                >
                  <option value="en">English</option>
                  <option value="hi">हिन्दी</option>
                </select>

                <Link onClick={closeMenu} to="/login">
                  {t("login")}
                </Link>

                <Link
                  onClick={closeMenu}
                  to="/register"
                  className="btn-primary w-full px-5 py-3 text-center"
                >
                  {t("getStarted")}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}