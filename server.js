// server.js
const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const { sequelize, User } = require("./models");

const authRoutes = require("./routes/auth");
const docRoutes = require("./routes/documents");
const incidentRoutes = require("./routes/incidents");
const announcementRoutes = require("./routes/announcements");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// serve uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// routes
app.use("/api/auth", authRoutes);
app.use("/api/documents", docRoutes);
app.use("/api/incidents", incidentRoutes);
app.use("/api/announcements", announcementRoutes);

const PORT = process.env.PORT || 4000;

function startServer(port) {
  const server = app
    .listen(port, () =>
      console.log(`Server running on port ${port}`)
    )
    .on("error", (err) => {
      if (err.code === "EADDRINUSE") {
        console.log(`Port ${port} in use. Trying ${port + 1}...`);
        startServer(port + 1);
      } else {
        console.error("Server error:", err);
      }
    });
}

(async () => {
  try {
    await sequelize.authenticate();
    console.log("DB connected");

    await sequelize.sync({ alter: true });
    console.log("Models synced");

    startServer(PORT);
  } catch (err) {
    console.error("Unable to start server:", err);
  }
})();
