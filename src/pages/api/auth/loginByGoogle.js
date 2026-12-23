import UserModel from "../../../../model/userModel";
import connectToDb from "../../../../database";
import jwt from "jsonwebtoken";
import { serialize } from "cookie";

export default async function handler(req, res) {
  try {
    await connectToDb();

    const { email, leader } = req.body;

    if (!email) {
      return res.json({
        success: false,
        message: "Please provide a valid email",
      });
    }

    const existingUser = await UserModel.findOne({ email: email.trim().toLowerCase() });
    if (!existingUser) {
      return res.json({
        success: false,
        message: "User does not exist. Please register first.",
      });
    }

    const token = jwt.sign(
      {
        id: existingUser._id,
        email: existingUser.email,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    const cookieSerialized = serialize("token", token, {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60,
    });
    res.setHeader("Set-Cookie", cookieSerialized);

    return res.json({
      success: true,
      message: "Login successful",
      user: {
        id: existingUser._id,
        name: existingUser.name,
        email: existingUser.email,
        pic: existingUser.pic,
        projects: existingUser.projects || [],
        leader: Boolean(leader),
      },
    });
  } catch (error) {
    console.error("Google login error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while signing in with Google.",
    });
  }
}