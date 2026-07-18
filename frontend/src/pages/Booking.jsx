import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Calendar,
  Clock,
  CreditCard,
  ShieldCheck,
  Video,
  Building2,
} from "lucide-react";

import PageLayout from "../components/PageLayout";
import api from "../api/axios";

function formatDateLabel(dateString) {
  const d = new Date(dateString + "T00:00:00");
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function to12Hour(time24) {
  if (!time24) return "";
  const [h, m] = String(time24).split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${String(m || 0).padStart(2, "0")} ${suffix}`;
}

function cleanTime(value) {
  return String(value || "").replace(/\s+/g, "").toUpperCase();
}

function isFutureSlot(slot) {
  if (!slot.date || !slot.time) return false;
  const dt = new Date(`${slot.date}T${slot.time}:00`);
  return dt.getTime() > Date.now();
}

export default function Booking() {
  const { doctorId: id } = useParams();
  const nav = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");

  const [type, setType] = useState("Video Consultation");
  const [reason, setReason] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");

  const [showPayment, setShowPayment] = useState(false);
  const [countdown, setCountdown] = useState(30);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    loadDoctor();
  }, [id]);

  async function loadDoctor() {
    try {
      let foundDoctor = null;

      try {
        const r = await api.get(`/doctors/${id}`);
        foundDoctor = r.data;
      } catch {
        const all = await api.get("/doctors");
        foundDoctor = (all.data || []).find(
          (d) =>
            String(d._id) === String(id) ||
            String(d.id) === String(id) ||
            String(d.doctorId) === String(id)
        );
      }

      if (!foundDoctor) {
        alert("Doctor not found.");
        nav("/doctors");
        return;
      }

      setDoctor(foundDoctor);

      const realDoctorId =
        foundDoctor._id || foundDoctor.id || foundDoctor.doctorId;

      try {
        const booked = await api.get(`/appointments/booked/${realDoctorId}`);
        setBookedSlots(booked.data || []);
      } catch {
        setBookedSlots([]);
      }
    } catch (err) {
      console.log(err);
      alert("Doctor not found.");
      nav("/doctors");
    } finally {
      setLoading(false);
    }
  }

  const activeAvailabilitySlots = useMemo(() => {
    if (!doctor) return [];

    return (doctor.availabilitySlots || [])
      .filter((slot) => slot.active !== false && slot.date && slot.time)
      .filter(isFutureSlot)
      .sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return a.time.localeCompare(b.time);
      });
  }, [doctor]);

  const availableDates = useMemo(() => {
    return [...new Set(activeAvailabilitySlots.map((s) => s.date))].sort();
  }, [activeAvailabilitySlots]);

  useEffect(() => {
    if (availableDates.length && !selectedDate) {
      setSelectedDate(availableDates[0]);
    }
  }, [availableDates, selectedDate]);

  useEffect(() => {
    setSelectedSlot("");
  }, [selectedDate]);

  const timeSlots = useMemo(() => {
    if (!selectedDate) return [];

    return activeAvailabilitySlots
      .filter((slot) => slot.date === selectedDate)
      .filter((slot) => {
        return !bookedSlots.some((b) => {
          const bookedDate = b.rawDate || b.date;
          const bookedTime = cleanTime(b.time);
          const slotTime = cleanTime(to12Hour(slot.time));

          return (
            bookedDate === slot.date &&
            bookedTime === slotTime &&
            ["Pending", "Confirmed", "Completed"].includes(b.status)
          );
        });
      })
      .map((slot) => ({
        id: slot._id || slot.id || `${slot.date}-${slot.time}`,
        date: slot.date,
        value: slot.time,
        label: to12Hour(slot.time),
      }))
      .sort((a, b) => a.value.localeCompare(b.value));
  }, [selectedDate, activeAvailabilitySlots, bookedSlots]);

  useEffect(() => {
    let timer;

    if (showPayment && countdown > 0) {
      timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    }

    if (showPayment && countdown === 0) {
      completeBooking();
    }

    return () => clearTimeout(timer);
  }, [showPayment, countdown]);

  function startPayment() {
    if (!selectedDate) {
      alert("Please select a date.");
      return;
    }

    if (!selectedSlot) {
      alert("Please select a time slot.");
      return;
    }

    if (!reason.trim()) {
      alert("Please enter reason for visit.");
      return;
    }

    setCountdown(30);
    setShowPayment(true);
  }

  async function completeBooking() {
    if (booking) return;

    try {
      setBooking(true);

      const selected = timeSlots.find((s) => s.value === selectedSlot);

      if (!selected) {
        alert("Selected slot is no longer available.");
        setShowPayment(false);
        return;
      }

      const fee = Number(doctor?.fee || 0);
      const platformFee = 100;
      const discount = Math.round(fee * 0.1);
      const total = fee + platformFee - discount;

      await api.post("/appointments", {
        doctorId: doctor._id || doctor.id || doctor.doctorId,
        date: formatDateLabel(selectedDate),
        rawDate: selectedDate,
        time: selected.label,
        slotId: selected.id,
        type,
        reason,
        age,
        gender,
        amount: total,
      });

      alert("Payment completed. Appointment booked. Notification sent to doctor.");
      setShowPayment(false);
      nav("/dashboard");
    } catch (err) {
      alert(err.response?.data?.message || "Booking failed.");
    } finally {
      setBooking(false);
    }
  }

  if (loading) {
    return (
      <PageLayout>
        <div className="py-20 text-center">Loading...</div>
      </PageLayout>
    );
  }

  if (!doctor) return null;

  const fee = Number(doctor.fee || 0);
  const platformFee = 100;
  const discount = Math.round(fee * 0.1);
  const total = fee + platformFee - discount;

  return (
    <PageLayout>
      <section className="py-10">
        <h1 className="text-4xl font-extrabold">Book Appointment</h1>

        <p className="mt-2 text-slate-600">
          Confirm your consultation with {doctor.name}
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-6">
            <div className="card rounded-2xl p-6">
              <div className="flex items-center gap-5">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-emerald-400 text-2xl font-extrabold text-white">
                  {doctor.initials || doctor.name?.[0] || "D"}
                </div>

                <div>
                  <h2 className="text-2xl font-bold">{doctor.name}</h2>
                  <p className="text-slate-600">{doctor.specialty}</p>
                  <p className="text-slate-600">{doctor.location}</p>
                </div>
              </div>
            </div>

            <div className="card rounded-2xl p-6">
              <h2 className="flex items-center gap-2 text-2xl font-bold">
                <Calendar /> Select Date
              </h2>

              {availableDates.length ? (
                <div className="mt-5 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                  {availableDates.map((date) => (
                    <button
                      key={date}
                      type="button"
                      onClick={() => setSelectedDate(date)}
                      className={
                        selectedDate === date
                          ? "rounded-2xl border-2 border-blue-600 bg-blue-50 p-4 font-bold text-blue-600"
                          : "rounded-2xl border p-4 font-bold"
                      }
                    >
                      {formatDateLabel(date)}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="mt-5 rounded-xl bg-yellow-50 p-4 text-yellow-700">
                  This doctor has not added available dates yet.
                </p>
              )}
            </div>

            <div className="card rounded-2xl p-6">
              <h2 className="flex items-center gap-2 text-2xl font-bold">
                <Clock /> Select Time Slot
              </h2>

              {timeSlots.length ? (
                <div className="mt-5 grid gap-3 sm:grid-cols-2 md:grid-cols-4">
                  {timeSlots.map((slot) => (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => setSelectedSlot(slot.value)}
                      className={
                        selectedSlot === slot.value
                          ? "rounded-2xl border-2 border-blue-600 bg-blue-50 p-4 font-bold text-blue-600"
                          : "rounded-2xl border p-4 font-bold"
                      }
                    >
                      {slot.label}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="mt-5 rounded-xl bg-yellow-50 p-4 text-yellow-700">
                  No time slots available for selected date.
                </p>
              )}
            </div>

            <div className="card rounded-2xl p-6">
              <h2 className="text-2xl font-bold">Patient Details</h2>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <input
                  className="input"
                  placeholder="Age"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                />

                <select
                  className="input"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                >
                  <option value="">Select gender</option>
                  <option>Female</option>
                  <option>Male</option>
                  <option>Other</option>
                </select>

                <textarea
                  className="input min-h-[120px] md:col-span-2"
                  placeholder="Reason for visit"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
              </div>
            </div>

            <div className="card rounded-2xl p-6">
              <h2 className="text-2xl font-bold">Consultation Type</h2>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setType("Video Consultation")}
                  className={
                    type === "Video Consultation"
                      ? "rounded-2xl border-2 border-blue-600 bg-blue-50 p-4 font-bold text-blue-600"
                      : "rounded-2xl border p-4 font-bold"
                  }
                >
                  <Video className="inline" /> Video Consultation
                </button>

                <button
                  type="button"
                  onClick={() => setType("In-Person Visit")}
                  className={
                    type === "In-Person Visit"
                      ? "rounded-2xl border-2 border-blue-600 bg-blue-50 p-4 font-bold text-blue-600"
                      : "rounded-2xl border p-4 font-bold"
                  }
                >
                  <Building2 className="inline" /> In-Person Visit
                </button>
              </div>
            </div>
          </div>

          <aside className="card h-fit rounded-2xl p-6">
            <h2 className="text-2xl font-bold">Payment Summary</h2>

            <div className="mt-6 space-y-4">
              <Row label="Consultation Fee" value={`₹${fee}`} />
              <Row label="Platform Fee" value={`₹${platformFee}`} />
              <Row label="Discount" value={`-₹${discount}`} green />
              <hr />
              <Row label="Total Amount" value={`₹${total}`} big />
            </div>

            <button
              onClick={startPayment}
              className="btn-primary mt-6 w-full py-4"
            >
              Pay & Book Appointment
            </button>

            <div className="mt-6 rounded-2xl border border-green-200 bg-green-50 p-4 text-green-700">
              <ShieldCheck className="inline" /> 100% Refundable
              <p className="mt-1 text-sm">
                Cancel up to 24 hours before appointment
              </p>
            </div>
          </aside>
        </div>

        {showPayment && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="card w-full max-w-md rounded-3xl p-8 text-center">
              <CreditCard className="mx-auto text-blue-600" size={54} />
              <h2 className="mt-4 text-3xl font-extrabold">Scan QR to Pay</h2>
              <p className="mt-2 text-slate-600">
                Payment will complete automatically.
              </p>

              <div className="mx-auto mt-6 grid h-52 w-52 grid-cols-6 gap-1 rounded-2xl bg-white p-3 shadow-inner">
                {Array.from({ length: 36 }).map((_, i) => (
                  <span
                    key={i}
                    className={
                      i % 2 === 0 || i % 5 === 0
                        ? "bg-slate-900"
                        : "bg-slate-100"
                    }
                  />
                ))}
              </div>

              <p className="mt-6 font-bold text-blue-600">
                Payment completing in {countdown}s
              </p>

              <button
                onClick={completeBooking}
                className="btn-outline mt-5 px-7 py-3"
              >
                Complete Now
              </button>
            </div>
          </div>
        )}
      </section>
    </PageLayout>
  );
}

function Row({ label, value, green = false, big = false }) {
  return (
    <div className="flex justify-between">
      <span className={big ? "text-xl font-bold" : "text-slate-600"}>
        {label}
      </span>

      <span
        className={
          big
            ? "text-2xl font-extrabold text-blue-600"
            : green
            ? "font-bold text-green-600"
            : "font-bold"
        }
      >
        {value}
      </span>
    </div>
  );
}