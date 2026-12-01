import jwt from "jsonwebtoken";
import User from "../users/user.model.js";
import { env } from "../../config/env.js";
import { ROLES } from "../../config/constants.js";
import ApiError from "../../utils/ApiError.js";

function createToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );
}

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone || "",
    role: user.role,
    address: user.address || {},
    avatar: user.avatar || "",
    isEmailVerified: user.isEmailVerified,
    createdAt: user.createdAt,
  };
}

export async function registerUser(payload) {
  const email = payload.email.toLowerCase();
  const existing = await User.findOne({ email }).select("_id");
  if (existing) throw ApiError.conflict("An account with this email already exists.");

  const user = await User.create({
    name: payload.name,
    email,
    phone: payload.phone || "",
    password: payload.password,
    role: payload.role,
    address: {
      city: payload.city || "",
      province: payload.province || "",
    },
  });

  return { token: createToken(user), user: publicUser(user) };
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
