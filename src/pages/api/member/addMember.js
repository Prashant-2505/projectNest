import connectToDb from "../../../../database";
import UserModel from "../../../../model/userModel";
import ProjectModel from "../../../../model/projectModel";
import JoinReqUserModel from "../../../../model/joinRequestModel";

export default async function handler(req, res) {
  try {
    await connectToDb();

    const { userMail, projectId } = req.body;

    if (!userMail || !projectId) {
      return res.json({
        success: false,
        message: "User email or project ID is missing from the request",
      });
    }

    const normalizedEmail = userMail.trim().toLowerCase();
    const user = await UserModel.findOne({ email: normalizedEmail });
    if (!user) {
      return res.json({
        success: false,
        message: "Unable to add member. User is not registered yet.",
      });
    }

    const project = await ProjectModel.findByIdAndUpdate(
      projectId,
      { $addToSet: { member: user._id } },
      { new: true }
    );
    if (!project) {
      return res.json({
        success: false,
        message: "Project not found.",
      });
    }

    await JoinReqUserModel.findOneAndDelete({
      email: normalizedEmail,
      projectId,
    });

    await UserModel.findByIdAndUpdate(user._id, {
      $addToSet: { projects: projectId },
    });

    return res.json({
      success: true,
      message: `${user.name} added to the project.`,
      project,
    });
  } catch (error) {
    console.error("Add member error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}
