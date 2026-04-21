const express = require("express");
const router = express.Router();
const multer = require("multer");
const protect = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
  getProfile,
  updateProfile,
  uploadProfileImage
} = require("../controllers/userController");

// ── Helper: wrap multer so its errors become clean JSON responses ────────────
const uploadSingle = (fieldName) => (req, res, next) => {
  upload.single(fieldName)(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      // Multer built-in errors (file too large, etc.)
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ message: "File is too large. Maximum allowed size is 5 MB." });
      }
      return res.status(400).json({ message: err.message });
    }
    if (err) {
      // Custom fileFilter error (wrong type, wrong extension)
      return res.status(400).json({ message: err.message });
    }
    next();
  });
};

router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);
router.put("/profile/upload", protect, uploadSingle("profileImage"), uploadProfileImage);

module.exports = router;