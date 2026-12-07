const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const { isValidUserData, isValidLogin } = require("../utils/validation");

const userRegistration = async (req, res, next) => {
  try {
    const { name, email, phone, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();
    const isValidData = isValidUserData(name, normalizedEmail, phone, password);
    if (!isValidData) {
      return res.status(400).json({
        success: false,
        message: "send a valid user data",
      });
    }

    const existingUser = await User.findOne({
      $or: [{ email: normalizedEmail }, { phone: phone }],
    });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "email or phone number is already registered as user",
      });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const createUser = new User({
      name,
      normalizedEmail,
      phone,
      password: hashedPassword,
    });
    await createUser.save();
    return res.status(201).json({
      success: true,
      message: "user created successfully",
      user: {
        name: createUser.name,
        email: createUser.email,
        phone: createUser.phone,
        role: createUser.role,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email or phone number already registered",
      });
    }
    next(error);
  }
};

const userLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const isValid = isValidLogin(email, password);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid email and password",
      });
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password",
      });
    }
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password",
      });
    }
    const token = user.getJWT();
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 1000,
    });
    return res.status(200).json({
      success: true,
      message: `${user.name} login successfully`,
      user: {
        name: user.name,
        emaill: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

const userLogout = async (_req, res, next) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });
    return res.status(200).json({
      success: true,
      message: "logut successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  userRegistration,
  userLogin,
  userLogout,
};
