const { userModel } = require("../model");
const bcrypt = require("bcrypt");
const sendEmail = require("../utils/email");
const otpGenerator = require("otp-generator");
const jwt = require("jsonwebtoken");

// 1. SIGN UP
exports.signUp = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    // saving the tolowercase and Trim in a variable.
    const changeToLowercase = email.toLowerCase().trim();

    const findUser = await userModel.findOne({
      email: changeToLowercase,
    });

    if (findUser) {
      return res.status(409).json({
        message: "User already exists",
      });
    }

    // hashing my delicate password
    const saltedRounds = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, saltedRounds);

    // generating 6 digit OTP
    const otp = otpGenerator.generate(6, {
      lowerCaseAlphabets: false,
      upperCaseAlphabets: false,
      specialChars: false,
      digits: true,
    });

    const data = {
      fullName,
      email: changeToLowercase,
      password: hashedPassword,
      otp,
      otpExpires: new Date(Date.now() + 5 * 60 * 1000),
    };

    const newUser = await userModel.create(data);

    const emailContent = {
      name: newUser.fullName,
      email: newUser.email,
      subject: "Email Verification",
      htmlContent: `<p>Hello ${newUser.fullName},</p><p>Your verification OTP is ${otp}. It expires in 5 minutes.</p>`,
    };

    await sendEmail(emailContent);

    return res.status(201).json({
      message: "User created successfully. Check your email for OTP.",
      data: {
        id: newUser._id,
        fullName: newUser.fullName,
        email: newUser.email,
        isEmailVerified: newUser.isEmailVerified,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email already exists",
      });
    }

    return res.status(500).json({
      message: error.message,
    });
  }
};

// 2. LOGIN
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await userModel.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    if (!user.isEmailVerified) {
      return res.status(403).json({
        message: "Please verify your email first",
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
      },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "30 minutes" },
    );

    return res.status(200).json({
      message: "Login successful",
      data: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
      },
      token,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

// 3. VERIFY EMAIL
exports.verifyEmail = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await userModel.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (!user.otp || user.otp !== otp) {
      return res.status(400).json({
        message: "Invalid OTP",
      });
    }

    if (!user.otpExpires || user.otpExpires < new Date()) {
      return res.status(400).json({
        message: "OTP has expired",
      });
    }

    user.isEmailVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;

    await user.save();

    return res.status(200).json({
      message: "Email verified successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

// 4. FORGOT PASSWORD
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await userModel.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!user) {
      return res.status(200).json({
        message: "If the account exists, a reset OTP will be sent",
      });
    }

    const otp = otpGenerator.generate(6, {
      upperCaseAlphabets: false,
      lowerCaseAlphabets: false,
      specialChars: false,
      digits: true,
    });

    user.passwordResetOtp = otp;
    user.passwordResetOtpExpires = new Date(Date.now() + 5 * 60 * 1000);

    const emailContent = {
      subject: "Password Reset",
      email: user.email,
      name: user.fullName,
      htmlContent: `<p>Hello ${user.fullName},</p><p>Your password reset OTP is ${otp}. It expires in 5 minutes.</p>`,
    };

    await sendEmail(emailContent);
    await user.save();

    return res.status(200).json({
      message: "If the account exists, a reset OTP will be sent",
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

// 5. RESET PASSWORD
exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword, confirmPassword } = req.body;

    const user = await userModel.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (
      !user.passwordResetOtp ||
      user.passwordResetOtp !== otp ||
      !user.passwordResetOtpExpires ||
      user.passwordResetOtpExpires < new Date()
    ) {
      return res.status(400).json({
        message: "Invalid or expired OTP",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: "Confirm password does not match",
      });
    }

    const saltedRounds = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(newPassword, saltedRounds);

    user.password = hashedPassword;
    user.passwordResetOtp = undefined;
    user.passwordResetOtpExpires = undefined;

    await user.save();

    return res.status(200).json({
      message: "Password reset successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};
