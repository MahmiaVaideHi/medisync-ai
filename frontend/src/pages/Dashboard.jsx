import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  HeartPulse,
  FileText,
  AlertCircle,
  Clock,
  Video,
  Star,
  Activity,
  TrendingUp,
  Thermometer,
  Scale,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import api from "../api/axios";
import { getUser } from "../utils/auth";

function normalizeTime(time) {
  if (!time) return "00:00";
  const clean = String(time).trim().toUpperCase();

  if (!clean.includes("AM") && !clean.includes("PM")) {
    return clean.length === 5 ? clean : "00:00";
  }

  const [part, modifier] = clean.split(" ");
  let [h, m] = part.split(":").map(Number);

  if (modifier === "PM" && h !== 12) h += 12;
  if (modifier === "AM" && h === 12) h = 0;

  return `${String(h).padStart(2, "0")}:${String(m || 0).padStart(2, "0")}`;
}

function parseAppointmentDate(a) {
  if (a.rawDate && /^\d{4}-\d{2}-\d{2}$/.test(a.rawDate)) {
    return new Date(`${a.rawDate}T${normalizeTime(a.time)}:00`);
  }

  if (a.date) return new Date(`${a.date} ${normalizeTime(a.time)}`);

  return null;
}

function isPastAppointment(a) {
  const dt = parseAppointmentDate(a);
  if (!dt || isNaN(dt.getTime())) return false;
  return Date.now() > dt.getTime();
}

function realStatus(a) {
  if (a.status === "Completed") return "Completed";
  if (a.status === "Confirmed" && isPastAppointment(a)) return "Completed";
  return a.status;
}

export default function Dashboard() {
  const u = getUser();

  const [apps, setApps] = useState([]);
  const [review, setReview] = useState({
    appointmentId: "",
    rating: 5,
    text: "",
  });
  const [msg, setMsg] = useState("");

  const [openSections, setOpenSections] = useState({
    prescriptions: false,
    records: false,
    review: true,
  });

  useEffect(() => {
    load();
    const t = setInterval(load, 3000);
    return () => clearInterval(t);
  }, []);

  async function load() {
    try {
      const r = await api.get("/appointments/mine");
      setApps(r.data || []);
    } catch (err) {
      console.log(err);
      setApps([]);
    }
  }

  function toggleSection(name) {
    setOpenSections((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  }

  const upcoming = apps.filter(
    (a) =>
      (realStatus(a) === "Pending" || realStatus(a) === "Confirmed") &&
      !isPastAppointment(a)
  );

  const completed = apps.filter((a) => realStatus(a) === "Completed");
  const eligible = completed.filter((a) => !a.review?.rating);
  const prescriptions = completed.filter((a) => a.report?.prescriptions);

  const latestPrescription = prescriptions[0];
  const olderPrescriptions = prescriptions.slice(1);
  const latest = completed[0];

  async function submitReview(e) {
    e.preventDefault();
    setMsg("");

    if (!review.appointmentId) {
      setMsg("Select a completed appointment first.");
      return;
    }

    try {
      await api.post("/reviews", review);
      setReview({ appointmentId: "", rating: 5, text: "" });
      setMsg("Review submitted successfully.");
      load();
    } catch (err) {
      setMsg(err.response?.data?.message || "Could not submit review");
    }
  }

  return (
    <main className="mx-auto max-w-[1216px] px-6 py-10">
      <h1 className="text-4xl font-extrabold">
        Welcome back, {u?.name || "Patient"}!
      </h1>

      <p className="mt-3 text-slate-600">
        Here are your appointments, health records and notifications.
      </p>

      <div className="mt-8 grid gap-5 md:grid-cols-4">
        {[
          [CalendarDays, "Book Appointment", "Find & book doctors", "/doctors"],
          [HeartPulse, "Symptom Checker", "AI-powered diagnosis", "/symptom-checker"],
          [AlertCircle, "Emergency SOS", "Get immediate help", "/emergency"],
          [FileText, "Medical Records", "View your history", "/records"],
        ].map(([Icon, title, desc, to]) => (
          <Link to={to} key={title} className="card rounded-2xl p-8 hover:shadow-xl">
            <Icon className="rounded-2xl bg-blue-100 p-3 text-blue-600" size={50} />
            <h3 className="mt-5 text-xl font-bold">{title}</h3>
            <p className="mt-2 text-slate-600">{desc}</p>
          </Link>
        ))}
      </div>

      <section className="card mt-8 rounded-2xl p-6">
        <h2 className="text-2xl font-bold">Notifications</h2>

        {apps.length ? (
          apps.slice(0, 5).map((a) => (
            <div key={a._id} className="mt-4 rounded-2xl bg-blue-50 p-4 text-blue-800">
              <b>{a.doctorName}</b> — Your appointment is <b>{realStatus(a)}</b> for {a.date} at {a.time}.
            </div>
          ))
        ) : (
          <p className="mt-4 rounded-2xl bg-slate-50 p-5 text-slate-600">
            No notifications yet.
          </p>
        )}
      </section>

      <section className="card mt-8 rounded-2xl p-6">
        <div className="flex justify-between">
          <h2 className="text-2xl font-bold">Upcoming Appointments</h2>
          <Link to="/doctors" className="text-blue-600">Book New</Link>
        </div>

        {upcoming.length ? (
          upcoming.map((a) => (
            <div key={a._id} className="soft-gradient mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-5">
              <div>
                <h3 className="text-xl font-bold">{a.doctorName}</h3>
                <p className="text-slate-600">{a.specialty}</p>
                <p className="mt-2">
                  <Clock className="inline" size={16} /> {a.date} · {a.time}
                </p>
                <p className="text-slate-600">{a.reason}</p>
              </div>

              <div className="text-right">
                <span
                  className={
                    (realStatus(a) === "Confirmed"
                      ? "bg-green-100 text-green-700"
                      : "bg-yellow-100 text-yellow-700") +
                    " rounded-full px-4 py-2 text-sm font-bold"
                  }
                >
                  {realStatus(a)}
                </span>

                {realStatus(a) === "Confirmed" &&
                  String(a.type || "").includes("Video") && (
                    <Link to={`/video/${a.meetingId}`} className="btn-primary mt-3 block px-4 py-2 text-sm">
                      <Video className="inline" size={14} /> Join Call
                    </Link>
                  )}
              </div>
            </div>
          ))
        ) : (
          <Empty text="No upcoming appointments." />
        )}
      </section>

      <section className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-8">
          <section className="card rounded-2xl p-6">
            <h2 className="text-2xl font-bold">Latest Prescription</h2>

            {latestPrescription ? (
              <div className="mt-5 rounded-2xl border p-5">
                <h3 className="text-xl font-bold">
                  {latestPrescription.report?.prescriptions}
                </h3>
                <p className="text-slate-600">
                  Prescribed by {latestPrescription.doctorName}
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  {latestPrescription.date}
                </p>
              </div>
            ) : (
              <Empty text="No prescriptions yet." />
            )}

            {olderPrescriptions.length > 0 && (
              <ExpandableSection
                title={`Previous Prescriptions (${olderPrescriptions.length})`}
                open={openSections.prescriptions}
                onClick={() => toggleSection("prescriptions")}
                className="mt-5 border"
              >
                {olderPrescriptions.map((a) => (
                  <div key={a._id} className="mt-5 rounded-2xl border p-5">
                    <h3 className="text-xl font-bold">{a.report?.prescriptions}</h3>
                    <p className="text-slate-600">Prescribed by {a.doctorName}</p>
                    <p className="mt-2 text-sm text-slate-500">{a.date}</p>
                  </div>
                ))}
              </ExpandableSection>
            )}
          </section>

          <ExpandableSection
            title={`Health Records (${completed.length})`}
            open={openSections.records}
            onClick={() => toggleSection("records")}
          >
            {completed.length ? (
              completed.map((a) => (
                <div key={a._id} className="mt-5 rounded-2xl bg-slate-50 p-5">
                  <h3 className="text-xl font-bold">Consultation Report</h3>

                  <p className="text-slate-600">{a.doctorName} • {a.date}</p>

                  <div className="mt-3 space-y-1">
                    <p><b>Status:</b> Completed</p>
                    <p><b>Condition:</b> {a.report?.condition || "Stable"}</p>
                    <p><b>Prescription:</b> {a.report?.prescriptions || "N/A"}</p>
                    <p><b>Notes:</b> {a.report?.history || "N/A"}</p>
                    <p><b>Blood Pressure:</b> {a.report?.bloodPressure || "N/A"}</p>
                    <p><b>Weight:</b> {a.report?.weight || "N/A"}</p>
                    <p><b>Temperature:</b> {a.report?.temperature || "N/A"}</p>
                    <p><b>Heart Rate:</b> {a.report?.heartRate || "N/A"}</p>

                    {a.review?.rating && (
                      <p className="mt-3 text-yellow-600">
                        ⭐ You rated {a.review.rating}/5 — {a.review.text}
                      </p>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <Empty text="No health records yet." />
            )}
          </ExpandableSection>

          <ExpandableSection
            title="Give Review"
            open={openSections.review}
            onClick={() => toggleSection("review")}
          >
            <form onSubmit={submitReview} className="mt-5 grid gap-4">
              <label>
                <b>Completed Appointment</b>
                <select
                  className="input mt-2"
                  value={review.appointmentId}
                  onChange={(e) =>
                    setReview({ ...review, appointmentId: e.target.value })
                  }
                >
                  <option value="">Select completed appointment</option>
                  {eligible.map((a) => (
                    <option key={a._id} value={a._id}>
                      {a.doctorName} • {a.date} • {a.time}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <b>Rating</b>
                <select
                  className="input mt-2"
                  value={review.rating}
                  onChange={(e) =>
                    setReview({ ...review, rating: Number(e.target.value) })
                  }
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>{r} Stars</option>
                  ))}
                </select>
              </label>

              <label>
                <b>Your Review</b>
                <textarea
                  className="input mt-2 min-h-[120px]"
                  value={review.text}
                  onChange={(e) => setReview({ ...review, text: e.target.value })}
                  required
                />
              </label>

              {msg && (
                <p className="rounded-xl bg-blue-50 p-3 text-blue-700">{msg}</p>
              )}

              <button className="btn-primary w-fit px-6 py-3">
                <Star className="inline" /> Submit Review
              </button>
            </form>
          </ExpandableSection>
        </div>

        <aside className="space-y-4">
          <section className="card rounded-2xl p-5">
            <h2 className="text-2xl font-bold">Latest Health Metrics</h2>

            {latest ? (
              <>
                <Metric icon={Activity} label="Heart Rate" value={latest.report?.heartRate || "N/A"} unit="bpm" />
                <Metric icon={TrendingUp} label="Blood Pressure" value={latest.report?.bloodPressure || "N/A"} unit="" />
                <Metric icon={Scale} label="Weight" value={latest.report?.weight || "N/A"} unit="kg" />
                <Metric icon={Thermometer} label="Temperature" value={latest.report?.temperature || "N/A"} unit="°F" />
              </>
            ) : (
              <Empty text="N/A" />
            )}
          </section>

          <section className="min-h-[445px] rounded-2xl bg-gradient-to-br from-blue-600 to-green-600 p-6 text-white shadow-xl">
            <h2 className="text-xl font-bold">This Month</h2>
            <Stat n={completed.length} t="Appointments Completed" />
            <Stat n={upcoming.length} t="Upcoming Appointments" />
            <Stat n={prescriptions.length} t="Active Prescriptions" />
          </section>
        </aside>
      </section>
    </main>
  );
}

function ExpandableSection({ title, open, onClick, children, className = "" }) {
  return (
    <section className={`card rounded-2xl p-6 ${className}`}>
      <button
        type="button"
        onClick={onClick}
        className="flex w-full items-center justify-between text-left"
      >
        <h2 className="text-2xl font-bold">{title}</h2>
        {open ? <ChevronUp /> : <ChevronDown />}
      </button>

      {open && <div className="mt-5">{children}</div>}
    </section>
  );
}

function Metric({ icon: Icon, label, value, unit }) {
  return (
    <div className="mt-3 rounded-2xl bg-gradient-to-r from-blue-50 to-green-50 p-4">
      <div className="flex justify-between">
        <p className="text-slate-600">{label}</p>
        <Icon className="text-blue-600" />
      </div>
      <p className="mt-3 text-3xl font-extrabold">
        {value} <span className="text-sm font-normal">{unit}</span>
      </p>
    </div>
  );
}

function Stat({ n, t }) {
  return (
    <div className="mt-5 border-t border-white/30 pt-5">
      <b className="text-3xl">{n}</b>
      <p>{t}</p>
    </div>
  );
}

function Empty({ text }) {
  return (
    <div className="mt-5 rounded-2xl bg-slate-50 p-6 text-center text-slate-600">
      <CalendarDays className="mx-auto mb-3 text-slate-400" size={45} />
      <p>{text}</p>
    </div>
  );
}