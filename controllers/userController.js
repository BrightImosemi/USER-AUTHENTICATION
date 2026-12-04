const { userModel } = require("../model");
const cloudinary = require("../config/cloudinary");
const fs = require("fs");

// GET ALL USERS
exports.getAllUsers = async (req, res) => {
  try {
    const users = await userModel
      .find()
      .select("-password -otp -passwordResetOtp");

    res.status(200).json({
      message: "Users retrieved successfully",
      data: users,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET ONE USER
exports.getOneUser = async (req, res) => {
  try {
    const user = await userModel
      .findById(req.user.id)
      .select("-password -otp -passwordResetOtp");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "User retrieved successfully",
      data: user,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE USER
exports.updateUser = async (req, res) => {
  try {
    const { fullName } = req.body;

    const user = await userModel
      .findByIdAndUpdate(
        req.user.id,
        { fullName },
        { new: true, runValidators: true },
      )
      .select("-password -otp -passwordResetOtp");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "User updated successfully",
      data: user,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE USER
exports.deleteUser = async (req, res) => {
  try {
    const user = await userModel.findByIdAndDelete(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "User deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPLOAD PROFILE PICTURE
exports.uploadProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please upload an image",
      });
    }

    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: "user_profiles",
    });

    await userModel.findByIdAndUpdate(req.user.id, {
      profilePicture: result.secure_url,
      profilePicturePublicId: result.public_id,
    });

    fs.unlinkSync(req.file.path);

    res.status(200).json({
      message: "Profile picture uploaded successfully",
      profilePicture: result.secure_url,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
