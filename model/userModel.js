const mongoose = require("mongoose");

const userSchema = mongoose.Schema(
  {
    // SEPARATING SECTION FOR EASY ACCESS/UNDERSTANDING

    // 1.registration
    fullName: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,

      //   Enforcing my model to help me convert email to lowercase and also trim whitespaces automatically for me rather than doing them in my controller.
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },

    //   2. OTP Section

    otp: {
      type: String,
    },
    otpExpires: {
      type: Date,
    },
    passwordResetOtp: {
      type: String,
    },
    passwordResetOtpExpires: {
      type: Date,
    },

    // 3. Profile picture
    profilePicture: {
      type: String,
    },
    profilePicturePublicId: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
);

exports.userModel = mongoose.model("Users", userSchema);
