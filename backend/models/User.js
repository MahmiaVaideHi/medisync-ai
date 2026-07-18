const mongoose = require("mongoose");

const availabilitySlotSchema = new mongoose.Schema(
  {
    date: { type: String, required: true },
    time: { type: String, required: true },
    active: { type: Boolean, default: true },
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: "" },
    password: { type: String, required: true },
    role: { type: String, enum: ["patient", "doctor", "admin"], default: "patient" },
    phoneVerified: { type: Boolean, default: false },

    specialty: { type: String, default: "" },
    location: { type: String, default: "MediSync Clinic" },
    city: { type: String, default: "India" },
    fee: { type: Number, default: 0 },
    experience: { type: Number, default: 0 },
    availability: { type: String, enum: ["today", "tomorrow", "week"], default: "today" },

    availabilitySlots: { type: [availabilitySlotSchema], default: [] },

    consultationTypes: { type: [String], default: ["video", "in-person"] },
    bio: { type: String, default: "" },
    languages: { type: [String], default: ["English", "Hindi"] },
    profileComplete: { type: Boolean, default: false },

    resetToken: String,
    resetTokenExpiry: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);