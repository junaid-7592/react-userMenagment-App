const User = require("../models/User");
const bcrypt = require("bcryptjs");

exports.getUsers = async (req, res) => {
  const users = await User.find().select("-password");
  res.json(users);
};

exports.deleteUser = async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: "User deleted" });
};


exports.updateUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (name && !/[a-zA-Z]/.test(name)) {
      return res.status(400).json({ message: "Invalid name. It must contain at least some alphabetic characters." });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if the new email is already taken by a DIFFERENT user
    if (email && email !== user.email) {
      const emailExists = await User.findOne({ email, _id: { $ne: req.params.id } });
      if (emailExists) {
        return res.status(400).json({ message: "Email is already taken by another user", code: "EMAIL_TAKEN" });
      }
    }

    user.name  = name  || user.name;
    user.email = email || user.email;
    user.role  = role  || user.role;

    if (password) {
      user.password = await bcrypt.hash(password, 10);
    }

    if (req.file) {
      user.profileImage = req.file.filename;
    }

    await user.save(); //dg apdate

    res.json({ message: "User updated successfully", user });
  } catch (error) {
    console.error(error);
    // Mongoose duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({ message: "Email is already taken by another user", code: "EMAIL_TAKEN" });
    }
    res.status(500).json({ message: "Server Error" });
  }
};

exports.searchUsers = async (req, res) => {
  const search = req.query.search || "";

  const users = await User.find({
    $or: [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } }
    ]
  }).select("-password");

  res.json(users);
};

exports.createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check email uniqueness
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Email is already taken", code: "EMAIL_TAKEN" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashed,
      role,
      profileImage: req.file ? req.file.filename : null
    });

    res.status(201).json(user);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Email is already taken", code: "EMAIL_TAKEN" });
    }
    res.status(500).json({ message: "Server Error" });
  }
};