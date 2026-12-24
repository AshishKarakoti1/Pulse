import mongoose from "mongoose";

const pageViewSchema = new mongoose.Schema({
  websiteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Website",
    required: true,
  },

  path: {
    type: String,
    required: true,
    trim: true,
  },

  referrer: {
    type: String,
    default: null,
  },

  isEntry: {
    type: Boolean,
    required: true,
  },

  visitorId: {
    type: String,
    required: true,
  },

  device: {
    type: String,
    enum: ["Desktop", "Mobile", "Tablet", "Unknown"],
    default: "Unknown",
  },

  browser: {
    type: String,
    default: "Unknown",
  },

  os: {
    type: String,
    default: "Unknown",
  },

  timestamp: {
    type: Date,
    default: Date.now,
    required: true,
  },
});

pageViewSchema.index({ websiteId: 1, timestamp: -1 });

pageViewSchema.index(
  { timestamp: 1 },
  { expireAfterSeconds: 180 * 24 * 60 * 60 }
);

const PageView = mongoose.model("PageView", pageViewSchema);

export default PageView;