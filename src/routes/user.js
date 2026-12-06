const express = require("express");
const router = express.Router();
const {
  userRegistration,
  userLogin,
  userLogout,
} = require("../controllers/user");

router.post("/signup", userRegistration);
router.get("/login", userLogin);
router.get("/logout", userLogout);

module.exports = router;
