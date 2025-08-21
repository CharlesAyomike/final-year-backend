const express = require("express");

const router = express.Router();

const { createUser, login } = require("../controllers/usersController");

//login
router.route("/login").post(login);
router.route("/signup").post(createUser);

module.exports = router;
