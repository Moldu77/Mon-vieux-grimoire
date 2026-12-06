const sharp = require("sharp");

const path = require("path");

const fs = require("fs");

module.exports = (req, res, next) => {
  if (!req.file) {
    return next();
  }
  const originalPath = req.file.path;
  const newFileName = path.parse(req.file.filename).name + ".webp";
  sharp(originalPath)
    .webp({ quality: 80 })
    .toFile(path.join("images", newFileName))
    .then(() => {
      fs.unlink(originalPath, (err) => {
        req.file.filename = newFileName;
        err ? next(err) : next();
      });
    })
    .catch((error) => {
      next(error);
    });
};
