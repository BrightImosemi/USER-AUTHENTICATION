const express = require("express");
const router = express.Router();

const auth = require("../middlewares/auth");
const upload = require("../middlewares/multer");

const {
  getAllUsers,
  getOneUser,
  updateUser,
  deleteUser,
  uploadProfilePicture,
} = require("../controllers/userController");

// USER ENDPOINTS
router.get("/", auth, getAllUsers);
router.get("/profile", auth, getOneUser);
router.patch("/profile", auth, updateUser);
router.delete("/profile", auth, deleteUser);
router.post(
  "/profile-picture",
  auth,
  upload.single("profilePicture"),
  uploadProfilePicture,
);

module.exports = router;
