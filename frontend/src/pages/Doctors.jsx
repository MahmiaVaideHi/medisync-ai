import { useEffect, useState } from "react";
import { Search, MapPin, Filter } from "lucide-react";
import PageLayout from "../components/PageLayout";
import DoctorCard from "../components/DoctorCard";
import api from "../api/axios";
import { t } from "../utils/i18n";

export default function Doctors() {
  const [q, setQ] = useState("");
  const [loc, setLoc] = useState("");
  const [specialty, setSpecialty] = useState("All Specialties");
  const [availability, setAvailability] = useState("");
  const [type, setType] = useState("");
  const [price, setPrice] = useState("");
  const [sort, setSort] = useState("recommended");
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  const specialties = [
    ["All Specialties", t("allSpecialties")],
    ["Cardiologist", t("cardiologist")],
    ["Dermatologist", t("dermatologist")],
    ["Neurologist", t("neurologist")],
    ["Orthopedic", t("orthopedic")],
    ["Pediatrician", t("pediatrician")],
    ["Psychiatrist", t("psychiatrist")],
    ["General Physician", t("generalPhysician")],
    ["Gynecologist", t("gynecologist")],
  ];

  useEffect(() => {
    setLoading(true);
    api
      .get("/doctors", {
        params: { q, location: loc, specialty, availability, type, price, sort },
      })
      .then((r) => setList(r.data || []))
      .catch(() => setList([]))
      .finally(() => setLoading(false));
  }, [q, loc, specialty, availability, type, price, sort]);

  return (
    <PageLayout>
      <section className="py-10">
        <h1 className="text-4xl font-extrabold">{t("findDoctorTitle")}</h1>

        <div className="card mt-8 grid gap-4 rounded-2xl p-6 md:grid-cols-[1fr_.45fr_.35fr]">
          <label className="relative">
            <Search className="pointer-events-none absolute left-5 top-1/2 z-10 -translate-y-1/2 text-slate-500" size={22} />
            <input
              className="input with-left-icon"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("searchDoctor")}
            />
          </label>

          <label className="relative">
            <MapPin className="pointer-events-none absolute left-5 top-1/2 z-10 -translate-y-1/2 text-slate-500" size={22} />
            <input
              className="input with-left-icon"
              value={loc}
              onChange={(e) => setLoc(e.target.value)}
              placeholder={t("locationPlaceholder")}
            />
          </label>

          <button className="btn-primary px-6 py-3">{t("search")}</button>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
          <aside className="card h-fit rounded-2xl p-6">
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <Filter />
              {t("filters")}
            </h2>

            <FilterGroup title={t("specialty")} items={specialties} value={specialty} setValue={setSpecialty} />
            <FilterGroup
              title={t("availability")}
              items={[
                ["today", t("availableToday")],
                ["tomorrow", t("availableTomorrow")],
                ["week", t("thisWeek")],
              ]}
              value={availability}
              setValue={setAvailability}
            />
            <FilterGroup
              title={t("consultationType")}
              items={[
                ["video", "Video Consultation"],
                ["in-person", "In-Person Visit"],
              ]}
              value={type}
              setValue={setType}
            />
            <FilterGroup
              title={t("priceRange")}
              items={[
                ["", "All Prices"],
                ["0-800", "Under ₹800"],
                ["800-1200", "₹800 - ₹1,200"],
                ["1200-1600", "₹1,200 - ₹1,600"],
                ["1600", "Above ₹1,600"],
              ]}
              value={price}
              setValue={setPrice}
            />

            <button
              onClick={() => {
                setSpecialty("All Specialties");
                setAvailability("");
                setType("");
                setPrice("");
                setQ("");
                setLoc("");
              }}
              className="mt-5 w-full rounded-xl border py-3 font-semibold"
            >
              {t("clearFilters")}
            </button>
          </aside>

          <div>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-slate-600">
                {loading ? "Loading..." : `${list.length} registered doctors found`}
              </p>

              <select className="input max-w-[260px]" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="recommended">Sort by: Recommended</option>
                <option value="rating">Rating</option>
                <option value="feeLow">Fee: Low to High</option>
                <option value="feeHigh">Fee: High to Low</option>
                <option value="experience">Experience</option>
              </select>
            </div>

            <div className="space-y-6">
              {list.map((d) => (
                <DoctorCard doctor={d} key={d.id || d._id} />
              ))}
            </div>

            {!loading && !list.length && (
              <div className="card rounded-2xl p-10 text-center text-slate-600">
                No registered doctors found. Sign up as a doctor to appear here.
              </div>
            )}
          </div>
        </div>
      </section>
    </PageLayout>
  );
}

function FilterGroup({ title, items, value, setValue }) {
  return (
    <div className="mt-7 border-t pt-6">
      <h3 className="mb-4 text-lg font-bold">{title}</h3>
      <div className="grid gap-3">
        {items.map((it) => {
          const val = Array.isArray(it) ? it[0] : it;
          const label = Array.isArray(it) ? it[1] : it;

          return (
            <label key={label} className="flex items-center gap-3 font-medium">
              <input type="radio" checked={value === val} onChange={() => setValue(val)} />
              {label}
            </label>
          );
        })}
      </div>
    </div>
  );
}