import mongoose from "mongoose";

const UploadedMediaSchema = new mongoose.Schema(
  {
    mediaId: { type: String, required: true, unique: true, index: true },
    contentType: { type: String, required: true, default: "image/jpeg" },
    data: { type: Buffer, required: true },
    size: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.UploadedMedia ||
  mongoose.model("UploadedMedia", UploadedMediaSchema);
