const multer = require("multer");

const errorHandler = (err, req, res, next) => {
  let errorCode =
    res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;

  if (err instanceof multer.MulterError) {
    errorCode = 400; // bad request
    if (err.code === "LIMIT_FILE_SIZE") {
      err.message = "File too large";
    }
  }

  res.status(errorCode).json({
    success: false,
    message: err.message,
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
};

module.exports = {
  errorHandler,
};
