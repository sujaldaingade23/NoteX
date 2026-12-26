import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const PLAN_LIMITS = {
  free: 10,
  medium: 50,
  pro: null,
};

const signToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });
};

const sanitizeUser = (userDoc) => {
  const safeUser = userDoc.toObject();
  delete safeUser.password;
  delete safeUser.passwordHash;
  return safeUser;
};

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      plan: "free",
    });

    const token = signToken(user._id);

    return res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (error) {
    console.error("Error in register:", error);
    return res.status(500).json({ message: "Registration failed" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    const storedHash = user?.passwordHash || user?.password;

    if (!user || !storedHash) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, storedHash);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = signToken(user._id);

    return res.status(200).json({ token, user: sanitizeUser(user) });
  } catch (error) {
    console.error("Error in login:", error);
    return res.status(500).json({ message: "Login failed" });
  }
};

export const getMe = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    const user = await User.findById(userId).select("-password -passwordHash");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.status(200).json({ user });
  } catch (error) {
    console.error("Error in getMe:", error);
    return res.status(500).json({ message: "Failed to fetch user" });
  }
};

export const updatePlan = async (req, res) => {
  try {
    const { plan } = req.body;
    if (!["free", "medium", "pro"].includes(plan)) {
      return res
        .status(400)
        .json({ message: "Invalid plan. Choose free, medium, or pro." });
    }

    const userId = req.user?._id || req.user?.id;
    const today = new Date().toISOString().slice(0, 10);

    const user = await User.findByIdAndUpdate(
      userId,
      { plan },
      { new: true, runValidators: true }
    ).select("-password -passwordHash");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const usedToday = user.aiUsageDate === today ? user.aiRequestsCount || 0 : 0;

    return res.status(200).json({
      user,
      usage: {
        plan: user.plan,
        usedToday,
        dailyLimit: PLAN_LIMITS[user.plan],
      },
    });
  } catch (error) {
    console.error("Error in updatePlan:", error);
    return res.status(500).json({ message: "Failed to update plan" });
  }
};