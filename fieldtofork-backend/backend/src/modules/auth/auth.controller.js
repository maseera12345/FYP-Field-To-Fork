import { asyncHandler } from "../../utils/asyncHandler.js";
import {
  changePassword, getCurrentUser, loginUser, registerUser, requestPasswordReset,
  resetPassword, verifyEmail, resendVerification,
} from "./auth.service.js";

export const register = asyncHandler(async (req, res) => {
  const data = await registerUser(req.body);
  res.status(201).json({ success: true, message: "Your account has been created. Please verify your email address.", data });
});
export const login = asyncHandler(async (req, res) => {
  const data = await loginUser(req.body);
  res.json({ success: true, message: "Signed in successfully.", data });
});
export const me = asyncHandler(async (req, res) => {
  const user = await getCurrentUser(req.user._id);
  res.json({ success: true, data: { user } });
});
export const logout = asyncHandler(async (req, res) => {
  res.json({ success: true, message: "Signed out successfully." });
});
export const forgotPassword = asyncHandler(async (req, res) => {
  const data = await requestPasswordReset(req.body.email);
  res.json({
    success: true,
    message: "If an account exists for that email, password reset instructions have been sent.",
    data,
  });
});
export const resetPasswordHandler = asyncHandler(async (req, res) => {
  await resetPassword(req.params.token, req.body.password);
  res.json({ success: true, message: "Password updated successfully. You can now sign in." });
});
export const verifyEmailHandler = asyncHandler(async (req, res) => {
  const user = await verifyEmail(req.params.token);
  res.json({ success: true, message: "Your email address has been verified.", data: { user } });
});
export const resendVerificationHandler = asyncHandler(async (req, res) => {
  const data = await resendVerification(req.body.email);
  res.json({ success: true, message: "If your account needs verification, a new link has been sent.", data });
});
export const changePasswordHandler = asyncHandler(async (req, res) => {
  await changePassword(req.user._id, req.body.currentPassword, req.body.newPassword);
  res.json({ success: true, message: "Your password has been changed." });
});
