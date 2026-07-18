import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Brain,
  CalendarCheck,
  ShieldCheck,
  ArrowRight,
  Star,
} from "lucide-react";
import PageLayout from "../components/PageLayout";
import hero from "../assets/doctor-hero.png";
import api from "../api/axios";
import { t } from "../utils/i18n";

export default function Home() {
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    api
      .get("/reviews")
      .then((r) => setReviews(r.data || []))
      .catch(() => setReviews([]));
  }, []);

  const cards = [
    [t("aiDiagnosis"), t("aiDesc"), Brain, "/symptom-checker"],
    [t("booking"), t("bookingDesc"), CalendarCheck, "/doctors"],
    [t("records"), t("recordsDesc"), ShieldCheck, "/records"],
  ];

  return (
    <PageLayout>
      <section className="py-12 sm:py-20">
        <div className="flex flex-wrap items-center gap-4">
          <span className="badge inline-flex items-center gap-2">
            <Brain size={16} />
            {t("badge")}
          </span>
        </div>

        <h1 className="mt-10 max-w-4xl text-4xl font-extrabold leading-tight sm:text-5xl md:text-6xl">
          {t("heroTitle1")}{" "}
          <span className="text-blue-600">{t("heroTitle2")}</span>{" "}
          <span className="bg-gradient-to-r from-cyan-600 to-green-600 bg-clip-text text-transparent">
            {t("heroTitle3")}
          </span>
        </h1>

        <p className="mt-8 max-w-5xl text-lg text-slate-600 sm:text-xl">
          {t("heroText")}
        </p>

        <div className="mt-9 flex flex-col gap-4 sm:flex-row">
          <Link
            className="btn-primary px-7 py-4 text-center"
            to="/symptom-checker"
          >
            {t("tryAI")} <ArrowRight className="inline" />
          </Link>

          <Link className="btn-outline px-7 py-4 text-center" to="/doctors">
            {t("findDoctors")}
          </Link>
        </div>

        <div className="card mt-14 overflow-hidden rounded-3xl p-0">
          <img
            src={hero}
            alt="Healthcare technology"
            className="h-[220px] w-full object-cover sm:h-[300px]"
          />
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map(([title, desc, Icon, to]) => (
            <Link
              to={to}
              key={title}
              className="rounded-2xl bg-white/90 p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
            >
              <Icon className="text-blue-600" />
              <h3 className="mt-7 text-xl font-extrabold">{title}</h3>
              <p className="mt-3 text-slate-700">{desc}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="py-14 text-center">
        <h2 className="text-3xl font-extrabold sm:text-4xl">
          {t("reviewsTitle")}
        </h2>
        <p className="mt-4 text-lg text-slate-600 sm:text-xl">
          {t("reviewsText")}
        </p>

        {reviews.length ? (
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.slice(0, 3).map((r) => (
              <div
                key={r.id || r._id}
                className="card rounded-2xl p-8 text-left"
              >
                <div className="text-yellow-400">
                  {Array.from({ length: r.rating || 0 }).map((_, i) => (
                    <Star
                      key={i}
                      className="inline fill-yellow-400"
                      size={20}
                    />
                  ))}
                </div>

                <p className="mt-5 text-slate-700">{r.text}</p>

                <div className="mt-8 flex items-center gap-4">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 font-bold text-white">
                    {(r.user || "P")[0]}
                  </span>
                  <div>
                    <b>{r.user}</b>
                    <p className="text-sm text-slate-500">{t("patient")}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card mx-auto mt-10 max-w-2xl rounded-2xl p-10 text-slate-600">
            {t("noReviews")}
          </div>
        )}
      </section>
    </PageLayout>
  );
}