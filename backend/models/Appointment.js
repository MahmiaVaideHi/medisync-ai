const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    patientName: { type: String, required: true },
    patientEmail: { type: String, default: "" },

    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    doctorName: { type: String, required: true },
    specialty: { type: String, default: "" },

    date: { type: String, required: true },
    rawDate: { type: String, required: true },
    time: { type: String, required: true },
    slotId: { type: String, default: "" },

    type: { type: String, default: "Video Consultation" },
    reason: { type: String, default: "" },
    age: { type: String, default: "" },
    gender: { type: String, default: "" },

    status: { type: String, default: "Pending" },
    paymentStatus: { type: String, default: "Paid" },
    amount: { type: Number, default: 0 },
    meetingId: { type: String, default: "" },

    report: {
      heartRate: String,
      bloodPressure: String,
      weight: String,
      temperature: String,
      prescriptions: String,
      history: String,
      condition: String,
      completedAt: Date,
    },

    review: {
      rating: Number,
      text: String,
      patientName: String,
      createdAt: Date,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Appointment", appointmentSchema);