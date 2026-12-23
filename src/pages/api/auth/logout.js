import { serialize } from "cookie";

export default async function handler(req, res) {
  const cookieSerialized = serialize("token", "", {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    maxAge: 0,
  });

  res.setHeader("Set-Cookie", cookieSerialized);
  return res.status(200).json({ success: true, message: "Signed out successfully" });
}
