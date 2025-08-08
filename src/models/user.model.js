import mongoose, { Schema } from "mongoose";

const user = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    employeeId: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
    },
    phoneNumber: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      required: true,
      enum: ["security", "receptionist", "management"],
    },
  },
  { timestamps: true }
);

export const User = mongoose.model("user", user);
