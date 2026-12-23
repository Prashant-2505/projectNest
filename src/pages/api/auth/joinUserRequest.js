import connectToDb from "../../../../database";
import JoinReqUserModel from "../../../../model/joinRequestModel";
import ProjectModel from "../../../../model/projectModel";

export default async function handler(req, res) {
  try {
    await connectToDb();

    const { name, email, projectId } = req.body;

    if (!name || !email || !projectId) {
      return res.json({
        success: false,
        message: "Name, email, or project ID is missing",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const project = await ProjectModel.findById(projectId).populate("member", "email");

    if (!project) {
      return res.json({
        success: false,
        message: "Project not found",
      });
    }

    const userExists = project.member.some(
      (member) => member.email?.toLowerCase() === normalizedEmail
    );
    if (userExists) {
      return res.json({
        success: true,
        alreadyMember: true,
        message: "Welcome back! You are already a member of this project.",
      });
    }

    const existingJoinRequest = await JoinReqUserModel.findOne({
      email: normalizedEmail,
      projectId,
    });
    if (existingJoinRequest) {
      return res.json({
        success: false,
        requestSent: true,
        message: "Join request already sent and awaiting leader approval",
      });
    }

    await JoinReqUserModel.create({
      name: name.trim(),
      email: normalizedEmail,
      projectId,
    });

    return res.json({
      success: false,
      requestSent: true,
      message: "Join request sent to project leader",
    });
  } catch (error) {
    console.error("Join request error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}
