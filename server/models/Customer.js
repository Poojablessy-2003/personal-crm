const mongoose = require("mongoose");

const interactionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["email", "call"],
      required: true,
    },
    note: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    notes: {
      type: String,
      default: "",
    },
    interactions: [interactionSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Customer", customerSchema);
