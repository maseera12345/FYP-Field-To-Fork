import crypto from "crypto";
import jwt from "jsonwebtoken";
import User from "../users/user.model.js";
import ApiError from "../../utils/ApiError.js";
import { env } from "../../config/env.js";
import { sendAuthEmail } from "./mail.service.js";

const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");
const makeToken = () => crypto.randomBytes(32).toString("hex");
const publicUser = (user) => {
  const value = user.toObject ? user.toObject() : { ...user };
  delete value.password;
  delete value.passwordResetToken;
  delete value.passwordResetExpires;
  delete value.emailVerificationToken;
  delete value.emailVerificationExpires;
  delete value.__v;
  return value;
};
const createToken = (user) => jwt.sign({ id: user._id, role: user.role }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });

function clientUrl(path) {
  return `${env.CLIENT_URL.replace(/\/$/, "")}${path}`;
}

async function sendVerification(user) {
  const rawToken = makeToken();
  user.emailVerificationToken = hashToken(rawToken);
  user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await user.save();
  const url = clientUrl(`/verify-email/${rawToken}`);
  const result = await sendAuthEmail({
    to: user.email,
    subject: "Verify your FieldToFork email",
    text: `Hello ${user.name}, verify your email using this link: ${url}. This link expires in 24 hours.`,
    html: `<p>Hello ${user.name},</p><p>Please verify your FieldToFork email:</p><p><a href="${url}">Verify email address</a></p><p>This link expires in 24 hours.</p>`,
  });
  return { url: result.sent ? undefined : url };
}

export async function registerUser(payload) {
  const email = payload.email.toLowerCase();
  if (await User.findOne({ email })) throw ApiError.conflict("An account with this email already exists.");
  const user = await User.create({
    name: payload.name,
    email,
    phone: payload.phone || "",
    password: payload.password,
    role: payload.role,
    isEmailVerified: true, // email verification is switched off for now
    address: { city: payload.city || "", province: payload.province || "" },
  });
  // Email verification is switched off for now. To enable it later:
  //   1) remove `isEmailVerified: true` above
  //   2) uncomment the lines below
  // const verification = await sendVerification(user);
  return {
    token: createToken(user),
    user: publicUser(user),
    // ...(verification.url && !env.isProd ? { developmentVerificationUrl: verification.url } : {}),
  };
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized("Email or password is incorrect.");
  }
  if (!user.isActive) throw ApiError.forbidden("Your account is currently deactivated. Please contact support.");
  user.lastLoginAt = new Date();
  await user.save();
  return { token: createToken(user), user: publicUser(user) };
}

export async function getCurrentUser(userId) {
  const user = await User.findById(userId);
  if (!user || !user.isActive) throw ApiError.unauthorized("Your session is no longer valid. Please sign in again.");
  return publicUser(user);
}

export async function requestPasswordReset(email) {
  const user = await User.findOne({ email: email.toLowerCase() });
  // Keep the response identical whether the account exists or not.
  if (!user || !user.isActive) return {};
  const rawToken = makeToken();
  user.passwordResetToken = hashToken(rawToken);
  user.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000);
  await user.save();
  const url = clientUrl(`/reset-password/${rawToken}`);
  const result = await sendAuthEmail({
    to: user.email,
    subject: "Reset your FieldToFork password",
    text: `Reset your password using this link: ${url}. This link expires in 30 minutes.`,
    html: `<p>Hello ${user.name},</p><p><a href="${url}">Reset your password</a></p><p>This link expires in 30 minutes. If you did not request this, ignore this email.</p>`,
  });
  return !result.sent && !env.isProd ? { developmentResetUrl: url } : {};
}

export async function resetPassword(rawToken, password) {
  const user = await User.findOne({
    passwordResetToken: hashToken(rawToken),
    passwordResetExpires: { $gt: new Date() },
  }).select("+password");
  if (!user) throw ApiError.badRequest("This password reset link is invalid or has expired. Request a new one.");
  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();
}

export async function verifyEmail(rawToken) {
  const user = await User.findOne({
    emailVerificationToken: hashToken(rawToken),
    emailVerificationExpires: { $gt: new Date() },
  });
  if (!user) throw ApiError.badRequest("This verification link is invalid or has expired. Request a new one.");
  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;
  await user.save();
  return publicUser(user);
}

export async function resendVerification(email) {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user || user.isEmailVerified || !user.isActive) return {};
  const verification = await sendVerification(user);
  return verification.url && !env.isProd ? { developmentVerificationUrl: verification.url } : {};
}

export async function changePassword(userId, currentPassword, newPassword) {
  const user = await User.findById(userId).select("+password");
  if (!user || !user.isActive) throw ApiError.unauthorized();
  if (!(await user.comparePassword(currentPassword))) throw ApiError.badRequest("Your current password is incorrect.");
  user.password = newPassword;
  await user.save();
}
