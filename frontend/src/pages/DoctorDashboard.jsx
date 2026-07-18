import { useEffect, useState } from "react";
import {
  CalendarDays,
  FolderOpen,
  Video,
  Check,
  Settings,
  Users,
  IndianRupee,
  FileText,
  Star,
  X,
  Plus,
  ChevronDown,
  ChevronUp,
  Clock,
} from "lucide-react";

import api from "../api/axios";
import { getUser } from "../utils/auth";
import UserHeader from "../components/UserHeader";
import { rupee } from "../data";

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function formatDateLabel(dateString) {
  const d = new Date(dateString + "T00:00:00");
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function to12Hour(time24) {
  if (!time24) return "Select time";
  const [h, m] = String(time24).split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${String(m || 0).padStart(2, "0")} ${suffix}`;
}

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

function appointmentDateTime(a) {
  const time = normalizeTime(a.time);

  if (a.rawDate && /^\d{4}-\d{2}-\d{2}$/.test(a.rawDate)) {
    return new Date(`${a.rawDate}T${time}:00`);
  }

  if (a.date) {
    return new Date(`${a.date} ${time}`);
  }

  return null;
}

function isPastAppointment(a) {
  const dt = appointmentDateTime(a);
  if (!dt || isNaN(dt.getTime())) return false;
  return Date.now() >= dt.getTime();
}

function realStatus(a) {
  if (a.status === "Completed") return "Completed";
  if (a.status === "Confirmed" && isPastAppointment(a)) return "Completed";
  return a.status;
}

function canOpen(a) {
  return isPastAppointment(a);
}

function isFutureSlot(slot) {
  if (!slot.date || !slot.time) return false;

  const slotDateTime = new Date(`${slot.date}T${slot.time}:00`);
  return slotDateTime.getTime() > Date.now();
}

export default function DoctorDashboard() {
  const u = getUser();

  const [apps, setApps] = useState([]);
  const [recent, setRecent] = useState([]);
  const [editing, setEditing] = useState(false);
  const [reportFor, setReportFor] = useState(null);

  const [openSections, setOpenSections] = useState({
    notifications: false,
    completedAppointments: false,
    completedRecords: false,
  });

  const [stats, setStats] = useState({
    patientsToday: 0,
    totalEarnings: 0,
    completedAppointments: 0,
    avgRating: "N/A",
  });

  const [availabilitySlots, setAvailabilitySlots] = useState([]);

  useEffect(() => {
    load();
    loadDoctorAvailability();

    const t = setInterval(load, 3000);
    return () => clearInterval(t);
  }, []);

  function toggleSection(name) {
    setOpenSections((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  }

  async function load() {
    try {
      const r = await api.get("/appointments/mine");
      const data = r.data || [];
      setApps(data);

      const today = todayISO();
      const validAppointments = data.filter((a) => a.status !== "Rejected");
      const completed = data.filter((a) => realStatus(a) === "Completed");
      const reviewed = data.filter((a) => a.review?.rating);

      const avg =
        reviewed.length > 0
          ? (
              reviewed.reduce(
                (sum, a) => sum + Number(a.review.rating || 0),
                0
              ) / reviewed.length
            ).toFixed(1)
          : "N/A";

      setStats({
        patientsToday: data.filter((a) => a.rawDate === today).length,
        totalEarnings: validAppointments.reduce(
          (sum, a) => sum + Number(a.amount || 0),
          0
        ),
        completedAppointments: completed.length,
        avgRating: avg,
      });

      setRecent(
        completed.map((a) => ({
          id: a._id,
          name: a.patientName || "Patient",
          date: a.date,
          condition: a.report?.condition || "Stable",
        }))
      );
    } catch (err) {
      console.log(err);
      setApps([]);
      setRecent([]);
    }
  }

  async function loadDoctorAvailability() {
    try {
      const doctorId = u?._id || u?.id;
      if (!doctorId) return;

      const r = await api.get(`/doctors/${doctorId}`);
      const slots = r.data?.availabilitySlots || [];

      setAvailabilitySlots(
        slots.map((slot) => ({
          date: slot.date || "",
          time: slot.time || "",
          active: slot.active !== false,
        }))
      );
    } catch (err) {
      console.log("Could not load availability", err);
    }
  }

  async function setStatus(id, status) {
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      load();
    } catch (err) {
      alert(err.response?.data?.message || "Could not update appointment");
    }
  }

  function joinCall(a) {
    if (!canOpen(a)) {
      alert("You can join the consultation only at appointment time.");
      return;
    }

    window.location.href = `/video/${a.meetingId}`;
  }

  function handleSlotChange(index, field, value) {
    const updatedSlots = [...availabilitySlots];
    updatedSlots[index][field] = value;
    setAvailabilitySlots(updatedSlots);
  }

  function addSlot() {
    setAvailabilitySlots([
      ...availabilitySlots,
      {
        date: "",
        time: "",
        active: true,
      },
    ]);
  }

  function removeSlot(index) {
    setAvailabilitySlots(availabilitySlots.filter((_, i) => i !== index));
  }

  async function saveAvailability() {
    try {
      const doctorId = u?._id || u?.id;

      if (!doctorId) {
        alert("Doctor ID not found. Please login again.");
        return;
      }

      const validSlots = availabilitySlots
        .filter((slot) => slot.date && slot.time && isFutureSlot(slot))
        .map((slot) => ({
          date: slot.date,
          time: slot.time,
          active: slot.active !== false,
        }));

      const uniqueMap = new Map();
      validSlots.forEach((slot) => {
        uniqueMap.set(`${slot.date}-${slot.time}`, slot);
      });

      const uniqueSlots = [...uniqueMap.values()].sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return a.time.localeCompare(b.time);
      });

      if (uniqueSlots.length === 0) {
        alert("Please add at least one future date and time slot.");
        return;
      }

      await api.patch("/doctors/availability", {
        doctorId,
        availabilitySlots: uniqueSlots,
      });

      setAvailabilitySlots(uniqueSlots);
      setEditing(false);
      alert("Availability slots updated successfully.");
    } catch (err) {
      console.log(err);
      alert(err.response?.data?.message || "Could not save availability.");
    }
  }

  const currentAppointments = apps.filter((a) => realStatus(a) !== "Completed");
  const completedAppointments = apps.filter(
    (a) => realStatus(a) === "Completed"
  );

  const groupedSlots = availabilitySlots.reduce((acc, slot) => {
    if (!slot.date || !slot.time) return acc;
    if (!acc[slot.date]) acc[slot.date] = [];
    acc[slot.date].push(slot);
    return acc;
  }, {});

  return (
    <>
      <UserHeader />

      <main className="mx-auto max-w-[1216px] px-6 py-10">
        <h1 className="text-4xl font-extrabold">
          Welcome back, {u?.name || "Doctor"}!
        </h1>

        <p className="mt-3 text-slate-600">
          Here are your appointments and patient notifications.
        </p>

        <div className="mt-8 grid gap-5 md:grid-cols-4">
          <Stat icon={Users} value={stats.patientsToday} label="Today's Patients" />
          <Stat icon={IndianRupee} value={rupee(stats.totalEarnings)} label="Total Earnings" />
          <Stat icon={FileText} value={stats.completedAppointments} label="Completed" />
          <Stat icon={Star} value={stats.avgRating} label="Avg Rating" />
        </div>

        <ExpandableSection
          title={`Notifications (${apps.length})`}
          open={openSections.notifications}
          onClick={() => toggleSection("notifications")}
          className="mt-8"
        >
          {apps.length ? (
            apps.map((a) => (
              <div
                key={a._id}
                className="mt-4 rounded-2xl bg-blue-50 p-4 text-blue-800"
              >
                <b>{a.patientName || "Patient"}</b> booked appointment for{" "}
                {a.date} at {a.time}. Status: <b>{realStatus(a)}</b>
              </div>
            ))
          ) : (
            <p className="mt-4 rounded-2xl bg-slate-50 p-5 text-slate-600">
              No notifications yet.
            </p>
          )}
        </ExpandableSection>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <a
            href="#appointments"
            className="card flex items-center justify-between rounded-2xl p-8 hover:shadow-xl"
          >
            <div className="flex items-center gap-6">
              <CalendarDays
                className="rounded-2xl bg-green-100 p-4 text-green-600"
                size={70}
              />
              <div>
                <h3 className="text-2xl font-bold">Check Appointments</h3>
                <p className="mt-2 text-slate-600">
                  View and manage patient appointments
                </p>
              </div>
            </div>
            <span className="text-3xl text-green-600">→</span>
          </a>

          <a
            href="#records"
            className="card flex items-center justify-between rounded-2xl p-8 hover:shadow-xl"
          >
            <div className="flex items-center gap-6">
              <FolderOpen
                className="rounded-2xl bg-blue-100 p-4 text-blue-600"
                size={70}
              />
              <div>
                <h3 className="text-2xl font-bold">Patient Records</h3>
                <p className="mt-2 text-slate-600">
                  Access patients you have attended
                </p>
              </div>
            </div>
            <span className="text-3xl text-blue-600">→</span>
          </a>
        </div>

        <section id="appointments" className="card mt-8 rounded-2xl p-6">
          <h2 className="text-2xl font-bold">Current Appointments</h2>

          {currentAppointments.length ? (
            currentAppointments.map((a) => (
              <AppointmentRow
                key={a._id}
                a={a}
                setStatus={setStatus}
                setReportFor={setReportFor}
                joinCall={joinCall}
              />
            ))
          ) : (
            <Empty text="No current appointments found." />
          )}
        </section>

        <ExpandableSection
          title={`Completed Appointments (${completedAppointments.length})`}
          open={openSections.completedAppointments}
          onClick={() => toggleSection("completedAppointments")}
          className="mt-8"
        >
          {completedAppointments.length ? (
            completedAppointments.map((a) => (
              <AppointmentRow
                key={a._id}
                a={a}
                setStatus={setStatus}
                setReportFor={setReportFor}
                joinCall={joinCall}
              />
            ))
          ) : (
            <Empty text="No completed appointments yet." />
          )}
        </ExpandableSection>

        <ExpandableSection
          title={`Recently Completed Records (${recent.length})`}
          open={openSections.completedRecords}
          onClick={() => toggleSection("completedRecords")}
          className="mt-8"
        >
          {recent.length ? (
            recent.map((r) => (
              <div key={r.id} className="mt-5 rounded-2xl bg-slate-50 p-5">
                <h3 className="text-xl font-bold">{r.name}</h3>
                <p className="text-slate-600">{r.date}</p>
                <p className="mt-2">
                  <b>Condition:</b> {r.condition}
                </p>
              </div>
            ))
          ) : (
            <p className="mt-5 rounded-2xl bg-slate-50 p-6 text-slate-600">
              No completed patient records yet.
            </p>
          )}
        </ExpandableSection>

        <section className="card mt-8 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Availability Slots</h2>
              <p className="mt-1 text-slate-600">
                Add exact appointment dates and times patients can book.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setEditing(!editing)}
              className="rounded-xl bg-slate-100 p-3 hover:bg-slate-200"
            >
              <Settings />
            </button>
          </div>

          {editing ? (
            <div className="mt-6 grid gap-5">
              {availabilitySlots.length === 0 && (
                <p className="rounded-2xl bg-yellow-50 p-4 text-yellow-700">
                  No slots added. Click Add Slot to create exact appointment slots.
                </p>
              )}

              {availabilitySlots.map((slot, index) => (
                <div
                  key={index}
                  className="grid gap-4 rounded-2xl border bg-slate-50 p-5 md:grid-cols-[1fr_1fr_auto]"
                >
                  <label>
                    <b>Date</b>
                    <input
                      className="input mt-2"
                      type="date"
                      min={todayISO()}
                      value={slot.date}
                      onChange={(e) =>
                        handleSlotChange(index, "date", e.target.value)
                      }
                    />
                  </label>

                  <label>
                    <b>Time Slot</b>
                    <input
                      className="input mt-2"
                      type="time"
                      value={slot.time}
                      onChange={(e) =>
                        handleSlotChange(index, "time", e.target.value)
                      }
                    />
                    <p className="mt-1 text-sm text-slate-500">
                      {to12Hour(slot.time)}
                    </p>
                  </label>

                  <button
                    type="button"
                    onClick={() => removeSlot(index)}
                    className="mt-7 flex h-12 items-center justify-center rounded-xl bg-red-100 px-4 font-bold text-red-700 hover:bg-red-200"
                  >
                    <X size={18} />
                  </button>
                </div>
              ))}

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={addSlot}
                  className="rounded-xl bg-green-100 px-5 py-3 font-bold text-green-700 hover:bg-green-200"
                >
                  <Plus className="inline" size={18} /> Add Slot
                </button>

                <button
                  type="button"
                  onClick={saveAvailability}
                  className="btn-primary px-5 py-3"
                >
                  Save Availability
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-6">
              {Object.keys(groupedSlots).length ? (
                <div className="grid gap-5">
                  {Object.keys(groupedSlots)
                    .sort()
                    .map((date) => (
                      <div
                        key={date}
                        className="rounded-2xl border bg-slate-50 p-5"
                      >
                        <h3 className="flex items-center gap-2 text-xl font-bold">
                          <CalendarDays className="text-blue-600" />
                          {formatDateLabel(date)}
                        </h3>

                        <div className="mt-4 flex flex-wrap gap-3">
                          {groupedSlots[date]
                            .sort((a, b) => a.time.localeCompare(b.time))
                            .map((slot, i) => (
                              <span
                                key={`${date}-${slot.time}-${i}`}
                                className="rounded-2xl border-2 border-blue-600 bg-blue-50 px-5 py-3 font-bold text-blue-600"
                              >
                                <Clock className="mr-2 inline" size={16} />
                                {to12Hour(slot.time)}
                              </span>
                            ))}
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <p className="rounded-2xl bg-slate-50 p-5 text-slate-600">
                  No availability slots added.
                </p>
              )}
            </div>
          )}
        </section>

        {reportFor && (
          <ReportModal
            appointment={reportFor}
            close={() => setReportFor(null)}
            done={() => {
              setReportFor(null);
              load();
            }}
          />
        )}
      </main>
    </>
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

function Stat({ icon: Icon, value, label }) {
  return (
    <div className="card rounded-2xl p-7">
      <Icon className="rounded-2xl bg-blue-100 p-3 text-blue-600" size={54} />
      <h3 className="mt-5 text-3xl font-extrabold">{value}</h3>
      <p className="text-slate-600">{label}</p>
    </div>
  );
}

function AppointmentRow({ a, setStatus, setReportFor, joinCall }) {
  const status = realStatus(a);
  const openNow = canOpen(a);

  return (
    <div className="soft-gradient mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-5">
      <div>
        <h3 className="text-xl font-bold">{a.patientName || "Patient"}</h3>
        <p className="text-slate-600">
          {a.date} • {a.time}
        </p>
        <p className="text-slate-600">{a.reason || "Consultation"}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <span
          className={
            (status === "Confirmed"
              ? "bg-green-100 text-green-700"
              : status === "Rejected"
              ? "bg-red-100 text-red-700"
              : status === "Completed"
              ? "bg-blue-100 text-blue-700"
              : "bg-yellow-100 text-yellow-700") +
            " rounded-full px-4 py-2 font-bold"
          }
        >
          {status}
        </span>

        {status === "Pending" && (
          <>
            <button
              onClick={() => setStatus(a._id, "Confirmed")}
              className="rounded-xl bg-green-600 px-4 py-2 font-bold text-white"
            >
              Accept
            </button>

            <button
              onClick={() => setStatus(a._id, "Rejected")}
              className="rounded-xl bg-red-600 px-4 py-2 font-bold text-white"
            >
              Reject
            </button>
          </>
        )}

        {status === "Confirmed" && (
          <>
            <button
              onClick={() => {
                if (!openNow) {
                  alert("Mark Complete opens only at appointment time.");
                  return;
                }
                setReportFor(a);
              }}
              className={
                (openNow ? "bg-blue-600" : "bg-slate-400 cursor-not-allowed") +
                " rounded-xl px-4 py-2 font-bold text-white"
              }
            >
              <Check className="inline" /> Mark Completed
            </button>

            {String(a.type || "").toLowerCase().includes("video") && (
              <button
                onClick={() => joinCall(a)}
                className="btn-primary px-4 py-2"
              >
                <Video className="inline" /> Join Call
              </button>
            )}
          </>
        )}

        {status === "Completed" && (
          <button
            onClick={() => setReportFor(a)}
            className="rounded-xl bg-blue-600 px-4 py-2 font-bold text-white"
          >
            Add / Edit Report
          </button>
        )}
      </div>
    </div>
  );
}

function ReportModal({ appointment, close, done }) {
  const [form, setForm] = useState({
    heartRate: appointment.report?.heartRate || "",
    bloodPressure: appointment.report?.bloodPressure || "",
    weight: appointment.report?.weight || "",
    temperature: appointment.report?.temperature || "",
    prescriptions: appointment.report?.prescriptions || "",
    history: appointment.report?.history || "",
    condition: appointment.report?.condition || "Stable",
  });

  async function submit(e) {
    e.preventDefault();

    try {
      await api.post(`/appointments/${appointment._id}/report`, form);
      alert("Appointment completed. Patient health record updated.");
      done();
    } catch (err) {
      alert(err.response?.data?.message || "Could not save report");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
      <form
        onSubmit={submit}
        className="card max-h-[90vh] w-full max-w-2xl overflow-auto rounded-3xl p-8"
      >
        <h2 className="text-2xl font-extrabold">Complete Appointment Report</h2>
        <p className="mt-2 text-slate-600">
          Patient: {appointment.patientName || "Patient"}
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Input
            label="Heart Rate"
            value={form.heartRate}
            set={(v) => setForm({ ...form, heartRate: v })}
          />
          <Input
            label="Blood Pressure"
            value={form.bloodPressure}
            set={(v) => setForm({ ...form, bloodPressure: v })}
          />
          <Input
            label="Weight"
            value={form.weight}
            set={(v) => setForm({ ...form, weight: v })}
          />
          <Input
            label="Temperature"
            value={form.temperature}
            set={(v) => setForm({ ...form, temperature: v })}
          />
        </div>

        <label className="mt-4 block">
          <b>Condition</b>
          <select
            className="input mt-2"
            value={form.condition}
            onChange={(e) => setForm({ ...form, condition: e.target.value })}
          >
            <option value="Stable">Stable</option>
            <option value="Critical">Critical</option>
          </select>
        </label>

        <label className="mt-4 block">
          <b>Prescriptions</b>
          <textarea
            className="input mt-2 min-h-[90px]"
            value={form.prescriptions}
            onChange={(e) =>
              setForm({ ...form, prescriptions: e.target.value })
            }
            required
          />
        </label>

        <label className="mt-4 block">
          <b>Medical History / Notes</b>
          <textarea
            className="input mt-2 min-h-[90px]"
            value={form.history}
            onChange={(e) => setForm({ ...form, history: e.target.value })}
            required
          />
        </label>

        <div className="mt-6 flex gap-3">
          <button className="btn-primary px-6 py-3">
            Save & Mark Completed
          </button>
          <button
            type="button"
            onClick={close}
            className="btn-outline px-6 py-3"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

function Input({ label, value, set }) {
  return (
    <label>
      <b>{label}</b>
      <input
        className="input mt-2"
        value={value}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  );
}

function Empty({ text = "No appointments found" }) {
  return (
    <div className="mt-8 rounded-2xl bg-slate-50 p-10 text-center text-slate-600">
      <CalendarDays className="mx-auto mb-4 text-slate-400" size={64} />
      <b className="text-xl text-slate-900">{text}</b>
    </div>
  );
}