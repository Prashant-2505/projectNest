import connectToDb from "../../../../database";
import ProjectModel from "../../../../model/projectModel";
import TaskModel from "../../../../model/taskModel";

export default async function handler(req, res) {
  try {
    await connectToDb();

    const taskId = req.query.taskId;
    if (!taskId) {
      return res.status(400).json({
        success: false,
        message: "Task ID is required",
      });
    }

    const task = await TaskModel.findByIdAndDelete(taskId);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    if (task.project) {
      await ProjectModel.findByIdAndUpdate(task.project, {
        $pull: { task: task._id },
      });
    }

    return res.json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting task:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}
