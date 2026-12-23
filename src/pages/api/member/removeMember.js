import connectToDb from "../../../../database";
import ProjectModel from "../../../../model/projectModel";
import UserModel from "../../../../model/userModel";

export default async function handler(req, res) {
  if (req.method !== "DELETE") {
    return res.status(405).json({ success: false, message: "Method not allowed" });
  }

  try {
    await connectToDb();

    const { projectId, memberId } = req.query;
    if (!projectId || !memberId) {
      return res.status(400).json({
        success: false,
        message: "Project ID and member ID are required",
      });
    }

    const project = await ProjectModel.findByIdAndUpdate(
      projectId,
      { $pull: { member: memberId } },
      { new: true }
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    await UserModel.findByIdAndUpdate(memberId, {
      $pull: { projects: projectId },
    });

    return res.status(200).json({
      success: true,
      message: "Member removed from project",
    });
  } catch (error) {
    console.error("Remove member error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}
