import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  MapPin,
  Building2,
  Stethoscope,
  IndianRupee,
} from "lucide-react";

import api from "../api/axios";
import { getUser, updateUser } from "../utils/auth";

export default function DoctorSetup() {
  const nav = useNavigate();

  const user = getUser();

  const [form, setForm] = useState({
    experience: "",
    consultationFee: "",
    speciality: "Dermatologist",
    clinic: "MediSync Clinic",
    city: "India",
    bio: "",
  });

  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  function update(key, value) {
    setForm({
      ...form,
      [key]: value,
    });
  }

  async function saveProfile(e) {
    e.preventDefault();

    try {
      setLoading(true);
      setMsg("");

      const token = localStorage.getItem("token");

      const res = await api.post(
        "/doctor/setup",
        form,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const updatedUser = {
        ...user,
        ...res.data.doctor,
      };

      updateUser(updatedUser);

      setMsg("Doctor profile saved successfully");

      setTimeout(() => {
        nav("/doctor-dashboard");
      }, 1200);
    } catch (err) {
      setMsg(
        err.response?.data?.message ||
          "Unable to save profile"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 px-6 py-8">
      <div className="mx-auto max-w-3xl rounded-3xl bg-white p-10 shadow-lg">
        <h1 className="text-4xl font-extrabold text-slate-900">
          Complete Doctor Profile
        </h1>

        <p className="mt-3 text-slate-600">
          Add your professional details
        </p>

        <form
          onSubmit={saveProfile}
          className="mt-10 space-y-6"
        >
          <Field
            icon={User}
            label="Years of Experience"
            value={form.experience}
            set={(v) => update("experience", v)}
            placeholder="10"
          />

          <Field
            icon={IndianRupee}
            label="Consultation Fee"
            value={form.consultationFee}
            set={(v) => update("consultationFee", v)}
            placeholder="1200"
          />

          <div>
            <label className="mb-3 block font-semibold">
              Speciality
            </label>

            <label className="icon-input block">
              <Stethoscope />

              <select
                className="input has-icon"
                value={form.speciality}
                onChange={(e) =>
                  update("speciality", e.target.value)
                }
              >
                <option>Cardiologist</option>
                <option>Dermatologist</option>
                <option>Neurologist</option>
                <option>Pediatrician</option>
                <option>Psychiatrist</option>
                <option>Orthopedic</option>
                <option>General Physician</option>
                <option>ENT Specialist</option>
                <option>Gynecologist</option>
              </select>
            </label>
          </div>

          <Field
            icon={Building2}
            label="Clinic / Hospital"
            value={form.clinic}
            set={(v) => update("clinic", v)}
            placeholder="MediSync Clinic"
          />

          <Field
            icon={MapPin}
            label="City"
            value={form.city}
            set={(v) => update("city", v)}
            placeholder="Mumbai"
          />

          <div>
            <label className="mb-3 block font-semibold">
              Bio
            </label>

            <textarea
              className="input min-h-[140px] w-full resize-none p-5"
              value={form.bio}
              onChange={(e) =>
                update("bio", e.target.value)
              }
              placeholder="Tell patients about your expertise..."
              required
            />
          </div>

          {msg && (
            <div className="rounded-2xl bg-blue-50 p-4 text-blue-700">
              {msg}
            </div>
          )}

          <button
            disabled={loading}
            className="btn-primary w-full py-4 text-lg disabled:opacity-60"
          >
            {loading ? "Saving..." : "Save Profile"}
          </button>
        </form>
      </div>
    </main>
  );
}

function Field({
  icon: Icon,
  label,
  value,
  set,
  placeholder,
}) {
  return (
    <div>
      <label className="mb-3 block font-semibold">
        {label}
      </label>

      <label className="icon-input block">
        <Icon />

        <input
          className="input has-icon"
          value={value}
          onChange={(e) => set(e.target.value)}
          placeholder={placeholder}
          required
        />
      </label>
    </div>
  );
}