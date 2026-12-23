import mongoose from "mongoose";

const { Schema } = mongoose;

const taskSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    project: { type: Schema.Types.ObjectId, ref: "ProjectModel" },
    assignedMember: { type: Schema.Types.ObjectId, ref: "UserModel" },
    link: { type: String, default: "" },
    deadLine: { type: String, default: null },
    finishedDate: { type: String, default: "" },
    complete: { type: String, default: "" },
    comment: { type: String, default: null },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "low",
    },
  },
  { timestamps: true }
);

const TaskModel = mongoose.models.TaskModel || mongoose.model("TaskModel", taskSchema);
export default TaskModel;
