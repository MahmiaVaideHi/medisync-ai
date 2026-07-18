import { Activity } from "lucide-react";

export default function Logo() {
  return (
    <div className="flex items-center gap-3">
      <span className="logo-mark">
        <Activity size={24} />
      </span>

      <b className="text-2xl text-slate-900">MediSync AI</b>
    </div>
  );
}