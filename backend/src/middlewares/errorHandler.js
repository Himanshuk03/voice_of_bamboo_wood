module.exports = (err, req, res, next) => {
  console.error(err);
  let status = err.status || 500;
  let message = err.message;
  if (err.name === "MulterError") {
    status = 400;
    message =
      err.code === "LIMIT_FILE_SIZE"
        ? "File is too large (images max 2 MB, 3D model max 10 MB)"
        : err.code === "LIMIT_UNEXPECTED_FILE"
                  ? 'Too many files. Please check the maximum allowed for this upload.'
          : "Invalid file upload";
  }
  if (status >= 500 && process.env.NODE_ENV === "production") {
    message = "Something went wrong";
  }
  res.status(status).json({ success: false, message });
};
