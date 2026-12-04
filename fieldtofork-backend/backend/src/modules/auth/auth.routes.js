import { Router } from "express";
import { protect } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import { authLimiter } from "../../middleware/rateLimiter.js";
import {
  registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema,
  resendVerificationSchema, changePasswordSchema,
} from "./auth.validation.js";
import {
  register, login, logout, me, forgotPassword, resetPasswordHandler,
  verifyEmailHandler, resendVerificationHandler, changePasswordHandler,
} from "./auth.controller.js";

const router = Router();
// FIX: authLimiter existed but was never used, so login could be brute-forced.
router.post("/register", authLimiter, validate({ body: registerSchema }), register);
router.post("/login", authLimiter, validate({ body: loginSchema }), login);
router.post("/logout", protect, logout);
router.get("/me", protect, me);
router.post("/forgot-password", authLimiter, validate({ body: forgotPasswordSchema }), forgotPassword);
router.post("/reset-password/:token", authLimiter, validate({ body: resetPasswordSchema }), resetPasswordHandler);
router.get("/verify-email/:token", verifyEmailHandler);
router.post("/resend-verification", authLimiter, validate({ body: resendVerificationSchema }), resendVerificationHandler);
router.post("/change-password", protect, validate({ body: changePasswordSchema }), changePasswordHandler);
export default router;
