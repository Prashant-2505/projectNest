import connectToDb from "../../../../database";
import ProjectModel from "../../../../model/projectModel";

export default async function handler(req, res) {
  try {
    await connectToDb();

    const memberId = req.query.id;
    if (!memberId) {
      return res.json({
        success: false,
        message: "Member ID is required",
        existingProjects: [],
      });
    }

    const existingProjects = await ProjectModel.find({ member: memberId })
      .populate("leader", "name email pic")
      .populate("task", "finishedDate complete")
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      message: existingProjects.length > 0 ? "Projects found" : "No projects found",
      existingProjects,
    });
  } catch (error) {
    console.error("Get member projects error:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching projects",
      existingProjects: [],
    });
  }
}
