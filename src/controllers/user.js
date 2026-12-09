const bcrypt = require("bcrypt");
const User = require("../models/user");
const {
  isValidUserData,
  isValidLogin,
  isValidUserFieldsToUpdate,
  isValidUserName,
  isValidUserPhone,
} = require("../utils/validation");

const userRegistration = async (req, res, next) => {
  try {
    const { name, email, phone, password } = req.body;
    const isValidData = isValidUserData(name, email, phone, password);
    if (!isValidData) {
      return res.status(400).json({
        success: false,
        message: "send a valid user data",
      });
    }
    const normalizedEmail = email.trim().toLowerCase();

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
      email: normalizedEmail,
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

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail }).select(
      "+password",
    );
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
        email: user.email,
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
      message: "Logut successfully",
    });
  } catch (error) {
    next(error);
  }
};

const getUserProfile = async (req, res, next) => {
  try {
    const userId = req.user_id;
    const user = await User.findById({ _id: userId }).select(
      "name phone email address role",
    );
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "No user found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "User profile fetched successfully",
      user,
    });
  } catch (error) {
    next(error);
  }
};

const updateUserProfile = async (req, res, next) => {
  try {
    const userId = req.user_id;
    const isValidFields = isValidUserFieldsToUpdate(req.body);
    if (!isValidFields) {
      return res.status(400).json({
        success: false,
        message: "Unsupported fields provided",
      });
    }
    const { name, phone } = req.body;
    const updatedField = {};
    if (name !== undefined) {
      if (!isValidUserName(name)) {
        return res.status(400).json({
          success: false,
          message: "Invalid name",
        });
      }
      updatedField.name = name;
    }
    if (phone !== undefined) {
      if (!isValidUserPhone(phone)) {
        return res.status(400).json({
          success: false,
          message: "Invalid phone number",
        });
      }
      updatedField.phone = phone;
    }
    const user = await User.findByIdAndUpdate({ _id: userId }, updatedField, {
      new: true,
      runValidators: true,
    }).select("name phone email address role");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "No user found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "User profile updated successfully",
      user,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  userRegistration,
  userLogin,
  userLogout,
  getUserProfile,
  updateUserProfile,
};
