import connectToDb from "../../../../database";
import TaskModel from "../../../../model/taskModel";

export default async function handler(req, res) {
  try {
    await connectToDb();
    const projectId = req.query.id;
    if (!projectId) {
      return res.status(400).json({ success: false, message: "Missing project ID", tasks: [] });
    }

    const tasks = await TaskModel.find({ project: projectId })
      .populate({
        path: "assignedMember",
        select: "name email pic",
      })
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      message:
        tasks.length > 0
          ? "Tasks fetched successfully"
          : "Currently there are no tasks for this project",
      tasks,
    });
  } catch (error) {
    console.error("Fetch tasks error:", error);
    return res.status(500).json({ success: false, message: "Internal Server Error", tasks: [] });
  }
}
