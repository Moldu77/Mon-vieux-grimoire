const { path } = require("../app");
const book = require("../models/book");
const Book = require("../models/book");
const fs = require("fs");
const path = require("path");

exports.createBook = (req, res, next) => {
  const bookObject = JSON.parse(req.body.book);
  if (!Number(bookObject.year)) {
    fs.unlink(path.join("images", req.file.filename), () => {
      res
        .status(400)
        .json({ message: "Le champ Year ne doit comporter que des chiffres." });
    });

    return;
  }
  delete bookObject._id;
  delete bookObject._userId;
  const book = new Book({
    ...bookObject,
    userId: req.auth.userId,
    imageUrl: `${req.protocol}://${req.get("host")}/images/${req.file.filename}`,
    averageRating: 0,
    ratings: [],
  });

  book
    .save()
    .then(() => {
      res.status(201).json({ message: "Livre enregistré !" });
    })
    .catch((error) => {
      res.status(400).json({ error });
    });
};

exports.getOneBook = (req, res, next) => {
  Book.findOne({
    _id: req.params.id,
  })
    .then((book) => {
      res.status(200).json(book);
    })
    .catch((error) => {
      res.status(404).json({
        error: error,
      });
    });
};

exports.getAllBooks = (req, res, next) => {
  Book.find()
    .then((books) => {
      res.status(200).json(books);
    })
    .catch((error) => {
      res.status(400).json({
        error: error,
      });
    });
};

function findBook(req, res, action) {
  Book.findOne({ _id: req.params.id })
    .then((book) => {
      if (!book) {
        res.status(404).json({ message: "Le livre n'existe pas" });
      } else if (book.userId != req.auth.userId) {
        res.status(403).json({ message: "unauthorized request" });
      } else {
        action(book);
      }
    })
    .catch((error) => {
      res.status(400).json({ error });
    });
}

exports.modifyBook = (req, res) => {
  const bookObject = req.file
    ? {
        ...JSON.parse(req.body.book),
        imageUrl: `${req.protocol}://${req.get("host")}/images/${req.file.filename}`,
      }
    : { ...req.body };
  function updateBook() {
    if (!Number(bookObject.year)) {
      if (req.file) {
        fs.unlink(path.join("images", req.file.filename), () => {
          res.status(400).json({
            message: "Le champ Year ne doit comporter que des chiffres.",
          });
        });
      } else {
        res.status(400).json({
          message: "Le champ Year ne doit comporter que des chiffres.",
        });
      }
      return;
    }
    Book.updateOne(
      { _id: req.params.id },
      { ...bookObject, _id: req.params.id },
    )
      .then(() => res.status(200).json({ message: "Livre modifié!" }))
      .catch((error) => res.status(400).json({ error }));
  }

  delete bookObject._userId;
  findBook(req, res, (book) => {
    if (req.file) {
      const filename = book.imageUrl.split("/images/")[1];
      fs.unlink(`images/${filename}`, () => {
        updateBook();
      });
    } else {
      updateBook();
    }
  });
};

exports.deleteBook = (req, res) => {
  findBook(req, res, (book) => {
    const filename = book.imageUrl.split("/images/")[1];
    fs.unlink(`images/${filename}`, () => {
      Book.deleteOne({ _id: req.params.id })
        .then(() => {
          res.status(200).json({ message: "Livre supprimé !" });
        })
        .catch((error) => res.status(400).json({ error }));
    });
  });
};
