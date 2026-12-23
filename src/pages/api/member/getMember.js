import connectToDb from "../../../../database";
import UserModel from "../../../../model/userModel";
import ProjectModel from "../../../../model/projectModel";

export default async function handler(req, res) {
  try {
    await connectToDb();

    const projectId = req.query.id;
    if (!projectId) {
      return res.json({
        success: false,
        message: "Project ID not found",
      });
    }

    const project = await ProjectModel.findById(projectId)
      .populate("leader", "name email pic _id")
      .populate("member", "name email pic _id");

    let members = [];
    if (project) {
      const seen = new Set();
      const combined = [
        ...(project.leader ? [project.leader] : []),
        ...(Array.isArray(project.member) ? project.member : []),
      ];
      for (const m of combined) {
        const key = String(m._id);
        if (!seen.has(key)) {
          seen.add(key);
          members.push(m);
        }
      }
    }

    if (members.length === 0) {
      members = await UserModel.find({ projects: { $in: [projectId] } }).select(
        "name email pic _id"
      );
    }

    if (members.length > 0) {
      return res.json({
        success: true,
        message: "Members fetched successfully",
        members,
        leaderId: project?.leader?._id || null,
      });
    }

    return res.json({
      success: false,
      message: "No members found for this project",
      members: [],
    });
  } catch (error) {
    console.error("Get member error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}
