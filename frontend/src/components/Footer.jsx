import { Link } from "react-router-dom";
import Logo from "./Logo";
import { t } from "../utils/i18n";

export default function Footer() {
  return (
    <footer className="border-t bg-white">
      <div className="mx-auto grid max-w-[1216px] gap-8 px-6 py-12 md:grid-cols-4">
        <div>
          <Logo />
        </div>

        <div>
          <h3 className="font-bold">{t("quickLinks")}</h3>
          <div className="mt-4 grid gap-3 text-slate-600">
            <Link to="/doctors">{t("findDoctors")}</Link>
            <Link to="/symptom-checker">{t("symptomChecker")}</Link>
            <Link to="/emergency">{t("emergency")}</Link>
          </div>
        </div>

        <div>
          <h3 className="font-bold">{t("support")}</h3>
          <div className="mt-4 grid gap-3 text-slate-600">
            <Link to="/help-center">{t("helpCenter")}</Link>
            <Link to="/contact">{t("contactUs")}</Link>
            <Link to="/faqs">{t("faqs")}</Link>
          </div>
        </div>

        <div>
          <h3 className="font-bold">{t("emergencyContact")}</h3>
          <p className="mt-4 text-slate-600">{t("helpline")}</p>
          <p className="mt-3 text-2xl font-extrabold text-red-500">112</p>
        </div>
      </div>

      <div className="mx-auto max-w-[1216px] border-t px-6 py-6 text-center text-slate-500">
        © 2026 MediSync AI. {t("rights")}
      </div>
    </footer>
  );
}