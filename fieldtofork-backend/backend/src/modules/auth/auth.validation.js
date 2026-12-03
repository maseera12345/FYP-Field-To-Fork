import { z } from "zod";

const email = z.string().trim().email("Enter a valid email address").max(254).transform((v) => v.toLowerCase());
const password = z.string().min(8, "Password must be at least 8 characters").max(72, "Password is too long");

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email,
  phone: z.string().trim().max(30).optional().default(""),
  role: z.enum(["farmer", "buyer"]),
  city: z.string().trim().max(80).optional().default(""),
  province: z.string().trim().max(80).optional().default(""),
  password,
});

export const loginSchema = z.object({ email, password: z.string().min(1) });
export const forgotPasswordSchema = z.object({ email });
export const resetPasswordSchema = z.object({ password });
export const verifyTokenSchema = z.object({ token: z.string().min(20) });
export const resendVerificationSchema = z.object({ email });
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: password,
});
