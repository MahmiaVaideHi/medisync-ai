const express = require("express");
const router = express.Router();

const User = require("../models/User");
const Review = require("../models/Review");

function initials(name = "Doctor") {
  return (
    name
      .replace(/^Dr\.\s*/i, "")
      .trim()
      .split(/\s+/)
      .map((x) => x[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "D"
  );
}

async function doctorPayload(user) {
  const reviews = await Review.find({ doctorId: user._id })
    .sort({ createdAt: -1 })
    .lean();

  const avg = reviews.length
    ? reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / reviews.length
    : 0;

  return {
    id: String(user._id),
    _id: String(user._id),

    name: user.name?.startsWith("Dr.") ? user.name : `Dr. ${user.name}`,
    email: user.email,

    specialty: user.specialty || "General Physician",
    location: user.location || user.city || "MediSync Clinic",
    city: user.city || "India",

    fee: user.fee || 0,
    experience: user.experience || 0,

    availability: user.availability || "week",
    availabilitySlots: user.availabilitySlots || [],

    consultationTypes: user.consultationTypes || ["video", "in-person"],
    bio: user.bio || "Registered doctor on MediSync AI.",
    initials: initials(user.name),

    rating: avg ? avg.toFixed(1) : "N/A",
    reviews: reviews.length,
    reviewCount: reviews.length,

    reviewList: reviews.map((r) => ({
      id: String(r._id),
      rating: r.rating,
      text: r.text,
      user: r.patientName || "Patient",
    })),
  };
}

router.get("/", async (req, res) => {
  try {
    const doctors = await User.find({ role: "doctor" }).lean();

    let list = await Promise.all(doctors.map(doctorPayload));

    const { q, location, specialty, type, price, sort } = req.query;

    if (q) {
      list = list.filter((d) =>
        `${d.name} ${d.specialty}`
          .toLowerCase()
          .includes(String(q).toLowerCase())
      );
    }

    if (location) {
      list = list.filter((d) =>
        `${d.location} ${d.city}`
          .toLowerCase()
          .includes(String(location).toLowerCase())
      );
    }

    if (specialty && specialty !== "All Specialties") {
      list = list.filter((d) => d.specialty === specialty);
    }

    if (type) {
      list = list.filter((d) => d.consultationTypes.includes(type));
    }

    if (price) {
      if (price === "1600") {
        list = list.filter((d) => d.fee >= 1600);
      } else {
        const [min, max] = String(price).split("-").map(Number);
        list = list.filter((d) => d.fee >= min && d.fee <= max);
      }
    }

    if (sort === "rating") {
      list.sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
    }

    if (sort === "feeLow") {
      list.sort((a, b) => a.fee - b.fee);
    }

    if (sort === "feeHigh") {
      list.sort((a, b) => b.fee - a.fee);
    }

    if (sort === "experience") {
      list.sort((a, b) => b.experience - a.experience);
    }

    res.json(list);
  } catch (err) {
    console.log("GET DOCTORS ERROR:", err);
    res.status(500).json({ message: "Failed to fetch doctors" });
  }
});

router.patch("/availability", async (req, res) => {
  try {
    const { doctorId, availabilitySlots } = req.body;

    if (!doctorId) {
      return res.status(400).json({ message: "Doctor ID is required" });
    }

    if (!Array.isArray(availabilitySlots)) {
      return res.status(400).json({
        message: "Availability slots must be an array",
      });
    }

    const cleanedSlots = availabilitySlots
      .filter((slot) => {
        return slot && slot.date && slot.time;
      })
      .map((slot) => ({
        date: String(slot.date),
        time: String(slot.time),
        active: slot.active !== false,
      }));

    if (cleanedSlots.length === 0) {
      return res.status(400).json({
        message: "Please add at least one valid date and time slot.",
      });
    }

    const doctor = await User.findOneAndUpdate(
      {
        _id: doctorId,
        role: "doctor",
      },
      {
        $set: {
          availabilitySlots: cleanedSlots,
          availability: "week",
          profileComplete: true,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor not found. Please logout and login again.",
      });
    }

    res.json({
      success: true,
      message: "Availability updated successfully",
      doctorId: String(doctor._id),
      availabilitySlots: doctor.availabilitySlots,
    });
  } catch (err) {
    console.log("SAVE AVAILABILITY ERROR:", err);
    res.status(500).json({
      message: err.message || "Failed to update availability",
    });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).lean();

    if (!user || user.role !== "doctor") {
      return res.status(404).json({ message: "Doctor not found" });
    }

    const d = await doctorPayload(user);
    d.reviews = d.reviewList;

    res.json(d);
  } catch (err) {
    console.log("GET DOCTOR ERROR:", err);
    res.status(500).json({ message: "Failed to fetch doctor" });
  }
});

module.exports = router;