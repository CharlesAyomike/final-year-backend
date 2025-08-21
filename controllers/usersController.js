const asyncHandler = require("express-async-handler");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Users = require("../models/user.model");

//access token generator
const generateAccessToken = (id, role, email) => {
  return jwt.sign({ id, role, email }, process.env.JWT_ACCESS_TOKEN, {
    expiresIn: "1h",
  });
};

//refresh token generator
const generateRefreshToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_REFRESH_TOKEN, {
    expiresIn: "5h",
  });
};

//@desc use to sign up
//@route POST /api/users/
//@not protected
//@access everyone
const createUser = asyncHandler(async (req, res) => {
  const { email, password, name } = req.body;

  //check if all compulsory field were sent
  if (!email || !password || !name) {
    res.status(400);
    throw new Error("please fill all the compulsory field");
  }

  //check if user already exist
  const emailExist = await Users.findOne({ email });
  if (emailExist) {
    res.status(400);
    throw new Error("this email already exist");
  }

  //hash password
  const salt = await bcrypt.genSalt(5);
  const hashPassword = await bcrypt.hash(password, salt);

  //create user
  const user = await Users.create({
    name,
    email: email.toLowerCase(),
    password: hashPassword,
  });

  if (user) {
    const newRefreshToken = generateRefreshToken(user._id);

    //send refresh token in cookie as httpsOnly
    res.cookie("aichatbottoken", newRefreshToken, {
      httpsOnly: true,
      sameSite: "none",
      secure: true,
      maxAge: 24 * 60 * 60 * 1000,
    }); //change httpsOnly to httpsOnly in production, also add secure:true and sameSite:'none' if project is added on different hosting platform
    //send user details and access token
    res.status(200).json({
      token: generateAccessToken(user._id, user.email),
      user: user.email,
    });
  }
});

//@desc use to sign in
//@route POST /api/users/login
//@not protected
//@access everyone
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error("please fill all field");
  }

  //check for users
  const user = await Users.findOne({ email: email.toLowerCase() });

  if (user && (await bcrypt.compare(password, user.password))) {
    //generate new Refresh token
    const newRefreshToken = generateRefreshToken(user._id);

    //send refresh token in cookie as httpsOnly
    res.cookie("aichatbottoken", newRefreshToken, {
      httpsOnly: true,
      sameSite: "none",
      secure: true,
      maxAge: 24 * 60 * 60 * 1000,
    }); //change httpsOnly to httpsOnly in production, also add secure:true and sameSite:'none' if project is added on different hosting platform
    //send user details and access token
    res.status(200).json({
      token: generateAccessToken(user._id, user.email),
      user: user.email,
    });
  } else {
    res.status(400);
    throw new Error("invalid credentials");
  }
});

module.exports = {
  createUser,
  login,
};
