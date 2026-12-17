import mongoose from "mongoose";

const CustomItemSchema = new mongoose.Schema(
  {
    kind: {
      type: String,
      enum: ["dress", "rail", "category", "collection"],
      required: true,
      index: true,
    },
    itemId: { type: String, required: true, unique: true },
    payload: { type: mongoose.Schema.Types.Mixed, required: true },
    expiresAt: { type: Number, default: null },
  },
  { timestamps: true }
);

export default mongoose.models.CustomItem || mongoose.model("CustomItem", CustomItemSchema);
