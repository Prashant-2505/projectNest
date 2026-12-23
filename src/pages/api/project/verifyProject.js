import connectToDb from "../../../../database";
import ProjectModel from "../../../../model/projectModel";

export default async function handler(req, res) {
  try {
    await connectToDb();

    const { projectId } = req.body;
    if (!projectId) {
      return res.json({
        success: false,
        message: "Project ID is required",
      });
    }

    const existingProject = await ProjectModel.findById(projectId)
      .populate("leader", "-password")
      .populate({
        path: "task",
        populate: {
          path: "assignedMember",
          select: "name email pic",
        },
      })
      .populate("member", "-password");

    if (!existingProject) {
      return res.json({
        success: false,
        message: "No project found",
      });
    }

    return res.json({
      success: true,
      message: "Project found",
      existingProject,
    });
  } catch (error) {
    console.error("Verify project error:", error);
    return res.json({
      success: false,
      message: "No project found",
    });
  }
}