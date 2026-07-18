import { useState } from "react";
import { Bot, Send, Sparkles, AlertTriangle } from "lucide-react";
import PageLayout from "../components/PageLayout";
import DoctorCard from "../components/DoctorCard";
import api from "../api/axios";
import { t } from "../utils/i18n";
import Logo from "../components/Logo";

const symptomButtons = [
  ["Headache", "headache"],
  ["Fever", "fever"],
  ["Cough", "cough"],
  ["Fatigue", "fatigue"],
  ["Nausea", "nausea"],
  ["Back Pain", "backPain"],
  ["Dizziness", "dizziness"],
  ["Chest Pain", "chestPain"],
  ["Acne", "acne"],
  ["Irregular periods", "irregularPeriods"],
];

function localAnalysis(text) {
  const s = text.toLowerCase();

  if (s.includes("chest") || s.includes("breath") || s.includes("stroke")) {
    return {
      emergency: true,
      specialty: "General Physician",
      reply: "Emergency-like symptoms detected. Please call 112 or visit the nearest hospital immediately.",
    };
  }

  if (s.includes("skin") || s.includes("acne") || s.includes("rash") || s.includes("allergy")) {
    return {
      emergency: false,
      specialty: "Dermatologist",
      reply: "Based on your symptoms, a Dermatologist may be suitable. Please consult a doctor for confirmation.",
    };
  }

  if (s.includes("period") || s.includes("pregnancy") || s.includes("gyne")) {
    return {
      emergency: false,
      specialty: "Gynecologist",
      reply: "Based on your symptoms, a Gynecologist may be suitable. Please consult a doctor for confirmation.",
    };
  }

  if (s.includes("child") || s.includes("baby")) {
    return {
      emergency: false,
      specialty: "Pediatrician",
      reply: "Based on your symptoms, a Pediatrician may be suitable.",
    };
  }

  if (s.includes("bone") || s.includes("back") || s.includes("knee") || s.includes("joint")) {
    return {
      emergency: false,
      specialty: "Orthopedic",
      reply: "Based on your symptoms, an Orthopedic specialist may be suitable.",
    };
  }

  return {
    emergency: false,
    specialty: "General Physician",
    reply: "Based on your symptoms, a General Physician may be suitable. Please consult a doctor for proper diagnosis.",
  };
}

export default function SymptomChecker() {
  const [text, setText] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "ai",
      text: t("aiHello"),
      time: "10:00 AM",
    },
  ]);
  const [result, setResult] = useState(null);

  async function send(v = text) {
    if (!v.trim()) return;

    const user = {
      role: "user",
      text: v,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((m) => [...m, user]);
    setText("");

    try {
      const local = localAnalysis(v);

      let doctors = [];
      try {
        const dr = await api.get("/doctors", { params: { specialty: local.specialty } });
        doctors = dr.data || [];
      } catch {
        doctors = [];
      }

      const reply = {
        role: "ai",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        text: local.reply,
      };

      setMessages((m) => [...m, reply]);
      setResult({ ...local, doctors });
    } catch {
      const reply = {
        role: "ai",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        text: "Unable to analyze right now. Please try again.",
      };
      setMessages((m) => [...m, reply]);
    }
  }

  return (
    <PageLayout>
      <section className="py-8">
        <a href="/" className="text-blue-600">
          {t("backHome")}
        </a>

        <div className="text-center">
          <span className="badge inline-flex items-center gap-2">
            <Sparkles />
            {t("aiSymptomAnalysis")}
          </span>

          <h1 className="mt-5 text-4xl font-extrabold">{t("aiSymptomTitle")}</h1>
          <p className="mt-3 text-xl text-slate-600">{t("aiSymptomText")}</p>
        </div>

        <div className="card mt-9 overflow-hidden rounded-2xl">
          <div className="soft-gradient flex items-center gap-4 border-b p-5">
            <span className="logo-mark">
              <Bot />
            </span>
            <div>
              <h2 className="text-xl font-bold">{t("aiAssistant")}</h2>
              <p className="text-green-600">● {t("online")}</p>
            </div>
          </div>

          <div className="min-h-[360px] space-y-5 p-6">
            {messages.map((m, i) => (
              <div
                key={i}
                className={
                  m.role === "user"
                    ? "ml-auto max-w-[360px] rounded-2xl bg-blue-600 p-4 text-white"
                    : "max-w-[760px] rounded-2xl bg-slate-100 p-4"
                }
              >
                <p>{m.text}</p>
                <p className="mt-2 text-xs opacity-80">{m.time}</p>
              </div>
            ))}

            {result?.emergency && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
                <AlertTriangle className="inline" /> Emergency symptoms detected. Call 112 now.
              </div>
            )}
          </div>

          <div className="border-t p-4">
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                className="input"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send()}
                placeholder={t("describeSymptoms")}
              />
              <button onClick={() => send()} className="btn-primary px-6">
                <Send />
              </button>
            </div>

            <p className="mt-3 text-center text-sm text-slate-500">{t("aiDisclaimer")}</p>
          </div>
        </div>

        <section className="card mt-8 rounded-2xl p-6">
          <h2 className="text-xl font-bold">{t("commonSymptoms")}</h2>
          <div className="mt-5 flex flex-wrap gap-3">
            {symptomButtons.map(([value, key]) => (
              <button key={key} onClick={() => send(value)} className="rounded-xl border px-4 py-2 font-semibold">
                {t(key)}
              </button>
            ))}
          </div>
        </section>

        {result && (
          <section className="mt-8">
            <h2 className="mb-5 text-2xl font-extrabold">
              Recommended {result.specialty} Doctors
            </h2>

            {result.doctors?.length ? (
              <div className="space-y-5">
                {result.doctors.map((d) => (
                  <DoctorCard doctor={d} key={d.id || d._id} />
                ))}
              </div>
            ) : (
              <div className="card rounded-2xl p-8 text-center text-slate-600">
                No registered {result.specialty} doctors found yet.
              </div>
            )}
          </section>
        )}

        <div className="my-8 rounded-2xl border border-yellow-300 bg-yellow-50 p-5 text-yellow-800">
          <b>{t("importantNotice")}</b>
          <p className="mt-2">{t("importantNoticeText")}</p>
        </div>
      </section>
    </PageLayout>
  );
}