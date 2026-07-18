import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bell, LogOut } from "lucide-react";

import Logo from "./Logo";
import api from "../api/axios";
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

export default function UserHeader() {
  const u = getUser();

  const [notes, setNotes] = useState([]);
  const [open, setOpen] = useState(false);

  async function load() {
    try {
      const r = await api.get("/appointments/mine");
      const apps = r.data || [];

      const data = apps.map((a) => ({
        id: a._id || a.id,
        title: `Appointment ${a.status}`,
        text:
          u?.role === "doctor"
            ? `${a.patientName || "Patient"} booked ${a.type || "appointment"}`
            : `${a.doctorName || "Doctor"} marked your appointment as ${
                a.status
              }`,
        date: a.date,
        time: a.time,
        status: a.status,
      }));

      setNotes(data);
    } catch {
      setNotes([]);
    }
  }

  useEffect(() => {
    load();

    const t = setInterval(load, 3000);

    return () => clearInterval(t);
  }, []);

  function handleLogout() {
    logout();
    window.location.href = "/";
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-white">
      <div className="mx-auto flex h-16 max-w-[1216px] items-center justify-between px-6">
        <Link to="/" className="flex items-center">
          <Logo />
        </Link>

        <div className="relative flex items-center gap-5">
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="relative"
          >
            <Bell className="text-slate-600" />

            {notes.length > 0 && (
              <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-red-500" />
            )}
          </button>

          {open && (
            <div className="absolute right-20 top-12 w-96 rounded-2xl border bg-white p-4 shadow-xl">
              <h3 className="mb-3 font-bold">Notifications</h3>

              {notes.length ? (
                notes.map((n) => (
                  <div
                    key={n.id}
                    className="mb-3 rounded-xl bg-blue-50 p-3 text-sm"
                  >
                    <b>{n.title}</b>
                    <p className="mt-1 text-slate-600">{n.text}</p>
                    <p className="mt-1 text-slate-500">
                      {n.date} • {n.time}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500">No new notifications</p>
              )}
            </div>
          )}

          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 font-bold text-white">
              {initials(u?.name)}
            </span>

            <div>
              <b>{u?.name || "User"}</b>
              <p className="text-sm text-slate-500">
                {u?.role === "doctor" ? "Doctor" : "Patient"}
              </p>
            </div>
          </div>

          <button type="button" onClick={handleLogout}>
            <LogOut />
          </button>
        </div>
      </div>
    </header>
  );
}