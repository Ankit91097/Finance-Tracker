const User = require("../models/user.model");
const { uploadImage, deleteImage } = require("../services/imageUpload.service");
const { hashPassword, comparePassword } = require("../utils/hashPassword");
const { generateAccessToken } = require("../utils/jwtToken");

exports.registerUser = async (req, res) => {
  try {
    const { fullName, email, password, username } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({ message: "Full name, email and password are required" });
    }

    const userAlreadyExist = await User.findOne({
      $or: [{ email }, { username }],
    });
    if (userAlreadyExist) {
      return res.status(400).json({ message: "User already exists" });
    }
    let profilePictureData = { url: "", fileId: "" };
    if (req.file) {
      const file = req.file.buffer;
      const result = await uploadImage(
        file,
        Date.now() + "-" + req.file.originalname,
      );
      if (!result) {
        return res.status(400).json({ message: "Image upload failed" });
      }
      profilePictureData = { url: result.url, fileId: result.fileId };
    }
    const passwordHash = await hashPassword(password);
    const user = await User.create({
      fullName,
      email,
      password: passwordHash,
      username: username || "",
      profilePicture: profilePictureData,
    });

    const token = generateAccessToken(user._id);

    res.cookie("token", token);

    return res.status(201).json({
      message: "User registered successfully",
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        username: user.username,
        profilePicture: {
          url: user.profilePicture.url,
          fileId: user.profilePicture.fileId,
        },
      },
    });
  } catch (error) {
    console.log("Register controller error ", error);
    return res.status(500).json({ message: "Internal server error", error });
  }
};

exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const passwordMatch = await comparePassword(password, user.password);
    if (!passwordMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    const token = generateAccessToken(user._id);

    res.cookie("token", token);

    return res.status(200).json({
      message: "User logged in successfully",
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        username: user.username,
        profilePicture: {
          url: user.profilePicture.url,
          fileId: user.profilePicture.fileId,
        },
      },
    });
  } catch (error) {
    console.log("Login controller error ", error);
    return res.status(500).json({ message: "Internal server error", error });
  }
};

exports.logoutUser = async (req, res) => {
  try {
    res.clearCookie("token");

    return res.status(200).json({ message: "User logged out successfully" });
  } catch (error) {
    console.log("Logout controller error ", error);
    return res.status(500).json({ message: "Internal server error", error });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { password, confirmPassword } = req.body;
    if (!password) {
      return res.status(400).json({ message: "Password is required" });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Password does not match" });
    }
    const passwordHash = await hashPassword(password);
    const updatedUser = await User.findByIdAndUpdate(
      { _id: req.user.id },
      { password: passwordHash },
      { new: true },
    );
    if (!updatedUser) {
      return res.status(400).json({ message: "User not found" });
    }
    return res.status(200).json({
      message: "Password reset successfully",
      user: {
        _id: updatedUser._id,
        fullName: updatedUser.fullName,
        email: updatedUser.email,
        username: updatedUser.username,
        profilePicture: {
          url: updatedUser.profilePicture.url,
          fileId: updatedUser.profilePicture.fileId,
        },
      },
    });
  } catch (error) {
    console.log("Reset password controller error ", error);
    return res.status(500).json({ message: "Internal server error", error });
  }
};

exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById({ _id: req.user.id });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }
    return res.status(200).json({
      message: "User found successfully",
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        username: user.username,
        profilePicture: {
          url: user.profilePicture.url,
          fileId: user.profilePicture.fileId,
        },
      },
    });
  } catch (error) {
    console.log("Current user error ", error);
    return res.status(500).json({ message: "Internal server error", error });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { fullName, email, username } = req.body;
    if (email) {
      return res.status(400).json({ message: "Email cannot be changed" });
    }
    if (!fullName) {
      return res.status(400).json({ message: "Full name is required" });
    }
    const existingUser = await User.findById({ _id: req.user.id });
    if (!existingUser) {
      return res.status(404).json({ message: "User not found" });
    }

    if (existingUser.username !== username) {
      const usernameExist = await User.findOne({ username });
      if (usernameExist) {
        return res.status(400).json({ message: "Username already exists" });
      }
    }

    let fileId = existingUser.profilePicture.fileId;
    let url = existingUser.profilePicture.url;
    if (req.file) {
      // Only delete old image if one exists
      if (fileId) {
        try { await deleteImage(fileId); } catch (_) { /* ignore delete errors */ }
      }
      const file = req.file.buffer;
      const result = await uploadImage(
        file,
        Date.now() + "-" + req.file.originalname,
      );
      if (!result) {
        return res.status(400).json({ message: "Image upload failed" });
      }
      fileId = result.fileId;
      url = result.url;
    }

    const updateData = { fullName, profilePicture: { fileId, url } };
    if (username !== undefined) updateData.username = username;

    const updatedUser = await User.findByIdAndUpdate(
      { _id: req.user.id },
      updateData,
      { new: true },
    );
    if (!updatedUser) {
      return res.status(400).json({ message: "User not found" });
    }
    return res.status(200).json({
      message: "Profile updated successfully",
      user: {
        _id: updatedUser._id,
        fullName: updatedUser.fullName,
        email: updatedUser.email,
        username: updatedUser.username,
        profilePicture: {
          url: updatedUser.profilePicture.url,
          fileId: updatedUser.profilePicture.fileId,
        },
      },
    });
  } catch (error) {
    console.log("Update profile error ", error);
    return res.status(500).json({ message: "Internal server error", error });
  }
};
