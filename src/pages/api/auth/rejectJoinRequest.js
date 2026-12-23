import connectToDb from "../../../../database";
import JoinReqUserModel from "../../../../model/joinRequestModel";

export default async function handler(req, res) {
  if (req.method !== "DELETE") {
    return res.status(405).json({ success: false, message: "Method not allowed" });
  }

  try {
    await connectToDb();

    const { requestId, email, projectId } = req.query;

    let deleted = null;
    if (requestId) {
      deleted = await JoinReqUserModel.findByIdAndDelete(requestId);
    } else if (email && projectId) {
      deleted = await JoinReqUserModel.findOneAndDelete({
        email: email.trim().toLowerCase(),
        projectId,
      });
    } else {
      return res.status(400).json({
        success: false,
        message: "Request identifier is required",
      });
    }

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Join request not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Join request declined",
    });
  } catch (error) {
    console.error("Reject join request error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}
