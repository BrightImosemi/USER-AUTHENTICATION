const express = require("express");
const router = express.Router();

const {
  signUp,
  login,
  verifyEmail,
  forgotPassword,
  resetPassword,
} = require("../controllers/authController");

const createUserValidation = require("../middlewares/userValidation");

// AUTH ENDPOINTS
router.post("/signup", createUserValidation, signUp);
router.post("/login", login);
router.post("/verify-email", verifyEmail);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

module.exports = router;
