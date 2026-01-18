const mongoose = require("mongoose");

const RecordSchema = new mongoose.Schema(
  {
    bulk_id: { type: String, required: true },
    payload: { type: Object, required: true }
  },
  { timestamps: false } // ❌ DO NOT add createdAt
);

// _id is the cursor (ObjectId has timestamp)
RecordSchema.index({ _id: 1 });

module.exports = mongoose.model("Record", RecordSchema);
