import connectToDb from "../../../../database";
import TaskModel from "../../../../model/taskModel";

export default async function handler(req, res) {
  try {
    await connectToDb();

    const { taskId, finishedDate, removeSubmitRequest, completion_Date } = req.body;

    if (!taskId) {
      return res.status(400).json({
        success: false,
        message: "Task ID is required",
      });
    }

    let update = {};
    let message = "Task updated successfully";

    if (removeSubmitRequest) {
      update = { finishedDate: "", complete: "" };
      message = "Revision requested — task moved back to In Progress";
    } else if (completion_Date) {
      update = { complete: completion_Date, finishedDate: finishedDate || completion_Date };
      message = "Task approved and marked as completed";
    } else {
      update = { finishedDate: finishedDate || "" };
      message = "Task submitted for review";
    }

    const task = await TaskModel.findByIdAndUpdate(
      taskId,
      { $set: update },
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
      message,
      task,
    });
  } catch (error) {
    console.error("Error updating task:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}
