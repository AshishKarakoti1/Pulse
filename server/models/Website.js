import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

const websiteSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    domain: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    // Kept after individual page views expire. Only ingestion updates this.
    lastEventAt: { type: Date, default: null },

    trackingId: {
      type: String,
      required: true,
      unique: true,
      default: () => randomUUID(),
      immutable: true,
    },
  },
  {
    timestamps: true,
  }
);

websiteSchema.index({ ownerId: 1, domain: 1 }, { unique: true });

const Website = mongoose.model("Website", websiteSchema);

export default Website;