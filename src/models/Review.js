import mongoose from "mongoose";

const ReviewSchema = new mongoose.Schema(
  {
    reviewId: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    location: { type: String, default: "Dhanpuri", trim: true },
    tag: { type: String, default: "Showroom Visit", trim: true },
    rating: { type: Number, default: 5, min: 1, max: 5 },
    quote: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export default mongoose.models.Review || mongoose.model("Review", ReviewSchema);
