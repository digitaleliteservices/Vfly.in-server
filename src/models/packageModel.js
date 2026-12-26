import mongoose from "mongoose";

const packageSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    slug: {
      type: String,
      unique: true
    },
    destination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Destination",
      required: true
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true
    },
    description: String,
    duration: {
      days: Number,
      nights: Number
    },
    price: {
      type: Number,
      required: true
    },
    images: [String],
    status: {
      type: String,
      enum: ["draft", "published", "inactive"],
      default: "draft"
    }
  },
  { timestamps: true }
);

export default mongoose.model("TourPackage", packageSchema);