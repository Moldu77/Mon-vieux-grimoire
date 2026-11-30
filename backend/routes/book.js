const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");
const multer = require("../middleware/multer-config");
const sharp = require("../middleware/sharp-config");

const bookControllers = require("../controllers/book");

router.get("/", bookControllers.getAllBooks);
router.get("/bestrating", bookControllers.bookBestRating);
router.get("/:id", bookControllers.getOneBook);
router.post("/", auth, multer, sharp, bookControllers.createBook);
router.put("/:id", auth, multer, sharp, bookControllers.modifyBook);
router.delete("/:id", auth, bookControllers.deleteBook);
router.post("/:id/rating", auth, bookControllers.rateBooks);

module.exports = router;
