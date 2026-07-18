const express = require("express");
const jwt = require("jsonwebtoken");
const router = express.Router();

const Appointment = require("../models/Appointment");
const User = require("../models/User");

function getUserFromToken(req) {
  try {
    const auth = req.headers.authorization || "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;

    if (!token) return null;

    return jwt.verify(token, process.env.JWT_SECRET || "medisync_secret_key");
  } catch {
    return null;
  }
}

router.post("/", async (req, res) => {
  try {
    const tokenUser = getUserFromToken(req);
    const body = req.body;

    const patient = tokenUser?.id ? await User.findById(tokenUser.id) : null;
    const doctor = await User.findById(body.doctorId || body.doctor);

    if (!doctor || doctor.role !== "doctor") {
      return res.status(404).json({ message: "Doctor not found" });
    }

    const existing = await Appointment.findOne({
      doctorId: doctor._id,
      rawDate: body.rawDate,
      time: body.time,
      status: { $in: ["Pending", "Confirmed", "Completed"] },
    });

    if (existing) {
      return res.status(400).json({
        message: "This slot is already booked. Please select another slot.",
      });
    }

    const appointment = await Appointment.create({
      patientId: patient?._id || body.patientId || body.userId,
      patientName: patient?.name || body.patientName || body.name || "Patient",
      patientEmail: patient?.email || body.patientEmail || body.email || "",

      doctorId: doctor._id,
      doctorName: doctor.name,
      specialty: doctor.specialty || body.specialty || "",

      date: body.date,
      rawDate: body.rawDate || body.date,
      time: body.time,
      slotId: body.slotId || "",

      type: body.type || "Video Consultation",
      reason: body.reason || "",
      age: body.age || "",
      gender: body.gender || "",

      status: "Pending",
      paymentStatus: "Paid",
      amount: body.amount || 0,
      meetingId: body.meetingId || `meet-${Date.now()}`,
    });

    res.json({ success: true, appointment });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message || "Failed to create appointment" });
  }
});

router.get("/", async (req, res) => {
  try {
    const appointments = await Appointment.find().sort({ createdAt: -1 });
    res.json(appointments);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message || "Failed to fetch appointments" });
  }
});

router.get("/mine", async (req, res) => {
  try {
    const tokenUser = getUserFromToken(req);

    if (!tokenUser?.id) {
      const appointments = await Appointment.find().sort({ createdAt: -1 });
      return res.json(appointments);
    }

    const user = await User.findById(tokenUser.id);

    const query =
      user?.role === "doctor"
        ? { doctorId: tokenUser.id }
        : { patientId: tokenUser.id };

    const appointments = await Appointment.find(query).sort({ createdAt: -1 });
    res.json(appointments);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message || "Failed to fetch my appointments" });
  }
});

router.get("/patient/:patientId", async (req, res) => {
  try {
    const appointments = await Appointment.find({
      patientId: req.params.patientId,
    }).sort({ createdAt: -1 });

    res.json(appointments);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message || "Failed to fetch patient appointments" });
  }
});

router.get("/doctor/:doctorId", async (req, res) => {
  try {
    const appointments = await Appointment.find({
      doctorId: req.params.doctorId,
    }).sort({ createdAt: -1 });

    res.json(appointments);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message || "Failed to fetch doctor appointments" });
  }
});

router.get("/booked/:doctorId", async (req, res) => {
  try {
    const appointments = await Appointment.find({
      doctorId: req.params.doctorId,
      status: { $in: ["Pending", "Confirmed", "Completed"] },
    });

    res.json(
      appointments.map((a) => ({
        rawDate: a.rawDate,
        time: a.time,
        slotId: a.slotId,
        status: a.status,
      }))
    );
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message || "Failed to fetch booked slots" });
  }
});

router.patch("/:id/status", async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    res.json(appointment);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message || "Could not update appointment" });
  }
});

router.post("/:id/report", async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    appointment.status = "Completed";

    appointment.report = {
      heartRate: req.body.heartRate || "",
      bloodPressure: req.body.bloodPressure || "",
      weight: req.body.weight || "",
      temperature: req.body.temperature || "",
      prescriptions: req.body.prescriptions || "",
      history: req.body.history || "",
      condition: req.body.condition || "Stable",
      completedAt: new Date(),
    };

    await appointment.save();

    res.json(appointment);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message || "Could not save report" });
  }
});

module.exports = router;