import mongoose from "mongoose";

const joinReqUserSchema = mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    projectId: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

joinReqUserSchema.index({ email: 1, projectId: 1 }, { unique: true });

const JoinReqUserModel =
  mongoose.models.JoinReqUserModel ||
  mongoose.model("JoinReqUserModel", joinReqUserSchema);

export default JoinReqUserModel;
