import connectToDb from "../../../../database";
import ProjectModel from "../../../../model/projectModel";

export default async function handler(req, res) {
  try {
    await connectToDb();

    const { leaderId } = req.body;
    if (!leaderId) {
      return res.json({
        success: false,
        message: "Leader ID is required",
        existingProject: [],
      });
    }

    const existingProject = await ProjectModel.find({ leader: leaderId })
      .populate("leader", "name email pic")
      .populate("task", "finishedDate complete")
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      message: existingProject.length > 0 ? "Projects found" : "No projects found",
      existingProject,
    });
  } catch (error) {
    console.error("Get leader projects error:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching projects",
      existingProject: [],
    });
  }
}