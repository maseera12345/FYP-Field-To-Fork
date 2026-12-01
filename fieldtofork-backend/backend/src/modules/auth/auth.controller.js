import { asyncHandler } from "../../utils/asyncHandler.js";
import { getCurrentUser, loginUser, registerUser } from "./auth.service.js";

export const register = asyncHandler(async (req, res) => {
  const data = await registerUser(req.body);
  res.status(201).json({ success: true, message: "Your account has been created successfully.", data });
});

export const login = asyncHandler(async (req, res) => {
  const data = await loginUser(req.body);
  res.status(200).json({ success: true, message: "Signed in successfully.", data });
});

export const me = asyncHandler(async (req, res) => {
  const user = await getCurrentUser(req.user._id);
  res.status(200).json({ success: true, data: { user } });
});

export const logout = asyncHandler(async (req, res) => {
  // The client removes the bearer token. JWTs are stateless, so this endpoint confirms logout.
  res.status(200).json({ success: true, message: "Signed out successfully." });
});
