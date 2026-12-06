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
      if (!book) {
        return res.status(404).json({ message: "Le livre n'existe pas" });
      }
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

  // 1. On vérifie l'année AVANT 
  if (!Number(bookObject.year)) {
    const message = "Le champ Année ne doit comporter que des chiffres.";
    if (req.file) {
      return fs.unlink(path.join("images", req.file.filename), () =>
        res.status(400).json({ message }),
      );
    }
    return res.status(400).json({ message });
  }

  delete bookObject._userId;

  // 2. Seulement si tout est valide : on cherche le livre, on supprime l'ancienne image et on met à jour
  findBook(req, res, (book) => {
    const update = () =>
      Book.updateOne(
        { _id: req.params.id },
        { ...bookObject, _id: req.params.id },
      )
        .then(() => res.status(200).json({ message: "Livre modifié!" }))
        .catch((error) => res.status(400).json({ error }));

    if (req.file) {
      const filename = book.imageUrl.split("/images/")[1];
      fs.unlink(`images/${filename}`, update);
    } else {
      update();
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

///****************************************************************///NOTATIONS ///****************************************************************///

exports.rateBooks = (req, res, next) => {
  Book.findOne({
    _id: req.params.id,
  })
    .then((book) => {
      if (!book) {
        res.status(404).json({ message: "Le livre n'existe pas" });
        return;
      }
      const alreadyRated = book.ratings.some((rating) => {
        return req.auth.userId === rating.userId;
      });

      if (alreadyRated) {
        res.status(400).json({ message: "Vous avez déjà noté ce livre !" });
        return;
      }
      if (req.body.rating < 0 || req.body.rating > 5) {
        res.status(400).json({
          message: " la note doit etre comprise entre 0 et 5 inclus ",
        });
        return;
      }
      book.ratings.push({ userId: req.auth.userId, grade: req.body.rating });
      //   calcul de la moyenne    //
      const sum = book.ratings.reduce(
        (total, rating) => total + rating.grade,
        0,
      );
      const averageratingCalcul = sum / book.ratings.length;
      book.averageRating = Math.round(averageratingCalcul);
      book
        .save()
        .then(() => res.status(200).json(book))
        .catch((error) => res.status(400).json({ error }));
    })
    .catch((error) => res.status(400).json({ error }));
};

exports.bookBestRating = (req, res, next) => {
  Book.find()
    .sort({ averageRating: -1 })
    .limit(3)
    .then((books) => res.status(200).json(books))
    .catch((error) => res.status(400).json({ error }));
};
