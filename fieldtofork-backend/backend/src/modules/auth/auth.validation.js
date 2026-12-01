import { z } from "zod";
import { ROLES } from "../../config/constants.js";

const passwordSchema = z.string().min(8, "Password must contain at least 8 characters").max(72);

export const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, "Name must contain at least 2 characters").max(80),
    email: z.string().trim().email("Enter a valid email address").max(254),
    phone: z.string().trim().max(25).optional().default(""),
    role: z.enum([ROLES.FARMER, ROLES.BUYER]),
    city: z.string().trim().max(80).optional().default(""),
    province: z.string().trim().max(80).optional().default(""),
    password: passwordSchema,
  }).strict(),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email("Enter a valid email address").max(254),
    password: z.string().min(1, "Password is required").max(72),
  }).strict(),
});
