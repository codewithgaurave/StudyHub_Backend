/**
 * Standardized API Response Helper for StudyHub
 */
const sendResponse = (res, statusCode = 200, { success = true, message = 'Success', data = null, pagination = null, meta = null }) => {
  const response = {
    success,
    message,
    ...(data !== null && { data }),
    ...(pagination !== null && { pagination }),
    ...(meta !== null && { meta }),
  };

  return res.status(statusCode).json(response);
};

const sendError = (res, statusCode = 500, { message = 'Internal Server Error', error = null, errors = null }) => {
  const response = {
    success: false,
    message,
    error: error || (errors ? errors : message),
  };

  return res.status(statusCode).json(response);
};

module.exports = {
  sendResponse,
  sendError,
};
