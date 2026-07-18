import { Link } from "react-router-dom";
import {
  Award,
  GraduationCap,
  IndianRupee,
  MapPin,
  Star,
  Calendar,
} from "lucide-react";
import { rupee } from "../data";

export default function DoctorCard({ doctor, compact = false }) {
  return (
    <div className="card rounded-2xl p-6">
      <div className="flex flex-col gap-5 md:flex-row">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-emerald-400 text-2xl font-extrabold text-white">
          {doctor?.initials || doctor?.name?.charAt(0) || "D"}
        </div>

        <div className="flex-1">
          <div className="flex flex-wrap justify-between gap-3">
            <div>
              <h3 className="text-2xl font-bold">
                {doctor?.name}
                <Award className="ml-1 inline text-blue-600" size={18} />
              </h3>

              <p className="mt-1 text-slate-600">
                {doctor?.specialty}
              </p>
            </div>

            <p className="font-semibold text-slate-600">
              <Star
                className="inline fill-yellow-400 text-yellow-400"
                size={18}
              />
              {" "}
              {doctor?.rating || "5.0"}
              <span className="font-normal">
                {" "}
                ({doctor?.reviewCount || doctor?.reviews?.length || 0})
              </span>
            </p>
          </div>

          <div className="mt-4 grid gap-3 text-slate-600 md:grid-cols-2">
            <span>
              <GraduationCap className="mr-2 inline" size={16} />
              {doctor?.experience || 0} years experience
            </span>

            <span>
              <MapPin className="mr-2 inline" size={16} />
              {doctor?.location || "MediSync Clinic"}
            </span>

            <span>
              <IndianRupee className="mr-2 inline" size={16} />
              {rupee(doctor?.fee || 0)} consultation fee
            </span>

            <span className="font-semibold text-green-600">
              <Calendar className="mr-2 inline" size={16} />
              Available{" "}
              {doctor?.availability === "today"
                ? "Today"
                : doctor?.availability === "tomorrow"
                ? "Tomorrow"
                : "This Week"}
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {(doctor?.consultationTypes || []).map((type) => (
              <span
                key={type}
                className="rounded-full bg-blue-100 px-3 py-1 text-xs text-blue-700"
              >
                {type === "video"
                  ? "Video Consultation"
                  : "In-Person Visit"}
              </span>
            ))}
          </div>

          <div className="mt-5 flex gap-3">
            <Link
              to={`/booking/${doctor?._id || doctor?.id}`}
              className="btn-primary flex-1 px-5 py-3 text-center"
            >
              Book Appointment
            </Link>

            <Link
              to={`/doctor/${doctor?._id || doctor?.id}`}
              className="btn-outline px-5 py-3 text-center"
            >
              View Profile
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}