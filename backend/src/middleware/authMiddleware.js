import jwt from "jsonwebtoken";
import User from "../models/User.js";

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({ message: "Not authorized, no token" });
    }

    //* verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    //* Get user from DB
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      // clear cookie
      res.clearCookie("token")

      return res.status(401).json({
        message: "Not authorized, user not found",
      });
    }

    //* Attach user to request
    req.user = user;

    next();
  } catch (error) {
    //* If token invalid or expired ---> clear cookie
    res.clearCookie("token")
    return res.status(401).json({
      message: "Not authorized, token failed",
    });
  }
};

export default authMiddleware;