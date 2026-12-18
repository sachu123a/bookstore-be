
const userModel = require("../models/userModels");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// REGISTER
exports.register = async (req, res) => {
  try {
    const { userName, email, password } = req.body;

    const existingUser = await userModel.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        message: "User with this email exists"
      });
    }

    const hashedPSWD = await bcrypt.hash(password, 12);

    const newUser = new userModel({
      userName,
      password: hashedPSWD,
      email
    });

    await newUser.save();

    return res.status(201).json({
      message: "Registration successful",
      newUser
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Something went wrong in server"
    });
  }
};


// LOGIN
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const existingUser = await userModel.findOne({ email });

    if (!existingUser) {
      return res.status(401).json({
        message: "User with this email is not registered"
      });
    }

    const isPswdMatch = await bcrypt.compare(
      password,
      existingUser.password
    );

    if (!isPswdMatch) {
      return res.status(401).json({
        message: "Invalid password"
      });
    }

    const payload = {
      userName: existingUser.userName,
      email: existingUser.email,
      userType: existingUser.userType
    };

    const token = jwt.sign(
      payload,
      process.env.jwtSecret,
      { expiresIn: "1d" }
    );

    const user = {
      userType: existingUser.userType,
      profilePic: existingUser.profilePic,
      userName: existingUser.userName,
      bio: existingUser.bio
    };

    return res.status(200).json({
      message: "Login Successful",
      token,
      user
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Something went wrong in server"
    });
  }
};


// GOOGLE LOGIN
exports.googleLogin = async (req, res) => {
  try {
    const { email, userName, profilePic } = req.body;

    let existingUser = await userModel.findOne({ email });

    if (existingUser) {

      // Existing user login
      const payload = {
        userName: existingUser.userName,
        email: existingUser.email,
        userType: existingUser.userType
      };

      const token = jwt.sign(
        payload,
        process.env.jwtSecret,
        { expiresIn: "1d" }
      );

      const user = {
        userType: existingUser.userType,
        profilePic: existingUser.profilePic,
        userName: existingUser.userName,
        bio: existingUser.bio
      };

      return res.status(200).json({
        message: "Login Successful",
        token,
        user
      });

    } else {

      // New Google user registration
      const newUser = new userModel({
        email,
        userName,
        profilePic,
        password: await bcrypt.hash(
          require("crypto").randomBytes(32).toString("hex"),
          12
        )
      });

      await newUser.save();

      const payload = {
        userName: newUser.userName,
        email: newUser.email,
        userType: newUser.userType
      };

      const token = jwt.sign(
        payload,
        process.env.jwtSecret,
        { expiresIn: "1d" }
      );

      const user = {
        userType: newUser.userType,
        profilePic: newUser.profilePic,
        userName: newUser.userName,
        bio: newUser.bio
      };

      return res.status(200).json({
        message: "Google Login Successful",
        token,
        user
      });
    }

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Something went wrong in server"
    });
  }
};
