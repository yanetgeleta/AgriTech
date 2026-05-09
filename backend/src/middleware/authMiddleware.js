import "dotenv/config";
import jwt from "jsonwebtoken";
import "dotenv/config";

// 1. Checks if the user is logged in
export const verifyToken = (req, res, next) => {
  // Grab the token from the request headers
  const token = req.header("Authorization")?.split(" ")[1]; // Expects "Bearer <token>"

  if (!token) {
    return res
      .status(401)
      .json({ success: false, message: "Access Denied: No token provided" });
  }

  try {
    // Verify the badge is real using your secret key
    const verifiedUser = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verifiedUser; // Attach the user info to the request
    next(); // Let them pass to the next step
  } catch (error) {
    res.status(403).json({ success: false, message: "Invalid token" });
  }
};

// 2. Checks if the logged-in user is a Super Admin
export const isSuperAdmin = (req, res, next) => {
  if (req.user.role !== "SUPER_ADMIN") {
    return res
      .status(403)
      .json({ success: false, message: "Access Denied: Super Admin only" });
  }
  next(); // Let them pass
};
