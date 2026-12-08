const express = require("express");
const router = express.Router();
const {
  userRegistration,
  userLogin,
  userLogout,
  getUserProfile,
  updateUserProfile,
} = require("../controllers/user");
const { authMiddleware } = require("../middlewares/authMiddleware");

router.post("/signup", userRegistration);
router.post("/login", userLogin);
router.post("/logout", userLogout);
router.get("/profile", authMiddleware, getUserProfile);
router.patch("/profile", authMiddleware, updateUserProfile);

module.exports = router;
