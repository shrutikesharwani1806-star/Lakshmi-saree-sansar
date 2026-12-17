import mongoose from "mongoose";

const MediaSlotSchema = new mongoose.Schema(
  {
    slotId: { type: String, required: true, unique: true },
    dataUrl: { type: String, default: "" },
    label: { type: String, default: "" },
    deleted: { type: Boolean, default: false },
    textOverride: { type: mongoose.Schema.Types.Mixed, default: null },
    uploadedAt: { type: Number, default: null },
    expiresAt: { type: Number, default: null },
  },
  { timestamps: true }
);

export default mongoose.models.MediaSlot || mongoose.model("MediaSlot", MediaSlotSchema);
