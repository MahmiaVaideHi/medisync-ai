const express = require("express");
const router = express.Router();
const Appointment = require("../models/Appointment");

router.get("/", async (req, res) => {
  try {
    const completed = await Appointment.find({ status: "Completed", report: { $exists: true } }).sort({ updatedAt: -1 }).lean();

    const records = completed.map((a) => ({
      id: String(a._id),
      title: a.reason || "Consultation Report",
      doctor: a.doctorName,
      date: a.date,
      notes: a.report?.history || a.report?.medicalHistory || a.report?.notes || "",
      history: a.report?.history || "",
      condition: a.report?.condition || "Stable",
      report: a.report,
    }));

    const prescriptions = completed
      .filter((a) => a.report?.prescriptions)
      .map((a) => ({
        id: String(a._id),
        medicine: a.report.prescriptions,
        prescriptions: a.report.prescriptions,
        doctor: a.doctorName,
        dosage: "As prescribed",
        duration: "Follow doctor's advice",
      }));

    const latest = completed[0]?.report || {};
    const metrics = [
      { label: "Blood Pressure", value: latest.bloodPressure || "N/A", unit: "", status: latest.bloodPressure ? "Normal" : "N/A" },
      { label: "Heart Rate", value: latest.heartRate || "N/A", unit: latest.heartRate ? "bpm" : "", status: latest.heartRate ? "Normal" : "N/A" },
      { label: "Weight", value: latest.weight || "N/A", unit: latest.weight ? "kg" : "", status: latest.weight ? "Normal" : "N/A" },
      { label: "Temperature", value: latest.temperature || "N/A", unit: latest.temperature ? "°F" : "", status: latest.temperature ? "Normal" : "N/A" },
    ];

    res.json({ records, prescriptions, metrics });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch records" });
  }
});

module.exports = router;
