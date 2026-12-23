import connectToDb from "../../../../database";
import UserModel from "../../../../model/userModel";
import bcrypt from "bcryptjs";

export default async function handler(req, res) {
  try {
    await connectToDb();
    const { name, email, password, pic } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await UserModel.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.json({
        success: false,
        message: "An account with this email already exists. Please sign in.",
      });
    }

    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);

    const user = await UserModel.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      pic:
        pic ||
        "https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg",
    });

    if (user) {
      return res.status(200).json({
        success: true,
        message: "Account created successfully",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to register user",
    });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to register user",
    });
  }
}
