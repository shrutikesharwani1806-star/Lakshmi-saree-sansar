import mongoose from "mongoose";

const StoreConfigSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: "main" },
    dressOverrides: { type: mongoose.Schema.Types.Mixed, default: {} },
    hiddenDressIds: { type: [String], default: [] },
    collectionOverrides: { type: mongoose.Schema.Types.Mixed, default: {} },
    hiddenCollectionIds: { type: [String], default: [] },
    hiddenCategoryIds: { type: [String], default: [] },
    deletedReviewIds: { type: [String], default: [] },
    expiredLog: { type: [mongoose.Schema.Types.Mixed], default: [] },
    railInitialized: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.models.StoreConfig || mongoose.model("StoreConfig", StoreConfigSchema);
