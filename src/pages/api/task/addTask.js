import connectToDb from "../../../../database";
import ProjectModel from "../../../../model/projectModel";
import TaskModel from "../../../../model/taskModel";

export default async function handler(req, res) {
  try {
    await connectToDb();

    const { taskName, taskDescription, assignedMembers, deadLine, projectId, priority, taskLink } =
      req.body;

    if (!taskDescription || !taskName || !assignedMembers || !projectId || !deadLine || !priority) {
      return res.json({ success: false, message: "Please fill all required fields" });
    }

    const existingTask = await TaskModel.findOne({
      project: projectId,
      name: taskName.trim(),
    });
    if (existingTask) {
      return res.json({
        success: false,
        message: "A task with this name already exists in this project",
      });
    }

    const task = await TaskModel.create({
      name: taskName.trim(),
      description: taskDescription.trim(),
      project: projectId,
      assignedMember: assignedMembers,
      deadLine,
      priority,
      link: (taskLink || "").trim(),
    });

    await ProjectModel.findByIdAndUpdate(projectId, {
      $push: { task: task._id },
    });

    const populatedTask = await TaskModel.findById(task._id).populate({
      path: "assignedMember",
      select: "name email pic",
    });

    return res.json({
      success: true,
      message: "Task created successfully",
      task: populatedTask,
    });
  } catch (error) {
    console.error("Error creating task:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
}
