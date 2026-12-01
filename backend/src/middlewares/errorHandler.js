// module.exports = (err, req, res, next) => {
//   console.error(err);
//   const status = err.status || 500;
//   const message =
//     status < 500 || process.env.NODE_ENV !== 'production'
//       ? err.message
//       : 'Something went wrong';
//   res.status(status).json({ success: false, message });
// };




module.exports = (err, req, res, next) => {
  console.error(err);
  let status = err.status || 500;
  let message = err.message;
  if (err.name === 'MulterError') {
    status = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'Image must be 2 MB or smaller' : 'Invalid file upload';
  }
  if (status >= 500 && process.env.NODE_ENV === 'production') {
    message = 'Something went wrong';
  }
  res.status(status).json({ success: false, message });
};