import UserModel from "../../../../model/userModel";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { serialize } from "cookie";
import connectToDb from "../../../../database";

export default async function handler(req, res) {
  try {
    await connectToDb();

    const { email, password, leader } = req.body;

    if (!email || !password) {
      return res.json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    const existingUser = await UserModel.findOne({ email: email.trim().toLowerCase() });
    if (!existingUser || !existingUser.password) {
      return res.json({
        success: false,
        message: existingUser
          ? "This account uses Google Sign-In. Please continue with Google."
          : "User does not exist. Please register.",
      });
    }

    const checkPassword = bcrypt.compareSync(password, existingUser.password);
    if (!checkPassword) {
      return res.json({
        success: false,
        message: "Wrong password or email. Please check your credentials.",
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
    console.error("Login error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while signing in. Please try again later.",
    });
  }
}