const { userModel } = require("../model");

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
    res.status(500).json({
      message: error.message,
    });
  }
};

// GET ONE USER
exports.getOneUser = async (req, res) => {
  try {
    const user = await userModel
      .findById(req.user.id)
      .select("-password -otp -passwordResetOtp");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      message: "User retrieved successfully",
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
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
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      message: "User updated successfully",
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// DELETE USER
exports.deleteUser = async (req, res) => {
  try {
    const user = await userModel.findByIdAndDelete(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      message: "User deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
