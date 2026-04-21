const express = require("express");
const router  = express.Router();
const multer  = require("multer");
const protect   = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");
const upload    = require("../middleware/uploadMiddleware");

const {
  getUsers,
  deleteUser,
  updateUser,
  searchUsers,
  createUser
} = require("../controllers/adminController");

// ── Helper: wrap multer so its errors become clean JSON responses ────────────
const uploadSingle = (fieldName) => (req, res, next) => {
  upload.single(fieldName)(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ message: "File is too large. Maximum allowed size is 5 MB." });
      }
      return res.status(400).json({ message: err.message });
    }
    if (err) {
      // Custom fileFilter error (wrong MIME type / wrong extension)
      return res.status(400).json({ message: err.message });
    }
    next();
  });
};

router.get("/users",  protect, adminOnly, getUsers);
router.get("/search", protect, adminOnly, searchUsers);
router.post("/users", protect, adminOnly, uploadSingle("profileImage"), createUser);
router.put(
  "/users/:id",
  protect,
  adminOnly,
  uploadSingle("profileImage"),
  updateUser
);
router.delete("/users/:id", protect, adminOnly, deleteUser);

module.exports = router;