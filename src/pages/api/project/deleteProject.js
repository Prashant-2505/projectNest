import connectToDb from "../../../../database";
import ProjectModel from "../../../../model/projectModel";
import TaskModel from "../../../../model/taskModel";
import UserModel from "../../../../model/userModel";
import JoinReqUserModel from "../../../../model/joinRequestModel";

export default async function handler(req, res) {
  try {
    await connectToDb();

    const projectId = req.query.projectId;
    if (!projectId) {
      return res.status(400).json({ success: false, message: "ProjectId is required" });
    }

    const project = await ProjectModel.findByIdAndDelete(projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }

    await Promise.all([
      TaskModel.deleteMany({ project: projectId }),
      JoinReqUserModel.deleteMany({ projectId }),
      UserModel.updateMany(
        { projects: projectId },
        { $pull: { projects: projectId } }
      ),
    ]);

    return res.json({ success: true, message: "Project deleted successfully" });
  } catch (error) {
    console.error("Error deleting project:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
}
