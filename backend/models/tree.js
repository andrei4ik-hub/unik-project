const mongoose = require("mongoose");

const treeSchema = new mongoose.Schema(
  {
    dutyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Duty",
      required: true,
    },
    species: { type: String, required: true },
    reason: {
      type: String,
      enum: ["высохшее дерево", "больное дерево", "старое дерево"],
      required: true,
    },
    usability: {
      type: String,
      enum: ["непригодное", "дровяная", "деловая"],
      required: true,
    },
    timeFound: { type: Date, required: true },
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], required: false }, // [lng, lat]
    },
    submittedAt: { type: Date, default: Date.now }, // timestamp of the Google Form submission
  },
  { timestamps: true },
);

module.exports = mongoose.model("Tree", treeSchema);
