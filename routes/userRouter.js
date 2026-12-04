const express = require("express");
const router = express.Router();

const auth = require("../middlewares/auth");

const {
  getAllUsers,
  getOneUser,
  updateUser,
  deleteUser,
} = require("../controllers/userController");

// USER ENDPOINTS
router.get("/", auth, getAllUsers);
router.get("/profile", auth, getOneUser);
router.patch("/profile", auth, updateUser);
router.delete("/profile", auth, deleteUser);

module.exports = router;
