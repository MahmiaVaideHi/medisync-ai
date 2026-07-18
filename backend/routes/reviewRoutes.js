const express = require("express");
const router = express.Router();

const Appointment = require("../models/Appointment");
const Review = require("../models/Review");

router.get("/", async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate("patientId", "name")
      .populate("doctorId", "name specialty")
      .sort({ createdAt: -1 });

    res.json(
      reviews.map((r) => ({
        id: r._id,
        appointmentId: r.appointmentId,
        doctorId: r.doctorId?._id,
        doctorName: r.doctorId?.name,
        specialty: r.doctorId?.specialty,
        rating: r.rating,
        text: r.text,
        user: r.patientId?.name || "Patient",
        createdAt: r.createdAt,
      }))
    );
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch reviews" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { appointmentId, rating, text } = req.body;

    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    if (appointment.status !== "Completed") {
      return res.status(400).json({
        message: "You can review only after appointment is completed.",
      });
    }

    if (appointment.review?.rating) {
      return res.status(400).json({
        message: "Review already submitted for this appointment.",
      });
    }

    const review = await Review.create({
      patientId: appointment.patientId,
      doctorId: appointment.doctorId,
      appointmentId: appointment._id,
      rating,
      text,
    });

    appointment.review = {
      rating,
      text,
      patientName: appointment.patientName,
      createdAt: new Date(),
    };

    await appointment.save();

    res.json({
      success: true,
      review,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "Review already submitted." });
    }

    res.status(500).json({ message: "Could not submit review" });
  }
});

module.exports = router;