const { userModel } = require("../model");
const bcrypt = require("bcrypt");

exports.signUp = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    // saving the tolowercase and Trim in a variable.
    const changeToLowercase = email.toLowercase().trim();

    const findUser = await userModel.findOne({ email: changeToLowercase });

    if (findUser) {
      return res.status(409).json({
        message: `user already exist`,
      });
    }
    // hashing my delicate password
    const hashedPassword = await hash(password, 10);

    // remapping the following:  the password & email
    const data = {
      fullName,
      email: changeToLowercase,
      password: hashedPassword,
    };

    const createUser = await userModel.create(data);
    res.status(201).json({
      message: `User created successfully`,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
