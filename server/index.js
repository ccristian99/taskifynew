const express = require("express");
const path = require("path");
const fs = require("fs");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const cors = require("cors");
const cookieParser = require("cookie-parser");
const routes = require("./routes/routes.js");
const { connectDB } = require("./config/database");


const app = express();
const isVercel = Boolean(process.env.VERCEL);
const FRONTEND_ORIGIN = process.env.FRONTEND_URL || "http://localhost:5173";
const distPath = path.join(__dirname, "..", "dist");
const serveFrontend =
  !isVercel && fs.existsSync(path.join(distPath, "index.html"));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  cors({
    origin: isVercel ? true : [FRONTEND_ORIGIN, "http://localhost:5173"],
    credentials: true,
  })
);

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.use(async (req, res, next) => {
  if (!req.path.startsWith("/api")) return next();
  try {
    await connectDB();
    next();
  } catch (error) {
    res.status(503).json({ message: "Base de datos no disponible" });
  }
});

app.use("/api", routes);

if (serveFrontend) {
  app.use(express.static(distPath));
  app.use((req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    if (req.path.startsWith("/api")) return next();
    res.sendFile(path.join(distPath, "index.html"));
  });
} else if (!isVercel) {
  app.get("/", (_req, res) => res.send("Taskify API is running"));
}

if (require.main === module && !isVercel) {
  const PORT = process.env.PORT || 8080;

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
