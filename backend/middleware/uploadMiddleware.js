const multer = require("multer");
const path   = require("path");

// ── Explicit whitelist of allowed MIME types ────────────────────────────────
// PNG, JPEG, GIF, WebP are the only accepted image formats.
// PDF, DOC, ZIP, SVG, BMP, TIFF, ICO, MP4, etc. are ALL rejected.
const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/gif",
  "image/webp"
];

// Cross-check: allowed file extensions (guards against spoofed MIME types)
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".gif", ".webp"];

// Maximum file size: 5 MB
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

// ── Storage ─────────────────────────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    // Sanitize: keep only the extension, prepend timestamp
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, Date.now() + ext);
  }
});

// ── File filter (runs before the file is written to disk) ───────────────────
const fileFilter = (req, file, cb) => {
  const mimeType = file.mimetype.toLowerCase();
  const ext      = path.extname(file.originalname).toLowerCase();

  const mimeAllowed = ALLOWED_MIME_TYPES.includes(mimeType);
  const extAllowed  = ALLOWED_EXTENSIONS.includes(ext);

  if (mimeAllowed && extAllowed) {
    cb(null, true);  // Accept
  } else {
    // Reject — multer will attach this error to req
    cb(
      new Error(
        `Invalid file type "${file.originalname}". Only JPEG, PNG, GIF, and WebP images are allowed. ` +
        `Files such as PDFs, documents, videos, or other formats are not permitted.`
      ),
      false
    );
  }
};

// ── Multer instance ──────────────────────────────────────────────────────────
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_SIZE_BYTES   // 5 MB hard limit enforced by multer
  }
});

module.exports = upload;