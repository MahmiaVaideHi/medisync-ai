import { Link } from "react-router-dom";
import {
  AlertTriangle,
  Phone,
  Ambulance,
  Heart,
  Navigation,
} from "lucide-react";
import PageLayout from "../components/PageLayout";
import { t } from "../utils/i18n";

export default function Emergency() {
  function openMaps() {
    window.open("https://www.google.com/maps/search/hospitals+near+me", "_blank");
  }

  function isMobileDevice() {
    return /Android|iPhone|iPad|iPod|Opera Mini|IEMobile/i.test(
      navigator.userAgent
    );
  }

  function call112() {
    if (isMobileDevice()) {
      window.location.href = "tel:112";
    } else {
      alert("You are on your PC. Please call 112 from your mobile device.");
    }
  }

  const contacts = [
    [
      Phone,
      t("emergencyHotline"),
      "112",
      "For life-threatening emergencies",
      "bg-red-600",
    ],
    [
      Ambulance,
      t("ambulance"),
      "108",
      "Request immediate medical transport",
      "bg-orange-600",
    ],
    [
      AlertTriangle,
      t("poison"),
      "1800-222-1222",
      "Poisoning emergencies & guidance",
      "bg-amber-600",
    ],
    [
      Heart,
      t("mental"),
      "1800-599-0019",
      "Mental health helpline",
      "bg-purple-600",
    ],
  ];

  return (
    <PageLayout>
      <section className="py-8">
        <Link to="/" className="text-red-600">
          {t("backHome")}
        </Link>

        <div className="mt-8 rounded-3xl bg-gradient-to-r from-red-600 to-orange-600 p-6 text-white shadow-xl md:p-8">
          <div className="flex flex-col items-center gap-6 text-center md:flex-row md:justify-between md:text-left">
            <div className="flex flex-col items-center gap-5 md:flex-row">
              <span className="rounded-full bg-white/20 p-6">
                <AlertTriangle size={46} />
              </span>

              <div>
                <h1 className="text-4xl font-extrabold md:text-5xl">
                  {t("emergencySOS")}
                </h1>
                <p className="mt-3 text-xl">{t("getHelp")}</p>
              </div>
            </div>

            <button
              onClick={call112}
              className="rounded-2xl bg-white px-8 py-5 text-xl font-extrabold text-red-600 shadow-lg"
            >
              <Phone className="inline" /> {t("call112")}
            </button>
          </div>
        </div>

        <h2 className="mt-10 text-3xl font-extrabold">
          {t("emergencyContacts")}
        </h2>

        <div className="mt-6 grid gap-5 md:grid-cols-4">
          {contacts.map(([Icon, title, phone, desc, color]) => (
            <div
              key={title}
              className={`${color} rounded-2xl p-7 text-white shadow-lg`}
            >
              <Icon size={44} />
              <h3 className="mt-7 text-xl font-extrabold">{title}</h3>
              <p className="mt-3 text-3xl font-extrabold">{phone}</p>
              <p className="mt-3">{desc}</p>
            </div>
          ))}
        </div>

        <section className="card mt-8 rounded-2xl p-7">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <h2 className="text-2xl font-extrabold">{t("nearbyHospitals")}</h2>

            <button onClick={openMaps} className="btn-primary px-7 py-4">
              <Navigation className="inline" /> {t("useLocation")}
            </button>
          </div>

          <div className="mt-6 rounded-2xl border border-red-200 p-5">
            <h3 className="text-xl font-bold">{t("nearestHospital")}</h3>
            <p className="mt-2 text-slate-600">{t("nearestHospitalText")}</p>
          </div>
        </section>

        <section className="card mt-8 rounded-2xl border-red-200 p-7">
          <h2 className="text-2xl font-extrabold">
            <AlertTriangle className="inline text-red-500" /> {t("when112")}
          </h2>

          <ul className="mt-5 list-disc space-y-2 pl-6 text-slate-700">
            <li>Chest pain or pressure</li>
            <li>Difficulty breathing</li>
            <li>Severe bleeding</li>
            <li>Unconsciousness</li>
            <li>Signs of stroke</li>
            <li>Sudden severe headache</li>
          </ul>
        </section>
      </section>
    </PageLayout>
  );
}