import { useEffect, useState } from "react";
import { FileText, HeartPulse, Pill } from "lucide-react";

import api from "../api/axios";
import UserHeader from "../components/UserHeader";

export default function MedicalRecords() {
  const [data, setData] = useState({
    records: [],
    prescriptions: [],
    metrics: [],
  });

  useEffect(() => {
    api
      .get("/records")
      .then((r) =>
        setData(
          r.data || {
            records: [],
            prescriptions: [],
            metrics: [],
          }
        )
      )
      .catch(() => {});
  }, []);

  return (
    <>
      <UserHeader />

      <main className="mx-auto max-w-[1216px] px-6 py-10">
        <h1 className="text-4xl font-extrabold">Medical Records</h1>

        <p className="mt-2 text-slate-600">
          Doctor-submitted prescriptions, vitals, reports, and consultation
          history.
        </p>

        <h2 className="mt-8 text-2xl font-bold">Health Metrics</h2>

        <div className="mt-5 grid gap-5 md:grid-cols-4">
          {data.metrics?.length ? (
            data.metrics.map((m) => (
              <Card
                key={m.label}
                icon={HeartPulse}
                title={m.label}
                text={`${m.value} ${m.unit || ""}`}
                sub={m.status}
              />
            ))
          ) : (
            <N />
          )}
        </div>

        <h2 className="mt-8 text-2xl font-bold">Prescriptions</h2>

        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {data.prescriptions?.length ? (
            data.prescriptions.map((p) => (
              <Card
                key={p.id}
                icon={Pill}
                title={p.medicine}
                text={p.doctor}
                sub={p.dosage}
              />
            ))
          ) : (
            <N />
          )}
        </div>

        <h2 className="mt-8 text-2xl font-bold">Recent Medical History</h2>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {data.records?.length ? (
            data.records.map((r) => (
              <div key={r.id} className="card rounded-2xl p-6">
                <FileText
                  className="rounded-2xl bg-blue-100 p-3 text-blue-600"
                  size={54}
                />

                <div className="mt-4 flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-bold">{r.title}</h3>
                    <p className="mt-1 text-slate-600">
                      {r.doctor} • {r.date}
                    </p>
                    <p className="mt-4">{r.notes || "N/A"}</p>

                    <p className="mt-3 text-sm text-slate-600">
                      BP: {r.report?.bloodPressure || "N/A"} • Temp:{" "}
                      {r.report?.temperature || "N/A"} • HR:{" "}
                      {r.report?.heartRate || "N/A"} • Weight:{" "}
                      {r.report?.weight || "N/A"}
                    </p>
                  </div>

                  <span
                    className={
                      (r.condition === "Critical"
                        ? "bg-red-100 text-red-700"
                        : "bg-green-100 text-green-700") +
                      " rounded-full px-3 py-1 text-sm"
                    }
                  >
                    {r.condition || "N/A"}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <N />
          )}
        </div>
      </main>
    </>
  );
}

function Card({ icon: Icon, title, text, sub }) {
  return (
    <div className="card rounded-2xl p-6">
      <Icon className="rounded-2xl bg-blue-100 p-3 text-blue-600" size={54} />
      <h3 className="mt-5 text-xl font-bold">{title}</h3>
      <p className="mt-2 text-slate-600">{text}</p>
      <p className="mt-3">{sub}</p>
    </div>
  );
}

function N() {
  return (
    <div className="card rounded-2xl p-8 text-center text-slate-600">
      N/A — data will appear after a doctor completes your appointment report.
    </div>
  );
}