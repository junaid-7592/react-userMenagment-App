const express = require("express");
const router = express.Router();
const { register, login, refresh, logoutCookie } = require("../controllers/authController");

router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refresh);
router.post("/logout", logoutCookie);

module.exports = router;