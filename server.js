const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv").config();
const DataBaseConfig = require("./config/db.config");
const { errorHandler } = require("./middleware/errorHandler");
const compression = require("compression");
const cookieParser = require("cookie-parser");
const cloudinary = require("cloudinary").v2;
const helmet = require("helmet");

// // Configurating cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

//init express
const app = express();

//port
const port = process.env.PORT || 3030;

//init database
DataBaseConfig();

const cspOptions = {
  directives: {
    defaultSrc: ["'self'"],
    // scriptSrc: ["'self'", "http://localhost:3000"],
    scriptSrc: ["'self'", "https://abu-ai-chatbot-project.vercel.app"],
  },
};

//some express middleware
app.use(helmet.contentSecurityPolicy(cspOptions));
// app.use(cors({credentials: true, origin:'https://www.escrowright.com'}))
app.use(
  cors({
    credentials: true,
    origin: "https://abu-ai-chatbot-project.vercel.app",
  })
);
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//configs
app.use(
  compression({
    level: 6,
    threshold: 0,
  })
);

///rounter
const usersRoute = require("./routes/usersRouter");
const logout = require("./routes/logoutRoute");
const chats = require("./routes/conversationRouter");

//routes setup
app.use("/api/", usersRoute);
app.use("/api/logout", logout);
app.use("/api/", chats);

app.use(errorHandler);

//run server
app.listen(port, () => {
  console.log(`listening on port ${port}`);
});
