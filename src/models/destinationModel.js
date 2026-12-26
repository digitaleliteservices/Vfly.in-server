
import mongoose from "mongoose";

const destinationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Destination name is required"],
      trim: true,
      unique: true
    },

    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true
    },

    country: {
      type: String,
      required: [true, "Country is required"],
      trim: true
    },

    state: {
      type: String,
      trim: true,
      default: ""
    },

    city: {
      type: String,
      trim: true,
      default: ""
    },

    description: {
      type: String,
      required: [true, "Destination description is required"]
    },

    images: [
      {
        type: String,
        trim: true
      }
    ],

    featured: {
      type: Boolean,
      default: false
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active"
    }
  },
  {
    timestamps: true
  }
);

// Generate slug automatically from destination name.
destinationSchema.pre("validate", function () {
  if (this.isModified("name") || !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }
});

const Destination = mongoose.model("Destination", destinationSchema);

export default Destination;
