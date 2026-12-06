require("dotenv").config();

const mongoose = require("mongoose");

const express = require("express");

const userRoutes = require("./routes/user");
const bookRoutes = require("./routes/book");
const path = require("path");
const fs = require("fs");
fs.mkdirSync(path.join(__dirname, "images"), { recursive: true });

const app = express();

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("Connexion à MongoDB réussie !"))
  .catch((error) =>
    console.error("Connexion à MongoDB échouée :", error.message),
  );

app.use(express.json());

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content, Accept, Content-Type, Authorization",
  );
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, DELETE, PATCH, OPTIONS",
  );
  next();
});

app.use("/api/auth", userRoutes);
app.use("/api/books", bookRoutes);
app.use("/images", express.static(path.join(__dirname, "images")));

module.exports = app;
