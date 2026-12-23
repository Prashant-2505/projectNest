import connectToDb from "../../../../database";
import TaskModel from "../../../../model/taskModel";

export default async function handler(req, res) {
  try {
    await connectToDb();

    const { taskId, taskComment } = req.body;

    if (!taskId || !taskComment?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Task ID and comment text are required",
      });
    }

    const task = await TaskModel.findByIdAndUpdate(
      taskId,
      { $set: { comment: taskComment.trim() } },
      { new: true }
    ).populate({
      path: "assignedMember",
      select: "name email pic",
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    return res.json({
      success: true,
      message: "Comment saved successfully",
      task,
    });
  } catch (error) {
    console.error("Add comment error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}
