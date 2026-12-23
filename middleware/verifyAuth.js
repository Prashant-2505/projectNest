import axios from "axios";

export default async function verifyAuth(user) {
  if (!user?.id) return false;
  try {
    const { data } = await axios.get("/api/auth/verifyToken");
    if (data?.success && data?.decodedValue?.id) {
      return String(user.id) === String(data.decodedValue.id);
    }
    return false;
  } catch {
    return false;
  }
}