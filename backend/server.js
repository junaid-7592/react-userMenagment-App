require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const connectDB = require("./config/db");

const app = express();

connectDB();

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true   // Allow cookies to be sent cross-origin
}));

app.use(express.json());
app.use(cookieParser()); // Parse cookies so refresh token is accessible

app.use("/api/auth",  require("./routes/authRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.listen(process.env.PORT || 5000, () => {
  console.log("Server running on http://localhost:5000");
});