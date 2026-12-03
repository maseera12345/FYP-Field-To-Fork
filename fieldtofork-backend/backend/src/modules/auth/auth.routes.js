import { Router } from "express";
import { protect } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import {
  registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema,
  resendVerificationSchema, changePasswordSchema,
} from "./auth.validation.js";
import {
  register, login, logout, me, forgotPassword, resetPasswordHandler,
  verifyEmailHandler, resendVerificationHandler, changePasswordHandler,
} from "./auth.controller.js";

const router = Router();
router.post("/register", validate({ body: registerSchema }), register);
router.post("/login", validate({ body: loginSchema }), login);
router.post("/logout", protect, logout);
router.get("/me", protect, me);
router.post("/forgot-password", validate({ body: forgotPasswordSchema }), forgotPassword);
router.post("/reset-password/:token", validate({ body: resetPasswordSchema }), resetPasswordHandler);
router.get("/verify-email/:token", verifyEmailHandler);
router.post("/resend-verification", validate({ body: resendVerificationSchema }), resendVerificationHandler);
router.post("/change-password", protect, validate({ body: changePasswordSchema }), changePasswordHandler);
export default router;
