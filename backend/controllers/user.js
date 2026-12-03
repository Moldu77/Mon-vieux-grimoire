const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const User = require("../models/user");
const PasswordValidator = require("password-validator");
const emailValidator = require("email-validator");

const customMessagePassword = {
  min: "Votre mot de passe doit comporter au moins 6 caractères",
  uppercase: "Votre mot de passe doit comporter au moins une majuscule ",
  digits: "Votre mot de passe doit comporter au moins deux chiffres",
  max: "50 caractères maximum",
  lowercase: "Votre mot de passe doit comporter au moins une minuscule",
  spaces: "Votre mot de passe ne doit pas contenir d'espace",
  oneOf: "Ce mot de passe est trop courant, choisissez-en un autre",
};
const passwordSchema = new PasswordValidator()
  .is()
  .min(6) // Minimum length 6
  .is()
  .max(50) // Maximum length 50
  .has()
  .uppercase(1) // Must have uppercase letters
  .has()
  .lowercase() // Must have lowercase letters
  .has()
  .digits(2) // Must have at least 2 digits
  .has()
  .not()
  .spaces() // Should not have spaces
  .is()
  .not()
  .oneOf(["Passw0rd", "Password123"]);

exports.signup = (req, res) => {
  // validation du mot de passe via password-validator//
  const errors = passwordSchema.validate(req.body.password, { list: true });
  if (errors.length > 0) {
    const message = errors.map((error) => {
      return customMessagePassword[error];
    });
    res.status(400).json(message);
    return;
  }

  // validation de l'email via email-validator//
  const validEmail = emailValidator.validate(req.body.email);
  if (!validEmail) {
    res.status(400).json({ message: "l'email est erroné" });
    return;
  }

  bcrypt
    .hash(req.body.password, 10)
    .then((hash) => {
      const user = new User({
        email: req.body.email,
        password: hash,
      });
      user
        .save()
        .then(() => res.status(201).json({ message: "Utilisateur créé!" }))
        .catch((error) => res.status(400).json({ error }));
    })
    .catch((error) => res.status(500).json({ error }));
};

exports.login = (req, res) => {
  User.findOne({ email: req.body.email })
    .then((user) => {
      if (!user) {
        return res
          .status(401)
          .json({ message: "Paire login/mot de passe incorrecte" });
      }
      bcrypt
        .compare(req.body.password, user.password)
        .then((valid) => {
          if (!valid) {
            return res
              .status(401)
              .json({ message: "Paire login/mot de passe incorrecte" });
          }
          res.status(200).json({
            userId: user._id,
            token: jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
              expiresIn: "24h",
            }),
          });
        })
        .catch((error) => res.status(500).json({ error }));
    })
    .catch((error) => res.status(500).json({ error }));
};
