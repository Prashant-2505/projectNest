import connectToDb from "../../../../database";
import ProjectModel from "../../../../model/projectModel";
import UserModel from "../../../../model/userModel";

export default async function handler(req, res) {
  try {
    const { projectName, projectDescription, projectLink, projectLeader, projectTech } =
      req.body;

    await connectToDb();

    if (!projectName?.trim() || !projectDescription?.trim() || !projectLeader) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    const existingProject = await ProjectModel.findOne({
      name: projectName.trim(),
      leader: projectLeader,
    });
    if (existingProject) {
      return res.json({
        success: false,
        message: "You already have a project with this name.",
      });
    }

    const newProject = await ProjectModel.create({
      name: projectName.trim(),
      description: projectDescription.trim(),
      leader: projectLeader,
      tech: Array.isArray(projectTech) ? projectTech : [],
      link: (projectLink || "").trim(),
    });

    await UserModel.findByIdAndUpdate(projectLeader, {
      $addToSet: { projects: newProject._id },
    });

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      newProject,
    });
  } catch (error) {
    console.error("Create project error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while creating project",
    });
  }
}
