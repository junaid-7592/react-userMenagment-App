const User = require("../models/User");

exports.getProfile = async (req, res) => {
  res.json(req.user);
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;
    
    if (name) {
      if (!/[a-zA-Z]/.test(name)) {
        return res.status(400).json({ message: "Invalid name. It must contain at least some alphabetic characters." });
      }
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check email uniqueness (only if email is being changed)
    if (email && email !== user.email) {
      const emailExists = await User.findOne({ email, _id: { $ne: req.user._id } });
      if (emailExists) {
        return res.status(400).json({ message: "Email is already in use by another account", code: "EMAIL_TAKEN" });
      }
    }

    user.name  = name  || user.name;
    user.email = email || user.email;

    await user.save();

    res.json({ message: "Profile updated successfully", user });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Email is already in use by another account", code: "EMAIL_TAKEN" });
    }
    res.status(500).json({ message: error.message || "Profile update failed" });
  }
};

exports.uploadProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No image file provided" });
    }

    const user = await User.findById(req.user._id);

    user.profileImage = req.file.filename;

    await user.save();

    res.json({
      message: "Profile image updated successfully",
      profileImage: user.profileImage
    });
  } catch (error) {
    res.status(500).json({ message: error.message || "Image upload failed" });
  }
};