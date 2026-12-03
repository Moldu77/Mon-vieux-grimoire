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
    /*  
    .resize({
     width: 800,
     height: 600,
     fit: sharp.fit.inside,
     withoutEnlargement: true,
     }) // Resize the image to a width of 800px while maintaining aspect ratio
    */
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
